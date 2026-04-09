import { Router, type IRouter, type Request, type Response } from "express";
import { eq, and } from "drizzle-orm";
import { db, usersTable, matchesTable } from "@workspace/db";
import { getSessionId, getSession } from "../lib/auth";
import { cloneVoice, createKnowledgeBase, createAgent } from "../lib/elevenlabs";

const router: IRouter = Router();

async function requireAuth(req: Request, res: Response): Promise<{ userId: string } | null> {
  const sid = getSessionId(req);
  if (!sid) {
    res.status(401).json({ error: "Not authenticated." });
    return null;
  }
  const session = await getSession(sid);
  if (!session?.user?.id) {
    res.status(401).json({ error: "Session expired." });
    return null;
  }
  return { userId: session.user.id };
}

router.post("/elevenlabs/clone-voice", async (req: Request, res: Response) => {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  const { audioBase64, mimeType, userName } = req.body ?? {};

  if (!audioBase64 || !userName) {
    res.status(400).json({ error: "audioBase64 and userName are required." });
    return;
  }

  try {
    const audioBuffer = Buffer.from(audioBase64, "base64");
    const result = await cloneVoice(userName, audioBuffer, mimeType ?? "audio/m4a");

    await db
      .update(usersTable)
      .set({ elevenLabsVoiceId: result.voice_id })
      .where(eq(usersTable.id, auth.userId));

    res.json({ voiceId: result.voice_id });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Voice clone failed";
    res.status(500).json({ error: msg });
  }
});

router.post("/elevenlabs/create-agent", async (req: Request, res: Response) => {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  const { personalityData, voiceId: bodyVoiceId, userName } = req.body ?? {};

  if (!personalityData || !userName) {
    res.status(400).json({ error: "personalityData and userName are required." });
    return;
  }

  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, auth.userId)).limit(1);
    const voiceId: string = bodyVoiceId ?? user?.elevenLabsVoiceId ?? "JBFqnCBsd6RMkjVDRZzb";

    const personalityText = buildPersonalityText(personalityData, userName);

    const kb = await createKnowledgeBase(userName, personalityText);

    const agent = await createAgent({ userName, voiceId, kbId: kb.id, personalityText });

    await db
      .update(usersTable)
      .set({
        elevenLabsVoiceId: voiceId,
        elevenLabsKbId: kb.id,
        elevenLabsAgentId: agent.agent_id,
        personalityData: personalityData,
      })
      .where(eq(usersTable.id, auth.userId));

    res.json({ agentId: agent.agent_id, kbId: kb.id, voiceId });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Agent creation failed";
    res.status(500).json({ error: msg });
  }
});

router.get("/elevenlabs/status", async (req: Request, res: Response) => {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, auth.userId)).limit(1);

  res.json({
    voiceId: user?.elevenLabsVoiceId ?? null,
    kbId: user?.elevenLabsKbId ?? null,
    agentId: user?.elevenLabsAgentId ?? null,
  });
});

router.get("/elevenlabs/signed-url/:matchId", async (req: Request, res: Response) => {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  const [match] = await db
    .select()
    .from(matchesTable)
    .where(and(eq(matchesTable.id, req.params.matchId), eq(matchesTable.userId, auth.userId)))
    .limit(1);

  if (!match) {
    res.status(404).json({ error: "Match not found." });
    return;
  }

  const [owner] = await db
    .select({ firstName: usersTable.firstName, agentId: usersTable.elevenLabsAgentId })
    .from(usersTable)
    .where(eq(usersTable.id, match.matchedUserId))
    .limit(1);

  if (!owner?.agentId) {
    res.status(404).json({ error: "This person has not created their AI clone yet." });
    return;
  }

  try {
    const key = process.env.ELEVENLABS_API_KEY;
    const signedRes = await fetch(
      `https://api.elevenlabs.io/v1/convai/conversation/get_signed_url?agent_id=${owner.agentId}`,
      { headers: { "xi-api-key": key! } }
    );

    if (!signedRes.ok) {
      const err = await signedRes.text();
      res.status(500).json({ error: `ElevenLabs error: ${err}` });
      return;
    }

    const { signed_url } = (await signedRes.json()) as { signed_url: string };

    await db
      .update(matchesTable)
      .set({ status: "talking", updatedAt: new Date() })
      .where(eq(matchesTable.id, match.id));

    res.json({ signedUrl: signed_url, ownerName: owner.firstName ?? "them", agentId: owner.agentId });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to get signed URL";
    res.status(500).json({ error: msg });
  }
});

function buildPersonalityText(data: Record<string, unknown>, name: string): string {
  const lines: string[] = [`Name: ${name}`];

  if (data.age) lines.push(`Age: ${data.age}`);
  if (data.gender) lines.push(`Gender: ${data.gender}`);
  if (data.lookingFor) lines.push(`Looking for: ${data.lookingFor}`);

  const answers = data.quizAnswers as Record<string, string | string[]> | undefined;
  if (answers) {
    if (answers.lifestyle) lines.push(`Lifestyle: ${answers.lifestyle}`);
    if (answers.hobbies) lines.push(`Hobbies & interests: ${answers.hobbies}`);
    if (answers.values) {
      const vals = Array.isArray(answers.values) ? answers.values.join(", ") : answers.values;
      lines.push(`Core values: ${vals}`);
    }
    if (answers.partnerTraits) {
      const traits = Array.isArray(answers.partnerTraits) ? answers.partnerTraits.join(", ") : answers.partnerTraits;
      lines.push(`Valued partner traits: ${traits}`);
    }
    if (answers.dealbreakers) lines.push(`Deal-breakers: ${answers.dealbreakers}`);
  }

  return lines.join("\n");
}

export default router;
