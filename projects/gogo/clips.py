# Builds the g01-g05 / h01-h04 sound lines from the clips cut out of the user's reference videos
# (vo/go3.mp3 = the slow start of the "gogogo" clip; vo/huss3a/b.mp3 = two "huss huss huss" groups).
# Each is raised to the narration's loudness (peak about -2 dB), then pitched for its character.
import subprocess, re
def peak(f):
    r = subprocess.run(['ffmpeg', '-i', f, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.search(r'max_volume: ([-\d.]+) dB', r).group(1))
def pv(src, dst, r=1.0, db=0.0):
    g = -2.0 - peak(f'vo/{src}.mp3') + db
    f = (f'asetrate=44100*{r},aresample=44100,atempo={1/r:.4f},' if r != 1 else '') + f'volume={g:.1f}dB,alimiter=limit=0.89'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'vo/{src}.mp3', '-af', f, '-ar', '44100', '-c:a', 'libmp3lame', '-q:a', '2', f'vo/{dst}.mp3'], check=True)
pv('go3', 'g01'); pv('go3', 'g02'); pv('go3', 'g03', 1.0, 1.0); pv('go3', 'g04', 1.22)
pv('huss3a', 'h01', 0.88, -3); pv('huss3b', 'h02', 0.8, -3); pv('huss3a', 'h03', 1.5, -3); pv('huss3b', 'h04', 1.0, -3)
# the whole town: several pitched copies of the go clip, slightly offset
g = -2.0 - peak('vo/go3.mp3')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'vo/go3.mp3', '-filter_complex',
 f'[0]volume={g:.1f}dB,asplit=5[a][b][c][d][e];[b]asetrate=44100*0.8,aresample=44100,atempo=1.25,adelay=25|25[b2];[c]asetrate=44100*1.2,aresample=44100,atempo=0.8333,adelay=12|12[c2];[d]asetrate=44100*1.45,aresample=44100,atempo=0.6897,adelay=35|35[d2];[e]asetrate=44100*0.7,aresample=44100,atempo=1.4286,adelay=18|18,volume=0.8[e2];[a][b2][c2][d2][e2]amix=inputs=5:normalize=0,volume=0.7,aecho=0.8:0.6:60:0.25,alimiter=limit=0.89[o]',
 '-map', '[o]', '-ar', '44100', '-c:a', 'libmp3lame', '-q:a', '2', 'vo/g05.mp3'], check=True)
