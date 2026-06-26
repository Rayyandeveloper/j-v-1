export type AIProviderName = "gemini" | "openai" | "ollama";

export type ChatRole = "user" | "assistant" | "system";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string;
};

export type ChatRequest = {
  messages: Pick<ChatMessage, "role" | "content">[];
  stream?: boolean;
  provider?: AIProviderName;
};

export type ChatResponse = {
  message: ChatMessage;
  provider: AIProviderName;
};

export type PlannerType =
  | "learning-roadmap"
  | "project-plan"
  | "goal-breakdown"
  | "weekly-action-plan";

export type PlannerRequest = {
  type: PlannerType;
  prompt: string;
  context?: Record<string, string>;
  provider?: AIProviderName;
};

export type PlannerResponse = {
  type: PlannerType;
  content: string;
  provider: AIProviderName;
  generatedAt: string;
};

export type AIErrorResponse = {
  error: {
    code: string;
    message: string;
  };
};

export type StreamChunk = {
  text: string;
  done?: boolean;
};

export type ChatHistoryState = {
  messages: ChatMessage[];
  updatedAt: string;
};
