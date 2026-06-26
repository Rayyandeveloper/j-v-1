import {
  AIConfigError,
  AIServiceError,
  assertProviderConfigured,
  getAIConfig,
} from "@/lib/ai/config";
import { buildPlannerPrompt, JARVIS_SYSTEM_PROMPT } from "@/lib/ai/prompts";
import { createGeminiProvider } from "@/lib/ai/providers/gemini";
import { createOllamaProvider } from "@/lib/ai/providers/ollama";
import { createOpenAIProvider } from "@/lib/ai/providers/openai";
import type { AIProviderAdapter } from "@/lib/ai/providers/types";
import type {
  AIProviderName,
  ChatMessage,
  ChatRequest,
  ChatResponse,
  PlannerRequest,
  PlannerResponse,
} from "@/types/ai";
import { generateId } from "@/lib/id";

function resolveProvider(name?: AIProviderName): AIProviderName {
  return name ?? getAIConfig().defaultProvider;
}

export function getProviderAdapter(provider?: AIProviderName): AIProviderAdapter {
  const resolved = resolveProvider(provider);
  assertProviderConfigured(resolved);

  switch (resolved) {
    case "gemini":
      return createGeminiProvider();
    case "openai":
      return createOpenAIProvider();
    case "ollama":
      return createOllamaProvider();
    default:
      throw new AIServiceError(`Unknown provider: ${resolved}`, "UNKNOWN_PROVIDER");
  }
}

export async function generateChatResponse(request: ChatRequest): Promise<ChatResponse> {
  const provider = resolveProvider(request.provider);
  const adapter = getProviderAdapter(provider);

  const content = await adapter.generateChat({
    messages: request.messages,
    systemPrompt: JARVIS_SYSTEM_PROMPT,
  });

  return {
    message: {
      id: generateId(),
      role: "assistant",
      content,
      createdAt: new Date().toISOString(),
    },
    provider,
  };
}

export async function* streamChatResponse(
  request: ChatRequest
): AsyncGenerator<string, void, unknown> {
  const provider = resolveProvider(request.provider);
  const adapter = getProviderAdapter(provider);

  yield* adapter.streamChat({
    messages: request.messages,
    systemPrompt: JARVIS_SYSTEM_PROMPT,
  });
}

export async function generatePlannerResponse(
  request: PlannerRequest
): Promise<PlannerResponse> {
  const provider = resolveProvider(request.provider);
  const adapter = getProviderAdapter(provider);
  const prompt = buildPlannerPrompt(request.type, request.prompt, request.context);
  const content = await adapter.generatePlanner({ prompt });

  return {
    type: request.type,
    content,
    provider,
    generatedAt: new Date().toISOString(),
  };
}

export function toErrorResponse(error: unknown): { code: string; message: string; status: number } {
  if (error instanceof AIConfigError) {
    return { code: error.code, message: error.message, status: 500 };
  }

  if (error instanceof AIServiceError) {
    const status = error.code === "INVALID_REQUEST" ? 400 : 502;
    return { code: error.code, message: error.message, status };
  }

  if (error instanceof Error) {
    return { code: "AI_ERROR", message: error.message, status: 500 };
  }

  return { code: "AI_ERROR", message: "An unexpected error occurred", status: 500 };
}

export type { ChatMessage };
