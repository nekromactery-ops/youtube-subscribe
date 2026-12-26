#!/usr/bin/env bash
# Rebuilds the video. Needs node, ffmpeg and python with sherpa-onnx, kokoro-onnx, soundfile, scipy.
# VOICE_DIR must hold the unpacked model folders and files (see README).
set -euo pipefail; cd "$(dirname "$0")"; : "${VOICE_DIR:?set VOICE_DIR}"; PY="${PYTHON:-python3}"; P="${PARTS:-4}"
mkdir -p build/voice out; [ -d node_modules ] || npm ci
node export_lines.js
for ((k=0;k<P;k++)); do "$PY" voice.py $k $P & done; wait
"$PY" voice.py; "$PY" audio.py; node extras.js; node thumbnail.js
ffmpeg -y -loglevel error -i build/mix.wav -af "acompressor=threshold=-18dB:ratio=2:attack=8:release=160,loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 build/final.wav
for ((k=0;k<P;k++)); do node render.js video $k $P & done; wait
for ((k=0;k<P;k++)); do echo "file 'part_$k.mp4'"; done > build/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i build/list.txt -i build/final.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart out/everyone_obeys_me.mp4
