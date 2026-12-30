# Style 3: the look of the reference reels

This folder is the base for the next Huss Huss videos. It copies the "Only Secret in Town" pipeline and restyles it to match the four reference reels the user sent.

**What the references do, and what is copied here:**
- **Faces:** anime-style decals on square heads, with almond eyes, coloured irises, two highlights and thin expressive brows. See `ANIME` in `js/engine.js`; the iris colour is set per character with `extra: 'iris:#hex'`.
- **Head:** square with barely rounded corners (ROUND 0.06). Box UVs follow the surface, so decals keep their proportions.
- **Light:** dark, contrasty night with a cold moon key, a warm rim light behind the subject (`cinema()` in `js/story.js`), drifting dust motes, a vignette and a contrast grade.
- **Lens:** depth of field with a blurred background (`renderDOF()`). Focus locks on the nearest thing near frame centre; set `DOF.focus` (in metres) to force it.
- **Subtitles:** 1–3 word phrases in a dark rounded pill with a thin light border, Montserrat SemiBold, at about 76% of the frame height, with a small `husshuss` tag pill under it.
- **Editing:** the reference reels cut every 1.3–1.5 s, mostly close-ups and medium shots. They use first-person narration, a hook line in the first 2 s and a "part 2" ending.
