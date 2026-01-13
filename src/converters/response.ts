import type { ChatCompletionResponse, ChatCompletionUsage } from "../types/openai.ts";

function generateId(): string {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  for (let i = 0; i < 24; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `chatcmpl-${result}`;
}

export interface ClaudeResult {
  result: string;
  inputTokens: number;
  outputTokens: number;
}

export function convertResponse(
  claudeResult: ClaudeResult,
  requestedModel: string
): ChatCompletionResponse {
  const usage: ChatCompletionUsage = {
    prompt_tokens: claudeResult.inputTokens,
    completion_tokens: claudeResult.outputTokens,
    total_tokens: claudeResult.inputTokens + claudeResult.outputTokens,
  };

  return {
    id: generateId(),
    object: "chat.completion",
    created: Math.floor(Date.now() / 1000),
    model: requestedModel,
    choices: [
      {
        index: 0,
        message: {
          role: "assistant",
          content: claudeResult.result,
        },
        finish_reason: "stop",
      },
    ],
    usage,
  };
}

export function convertError(message: string): { error: { message: string; type: string; code: string | null } } {
  return {
    error: {
      message,
      type: "api_error",
      code: null,
    },
  };
}
