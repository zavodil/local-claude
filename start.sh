#!/bin/bash

# Local Claude API Server startup script

VERBOSE=0
PORT=8317
WATCH=0

usage() {
    echo "Usage: $0 [OPTIONS]"
    echo ""
    echo "Options:"
    echo "  -v, --verbose    Enable verbose logging (show full request/response bodies)"
    echo "  -w, --watch      Auto-reload when src/ files change"
    echo "  -p, --port PORT  Set server port (default: 8317)"
    echo "  -h, --help       Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0                  # Start server on port 8317"
    echo "  $0 -v               # Start with verbose logging"
    echo "  $0 -w               # Start with auto-reload"
    echo "  $0 -v -w -p 3000    # Verbose + watch mode on port 3000"
}

while [[ $# -gt 0 ]]; do
    case $1 in
        -v|--verbose)
            VERBOSE=1
            shift
            ;;
        -w|--watch)
            WATCH=1
            shift
            ;;
        -p|--port)
            PORT="$2"
            shift 2
            ;;
        -h|--help)
            usage
            exit 0
            ;;
        *)
            echo "Unknown option: $1"
            usage
            exit 1
            ;;
    esac
done

export VERBOSE
export PORT

if [[ $WATCH -eq 1 ]]; then
    exec bun --watch run src/index.ts
else
    exec bun run src/index.ts
fi
