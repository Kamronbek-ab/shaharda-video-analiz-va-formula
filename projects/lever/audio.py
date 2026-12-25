import numpy as np, wave
SR=44100;T=80.5;N=int(SR*T);rng=np.random.default_rng(7)
mus=np.zeros(N);sfx=np.zeros(N)
def add(buf,sig,t0,g=1.0):
    i=int(t0*SR);j=min(N,i+len(sig))
    if j>i: buf[i:j]+=sig[:j-i]*g
def env(n,a=0.005,d=0.2):
    t=np.arange(n)/SR;return np.minimum(1,t/a)*np.exp(-t/d)
def lp(x,a):
    y=np.zeros_like(x);p=0.0
    for i in range(len(x)):
        p+=a*(x[i]-p);y[i]=p
    return y
def kick():
    n=int(0.35*SR);t=np.arange(n)/SR;f=48+110*np.exp(-t*32);return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,0.002,0.14)
def snare():
    n=int(0.2*SR);t=np.arange(n)/SR;return (rng.standard_normal(n)*0.6+np.sin(2*np.pi*190*t)*0.5)*env(n,0.001,0.06)
def hat():
    n=int(0.05*SR);x=np.diff(np.concatenate([[0],rng.standard_normal(n)]));return x*env(n,0.001,0.012)*0.5
def saw(f,d,dec=None,vol=0.3):
    n=int(d*SR);t=np.arange(n)/SR;s=2*((t*f)%1)-1;s=lp(s,0.18);return s*env(n,0.004,dec or d*0.5)*vol
def pad(f,d,vol=0.2):
    n=int(d*SR);t=np.arange(n)/SR;s=sum(np.sin(2*np.pi*f*m*t+m)/m for m in(1,2,3))+np.sin(2*np.pi*f*1.005*t);w=np.minimum(1,t/0.5)*np.minimum(1,(d-t)/0.5);return s*w*vol
BPM=124;beat=60/BPM
# chord roots (A minor-ish): Am F C G
prog=[110.0,87.31,130.81,98.0]
def section_beats(t0,t1,full=True):
    b=t0
    while b<t1-1e-6:
        k=int(round((b-t0)/beat))
        bar=k//4;root=prog[bar%4]
        if full:
            add(mus,kick(),b,0.9)
            if k%4 in(1,3): add(mus,snare(),b,0.45)
        for h in(0,0.5): add(mus,hat(),b+h*beat,0.35)
        # bass 8ths
        for h in(0,0.5): add(mus,saw(root/2,beat*0.45,beat*0.3,0.35),b+h*beat)
        # arp
        notes=[root*2,root*3,root*4,root*3]
        add(mus,saw(notes[k%4],beat*0.5,beat*0.25,0.12),b)
        b+=beat
# arrangement
section_beats(0.0,5.1,True)
section_beats(5.1,64.3,True)
for i,f in enumerate([220,174.6,261.6,196]): add(mus,pad(f,1.4,0.16),64.3+i*1.37)
add(mus,pad(146.8,3.3,0.18),66.5);add(mus,pad(220,3.3,0.12),66.5)
# tension 69.8-75.5: fast kicks + riser
b=69.8
while b<75.5:
    add(mus,kick(),b,0.8);b+=beat*(0.5 if b>72 else 1)
n=int(5.7*SR);tt=np.arange(n)/SR;add(mus,np.sin(2*np.pi*np.cumsum(np.geomspace(120,900,n))/SR)*np.linspace(0,1,n)**2*0.25,69.8)
# heartbeat 75.5-79
b=75.5
while b<79:
    add(mus,kick(),b,0.7);add(mus,kick(),b+0.22,0.45);b+=0.8
# ---- SFX ----
def noise(d):return rng.standard_normal(int(d*SR))
def whoosh(d=0.32):
    x=lp(noise(d),0.2);w=np.sin(np.pi*np.arange(len(x))/len(x))**2;return x*w
