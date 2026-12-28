# HUSS HUSS Became a Doctor 🩺

A 71.5-second 3D animated comedy Short, built in Three.js. It is 1080×1920 at 30 fps, in English, and uses the same rounded rig as `projects/kevin`.

Huss Huss opens a clinic with a sign that reads "$50, or I give you $100". A businessman tries three times to win the $100, and every time medicine Nº 22 (toothpaste) or a $10 bill "cures" him.

```bash
node render.cjs                  # writes doctor.mp4
node render.cjs stills 5 30 61   # writes stills/s_T.jpg so you can check single frames
```

## Files

- `js/world.js`: the outside of the clinic (with the sign) and the office inside. The office has the desk, cash register, patient chair, shelf of Nº 22 tubes, eye chart, nurse's tray, bills, cane and briefcase.
- `js/story.js`: the cast (Huss Huss, the businessman, the nurse), the shots, captions, FX words, the "100% CURED" stamp and the end card.
- `js/audio.js`: procedural music and sound effects.
- `lines.py`, `tts.py`, `assemble.py`: the narration script and the scripts that build it.

## Voices (ElevenLabs)

| Voice  | Role                 |
|--------|----------------------|
| George | narrator             |
| Callum | Huss Huss            |
| Eric   | the businessman      |
