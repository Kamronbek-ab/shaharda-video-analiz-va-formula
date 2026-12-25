import numpy as np, wave
SR=44100;T=64.5;N=int(SR*T);rng=np.random.default_rng(7)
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

BPM=112;beat=60/BPM
prog=[130.81,174.61,196.0,110.0]
def section_beats(t0,t1,full=True,arp=True,bass=True):
    b=t0
    while b<t1-1e-6:
        k=int(round((b-t0)/beat));bar=k//4;root=prog[bar%4]
        if full:
            add(mus,kick(),b,0.8)
            if k%4 in(1,3): add(mus,snare(),b,0.4)
            for h in(0,0.5): add(mus,hat(),b+h*beat,0.3)
        if bass: add(mus,saw(root/2,beat*0.3,beat*0.15,0.35),b)
        if arp:
            notes=[root*2,root*2.5,root*3,root*4]
            add(mus,saw(notes[k%4],beat*0.35,beat*0.15,0.11),b);add(mus,saw(notes[(k+2)%4],beat*0.25,beat*0.1,0.07),b+beat*0.5)
        b+=beat
def pluck(f,d=0.25,vol=0.2):
    n=int(d*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*f*t)*np.exp(-t*18)*vol
def pluck(f,d=0.25,vol=0.2):
    n=int(d*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*f*t)*np.exp(-t*18)*vol

section_beats(0.0,34.8)
b=34.8;seq=[110,0,130.8,0,146.8,0,130.8,110];i=0
while b<43.0:
    f=seq[i%8]
    if f: add(mus,pluck(f,0.3,0.5),b);add(mus,pluck(f*2,0.2,0.2),b)
    b+=beat*0.5;i+=1
section_beats(43.0,50.0,False,True,True)
section_beats(50.0,64.5)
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

def blip():
    n=int(0.22*SR);t=np.arange(n)/SR;f=np.geomspace(500,1500,n);return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,0.002,0.12)*0.8
def wee(d=0.6):
    n=int(d*SR);t=np.arange(n)/SR;f=900+300*np.sin(2*np.pi*6*t);return np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*0.25*env(n,0.01,d*0.6)
def crack():
    x=noise(0.6);t=np.arange(len(x))/SR;return x*np.exp(-t*9)*(1+np.sign(np.sin(2*np.pi*40*t)))*0.5+sum(np.sin(2*np.pi*f*t)*np.exp(-t*6)*0.15 for f in(2400,3100,4200))
def cricket(d=0.7):
    n=int(d*SR);t=np.arange(n)/SR;g=((t*16)%1<0.5).astype(float)*((t%0.35)<0.2);return np.sin(2*np.pi*4300*t)*g*0.25
def creak(d=0.9):
    n=int(d*SR);t=np.arange(n)/SR;f=180+60*np.sin(2*np.pi*1.3*t);s=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*((np.sin(2*np.pi*23*t))>0.3);return lp(s,0.2)*0.4*np.minimum(1,(d-t)/0.2)
def hum(d):
    n=int(d*SR);t=np.arange(n)/SR;return (np.sin(2*np.pi*100*t)+0.5*np.sin(2*np.pi*200*t))*np.minimum(1,t/0.3)*np.minimum(1,(d-t)/0.4)*0.3
def blip():
    n=int(0.22*SR);t=np.arange(n)/SR;f=np.geomspace(500,1500,n);return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,0.002,0.12)*0.8
def wee(d=0.6):
    n=int(d*SR);t=np.arange(n)/SR;f=900+300*np.sin(2*np.pi*6*t);return np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*0.25*env(n,0.01,d*0.6)
def crack():
    x=noise(0.6);t=np.arange(len(x))/SR;return x*np.exp(-t*9)*(1+np.sign(np.sin(2*np.pi*40*t)))*0.5+sum(np.sin(2*np.pi*f*t)*np.exp(-t*6)*0.15 for f in(2400,3100,4200))
def cricket(d=0.7):
    n=int(d*SR);t=np.arange(n)/SR;g=((t*16)%1<0.5).astype(float)*((t%0.35)<0.2);return np.sin(2*np.pi*4300*t)*g*0.25
def creak(d=0.9):
    n=int(d*SR);t=np.arange(n)/SR;f=180+60*np.sin(2*np.pi*1.3*t);s=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*((np.sin(2*np.pi*23*t))>0.3);return lp(s,0.2)*0.4*np.minimum(1,(d-t)/0.2)
def hum(d):
    n=int(d*SR);t=np.arange(n)/SR;return (np.sin(2*np.pi*100*t)+0.5*np.sin(2*np.pi*200*t))*np.minimum(1,t/0.3)*np.minimum(1,(d-t)/0.4)*0.3

def thud():
    n=int(0.25*SR);t=np.arange(n)/SR;return (np.sin(2*np.pi*np.cumsum(90+80*np.exp(-t*30))/SR)+lp(noise(0.25),0.1))*env(n,0.002,0.08)
def snip():
    n=int(0.08*SR);return lp(noise(0.08),0.6)*env(n,0.001,0.02)*1.2
def poofs():
    x=lp(noise(0.6),0.08);t=np.arange(len(x))/SR;return x*np.exp(-t*6)*2+ np.sin(2*np.pi*np.cumsum(np.geomspace(900,200,len(x)))/SR)*np.exp(-t*5)*0.5
cuts=[2.1,6.0,8.1,10.8,12.1,14.4,16.4,18.8,21.1,24.0,27.7,29.7,33.4,34.8,38.0,39.2,43.0,48.0,50.0,51.4,53.5,55.4,57.4,59.3,60.3,61.0]
for c in cuts: add(sfx,whoosh(),c-0.16,0.25)
for c in(5.4,53.6,60.3): add(sfx,poofs(),c,1.0)
for i in range(6): add(sfx,snip(),8.3+i*0.22,0.7)
add(sfx,cricket(0.8),28.8,0.6);add(sfx,cricket(0.8),33.9,0.5)
for i in range(17): add(sfx,tick(),31.6+i*0.08,0.6)
for c in(25.5,31.4): add(sfx,ding(1318,0.4),c,0.5)
for c in(39.75,41.15,41.75,42.45): add(sfx,thud(),c,0.9)
for c in(44.4,45.2,46.0,46.6,47.2): add(sfx,blip(),c,0.6)
add(sfx,ding(1046,0.6),49.0,0.6);add(sfx,creak(1.0),55.4,0.7)
for c in(61.1,62.4): add(sfx,ding(1318,0.4),c,0.6)
def norm(x,p): return x/(np.max(np.abs(x))+1e-9)*p
for name,buf,pk in(('music.wav',mus,0.8),('sfx.wav',sfx,0.85)):
    b=norm(buf,pk);w=wave.open(name,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((b*32767).astype(np.int16).tobytes());w.close()
print('ok')
