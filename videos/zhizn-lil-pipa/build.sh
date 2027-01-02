#!/usr/bin/env bash
# Полная сборка. Нужны node, gcc (шейдеры), ffmpeg, fluidsynth + FluidR3_GM.sf2 и python с qwen-tts, faster-whisper, soundfile, scipy, mido.
# MODEL_RU: папка модели озвучки, WHISPER: папка faster-whisper-small (время каждого слова для губ и субтитров)
set -euo pipefail; cd "$(dirname "$0")"; PY="${PYTHON:-python3}"; P="${PARTS:-4}"
mkdir -p build/voice out; [ -d node_modules ] || npm i
bash shader/build.sh
[ -n "${NOVOICE:-}" ] || { "$PY" voice/design.py 3 tracy tracysoft jack; "$PY" voice/gen.py 1; }; "$PY" timeline.py --words; "$PY" audio.py; "$PY" srt.py; "$PY" descr.py; V=1 node thumbnail.js out/thumbnail.png; V=2 node thumbnail.js out/thumbnail_polovina.png; V=3 node thumbnail.js out/thumbnail_21_god.png; V=4 node thumbnail.js out/thumbnail_zamok.png; V=5 node thumbnail.js out/thumbnail_legenda.png
N=24; rm -f build/prog_*; seq 0 $((N-1)) | xargs -P "$P" -I{} node render.js video {} $N
if grep -L done build/prog_* | grep .; then echo 'эти части не дорисованы'; exit 1; fi
for ((k=0;k<N;k++)); do echo "file 'part_$k.mp4'"; done > build/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i build/list.txt -i build/mix.wav -af "aresample=192000,alimiter=limit=0.80:level=false:attack=2:release=60,aresample=48000" -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart out/zhizn_lil_pipa_hq.mp4
# лёгкая версия для телефона
ffmpeg -y -loglevel error -i out/zhizn_lil_pipa_hq.mp4 -vf hqdn3d=2:1.5:5:5 -c:v libx264 -preset medium -tune animation -crf 31 -g 96 -pix_fmt yuv420p -c:a copy -movflags +faststart out/zhizn_lil_pipa.mp4
