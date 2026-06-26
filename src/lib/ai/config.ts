import type { AIProviderName } from "@/types/ai";

export type AIConfig = {
  defaultProvider: AIProviderName;
  gemini: {
    apiKey: string | undefined;
    model: string;
  };
  openai: {
    apiKey: string | undefined;
    model: string;
  };
  ollama: {
    baseUrl: string;
    model: string;
  };
};

export function getAIConfig(): AIConfig {
  return {
    defaultProvider: (process.env.AI_DEFAULT_PROVIDER as AIProviderName) ?? "gemini",
    gemini: {
      apiKey: process.env.GEMINI_API_KEY,
      model: process.env.GEMINI_MODEL ?? "gemini-2.0-flash",
    },
    openai: {
      apiKey: process.env.OPENAI_API_KEY,
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
    },
    ollama: {
      baseUrl: process.env.OLLAMA_BASE_URL ?? "http://localhost:11434",
      model: process.env.OLLAMA_MODEL ?? "llama3.2",
    },
  };
}

export function assertProviderConfigured(provider: AIProviderName): void {
  const config = getAIConfig();

  switch (provider) {
    case "gemini":
      if (!config.gemini.apiKey) {
        throw new AIConfigError("GEMINI_API_KEY is not configured");
      }
      break;
    case "openai":
      if (!config.openai.apiKey) {
        throw new AIConfigError("OPENAI_API_KEY is not configured");
      }
      break;
    case "ollama":
      if (!config.ollama.baseUrl) {
        throw new AIConfigError("OLLAMA_BASE_URL is not configured");
      }
      break;
  }
}

export class AIConfigError extends Error {
  code = "AI_CONFIG_ERROR";

  constructor(message: string) {
    super(message);
    this.name = "AIConfigError";
  }
}

export class AIServiceError extends Error {
  code: string;

  constructor(message: string, code = "AI_SERVICE_ERROR") {
    super(message);
    this.name = "AIServiceError";
    this.code = code;
  }
}
