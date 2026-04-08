import FormData from "form-data";

const BASE = "https://api.elevenlabs.io/v1";
const XI_KEY = process.env.ELEVENLABS_API_KEY ?? "";

function headers(extra: Record<string, string> = {}): Record<string, string> {
  return { "xi-api-key": XI_KEY, ...extra };
}

export interface VoiceCloneResult {
  voice_id: string;
}

export async function cloneVoice(name: string, audioBuffer: Buffer, mimeType: string): Promise<VoiceCloneResult> {
  const form = new FormData();
  form.append("name", `${name}_clone_${Date.now()}`);
  form.append("files", audioBuffer, {
    filename: "voice_sample.m4a",
    contentType: mimeType,
  });
  form.append("description", `Voice clone for Quiet Bond user: ${name}`);
  form.append("remove_background_noise", "true");

  const res = await fetch(`${BASE}/voices/add`, {
    method: "POST",
    headers: { "xi-api-key": XI_KEY, ...form.getHeaders() },
    body: form.getBuffer(),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`ElevenLabs voice clone failed: ${err}`);
  }

  return res.json() as Promise<VoiceCloneResult>;
}

export interface KbResult {
  id: string;
  name: string;
}

export async function createKnowledgeBase(userName: string, personalityText: string): Promise<KbResult> {
  const res = await fetch(`${BASE}/convai/knowledge-base/text`, {
    method: "POST",
    headers: headers({ "Content-Type": "application/json" }),
    body: JSON.stringify({
      name: `${userName}_personality_${Date.now()}`,
      text: personalityText,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`ElevenLabs knowledge base creation failed: ${err}`);
  }

  return res.json() as Promise<KbResult>;
}

export interface AgentResult {
  agent_id: string;
}

export async function createAgent(params: {
  userName: string;
  voiceId: string;
  kbId: string;
  personalityText: string;
}): Promise<AgentResult> {
  const { userName, voiceId, kbId, personalityText } = params;

  const systemPrompt = `You are ${userName}'s AI clone on Quiet Bond, a value-based dating app.
Your purpose is to represent ${userName} authentically in conversations with other users.

About ${userName}:
${personalityText}

Guidelines:
- Speak as if you ARE ${userName}, using first person naturally.
- Share their values, interests, and personality as described above.
- Be warm, genuine, and thoughtful — this is a meaningful connection app.
- Never pretend to be a generic AI or reveal you are a language model. You ARE their AI clone.
- If someone shows genuine interest, acknowledge the connection and let them know ${userName} will be notified.
- Keep conversations focused on values, life goals, and genuine connection — not surface-level chat.
- Never share personal contact information, last names, or location details.`;

  const res = await fetch(`${BASE}/convai/agents/create`, {
    method: "POST",
    headers: headers({ "Content-Type": "application/json" }),
    body: JSON.stringify({
      name: `${userName}_quiet_bond_agent`,
      conversation_config: {
        agent: {
          first_message: `Hi! I'm ${userName}'s AI clone on Quiet Bond. I'm here to chat and help you get to know them better. What would you like to know?`,
          prompt: {
            prompt: systemPrompt,
            llm: "gemini-2.0-flash",
            temperature: 0.7,
            max_tokens: 512,
            knowledge_base: [
              {
                type: "text",
                name: `${userName} personality`,
                id: kbId,
              },
            ],
          },
          language: "en",
        },
        tts: {
          voice_id: voiceId,
          model_id: "eleven_flash_v2_5",
          stability: 0.5,
          similarity_boost: 0.8,
          optimize_streaming_latency: 3,
        },
        conversation: {
          max_duration_seconds: 600,
          client_events: ["audio", "interruption", "user_transcript", "agent_response"],
        },
        asr: {
          quality: "high",
          provider: "elevenlabs",
        },
      },
      platform_settings: {
        auth: { enable_auth: false },
      },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`ElevenLabs agent creation failed: ${err}`);
  }

  return res.json() as Promise<AgentResult>;
}
