import { privateEnv } from "~/config/privateEnv";

const GRSAI_BASE_URL = "https://grsaiapi.com/v1/chat/completions";

export async function streamGeminiChat(
  messages: Array<{ role: string; content: unknown }>,
  options?: { model?: string; temperature?: number }
): Promise<ReadableStream<Uint8Array>> {
  const response = await fetch(GRSAI_BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${privateEnv.GRSAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: options?.model ?? "gemini-2.5-flash",
      messages,
      stream: true,
      temperature: options?.temperature ?? 0.7,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API error ${response.status}: ${errorText}`);
  }

  if (!response.body) {
    throw new Error("No response body from Gemini API");
  }

  return response.body;
}

export async function chatGemini(
  messages: Array<{ role: string; content: unknown }>,
  options?: { model?: string; temperature?: number }
): Promise<string> {
  const response = await fetch(GRSAI_BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${privateEnv.GRSAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: options?.model ?? "gemini-2.5-flash",
      messages,
      stream: false,
      temperature: options?.temperature ?? 0.7,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API error ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content ?? "";
}
