import numpy as np, wave
SR = 44100
T = 44.5
N = int(SR * T)
out = np.zeros(N)
rng = np.random.default_rng(5)

def add(sig, t0, gain=1.0):
    i = int(t0 * SR)
    j = min(N, i + len(sig))
    if j > i:
        out[i:j] += sig[: j - i] * gain

def env(n, a=0.005, d=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)

def kick():
    n = int(0.35 * SR); t = np.arange(n) / SR
    f = 50 + 90 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.12)

def hat():
    n = int(0.06 * SR)
    x = rng.standard_normal(n); x = np.diff(np.concatenate([[0], x]))
    return x * env(n, 0.001, 0.015) * 0.5

def bass(freq, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.sign(np.sin(2 * np.pi * freq * t)) * 0.5 + np.sin(2 * np.pi * freq * t)
    return s * env(n, 0.01, dur * 0.6) * 0.35

def whoosh(dur=0.35):
    n = int(dur * SR)
    x = rng.standard_normal(n)
    # simple lowpass with moving cutoff
    y = np.zeros(n); a = np.linspace(0.02, 0.35, n); prev = 0
    for i in range(n):
        prev = prev + a[i] * (x[i] - prev); y[i] = prev
    w = np.sin(np.pi * np.arange(n) / n) ** 2
    return y * w * 0.9

def sweep(f0, f1, dur, vol=0.6):
    n = int(dur * SR); f = np.geomspace(f0, f1, n)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR))
    return s * np.linspace(1, 0, n) ** 1.5 * vol

def knock():
    n = int(0.18 * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * 140 * t) * env(n, 0.001, 0.04) + rng.standard_normal(n) * env(n, 0.0005, 0.01) * 0.4
    return s * 0.9

def ding(f=880):
    n = int(1.2 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.01 * t)) * env(n, 0.002, 0.35) * 0.4

def noise_burst(dur):
    n = int(dur * SR)
    x = rng.standard_normal(n) * 0.35
    x = np.round(x * 4) / 4  # bitcrush
    return x * (np.sin(2 * np.pi * 37 * np.arange(n) / SR) > 0)

# music bed: 100 BPM until blackout softens at 3.5, back at 5.2 (darker), stops at 37.5
bpm = 100; beat = 60 / bpm
notes = [55, 55, 65.4, 49]
t = 0.0; k = 0
while t < 37.5:
    g = 0.35 if 3.5 <= t < 5.2 else 1.0
    if 33 <= t: g *= max(0.0, 1 - (t - 33) / 4)
    add(kick(), t, 0.8 * g)
    add(hat(), t + beat / 2, 0.6 * g)
    if k % 2 == 0:
        add(bass(notes[(k // 2) % 4], beat * 1.8), t, g)
    t += beat; k += 1

cuts = [2.6, 5.2, 6.8, 8.4, 9.9, 11.4, 13.3, 16.4, 18.6, 21, 23.4, 26, 28.2, 30.5, 33, 37.5, 41.5]
for c in cuts:
    add(whoosh(), c - 0.18, 0.5)
add(sweep(500, 35, 0.8), 3.5, 0.7)          # power off
for kt in [22.4, 22.68, 22.96, 23.6, 23.88]:
    add(knock(), kt)
# pedal squeak loop 26-35
for i, tt in enumerate(np.arange(26.0, 35.5, 0.29)):
    sl = 1 if tt < 33 else max(0, 1 - (tt - 33) / 2.6)
    if sl <= 0: break
    add(sweep(1400, 900, 0.08, 0.12), tt, sl)
add(sweep(400, 30, 1.6), 35.2, 0.6)        # generator dies
add(noise_burst(0.7), 37.5, 1.0)
add(sweep(220, 55, 2.5, 0.5), 37.6, 1.0)  # evil drop
add(ding(660), 41.5)
add(ding(990), 41.75)

out = out / (np.max(np.abs(out)) + 1e-9) * 0.89
pcm = (out * 32767).astype(np.int16)
with wave.open('audio.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok')
