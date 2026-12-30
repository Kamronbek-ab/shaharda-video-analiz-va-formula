# HUSS HUSS — The Only Secret in Town

65-second vertical Short (1080×1920, 30 fps), made with Three.js and rendered frame by frame.

In a town where everybody reads minds, Huss Huss is the only one whose head is just static. He throws the first surprise party in town history for Grandma's 80th, and ends up as the town's keeper of secrets.

- `lines.py`: the script (Callum narrates; George, Matilda and Callum shout "SURPRISE!")
- `tts.py`: voices every line with ElevenLabs (`vo/`)
- `assemble.py`: places the lines one after another → `narration.wav`, `words.js`, `js/lines.js`
- `js/world.js`: the street at sunset and at night, Grandma's party yard, props, mind-reading holograms and the TV-static cloud
- `js/story.js`: cast, scenes, light, camera moves and one-word subtitles
- `js/audio.js`: original music and sound effects (Web Audio)
- `node render.cjs video` → `surprise.mp4`; `node render.cjs stills 4 21.5 40` → `stills/`

Look: rounded toy-style characters with simple dot eyes, warm lit windows, street-lamp light pools, string lights; long, slow camera moves; small white subtitles.
