# In This Town, Everyone Had a Secret Button

A 70.5-second 3D animated YouTube Short (1080×1920, 30 fps, English), built in Three.js.

## Playing it
Serve the folder and open `index.html`:

```bash
python3 -m http.server 8000
```

The player has Play, Pause, Restart, Fullscreen, a timeline scrubber, a captions toggle, an MP3 narration upload, and WebM/MP4 export through MediaRecorder.

## Rendering the MP4
```bash
node render.cjs                 # writes secret_button.mp4
node render.cjs stills 5 30 61  # writes stills/s_T.jpg for checking frames
```

## Files
- `js/engine.js`: renderer, blocky character rigs, faces, poses, particles and camera.
- `js/world.js`: sets. These are the town, school with the gold car, grandpa's living room, police office, bedroom, the infinite waiting room with its crowd and giant screen, and the phone.
- `js/story.js`: 9 scenes and about 55 shots on one timeline, plus captions, comic FX words and the freeze frame.
- `js/audio.js`: procedural music and sound effects.
- `tts.py`, `assemble.py`, `words.py`: narration generation and word timings (`narration.mp3`, `words.js`).

Narration voices are ElevenLabs Liam (narrator), Bill (grandpa) and Will (Jake).
