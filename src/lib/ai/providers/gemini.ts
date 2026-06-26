import { GoogleGenerativeAI } from "@google/generative-ai";
import { AIServiceError, getAIConfig } from "@/lib/ai/config";
import { JARVIS_SYSTEM_PROMPT } from "@/lib/ai/prompts";
import type {
  AIProviderAdapter,
  ChatGenerateParams,
  PlannerGenerateParams,
} from "@/lib/ai/providers/types";
import type { ChatMessage } from "@/types/ai";

function toGeminiHistory(messages: Pick<ChatMessage, "role" | "content">[]) {
  return messages
    .filter((m) => m.role !== "system")
    .slice(0, -1)
    .map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: message.content }],
    }));
}

function getLatestUserMessage(messages: Pick<ChatMessage, "role" | "content">[]) {
  const latest = messages.at(-1);
  if (!latest || latest.role !== "user") {
    throw new AIServiceError("Last message must be from the user", "INVALID_REQUEST");
  }
  return latest.content;
}

export function createGeminiProvider(): AIProviderAdapter {
  const config = getAIConfig();
  const apiKey = config.gemini.apiKey;

  if (!apiKey) {
    throw new AIServiceError("GEMINI_API_KEY is not configured", "AI_CONFIG_ERROR");
  }

  const client = new GoogleGenerativeAI(apiKey);

  const getModel = (systemPrompt = JARVIS_SYSTEM_PROMPT) =>
    client.getGenerativeModel({
      model: config.gemini.model,
      systemInstruction: systemPrompt,
    });

  return {
    name: "gemini",

    async generateChat({ messages, systemPrompt }: ChatGenerateParams): Promise<string> {
      try {
        const model = getModel(systemPrompt);
        const history = toGeminiHistory(messages);
        const chat = model.startChat({ history });
        const result = await chat.sendMessage(getLatestUserMessage(messages));
        return result.response.text();
      } catch (error) {
        throw new AIServiceError(
          error instanceof Error ? error.message : "Gemini chat request failed",
          "GEMINI_ERROR"
        );
      }
    },

    async *streamChat({ messages, systemPrompt }: ChatGenerateParams) {
      try {
        const model = getModel(systemPrompt);
        const history = toGeminiHistory(messages);
        const chat = model.startChat({ history });
        const result = await chat.sendMessageStream(getLatestUserMessage(messages));

        for await (const chunk of result.stream) {
          const text = chunk.text();
          if (text) yield text;
        }
      } catch (error) {
        throw new AIServiceError(
          error instanceof Error ? error.message : "Gemini stream request failed",
          "GEMINI_ERROR"
        );
      }
    },

    async generatePlanner({ prompt }: PlannerGenerateParams): Promise<string> {
      try {
        const model = getModel();
        const result = await model.generateContent(prompt);
        return result.response.text();
      } catch (error) {
        throw new AIServiceError(
          error instanceof Error ? error.message : "Gemini planner request failed",
          "GEMINI_ERROR"
        );
      }
    },
  };
}
