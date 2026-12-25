import numpy as np, wave
SR = 44100
T = 37.0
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

T=37.0
cuts=[1.44,2.9,3.9,4.9,6.0,7.06,8.3,9.4,11.2,12.4,13.97,15.2,16.6,18.2,19.7,22.4,24.1,25.75,27.7,29.2,30.6,32.6,34.8]
for c in cuts: add(whoosh(), c-0.18, 0.35)
add(ding(1320),1.9);add(ding(1760),2.0);add(ding(2093),2.1)
add(noise_burst(0.3),1.9,0.4)
n=int(1.7*SR);tt=np.arange(n)/SR;add(np.sin(2*np.pi*np.cumsum(np.linspace(200,900,n))/SR)*np.linspace(0,1,n)**2*0.35,26.0)
add(noise_burst(0.5),29.4,0.9);add(sweep(180,45,2.2,0.6),29.4)
add(noise_burst(0.3),34.8,0.7);add(ding(440),34.85)
out = out / (np.max(np.abs(out)) + 1e-9) * 0.89
pcm = (out * 32767).astype(np.int16)
with wave.open('sfx.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok')
