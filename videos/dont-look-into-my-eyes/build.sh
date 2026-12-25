#!/usr/bin/env bash
# Rebuilds the video. Needs node, ffmpeg and python with kokoro-onnx, soundfile, scipy.
# KOKORO_DIR must hold kokoro-v1.0.onnx and voices-v1.0.bin from
# https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
set -euo pipefail; cd "$(dirname "$0")"; : "${KOKORO_DIR:?set KOKORO_DIR}"; PY="${PYTHON:-python3}"; P="${PARTS:-3}"
mkdir -p build/voice out; [ -d node_modules ] || npm i
node export_lines.js; "$PY" voice.py; "$PY" audio.py; node extras.js
ffmpeg -y -loglevel error -i build/mix.wav -af "acompressor=threshold=-18dB:ratio=2:attack=8:release=160,loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 build/final.wav
for ((k=0;k<P;k++)); do node render.js video $k $P & done; wait
for ((k=0;k<P;k++)); do echo "file 'part_$k.mp4'"; done > build/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i build/list.txt -i build/final.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart out/dont_look_into_my_eyes.mp4
