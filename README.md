# shaharda-video-analiz-va-formula

@bushaharda uslubidagi 3D Shorts videolari: tahlil, formula, ssenariylar va har bir videoning manba kodi.

## Tuzilishi
- `docs/` — tahlil, formula va ssenariylar (md)
- `projects/<nom>/` — har bir video: three.js sahna (`*.part`, `index.html`), `render.cjs` (Playwright kadrlar), `audio.py` (musiqa/SFX), ovoz (`narration.wav`, `l*.wav`), subtitr vaqtlari (`words.js`)
- `videos/` — tayyor mp4 lar (gitga kiritilmaydi)

## Qayta yig'ish
```bash
cd projects/demo && npm install
cd ../jake && ln -sf ../demo/node_modules node_modules
cat head.part words.js world.part extra.part chars.part main.part > index.html
node render.cjs video    # silent.mp4
python3 audio.py         # music.wav, sfx.wav
```
So'ng ffmpeg bilan `narration.wav + music.wav + sfx.wav` aralashtirib, `silent.mp4` ga qo'shiladi.
