import { Router, type IRouter, type Request, type Response } from "express";
import { eq, and, or, ne, notInArray } from "drizzle-orm";
import { db, usersTable, matchesTable, interactionsTable, notificationsTable } from "@workspace/db";
import { getSessionId, getSession } from "../lib/auth";

const router: IRouter = Router();

async function requireAuth(req: Request, res: Response): Promise<{ userId: string } | null> {
  const sid = getSessionId(req);
  if (!sid) { res.status(401).json({ error: "Not authenticated." }); return null; }
  const session = await getSession(sid);
  if (!session?.user?.id) { res.status(401).json({ error: "Session expired." }); return null; }
  return { userId: session.user.id };
}

function calcCompatibility(
  userPersonality: Record<string, unknown> | null,
  otherPersonality: Record<string, unknown> | null
): number {
  if (!userPersonality || !otherPersonality) return Math.floor(Math.random() * 25) + 60;
  const ua = (userPersonality.quizAnswers ?? {}) as Record<string, unknown>;
  const oa = (otherPersonality.quizAnswers ?? {}) as Record<string, unknown>;
  let score = 55;
  const uv = Array.isArray(ua.values) ? ua.values as string[] : [];
  const ov = Array.isArray(oa.values) ? oa.values as string[] : [];
  const sharedValues = uv.filter((v) => ov.includes(v)).length;
  score += sharedValues * 8;
  if (ua.lifestyle && oa.lifestyle && ua.lifestyle === oa.lifestyle) score += 7;
  return Math.min(99, Math.max(50, score));
}

router.get("/matches", async (req: Request, res: Response) => {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  const existingMatches = await db.select().from(matchesTable)
    .where(eq(matchesTable.userId, auth.userId));

  const excludedIds = [auth.userId, ...existingMatches.map((m) => m.matchedUserId)];

  const candidates = await db.select().from(usersTable)
    .where(and(
      ne(usersTable.id, auth.userId),
      notInArray(usersTable.id, excludedIds.length > 1 ? excludedIds : [auth.userId])
    ))
    .limit(10);

  const [me] = await db.select().from(usersTable).where(eq(usersTable.id, auth.userId)).limit(1);

  const newMatches = await Promise.all(
    candidates.map(async (candidate, i) => {
      const score = calcCompatibility(
        me?.personalityData as Record<string, unknown> | null,
        candidate.personalityData as Record<string, unknown> | null
      );
      const [match] = await db.insert(matchesTable).values({
        userId: auth.userId,
        matchedUserId: candidate.id,
        compatibilityScore: score,
        status: "new",
      }).returning();
      return match;
    })
  );

  const allMatches = [...existingMatches, ...newMatches];

  const matchesWithUsers = await Promise.all(
    allMatches.map(async (m) => {
      const [other] = await db.select({
        id: usersTable.id,
        firstName: usersTable.firstName,
        personalityData: usersTable.personalityData,
        agentId: usersTable.elevenLabsAgentId,
      }).from(usersTable).where(eq(usersTable.id, m.matchedUserId)).limit(1);
      return { ...m, matchedUser: other ?? null };
    })
  );

  res.json({ matches: matchesWithUsers });
});

router.get("/matches/for-user/:targetUserId", async (req: Request, res: Response) => {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  const { targetUserId } = req.params;

  const [existing] = await db.select().from(matchesTable)
    .where(and(eq(matchesTable.userId, auth.userId), eq(matchesTable.matchedUserId, targetUserId)))
    .limit(1);

  if (existing) {
    const [other] = await db.select({
      id: usersTable.id, firstName: usersTable.firstName, agentId: usersTable.elevenLabsAgentId,
    }).from(usersTable).where(eq(usersTable.id, targetUserId)).limit(1);
    return res.json({ match: { ...existing, matchedUser: other ?? null } });
  }

  const [me] = await db.select().from(usersTable).where(eq(usersTable.id, auth.userId)).limit(1);
  const [other] = await db.select().from(usersTable).where(eq(usersTable.id, targetUserId)).limit(1);

  if (!other) { res.status(404).json({ error: "User not found." }); return; }

  const score = calcCompatibility(
    me?.personalityData as Record<string, unknown> | null,
    other?.personalityData as Record<string, unknown> | null
  );

  const [newMatch] = await db.insert(matchesTable).values({
    userId: auth.userId,
    matchedUserId: targetUserId,
    compatibilityScore: score,
    status: "new",
  }).returning();

  res.json({
    match: {
      ...newMatch,
      matchedUser: { id: other.id, firstName: other.firstName, agentId: other.elevenLabsAgentId },
    },
  });
});

router.patch("/matches/:id/status", async (req: Request, res: Response) => {
  const auth = await requireAuth(req, res);
  if (!auth) return;
  const { status } = req.body ?? {};
  if (!status) { res.status(400).json({ error: "status required" }); return; }

  const [match] = await db.update(matchesTable)
    .set({ status, updatedAt: new Date() })
    .where(and(eq(matchesTable.id, req.params.id), eq(matchesTable.userId, auth.userId)))
    .returning();

  res.json({ match });
});

