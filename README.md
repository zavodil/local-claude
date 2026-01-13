# Local Claude API Server

A lightweight, TypeScript-based OpenAI-compatible API server that proxies requests through Claude Code SDK using your Claude Max subscription.

## Features

- **OpenAI-compatible API** - Drop-in replacement for OpenAI endpoints
- **Claude Max integration** - Uses your existing subscription via Claude Agent SDK
- **TypeScript** - Fully typed for easy customization
- **Lightweight** - Built on Bun with zero external HTTP dependencies
- **Optional auth** - Bearer token authentication support
- **Verbose logging** - Debug mode for request/response inspection
- **Hot reload** - Watch mode for development

## Prerequisites

- [Bun](https://bun.sh) runtime
- Active Claude Max subscription
- **Claude Code CLI installed and authenticated locally**

### Claude Code Authentication (Required)

This server uses the Claude Agent SDK which requires you to be logged into Claude Code locally. The SDK uses your local OAuth session — **no Anthropic API key is needed**.

1. Install Claude Code CLI:
   ```bash
   npm install -g @anthropic-ai/claude-code
   ```

2. Login to your Claude account:
   ```bash
   claude
   ```
   This opens a browser for OAuth authentication. After login, your session is stored locally in `~/.claude/`.

3. Verify it works:
   ```bash
   claude -p "Say hello"
   ```

Once authenticated, the server will use your Claude Max subscription automatically.

## Installation

```bash
git clone <repo>
cd local-claude
bun install
```

## Quick Start

```bash
# Start the server
./start.sh

# Or with npm scripts
bun run start
```

Server runs on `http://localhost:8317` by default.

## Configuration

Copy the example environment file:

```bash
cp .env.example .env
```

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `8317` | Server port |
| `VERBOSE` | `false` | Enable detailed request/response logging |
| `API_KEY` | - | Optional local Bearer token to protect endpoints |

### Endpoint Protection (Optional)

> **Important:** `API_KEY` is **NOT** an Anthropic API key. It's a local password you set to protect your server endpoints from unauthorized access.

If you expose this server on a network, you can set `API_KEY` in `.env` to require authentication:

```env
# .env
API_KEY=my-secret-password-123
```

Then all `/v1/*` endpoints require the Bearer token:

```bash
curl -H "Authorization: Bearer my-secret-password-123" \
  http://localhost:8317/v1/models
```

| API_KEY set? | Behavior |
|--------------|----------|
| No | All requests allowed (default) |
| Yes | `/v1/*` requires `Authorization: Bearer <your-key>` |
| Yes | `/health` always accessible (no auth) |

This is useful when running the server on a shared machine or exposing it beyond localhost.

## Usage

### Start Script Options

```bash
./start.sh [OPTIONS]

Options:
  -v, --verbose    Enable verbose logging
  -w, --watch      Auto-reload on file changes
  -p, --port PORT  Set server port (default: 8317)
  -h, --help       Show help message

Examples:
  ./start.sh                  # Basic start
  ./start.sh -v               # With verbose logging
  ./start.sh -w               # With hot reload
  ./start.sh -v -w -p 3000    # All options combined
```

### NPM Scripts

```bash
bun run start      # Start server
bun run dev        # Start with hot reload
bun run typecheck  # Run TypeScript checks
```

## API Endpoints

### POST /v1/chat/completions

OpenAI-compatible chat completions endpoint.

**Request:**
```bash
# Without endpoint protection (API_KEY not set):
curl -X POST http://localhost:8317/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "claude-sonnet-4-5-20250929",
    "messages": [
      {"role": "system", "content": "You are a helpful assistant."},
      {"role": "user", "content": "Hello!"}
    ]
  }'

# With endpoint protection (API_KEY=mysecret in .env):
curl -X POST http://localhost:8317/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer mysecret" \
  -d '{"model": "claude-sonnet-4-5-20250929", "messages": [...]}'
```

**Response:**
```json
{
  "id": "chatcmpl-abc123",
  "object": "chat.completion",
  "created": 1700000000,
  "model": "claude-sonnet-4-5-20250929",
  "choices": [{
    "index": 0,
    "message": {
      "role": "assistant",
      "content": "Hello! How can I help you today?"
    },
    "finish_reason": "stop"
  }],
  "usage": {
    "prompt_tokens": 20,
    "completion_tokens": 10,
    "total_tokens": 30
  }
}
```

### GET /v1/models

List available models.

```bash
curl http://localhost:8317/v1/models
```

### GET /health

Health check endpoint (no auth required).

```bash
curl http://localhost:8317/health
```

## Available Models

| Model ID | Description |
|----------|-------------|
| `claude-sonnet-4-5-20250929` | Claude Sonnet 4.5 |
| `claude-opus-4-5-20250729` | Claude Opus 4.5 |
| `claude-haiku-4-5-20250729` | Claude Haiku 4.5 |

**Model Aliases:**
- `gpt-4`, `gpt-4o`, `gpt-4-turbo` → `claude-sonnet-4-5-20250929`
- `gpt-3.5-turbo` → `claude-haiku-4-5-20250729`

## Project Structure

```
local-claude/
├── src/
│   ├── index.ts           # HTTP server entry point
│   ├── routes/
│   │   └── chat.ts        # Chat completions handler
│   ├── converters/
│   │   ├── request.ts     # OpenAI → Claude conversion
│   │   └── response.ts    # Claude → OpenAI conversion
│   └── types/
│       └── openai.ts      # TypeScript type definitions
├── start.sh               # Startup script with CLI options
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

## Development

### Adding New Endpoints

1. Create a handler in `src/routes/`
2. Add the route in `src/index.ts`
3. Update types in `src/types/` if needed

### Modifying Model Mapping

Edit `MODEL_MAP` in `src/converters/request.ts`:

```typescript
const MODEL_MAP: Record<string, string> = {
  "your-alias": "claude-sonnet-4-5-20250929",
  // ...
};
```

## License

MIT
