# HUSS HUSS — Episode 1: The House That Doesn't Exist

A 114.9-second 3D animated horror Short for YouTube. It is 1080×1920 at 30 fps, in English, and built in Three.js.

All people and objects use rounded geometry: every box in the rig and the sets has bevelled edges and smooth normals (`roundedBox` in `js/engine.js`, controlled by `ROUND`).

## Playing it
Serve the folder and open `index.html`:

```bash
python3 -m http.server 8000
```

The player has these controls:
- Play, Pause and Restart
- Fullscreen
- a timeline scrubber
- a captions toggle
- WebM/MP4 export

## Rendering the MP4
```bash
node render.cjs                 # writes house13.mp4
node render.cjs stills 5 30 61  # writes stills/s_T.jpg for checking frames
node render.cjs dbg 46          # prints character and camera positions at that time
```

## Story beats
- the town rule (never knock on house 13)
- Alex walking home at dusk
- the black house between 12 and 14
- three knocks and the door opening on "mom"
- the fog-and-rust street
- the real mom's phone call and the whisper
- the widening smile and the slam
- the empty lot the next morning, with the message on house 14
- the end card

## Files
- `js/engine.js`: renderer, rounded character rigs, faces (including the `void` eyes and the `w1`–`w4` widening smiles), poses and camera.
- `js/world.js`: the street with houses 10–16, the black house 13 with its hinged door and lit hall, fog, rusty cars, the phone screen and the scratched wall message.
- `js/story.js`: about 50 shots on one timeline, plus captions, FX words, flashes and the end card.
- `js/audio.js`: procedural music and sound effects.
- `lines.py`, `tts.py` and `assemble.py`: narration lines, generation and assembly. They produce `narration.mp3`, `words.js` and `js/lines.js`.

Voices are ElevenLabs:
- George (narrator)
- Liam (Alex)
- Lily (the woman at the door)
- Sarah (the real mom on the phone)
