# In This Town, Everyone Had Three Lives

A 64.5 s vertical 3D Short (1080×1920, 30 fps). Everything is built in code with Three.js: the blocky characters, the four sets, 53 shots on a fixed timeline, the pixel hearts, the subtitles and the music and sound effects.

## Running the player
The player has to be served over HTTP; opening the file directly does not work, because it uses ES modules.

```bash
cd projects/lives
python3 -m http.server 8000
```
Then open http://localhost:8000/.

The player has these controls:
- Play, pause, restart, fullscreen, a timeline scrubber and the current time.
- Separate volume sliders for narration, music and sound effects.
- Narration upload. A built-in narration is included, and you can upload your own MP3 (for example from ElevenLabs). The **Offset** slider shifts it in time.
- **Browser voice preview**, which reads the lines with the browser's speech synthesis.
- A subtitles toggle.
- **Export video**. It records the frame, subtitles and mixed audio with `canvas.captureStream` and `MediaRecorder`, in real time. It saves MP4 where the browser can encode it and WebM otherwise.

## Frame-exact MP4 (FFmpeg)
```bash
node render.cjs video      # -> silent.mp4 + music.wav + sfx.wav -> mix.wav -> three_lives.mp4
node render.cjs stills 3.5 23.5 60.8   # single frames in stills/
./sheet.sh sheet.jpg 3.5 23.5 60.8     # contact sheet of those stills
```
This needs Node with `playwright` and Chromium, plus `ffmpeg`.

`render.cjs` loads `index.html?render` and calls `renderFrame(t)` once per frame. It gets the music and SFX from the same Web Audio code through `OfflineAudioContext`. It then ducks the music under the voice and mixes everything to −14 LUFS.

## Files
| file | what it does |
|---|---|
| `js/engine.js` | renderer, shadows, the blocky character rig (animated head, torso, arms, legs, eyebrows, blinking, faces), pixel hearts with programmatically drawn counters, particle pool |
| `js/world.js` | day town (traffic, tower, trampoline, shops), school hallway, night street and abandoned house with a trapdoor, underground heart lab (glass tanks, tubes, collector machine, live monitor) |
| `js/story.js` | cast, the 8 scenes / 53 shots, captions (1–3 words, yellow and red highlights), comic sound words, freeze frame |
| `js/audio.js` | original music and SFX synthesised with the Web Audio API |
| `words.js` | word timings of the narration, used for the subtitles |
| `narration.mp3` / `narration.wav` | the narration (ElevenLabs: Liam narrates, Adam is the officer), placed sentence by sentence on the timeline |
| `seg*.mp3`, `seg*.json` | raw ElevenLabs takes and their character timestamps |
| `lib/` | three.js r170 and the Montserrat Black font, so the project works offline |
