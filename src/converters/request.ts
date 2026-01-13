import type { ChatCompletionRequest, ChatMessage } from "../types/openai.ts";

// Model mapping: OpenAI-style names to Claude models
const MODEL_MAP: Record<string, string> = {
  // Direct Claude models
  "claude-sonnet-4-5-20250929": "claude-sonnet-4-5-20250929",
  "claude-opus-4-5-20250729": "claude-opus-4-5-20250729",
  "claude-haiku-4-5-20250729": "claude-haiku-4-5-20250729",
  // Aliases
  "claude-sonnet": "claude-sonnet-4-5-20250929",
  "claude-opus": "claude-opus-4-5-20250729",
  "claude-haiku": "claude-haiku-4-5-20250729",
  // OpenAI model fallbacks
  "gpt-4": "claude-sonnet-4-5-20250929",
  "gpt-4o": "claude-sonnet-4-5-20250929",
  "gpt-4-turbo": "claude-sonnet-4-5-20250929",
  "gpt-3.5-turbo": "claude-haiku-4-5-20250729",
};

const DEFAULT_MODEL = "claude-sonnet-4-5-20250929";

export function mapModel(requestedModel: string): string {
  return MODEL_MAP[requestedModel] ?? DEFAULT_MODEL;
}

export function messagesToPrompt(messages: ChatMessage[]): string {
  const parts: string[] = [];

  for (const msg of messages) {
    switch (msg.role) {
      case "system":
        parts.push(`[System]: ${msg.content}`);
        break;
      case "user":
        parts.push(`[User]: ${msg.content}`);
        break;
      case "assistant":
        parts.push(`[Assistant]: ${msg.content}`);
        break;
    }
  }

  return parts.join("\n\n");
}

export function extractSystemPrompt(messages: ChatMessage[]): string | undefined {
  const systemMessages = messages.filter((m) => m.role === "system");
  if (systemMessages.length === 0) return undefined;
  return systemMessages.map((m) => m.content).join("\n\n");
}

export function extractUserMessages(messages: ChatMessage[]): ChatMessage[] {
  return messages.filter((m) => m.role !== "system");
}

export interface ClaudeRequestOptions {
  model: string;
  prompt: string;
  systemPrompt?: string;
}

export function convertRequest(request: ChatCompletionRequest): ClaudeRequestOptions {
  const model = mapModel(request.model);
  const systemPrompt = extractSystemPrompt(request.messages);
  const userMessages = extractUserMessages(request.messages);
  const prompt = messagesToPrompt(userMessages);

  return {
    model,
    prompt,
    systemPrompt,
  };
}
