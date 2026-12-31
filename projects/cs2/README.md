# HUSS HUSS — Everybody Plays CS2

A one-part funny short (9:16, ~67 s): everybody in town plays a shooter game except the narrator, who plays a football game.
At the town football match, the town plays like gamers (smoke, crouch-walking, "Rush B!") and wins 11:0.
In the end everybody plays football games, and the narrator plays the shooter. All game screens are generic, drawn on canvas (no real game art or logos).

- Narration: vidIQ voiceover (Liam), `vo/n01–n17.mp3`.
- "Go! Go! Go!": cut from the user's own reference clip (`vo/go3.mp3`), built into `vo/g01–g04.mp3` by `clips.py`.

Build: `python3 clips.py && python3 align.py && python3 assemble.py`, then `node render.cjs stills 2 10 20` to check, and `node render.cjs video` for the full render (cs2.mp4).
