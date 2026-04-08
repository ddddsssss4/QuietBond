import { Router, type IRouter, type Request, type Response } from "express";
import { eq, and, or, asc } from "drizzle-orm";
import {
  db, usersTable, matchesTable,
  realChatsTable, realMessagesTable,
  interactionsTable,
} from "@workspace/db";
import { getSessionId, getSession } from "../lib/auth";

const router: IRouter = Router();

async function requireAuth(req: Request, res: Response): Promise<{ userId: string } | null> {
  const sid = getSessionId(req);
  if (!sid) { res.status(401).json({ error: "Not authenticated." }); return null; }
  const session = await getSession(sid);
  if (!session?.user?.id) { res.status(401).json({ error: "Session expired." }); return null; }
  return { userId: session.user.id };
}

router.get("/real-chats", async (req: Request, res: Response) => {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  const chats = await db.select().from(realChatsTable)
    .where(or(
      eq(realChatsTable.user1Id, auth.userId),
      eq(realChatsTable.user2Id, auth.userId),
    ));

  const chatsWithUsers = await Promise.all(
    chats.map(async (chat) => {
      const otherId = chat.user1Id === auth.userId ? chat.user2Id : chat.user1Id;
      const [other] = await db.select({
        id: usersTable.id,
        firstName: usersTable.firstName,
      }).from(usersTable).where(eq(usersTable.id, otherId)).limit(1);

      const lastMessages = await db.select().from(realMessagesTable)
        .where(eq(realMessagesTable.chatId, chat.id))
        .orderBy(asc(realMessagesTable.createdAt));
      const lastMsg = lastMessages[lastMessages.length - 1] ?? null;

      return { ...chat, otherUser: other ?? null, lastMessage: lastMsg };
    })
  );

  res.json({ chats: chatsWithUsers });
});

router.post("/real-chats/unlock", async (req: Request, res: Response) => {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  const { matchId } = req.body ?? {};
  if (!matchId) { res.status(400).json({ error: "matchId is required." }); return; }

  const [match] = await db.select().from(matchesTable)
    .where(and(eq(matchesTable.id, matchId), eq(matchesTable.userId, auth.userId))).limit(1);

  if (!match || match.status !== "mutual") {
    res.status(400).json({ error: "This match is not yet mutual." });
    return;
  }

  const existing = await db.select().from(realChatsTable)
    .where(or(
      and(eq(realChatsTable.user1Id, auth.userId), eq(realChatsTable.user2Id, match.matchedUserId)),
      and(eq(realChatsTable.user1Id, match.matchedUserId), eq(realChatsTable.user2Id, auth.userId)),
    )).limit(1);

  if (existing[0]) {
    return res.json({ chat: existing[0] });
  }

  const [chat] = await db.insert(realChatsTable).values({
    user1Id: auth.userId,
    user2Id: match.matchedUserId,
    matchId,
  }).returning();

  res.json({ chat });
});

router.get("/real-chats/:id/messages", async (req: Request, res: Response) => {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  const [chat] = await db.select().from(realChatsTable)
    .where(and(
      eq(realChatsTable.id, req.params.id),
      or(eq(realChatsTable.user1Id, auth.userId), eq(realChatsTable.user2Id, auth.userId))
    )).limit(1);

  if (!chat) { res.status(404).json({ error: "Chat not found." }); return; }

  const messages = await db.select().from(realMessagesTable)
    .where(eq(realMessagesTable.chatId, chat.id))
    .orderBy(asc(realMessagesTable.createdAt));

  const otherId = chat.user1Id === auth.userId ? chat.user2Id : chat.user1Id;
  const [other] = await db.select({ id: usersTable.id, firstName: usersTable.firstName })
    .from(usersTable).where(eq(usersTable.id, otherId)).limit(1);

  res.json({ chat, messages, otherUser: other ?? null });
});

router.post("/real-chats/:id/messages", async (req: Request, res: Response) => {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  const { content } = req.body ?? {};
  if (!content?.trim()) { res.status(400).json({ error: "content is required." }); return; }

  const [chat] = await db.select().from(realChatsTable)
    .where(and(
      eq(realChatsTable.id, req.params.id),
      or(eq(realChatsTable.user1Id, auth.userId), eq(realChatsTable.user2Id, auth.userId))
    )).limit(1);

  if (!chat) { res.status(404).json({ error: "Chat not found." }); return; }

  const [msg] = await db.insert(realMessagesTable).values({
    chatId: chat.id,
    senderId: auth.userId,
    content: content.trim(),
  }).returning();

  res.json({ message: msg });
});

export default router;
