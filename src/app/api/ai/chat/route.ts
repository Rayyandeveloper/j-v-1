import { NextResponse } from "next/server";
import {
  generateChatResponse,
  streamChatResponse,
  toErrorResponse,
} from "@/lib/ai/service";
import type { ChatRequest } from "@/types/ai";

export const runtime = "nodejs";

function isValidChatRequest(body: unknown): body is ChatRequest {
  if (!body || typeof body !== "object") return false;
  const req = body as ChatRequest;
  return (
    Array.isArray(req.messages) &&
    req.messages.every(
      (m) =>
        m &&
        typeof m === "object" &&
        (m.role === "user" || m.role === "assistant" || m.role === "system") &&
        typeof m.content === "string" &&
        m.content.trim().length > 0
    )
  );
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ChatRequest;

    if (!isValidChatRequest(body)) {
      return NextResponse.json(
        { error: { code: "INVALID_REQUEST", message: "Invalid chat request payload" } },
        { status: 400 }
      );
    }

    if (body.stream) {
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          try {
            for await (const text of streamChatResponse(body)) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ text })}\n\n`)
              );
            }
            controller.enqueue(encoder.encode("data: [DONE]\n\n"));
            controller.close();
          } catch (error) {
            const err = toErrorResponse(error);
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ error: { code: err.code, message: err.message } })}\n\n`
              )
            );
            controller.close();
          }
        },
      });

      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive",
        },
      });
    }

    const result = await generateChatResponse(body);
    return NextResponse.json(result);
  } catch (error) {
    const err = toErrorResponse(error);
    return NextResponse.json(
      { error: { code: err.code, message: err.message } },
      { status: err.status }
    );
  }
}