def horn(d=1.2):
    n=int(d*SR);t=np.arange(n)/SR;s=sum(np.sign(np.sin(2*np.pi*f*t))*0.3 for f in(311,370,466));return lp(s,0.25)*np.minimum(1,t/0.04)*np.minimum(1,(d-t)/0.15)*0.6
def rumble(d,grow=True):
    x=lp(noise(d),0.03);t=np.arange(len(x))/SR;e=(t/d)**1.5 if grow else np.ones_like(t);return x*e*3*(1+0.3*np.sin(2*np.pi*9*t))
def clank():
    n=int(0.35*SR);t=np.arange(n)/SR;return (np.sin(2*np.pi*620*t)+0.6*np.sin(2*np.pi*1210*t)+noise(0.35)*0.4)*env(n,0.001,0.06)*0.8
def boom():
    n=int(1.2*SR);t=np.arange(n)/SR;f=40+80*np.exp(-t*8);return (np.sin(2*np.pi*np.cumsum(f)/SR)+lp(noise(1.2),0.08)*2)*env(n,0.003,0.35)
def ding(f=880,d=1.0):
    n=int(d*SR);t=np.arange(n)/SR;return (np.sin(2*np.pi*f*t)+0.4*np.sin(2*np.pi*f*2.01*t))*env(n,0.002,0.3)*0.5
def tick():
    n=int(0.04*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*2200*t)*env(n,0.0005,0.01)
def cheer(d):
    x=lp(noise(d),0.15);t=np.arange(len(x))/SR;return x*np.minimum(1,t/0.2)*np.minimum(1,(d-t)/0.4)*(1+0.4*np.sin(2*np.pi*3*t))*1.2
def ring(d):
    n=int(d*SR);t=np.arange(n)/SR;s=(np.sin(2*np.pi*440*t)+np.sin(2*np.pi*480*t))*0.3;g=((t%1.0)<0.6).astype(float);return s*g
cuts=[1.2,3.0,5.1,6.6,7.3,9.0,10.7,12.1,13.2,14.3,17.0,19.2,21.0,22.4,24.8,26.3,26.8,27.4,29.5,30.4,31.3,32.7,34.5,36.4,38.8,40.0,41.25,42.5,44.5,45.2,46.7,47.6,48.4,49.8,50.8,53.4,56.0,58.6,60.2,62.0,64.3,66.6,69.8,71.1,74.0,75.5,79.0]
for c in cuts: add(sfx,whoosh(),c-0.16,0.3)
add(sfx,horn(1.3),1.25,0.9);add(sfx,rumble(3.9),1.2,0.8)
for i in range(14): add(sfx,tick(),5.1+i*0.11,0.6)
for c in(12.1,29.5,46.7): add(sfx,ding(1318),c,0.8);add(sfx,ding(1760),c+0.08,0.6)
for c in(26.3,44.5): add(sfx,clank(),c,1.0)
add(sfx,rumble(0.7,False),26.8,0.6);add(sfx,horn(0.5),26.85,0.6);add(sfx,boom(),27.15,1.0)
add(sfx,rumble(0.7,False),44.5,0.6);add(sfx,horn(0.5),44.55,0.6);add(sfx,boom(),44.85,1.0)
add(sfx,cheer(1.3),38.8,0.6)
for k in range(3): add(sfx,ding(1568,0.4),45.2+k*0.12,0.4)
add(sfx,ring(1.4),48.45,0.5);add(sfx,ding(1046,0.6),56.0,0.7);add(sfx,ding(1318,0.6),56.12,0.6)
add(sfx,cheer(3.2),58.7,0.45)
add(sfx,rumble(5.2),69.8,0.9);add(sfx,horn(0.9),70.2,0.7)
for i in range(5): add(sfx,ding(660,0.3),69.8+i*1.15,0.6)
add(sfx,horn(1.4),79.0,1.0);add(sfx,boom(),79.0,0.6)
def norm(x,p): return x/(np.max(np.abs(x))+1e-9)*p
for name,buf,pk in(('music.wav',mus,0.8),('sfx.wav',sfx,0.85)):
    b=norm(buf,pk);w=wave.open(name,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((b*32767).astype(np.int16).tobytes());w.close()
print('ok')
