# Go Go Go (Huss Huss)

One-part comedy short in the style3 look. A town where everybody husses while training, except the narrator, who goes "Go! Go! Go!". A tug of war is won when the whole town joins in.
- Narration: vidIQ, voice Liam. Script: lines.py.
- The "Go! Go! Go!" and "Huss! Huss! Huss!" sounds (vo/go3, vo/huss3a, vo/huss3b) are cut from the reference clips the user supplied. clips.py raises them to the narration's loudness and assemble.py places pitched copies of them as lines g01–g05 and h01–h04.
- 76.8 s, 1080x1920.

    python3 clips.py                 # g01-g05, h01-h04 from the reference clips
    python3 align.py                 # word timings (vo/nXX.json)
    python3 assemble.py              # narration.wav, words.js, js/lines.js
    node render.cjs stills 1 5 10    # stills
    node render.cjs video            # gogo.mp4