router.get("/interactions", async (req: Request, res: Response) => {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  const received = await db.select().from(interactionsTable)
    .where(eq(interactionsTable.toUserId, auth.userId));

  const withUsers = await Promise.all(
    received.map(async (i) => {
      const [from] = await db.select({ id: usersTable.id, firstName: usersTable.firstName })
        .from(usersTable).where(eq(usersTable.id, i.fromUserId)).limit(1);
      return { ...i, fromUser: from ?? null };
    })
  );

  const rawNotifications = await db.select().from(notificationsTable)
    .where(eq(notificationsTable.userId, auth.userId));

  const notifications = await Promise.all(
    rawNotifications.map(async (n) => {
      if (!n.fromUserId) return { ...n, fromUser: null };
      const [from] = await db
        .select({ id: usersTable.id, firstName: usersTable.firstName, agentId: usersTable.elevenLabsAgentId })
        .from(usersTable).where(eq(usersTable.id, n.fromUserId)).limit(1);
      return { ...n, fromUser: from ?? null };
    })
  );

  res.json({ interactions: withUsers, notifications });
});

router.get("/interactions/:matchId/status", async (req: Request, res: Response) => {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  const [match] = await db.select().from(matchesTable)
    .where(and(eq(matchesTable.id, req.params.matchId), eq(matchesTable.userId, auth.userId))).limit(1);

  if (!match) { res.status(404).json({ error: "Match not found." }); return; }

  const existing = await db.select().from(interactionsTable)
    .where(and(
      eq(interactionsTable.fromUserId, auth.userId),
      eq(interactionsTable.toUserId, match.matchedUserId),
      eq(interactionsTable.type, "liked"),
    )).limit(1);

  const hasInterested = existing.length > 0;
  const isMutual = match.status === "mutual";

  res.json({ hasInterested, isMutual });
});

router.post("/interactions/:matchId/interest", async (req: Request, res: Response) => {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  const [match] = await db.select().from(matchesTable)
    .where(and(eq(matchesTable.id, req.params.matchId), eq(matchesTable.userId, auth.userId))).limit(1);

  if (!match) { res.status(404).json({ error: "Match not found." }); return; }

  const alreadyInteracted = await db.select().from(interactionsTable)
    .where(and(
      eq(interactionsTable.fromUserId, auth.userId),
      eq(interactionsTable.toUserId, match.matchedUserId),
      eq(interactionsTable.type, "liked"),
    )).limit(1);

  if (alreadyInteracted.length > 0) {
    const isMutual = match.status === "mutual";
    res.json({ success: true, isMutual, alreadySent: true });
    return;
  }

  await db.insert(interactionsTable).values({
    fromUserId: auth.userId,
    toUserId: match.matchedUserId,
    type: "liked",
  });

  const reverseInteraction = await db.select().from(interactionsTable)
    .where(and(
      eq(interactionsTable.fromUserId, match.matchedUserId),
      eq(interactionsTable.toUserId, auth.userId),
      eq(interactionsTable.type, "liked"),
    )).limit(1);

  let isMutual = false;
  if (reverseInteraction.length > 0) {
    isMutual = true;
    await db.update(matchesTable).set({ status: "mutual", updatedAt: new Date() })
      .where(eq(matchesTable.id, match.id));
    const reverseMatch = await db.select().from(matchesTable)
      .where(and(
        eq(matchesTable.userId, match.matchedUserId),
        eq(matchesTable.matchedUserId, auth.userId)
      )).limit(1);
    if (reverseMatch[0]) {
      await db.update(matchesTable).set({ status: "mutual", updatedAt: new Date() })
        .where(eq(matchesTable.id, reverseMatch[0].id));
    }

    const existingMutualNotif = await db.select().from(notificationsTable)
      .where(and(
        eq(notificationsTable.userId, auth.userId),
        eq(notificationsTable.type, "mutual"),
        eq(notificationsTable.fromUserId, match.matchedUserId),
      )).limit(1);

    if (existingMutualNotif.length === 0) {
      await db.insert(notificationsTable).values([
        { userId: auth.userId, type: "mutual", fromUserId: match.matchedUserId, title: "Mutual Match!", body: "It's time to meet." },
        { userId: match.matchedUserId, type: "mutual", fromUserId: auth.userId, title: "Mutual Match!", body: "It's time to meet." },
      ]);
    }
  } else {
    const existingLikedNotif = await db.select().from(notificationsTable)
      .where(and(
        eq(notificationsTable.userId, match.matchedUserId),
        eq(notificationsTable.type, "liked"),
        eq(notificationsTable.fromUserId, auth.userId),
      )).limit(1);

    if (existingLikedNotif.length === 0) {
      await db.insert(notificationsTable).values({
        userId: match.matchedUserId,
        type: "liked",
        fromUserId: auth.userId,
        title: "Someone liked your vibe",
        body: "They talked to your AI clone and felt a connection.",
      });
    }
  }

  res.json({ success: true, isMutual });
});

router.post("/notifications/:id/read", async (req: Request, res: Response) => {
  const auth = await requireAuth(req, res);
  if (!auth) return;
  await db.update(notificationsTable).set({ read: true })
    .where(and(eq(notificationsTable.id, req.params.id), eq(notificationsTable.userId, auth.userId)));
  res.json({ success: true });
});

export default router;
