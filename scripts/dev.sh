#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PORT="${PORT:-4000}"
HOST="${HOST:-127.0.0.1}"
LIVE_RELOAD_PORT="${LIVE_RELOAD_PORT:-35729}"

# Never stop another preview or an unrelated listener.
python3 - "$HOST" "$PORT" "$LIVE_RELOAD_PORT" <<'PYTHON'
import socket
import sys

host, port, reload_port = sys.argv[1:]
if not all(s.isdigit() and 0 < int(s) < 65536 for s in (port, reload_port)):
    sys.exit("Choose ports between 1 and 65535.")
if int(port) == int(reload_port):
    sys.exit("Set PORT and LIVE_RELOAD_PORT to different ports.")
for name, value in (("PORT", port), ("LIVE_RELOAD_PORT", reload_port)):
    try:
        family, kind, proto, _, address = socket.getaddrinfo(host, int(value), type=socket.SOCK_STREAM)[0]
        with socket.socket(family, kind, proto) as probe:
            probe.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            probe.bind(address)
    except OSError as err:
        sys.exit(f"Cannot bind {host}:{value} ({err}). Set a different {name}.")
PYTHON

export JEKYLL_ENV=development
source "$ROOT_DIR/scripts/ruby-env.sh"

echo "Starting Jekyll at http://$HOST:$PORT"
exec "$RUBY_BIN" -S bundle exec ruby -r ./scripts/preview-ranges.rb -S jekyll serve \
  --host "$HOST" \
  --port "$PORT" \
  --livereload \
  --livereload-port "$LIVE_RELOAD_PORT" \
  --future
