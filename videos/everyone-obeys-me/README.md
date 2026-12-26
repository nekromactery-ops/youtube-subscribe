# Everyone Obeys Me

A 10-minute 2D cartoon about Nekro, 15, broke and ignored, whose left eye makes anyone obey him. Orders cannot be taken back, and every use makes the eye harder to control. The viewer gets A or B choices along the way.

Everything is generated from code: characters, backgrounds, music and sound effects. English voices and word-by-word English subtitles.

| File | What it does |
| --- | --- |
| `story1.js`, `story2.js`, `story3.js` | Script, staging, camera cuts and sound cues for every shot |
| `engine.js`, `render.js` | Cutting about once a second, animation, lip sync, changing expressions, subtitles, frame rendering |
| `rig.js`, `crowd.js` | 13 main characters and 15 background people |
| `sets.js`, `sets2.js`, `details.js`, `live.js` | Backgrounds, small details, things that move by themselves |
| `props.js`, `inserts.js`, `fx.js` | Props, full-screen cutaways, choice screens, glow and colour |
| `voice.py`, `audio.py` | Voice acting, music, sound effects, mix |
| `extras.js`, `thumbnail.js` | English `.srt` and YouTube thumbnail |
| `thumbnail2.js` | Clickbait thumbnail `out/thumbnail_clickbait.png` |
| `thumbnail3.js` | Thumbnail in the look of the video `out/thumbnail_love.png` |

## Rebuild

`VOICE_DIR=/path/to/models bash build.sh`. The result goes to `out/`.

`VOICE_DIR` holds these downloads from GitHub releases:

- `k2-fsa/sherpa-onnx`, tag `tts-models`: `sherpa-onnx-supertonic-3-tts-int8-2026-05-11` (most voices; model licence OpenRAIL-M)
- `k2-fsa/sherpa-onnx`, tag `asr-models`: `sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8` (word timings)
- `thewh1teagle/kokoro-onnx`, tag `model-files-v1.0`: `kokoro-v1.0.onnx`, `voices-v1.0.bin` (three voices; Apache 2.0)

To look at shots without a full render: `node render.js sheet 0 5 sheet.jpg`.
