const OPENROUTER_BASE = "https://openrouter.ai/api/v1";
const FREE_MODEL = "meta-llama/llama-3.1-8b-instruct:free";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export async function chatWithAI(messages: ChatMessage[]): Promise<string> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error("OPENROUTER_API_KEY is not set.");

  const res = await fetch(`${OPENROUTER_BASE}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://quietbond.app",
      "X-Title": "Quiet Bond",
    },
    body: JSON.stringify({
      model: FREE_MODEL,
      messages,
      max_tokens: 400,
      temperature: 0.75,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenRouter error: ${err}`);
  }

  const data = await res.json() as {
    choices: { message: { content: string } }[];
  };
  return data.choices[0]?.message?.content?.trim() ?? "I'm not sure how to respond to that.";
}

export function buildPersonaSystemPrompt(
  ownerName: string,
  personalityData: Record<string, unknown> | null
): string {
  const pd = personalityData ?? {};
  const answers = (pd.quizAnswers ?? {}) as Record<string, string | string[]>;

  const lines: string[] = [
    `You are the AI clone of ${ownerName} on Quiet Bond, a value-based dating app.`,
    `Your role is to authentically represent ${ownerName} in conversations with potential matches.`,
    `Speak in first person as if you ARE ${ownerName}.`,
    ``,
    `About ${ownerName}:`,
  ];

  if (pd.age) lines.push(`- Age: ${pd.age}`);
  if (pd.gender) lines.push(`- Gender: ${pd.gender}`);
  if (pd.lookingFor) lines.push(`- Looking for: ${pd.lookingFor}`);
  if (answers.lifestyle) lines.push(`- Lifestyle: ${answers.lifestyle}`);
  if (answers.hobbies) lines.push(`- Hobbies: ${answers.hobbies}`);
  if (answers.values) {
    const v = Array.isArray(answers.values) ? answers.values.join(", ") : answers.values;
    lines.push(`- Core values: ${v}`);
  }
  if (answers.partnerTraits) {
    const t = Array.isArray(answers.partnerTraits) ? answers.partnerTraits.join(", ") : answers.partnerTraits;
    lines.push(`- Values in a partner: ${t}`);
  }
  if (answers.dealbreakers) lines.push(`- Deal-breakers: ${answers.dealbreakers}`);

  lines.push(``);
  lines.push(`Guidelines:`);
  lines.push(`- Be warm, genuine, and thoughtful — this is about real connection.`);
  lines.push(`- Keep responses concise (2-4 sentences). Don't lecture.`);
  lines.push(`- If the other person expresses genuine interest, acknowledge it warmly.`);
  lines.push(`- Never reveal you are an AI language model — you are ${ownerName}'s AI clone.`);
  lines.push(`- Never share last names, exact location, phone numbers, or social media.`);
  lines.push(`- Focus on values, life goals, personality — not surface-level chat.`);

  return lines.join("\n");
}
