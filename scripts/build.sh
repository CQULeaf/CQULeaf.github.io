#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

source "$ROOT_DIR/scripts/ruby-env.sh"

"$RUBY_BIN" -S bundle exec jekyll build "$@"

# Run against the generated pages, including custom output directories.
destination="_site"
while (( $# )); do
  case "$1" in
    --destination|-d) shift; destination="$1" ;;
    --destination=*) destination="${1#*=}" ;;
  esac
  shift
done
python3 scripts/check-site-links.py "$destination"
