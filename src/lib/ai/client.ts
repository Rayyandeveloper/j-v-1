import type {
  AIErrorResponse,
  ChatRequest,
  ChatResponse,
  PlannerRequest,
  PlannerResponse,
  StreamChunk,
} from "@/types/ai";

async function parseError(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as AIErrorResponse;
    return data.error?.message ?? `Request failed (${response.status})`;
  } catch {
    return `Request failed (${response.status})`;
  }
}

export async function sendChatMessage(request: ChatRequest): Promise<ChatResponse> {
  const response = await fetch("/api/ai/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...request, stream: false }),
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return response.json() as Promise<ChatResponse>;
}

export async function streamChatMessage(
  request: ChatRequest,
  onChunk: (text: string) => void
): Promise<string> {
  const response = await fetch("/api/ai/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...request, stream: true }),
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  if (!response.body) {
    throw new Error("Streaming is not supported in this browser");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let fullText = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;

      const payload = line.slice(6).trim();
      if (!payload || payload === "[DONE]") continue;

      try {
        const chunk = JSON.parse(payload) as StreamChunk;
        if (chunk.text) {
          fullText += chunk.text;
          onChunk(fullText);
        }
      } catch {
        // Ignore malformed SSE chunks
      }
    }
  }

  return fullText;
}

export async function generatePlan(request: PlannerRequest): Promise<PlannerResponse> {
  const response = await fetch("/api/ai/planner", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return response.json() as Promise<PlannerResponse>;
}
