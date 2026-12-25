# Don't Look Into My Eyes

A 10-minute 2D cartoon about Nekro, 15, who wishes for every girl to fall for him and has seven days to undo it.

Everything is generated from code: vector characters, backgrounds, music and sound effects. Voices use Kokoro TTS (Apache 2.0).

| File | What it does |
| --- | --- |
| `story1.js`, `story2.js` | Script, staging and camera for every shot |
| `rig.js`, `sets.js`, `props.js`, `crowd.js` | Characters, backgrounds, props |
| `details.js` | Small set dressing, extra corridors, science lab, street, second cafeteria corner |
| `live.js` | Things that move by themselves: bees, birds, cats, traffic, steam, dust, lights |
| `fx.js` | Screen effects: glow, rim light, reflections, depth of field, colour grade |
| `engine.js`, `render.js` | Animation, lip sync, subtitles, frame rendering |
| `voice.py`, `audio.py` | Voice acting, music, sound effects, mix |
| `extras.js` | English `.srt` and thumbnail |
| `thumbnail.js` | YouTube thumbnail `out/thumbnail_love.png` |

Rebuild with `KOKORO_DIR=/path/to/models bash build.sh`. The result goes to `out/`.
