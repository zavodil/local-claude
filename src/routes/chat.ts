import { query } from "@anthropic-ai/claude-agent-sdk";
import type { ChatCompletionRequest } from "../types/openai.ts";
import { convertRequest } from "../converters/request.ts";
import { convertResponse, convertError, type ClaudeResult } from "../converters/response.ts";

export async function handleChatCompletion(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as ChatCompletionRequest;

    // Validate request
    if (!body.messages || body.messages.length === 0) {
      return Response.json(convertError("messages is required"), { status: 400 });
    }

    // Convert OpenAI request to Claude format
    const claudeOptions = convertRequest(body);

    // Call Claude SDK
    const result = query({
      prompt: claudeOptions.prompt,
      options: {
        model: claudeOptions.model,
        systemPrompt: claudeOptions.systemPrompt,
        permissionMode: "bypassPermissions",
        allowDangerouslySkipPermissions: true,
        allowedTools: [], // Pure chat mode, no tools
      },
    });

    // Collect response
    let finalResult: ClaudeResult | null = null;

    for await (const message of result) {
      if (message.type === "result") {
        if (message.subtype === "success") {
          finalResult = {
            result: message.result,
            inputTokens: message.usage.input_tokens,
            outputTokens: message.usage.output_tokens,
          };
        } else {
          // Error result
          const errorMessage = "errors" in message ? message.errors.join(", ") : "Unknown error";
          return Response.json(convertError(errorMessage), { status: 500 });
        }
      }
    }

    if (!finalResult) {
      return Response.json(convertError("No response from Claude"), { status: 500 });
    }

    // Convert to OpenAI format
    const response = convertResponse(finalResult, body.model);
    return Response.json(response);
  } catch (error) {
    console.error("[Chat] Error:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    return Response.json(convertError(message), { status: 500 });
  }
}
