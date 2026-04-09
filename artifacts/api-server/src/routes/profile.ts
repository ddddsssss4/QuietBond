import { Router, type IRouter, type Request, type Response } from "express";
import { eq, and, or } from "drizzle-orm";
import { db, usersTable, matchesTable } from "@workspace/db";
import { getSessionId, getSession } from "../lib/auth";

const router: IRouter = Router();

async function requireAuth(req: Request, res: Response): Promise<{ userId: string } | null> {
  const sid = getSessionId(req);
  if (!sid) { res.status(401).json({ error: "Not authenticated." }); return null; }
  const session = await getSession(sid);
  if (!session?.user?.id) { res.status(401).json({ error: "Session expired." }); return null; }
  return { userId: session.user.id };
}

router.get("/profile/me", async (req: Request, res: Response) => {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  const [user] = await db.select({
    id: usersTable.id,
    firstName: usersTable.firstName,
    lastName: usersTable.lastName,
    email: usersTable.email,
    photos: usersTable.photos,
    bio: usersTable.bio,
    age: usersTable.age,
    personalityData: usersTable.personalityData,
  }).from(usersTable).where(eq(usersTable.id, auth.userId)).limit(1);

  if (!user) { res.status(404).json({ error: "User not found." }); return; }
  res.json({ profile: user });
});

router.put("/profile/me", async (req: Request, res: Response) => {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  const { photos, bio, age } = req.body ?? {};

  const setClause: { photos?: string[]; bio?: string; age?: number; updatedAt: Date } = {
    updatedAt: new Date(),
  };
  if (Array.isArray(photos)) setClause.photos = (photos as unknown[]).slice(0, 6).filter((p) => typeof p === "string") as string[];
  if (typeof bio === "string") setClause.bio = bio.trim().slice(0, 500);
  if (typeof age === "number" && age > 0) setClause.age = age;

  const [updated] = await db.update(usersTable)
    .set(setClause)
    .where(eq(usersTable.id, auth.userId))
    .returning({
      id: usersTable.id,
      photos: usersTable.photos,
      bio: usersTable.bio,
      age: usersTable.age,
    });

  res.json({ profile: updated });
});

router.get("/profile/mutual-matches", async (req: Request, res: Response) => {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  const myMutuals = await db.select().from(matchesTable)
    .where(and(
      eq(matchesTable.userId, auth.userId),
      eq(matchesTable.status, "mutual")
    ));

  const withProfiles = await Promise.all(
    myMutuals.map(async (m) => {
      const [other] = await db.select({
        id: usersTable.id,
        firstName: usersTable.firstName,
        photos: usersTable.photos,
        bio: usersTable.bio,
        age: usersTable.age,
        personalityData: usersTable.personalityData,
        agentId: usersTable.elevenLabsAgentId,
      }).from(usersTable).where(eq(usersTable.id, m.matchedUserId)).limit(1);
      return { ...m, matchedUser: other ?? null };
    })
  );

  res.json({ matches: withProfiles });
});

router.get("/profile/:userId", async (req: Request, res: Response) => {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  const { userId } = req.params;
  const isSelf = userId === auth.userId;

  if (!isSelf) {
    const mutualMatch = await db.select().from(matchesTable)
      .where(and(
        or(
          and(eq(matchesTable.userId, auth.userId), eq(matchesTable.matchedUserId, userId)),
          and(eq(matchesTable.userId, userId), eq(matchesTable.matchedUserId, auth.userId))
        ),
        eq(matchesTable.status, "mutual")
      ))
      .limit(1);

    if (mutualMatch.length === 0) {
      res.status(403).json({ error: "Not a mutual match." });
      return;
    }
  }

  const [user] = await db.select({
    id: usersTable.id,
    firstName: usersTable.firstName,
    photos: usersTable.photos,
    bio: usersTable.bio,
    age: usersTable.age,
    personalityData: usersTable.personalityData,
    agentId: usersTable.elevenLabsAgentId,
  }).from(usersTable).where(eq(usersTable.id, userId)).limit(1);

  if (!user) { res.status(404).json({ error: "User not found." }); return; }
  res.json({ profile: user });
});

export default router;
