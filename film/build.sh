#!/bin/sh
# One command: picture + track ("Brand New Beginning", Oman, Epidemic Sound) + foley → kpmg-tech-stack.mp4 (−14 LUFS)
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$(cd "$HERE/../.." && pwd)}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
PY="$LIB/.venv/bin/python"; [ -x "$PY" ] || PY="$LIB/.venv/Scripts/python.exe"
cd "$LIB"
node core/render/events.mjs "$HERE"
node core/render/readcheck.mjs "$HERE" --step 0.08
"$PY" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 24 --workers 3 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/kpmg-tech-stack.mp4" 24 0
ffmpeg -v error -sseof -0.2 -i "$HERE/kpmg-tech-stack.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg" -y
