import { AIServiceError } from "@/lib/ai/config";
import type { AIProviderAdapter } from "@/lib/ai/providers/types";

function notImplemented(): never {
  throw new AIServiceError("OpenAI provider is not implemented yet", "PROVIDER_NOT_IMPLEMENTED");
}

export function createOpenAIProvider(): AIProviderAdapter {
  return {
    name: "openai",
    generateChat: async () => notImplemented(),
    streamChat: async function* () {
      notImplemented();
    },
    generatePlanner: async () => notImplemented(),
  };
}
