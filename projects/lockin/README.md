# Nobody Locks In Except Me (Huss Huss)

Style: projects/style3. Anime-eyed blocky characters, depth of field, rim light and dust, pill subtitles.
Narration: vidIQ Callum (narrator) and ElevenLabs Bill (the mayor). Script: lines.py.
Length: 76 s, 1080x1920.

    python3 align.py                 # word timings for the vidIQ lines (vo/nXX.json)
    python3 assemble.py              # narration.wav, words.js, js/lines.js
    node render.cjs stills 1 5 10    # stills
    node render.cjs video            # lockin.mp4
