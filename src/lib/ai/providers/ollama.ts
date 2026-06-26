import { AIServiceError } from "@/lib/ai/config";
import type { AIProviderAdapter } from "@/lib/ai/providers/types";

function notImplemented(): never {
  throw new AIServiceError("Ollama provider is not implemented yet", "PROVIDER_NOT_IMPLEMENTED");
}

export function createOllamaProvider(): AIProviderAdapter {
  return {
    name: "ollama",
    generateChat: async () => notImplemented(),
    streamChat: async function* () {
      notImplemented();
    },
    generatePlanner: async () => notImplemented(),
  };
}
