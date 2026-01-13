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
- Claude Code CLI authenticated (`claude` command should work)
- Active Claude Max subscription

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
| `API_KEY` | - | Optional Bearer token for authentication |

### Authentication

If `API_KEY` is set in `.env`, all `/v1/*` endpoints require authentication:

```bash
curl -H "Authorization: Bearer your-api-key" \
  http://localhost:8317/v1/models
```

The `/health` endpoint is always accessible without authentication.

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
curl -X POST http://localhost:8317/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-api-key" \
  -d '{
    "model": "claude-sonnet-4-5-20250929",
    "messages": [
      {"role": "system", "content": "You are a helpful assistant."},
      {"role": "user", "content": "Hello!"}
    ]
  }'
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
