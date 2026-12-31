# Word timings for the vidIQ lines: ElevenLabs speech-to-text gives word times; the script's own words are mapped onto them.
import json, re, subprocess, sys
from lines import LINES
for i, v, text, gap in LINES:
    if not i.startswith('n'): continue
    out = '{}' if 1 else subprocess.run(['curl', '-s', '-H', 'xi-api-key: dummy', '-F', 'model_id=scribe_v1', '-F', f'file=@vo/{i}.mp3', 'https://api.elevenlabs.io/v1/speech-to-text'], capture_output=True, text=True).stdout
    d = json.loads(out); sw = [w for w in d.get('words', []) if w.get('type') == 'word']
    mine = text.split()
    if sw: a0, a1 = sw[0]['start'], sw[-1]['end']
    else:  # no transcript: speech span from silence detection
        r = subprocess.run(['ffmpeg', '-i', f'vo/{i}.mp3', '-af', 'silencedetect=n=-38dB:d=0.12', '-f', 'null', '-'], capture_output=True, text=True).stderr
        dur = float(re.search(r'Duration: (\d+):(\d+):([\d.]+)', r).group(3)) + 60 * float(re.search(r'Duration: (\d+):(\d+):([\d.]+)', r).group(2))
        ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', r)]; starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', r)]
        a0 = ends[0] if ends and (not starts or starts[0] < 0.05) else 0.03
        a1 = starts[-1] if starts and starts[-1] > a0 + 0.3 else dur - 0.05
    if len(sw) == len(mine): times = [(w['start'], w['end']) for w in sw]
    else:  # spread by letter count over the spoken span
        tot = sum(len(w) + 1 for w in mine); t = a0; times = []
        for w in mine: dt = (a1 - a0) * (len(w) + 1) / tot; times.append((t, t + dt * 0.92)); t += dt
    ch, s, e = [], [], []
    for w, (ws, we) in zip(mine, times):
        n = len(w)
        for k, c in enumerate(w): ch.append(c); s.append(ws + (we - ws) * k / n); e.append(ws + (we - ws) * (k + 1) / n)
        ch.append(' '); s.append(we); e.append(we)
    ch.pop(); s.pop(); e.pop()
    json.dump({'characters': ch, 'character_start_times_seconds': s, 'character_end_times_seconds': e}, open(f'vo/{i}.json', 'w'))
    print(i, len(sw), len(mine), ' '.join(w['text'] for w in sw))
