import { Router, type IRouter, type Request, type Response } from "express";
import { eq, and, asc } from "drizzle-orm";
import {
  db, usersTable, matchesTable,
  aiConversationsTable, aiMessagesTable,
} from "@workspace/db";
import { getSessionId, getSession } from "../lib/auth";
import { chatWithAI, buildPersonaSystemPrompt } from "../lib/openrouter";

const router: IRouter = Router();

async function requireAuth(req: Request, res: Response): Promise<{ userId: string } | null> {
  const sid = getSessionId(req);
  if (!sid) { res.status(401).json({ error: "Not authenticated." }); return null; }
  const session = await getSession(sid);
  if (!session?.user?.id) { res.status(401).json({ error: "Session expired." }); return null; }
  return { userId: session.user.id };
}

router.post("/ai-conversations", async (req: Request, res: Response) => {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  const { matchId } = req.body ?? {};
  if (!matchId) { res.status(400).json({ error: "matchId is required." }); return; }

  const [match] = await db.select().from(matchesTable)
    .where(and(eq(matchesTable.id, matchId), eq(matchesTable.userId, auth.userId))).limit(1);

  if (!match) { res.status(404).json({ error: "Match not found." }); return; }

  const existing = await db.select().from(aiConversationsTable)
    .where(and(
      eq(aiConversationsTable.speakerUserId, auth.userId),
      eq(aiConversationsTable.ownerUserId, match.matchedUserId),
    )).limit(1);

  if (existing[0]) {
    const messages = await db.select().from(aiMessagesTable)
      .where(eq(aiMessagesTable.conversationId, existing[0].id))
      .orderBy(asc(aiMessagesTable.createdAt));
    return res.json({ conversation: existing[0], messages });
  }

  const [owner] = await db.select().from(usersTable)
    .where(eq(usersTable.id, match.matchedUserId)).limit(1);

  const [convo] = await db.insert(aiConversationsTable).values({
    speakerUserId: auth.userId,
    ownerUserId: match.matchedUserId,
    matchId,
    status: "active",
  }).returning();

  await db.update(matchesTable).set({ status: "talking", updatedAt: new Date() })
    .where(eq(matchesTable.id, matchId));

  const ownerName = owner?.firstName ?? "them";
  const systemPrompt = buildPersonaSystemPrompt(
    ownerName,
    owner?.personalityData as Record<string, unknown> | null
  );

  const greeting = await chatWithAI([
    { role: "system", content: systemPrompt },
    {
      role: "user",
      content: "A new person has just started talking to you. Greet them warmly and briefly — introduce yourself in character as the AI clone.",
    },
  ]);

  const [greetingMsg] = await db.insert(aiMessagesTable).values({
    conversationId: convo.id,
    role: "assistant",
    content: greeting,
  }).returning();

  res.json({ conversation: convo, messages: [greetingMsg] });
});

router.get("/ai-conversations/:id", async (req: Request, res: Response) => {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  const [convo] = await db.select().from(aiConversationsTable)
    .where(and(
      eq(aiConversationsTable.id, req.params.id),
      eq(aiConversationsTable.speakerUserId, auth.userId),
    )).limit(1);

  if (!convo) { res.status(404).json({ error: "Conversation not found." }); return; }

  const messages = await db.select().from(aiMessagesTable)
    .where(eq(aiMessagesTable.conversationId, convo.id))
    .orderBy(asc(aiMessagesTable.createdAt));

  const [owner] = await db.select({
    id: usersTable.id,
    firstName: usersTable.firstName,
    agentId: usersTable.elevenLabsAgentId,
  }).from(usersTable).where(eq(usersTable.id, convo.ownerUserId)).limit(1);

  res.json({ conversation: convo, messages, owner: owner ?? null });
});

router.post("/ai-conversations/:id/messages", async (req: Request, res: Response) => {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  const { content } = req.body ?? {};
  if (!content?.trim()) { res.status(400).json({ error: "content is required." }); return; }

  const [convo] = await db.select().from(aiConversationsTable)
    .where(and(
      eq(aiConversationsTable.id, req.params.id),
      eq(aiConversationsTable.speakerUserId, auth.userId),
    )).limit(1);

  if (!convo) { res.status(404).json({ error: "Conversation not found." }); return; }
  if (convo.status === "ended") { res.status(400).json({ error: "This conversation has ended." }); return; }

  const [owner] = await db.select().from(usersTable)
    .where(eq(usersTable.id, convo.ownerUserId)).limit(1);

  const [userMsg] = await db.insert(aiMessagesTable).values({
    conversationId: convo.id,
    role: "user",
    content: content.trim(),
  }).returning();

  const history = await db.select().from(aiMessagesTable)
    .where(eq(aiMessagesTable.conversationId, convo.id))
    .orderBy(asc(aiMessagesTable.createdAt));

  const systemPrompt = buildPersonaSystemPrompt(
    owner?.firstName ?? "them",
    owner?.personalityData as Record<string, unknown> | null
  );

  const openRouterMessages = [
    { role: "system" as const, content: systemPrompt },
    ...history.map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
  ];

  const reply = await chatWithAI(openRouterMessages);

  const [assistantMsg] = await db.insert(aiMessagesTable).values({
    conversationId: convo.id,
    role: "assistant",
    content: reply,
  }).returning();

  await db.update(aiConversationsTable).set({ updatedAt: new Date() })
    .where(eq(aiConversationsTable.id, convo.id));

  res.json({ userMessage: userMsg, assistantMessage: assistantMsg });
});

router.post("/ai-conversations/:id/end", async (req: Request, res: Response) => {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  const [convo] = await db.select().from(aiConversationsTable)
    .where(and(
      eq(aiConversationsTable.id, req.params.id),
      eq(aiConversationsTable.speakerUserId, auth.userId),
    )).limit(1);

  if (!convo) { res.status(404).json({ error: "Conversation not found." }); return; }

  await db.update(aiConversationsTable).set({ status: "ended", updatedAt: new Date() })
    .where(eq(aiConversationsTable.id, convo.id));

  if (convo.matchId) {
    await db.update(matchesTable).set({ status: "ended", updatedAt: new Date() })
      .where(eq(matchesTable.id, convo.matchId));
  }

  res.json({ success: true });
});

export default router;
