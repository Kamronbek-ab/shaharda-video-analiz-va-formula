# HUSS HUSS — Everyone Eats Salad Except Assi

A one-part funny short (9:16, ~74 s): everybody in town eats salad, except Assi, who eats "poop".
At the Great Town Picnic, grandma takes a bite: it is the best chocolate cake in the world, just shaped like poop.
In the end everybody eats Assi's chocolate swirls, and Assi eats salad alone.

- Narration: vidIQ voiceover (Liam), `vo/n01–n16.mp3`.
- "Go! Go! Go!": cut from the user's own reference clip (`vo/go3.mp3`), built into `vo/g01–g04.mp3` by `clips.py`.

Build: `python3 clips.py && python3 align.py && python3 assemble.py`, then `node render.cjs stills 2 10 20` to check, and `node render.cjs video` for the full render (salad.mp4).
