# Places narration clips on the timeline -> narration.wav + words.js (word timings for subtitles)
import json, subprocess
from words import words
T = 70.5
# (take, src_from, src_to, place_at, speaker)
CLIPS = [('segN', 0.0, 7.62, 0.3, 'n'), ('segN', 7.80, 14.10, 8.0, 'n'), ('segN', 14.40, 15.62, 14.4, 'n'), ('segN', 16.10, 22.55, 15.8, 'n'),
         ('segN', 22.90, 25.60, 22.4, 'n'), ('segJ', 0.0, 1.80, 25.1, 'j'), ('segN', 26.05, 32.85, 27.4, 'n'), ('segN', 33.55, 41.12, 35.0, 'n'),
         ('segN', 41.18, 42.10, 42.8, 'n'), ('segG', 0.0, 1.70, 43.7, 'g'), ('segN', 42.48, 44.75, 45.6, 'n'), ('segN', 45.22, 46.30, 48.0, 'n'),
         ('segG', 2.50, 6.95, 49.0, 'g'), ('segN', 47.16, 56.40, 53.8, 'n')]
W = {k: words(k) for k in ('segN', 'segG', 'segJ')}
inputs, filt, out = [], [], []
for i, (k, a, b, at, spk) in enumerate(CLIPS):
    inputs += ['-i', k + '.mp3']
    filt.append(f'[{i}]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={b-a-0.04:.3f}:d=0.04,adelay={int(at*1000)}|{int(at*1000)}[a{i}]')
    for w, s, e in W[k]:
        if s >= a - 0.01 and e <= b + 0.02 and w.strip('.') : out.append([w, round(s - a + at, 3), round(e - a + at, 3), spk])
fc = ';'.join(filt) + ';' + ''.join(f'[a{i}]' for i in range(len(CLIPS))) + f'amix=inputs={len(CLIPS)}:normalize=0,apad=whole_dur={T}[o]'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', fc, '-map', '[o]', '-ac', '2', '-ar', '44100', '-t', str(T), 'narration.wav'], check=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'narration.wav', '-b:a', '160k', 'narration.mp3'], check=True)
open('words.js', 'w').write('window.WORDS=' + json.dumps(out) + ';\n')
print(len(out), 'words'); print(' '.join(f'{w}@{s}' for w, s, e, k in out))
