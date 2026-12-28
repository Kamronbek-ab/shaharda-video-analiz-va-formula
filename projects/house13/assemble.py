# Places the lines one after another -> narration.wav/.mp3, words.js (subtitle timings) and lines.js (line start/end for the story)
import json, subprocess
from words import words
from lines import LINES, SPK
t = 0.5; inputs, filt, W, L = [], [], [], {}
for k, (i, v, text, gap) in enumerate(LINES):
    ws = words('vo/' + i); dur = ws[-1][2] + 0.05
    inputs += ['-i', f'vo/{i}.mp3']
    eq = ',highpass=f=350,lowpass=f=3200,volume=1.6' if i[0] == 'r' else ''
    filt.append(f'[{k}]atrim=0:{dur:.3f},asetpts=PTS-STARTPTS{eq},afade=t=out:st={dur-0.05:.3f}:d=0.05,adelay={int(t*1000)}|{int(t*1000)}[a{k}]')
    for w, s, e in ws: W.append([w, round(s + t, 3), round(e + t, 3), SPK[v]])
    L[i] = [round(t, 3), round(t + dur, 3)]; t += dur + gap
T = round(t + 0.5, 1)
fc = ';'.join(filt) + ';' + ''.join(f'[a{k}]' for k in range(len(LINES))) + f'amix=inputs={len(LINES)}:normalize=0,apad=whole_dur={T}[o]'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', fc, '-map', '[o]', '-ac', '2', '-ar', '44100', '-t', str(T), 'narration.wav'], check=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'narration.wav', '-b:a', '160k', 'narration.mp3'], check=True)
open('words.js', 'w').write('window.WORDS=' + json.dumps(W) + ';\n')
open('js/lines.js', 'w').write('export const T = ' + str(T) + ';\nexport const L = ' + json.dumps(L) + ';\n')
print('T', T); print('\n'.join(f'{k} {a:.2f}-{b:.2f}' for k, (a, b) in L.items()))
