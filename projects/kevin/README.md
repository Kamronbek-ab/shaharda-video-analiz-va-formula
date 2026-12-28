# HUSS HUSS — The Smartest Kid in School

A 77.1-second 3D animated comedy Short (1080×1920, 30 fps, English), built in Three.js with the same rounded (no sharp edges) rig as `projects/house13`.

## Playing it
```bash
python3 -m http.server 8000   # then open index.html
```

## Rendering the MP4
```bash
node render.cjs                 # writes kevin.mp4
node render.cjs stills 5 30 61  # writes stills/s_T.jpg for checking frames
```

## Files
- `js/world.js`: the classroom, including the board, desks and chairs, teacher's desk, door, Kevin's test paper (blank → name → 0 → 1/100), the red pen and the trophy.
- `js/story.js`: cast (Kevin, his friend, the teacher, the principal, 10 classmates), about 30 shots, captions, FX words, the freeze-frame stamp and the end card.
- `js/audio.js`: procedural music (school groove, sneaky pizzicato, sad trombone, stadium anthem) and sound effects.
- `lines.py`, `tts.py`, `assemble.py`: narration lines, generation and assembly (`narration.mp3`, `words.js`, `js/lines.js`).

Voices are from ElevenLabs:
- George: narrator
- Will: Kevin
- Charlie: the friend
- Matilda: the teacher
- Bill: the principal
