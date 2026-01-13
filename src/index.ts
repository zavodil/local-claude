import { handleChatCompletion } from "./routes/chat.ts";

const PORT = Number(process.env.PORT) || 8317;
const VERBOSE = process.env.VERBOSE === "1" || process.env.VERBOSE === "true";

function log(message: string, data?: unknown) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${message}`);
  if (VERBOSE && data !== undefined) {
    console.log(JSON.stringify(data, null, 2));
  }
}

const server = Bun.serve({
  port: PORT,
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;
    const startTime = Date.now();

    // CORS headers
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    };

    // Handle preflight
    if (method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    // Route: POST /v1/chat/completions
    if (method === "POST" && path === "/v1/chat/completions") {
      // Clone request for logging (body can only be read once)
      const clonedRequest = request.clone();

      if (VERBOSE) {
        try {
          const body = await clonedRequest.json();
          log(`--> ${method} ${path}`, body);
        } catch {
          log(`--> ${method} ${path} (failed to parse body)`);
        }
      } else {
        log(`--> ${method} ${path}`);
      }

      const response = await handleChatCompletion(request);
      const duration = Date.now() - startTime;

      // Clone response for logging
      const clonedResponse = response.clone();

      if (VERBOSE) {
        try {
          const responseBody = await clonedResponse.json();
          log(`<-- ${response.status} (${duration}ms)`, responseBody);
        } catch {
          log(`<-- ${response.status} (${duration}ms)`);
        }
      } else {
        log(`<-- ${response.status} (${duration}ms)`);
      }

      // Add CORS headers to response
      const headers = new Headers(response.headers);
      for (const [key, value] of Object.entries(corsHeaders)) {
        headers.set(key, value);
      }
      return new Response(response.body, {
        status: response.status,
        headers,
      });
    }

    // Route: GET /v1/models (list available models)
    if (method === "GET" && path === "/v1/models") {
      log(`--> ${method} ${path}`);
      return Response.json(
        {
          object: "list",
          data: [
            {
              id: "claude-sonnet-4-5-20250929",
              object: "model",
              created: 1700000000,
              owned_by: "anthropic",
            },
            {
              id: "claude-opus-4-5-20250729",
              object: "model",
              created: 1700000000,
              owned_by: "anthropic",
            },
            {
              id: "claude-haiku-4-5-20250729",
              object: "model",
              created: 1700000000,
              owned_by: "anthropic",
            },
          ],
        },
        { headers: corsHeaders }
      );
    }

    // Health check
    if (method === "GET" && (path === "/" || path === "/health")) {
      log(`--> ${method} ${path}`);
      return Response.json({ status: "ok", port: PORT }, { headers: corsHeaders });
    }

    // Not found
    log(`--> ${method} ${path} (404)`);
    return Response.json(
      { error: { message: "Not found", type: "invalid_request_error", code: null } },
      { status: 404, headers: corsHeaders }
    );
  },
});

const verboseStatus = VERBOSE ? "ON" : "OFF";
console.log(`
╔════════════════════════════════════════════════════════════╗
║  Local Claude API Server                                   ║
║  OpenAI-compatible API on http://localhost:${PORT}           ║
╠════════════════════════════════════════════════════════════╣
║  Endpoints:                                                ║
║    POST /v1/chat/completions - Chat completions            ║
║    GET  /v1/models           - List models                 ║
║    GET  /health              - Health check                ║
╠════════════════════════════════════════════════════════════╣
║  Verbose logging: ${verboseStatus.padEnd(38)}║
╚════════════════════════════════════════════════════════════╝
`);

export default server;
