# HUSS HUSS — The Town Where Everyone Can Read Minds 🧠

A 60-second 3D animated comedy Short, made with Three.js: 1080×1920, 30 fps, in English. It uses the same rounded rig as `projects/doctor`.

In Huss Huss's town, everybody can read minds except him. A cashier holds out a banana before the customer is even through the door. A teacher catches a student without homework, a cop arrests a thief before he steals anything, and the dog runs off three days before bath time. Then a girl moves in. She says yes before Huss Huss says a word, and she slaps him for what he was thinking about her sister.

```bash
node render.cjs                  # writes minds.mp4
node render.cjs stills 5 30 47   # writes stills/s_T.jpg for checking frames
```

## Files

- `js/world.js`: the street, Huss Huss's yard (bath, doghouse, dog), the moving truck, the bank, the shop and the classroom.
- `js/story.js`: cast, shots, the thought bubbles and 🧠 icons, captions, FX words and the end card.
- `js/audio.js`: procedural music and sound effects.
- `lines.py`, `tts.py`, `assemble.py`: the narration.

## Voices (ElevenLabs)

| Voice   | Role                   |
|---------|------------------------|
| Callum  | Huss Huss              |
| Matilda | the girl               |
| George  | the town chanting      |
