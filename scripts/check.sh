#!/usr/bin/env bash
# Build once, then exercise the files GitHub Pages will serve.
set -euo pipefail
cd "$(dirname "$0")/.."
python3 scripts/asset-versions.py
JEKYLL_ENV=production bash scripts/build.sh --strict_front_matter
python3 scripts/check-math-posts.py
bash scripts/check-readtime.sh --built
for source in _site/assets/js/*.js _site/assets/vendor/*.js; do
  node --check "$source"
done
for test in scripts/check-*.cjs; do
  node "$test"
done
echo 'All site checks passed.'
