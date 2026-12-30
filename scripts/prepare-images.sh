#!/usr/bin/env bash
# Generate web-sized copies only. Originals, post content and videos stay intact.
set -euo pipefail
cd "$(dirname "$0")/.."
for tool in ffprobe ffmpeg; do command -v "$tool" >/dev/null; done
destination=assets/responsive
mkdir -p "$destination"
manifest="$(mktemp)"
trap 'rm -f "$manifest"' EXIT

render_image() {
  local file=$1 quality=$2 source_width source_height base width output srcset=""
  shift 2
  IFS=x read -r source_width source_height < <(ffprobe -v error -select_streams v:0 \
    -show_entries stream=width,height -of csv=s=x:p=0 "$file")
  base="${file##*/}"
  base="${base%.*}"
  for width in "$@"; do
    if (( width > source_width )); then width=$source_width; fi
    output="$destination/${base// /-}-$width.webp"
    ffmpeg -nostdin -loglevel error -y -filter_threads 1 -i "$file" -vf "scale=$width:-1:flags=lanczos" \
      -frames:v 1 -c:v libwebp -compression_level 6 -quality "$quality" -map_metadata -1 "$output"
    srcset+="${srcset:+, }/$output ${width}w"
    if (( width == source_width )); then break; fi
  done
  printf '"/%s":\n  width: %s\n  height: %s\n  srcset: "%s"\n' \
    "$file" "$source_width" "$source_height" "$srcset" >> "$manifest"
}

export LC_ALL=C
render_image assets/img/Avatar.jpg 88 100 200
for logo in assets/img/project-logos/*.png; do render_image "$logo" 86 192 384; done
for cover in assets/img/big-imgs/*.jpg; do render_image "$cover" 82 800 1280 1920; done
cp "$manifest" _data/responsive.yml
