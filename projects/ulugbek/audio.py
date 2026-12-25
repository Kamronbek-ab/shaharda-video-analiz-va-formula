import numpy as np, wave
SR=44100;T=106.6;N=int(SR*T);rng=np.random.default_rng(7)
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




prog[:]=[110.0,87.31,130.81,98.0]
for i in range(int(106.6/1.94)+1):
    f=[220,174.6,261.6,196][i%4]; add(mus,pad(f,2.0,0.11),i*1.94)
section_beats(3.0,18.2,False)
section_beats(24.4,30.4,False)
section_beats(39.1,57.5,False)
section_beats(57.5,77.2,True)
section_beats(91.9,106.6,False)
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

def blow(d=0.5):
    x=lp(noise(d),0.35);t=np.arange(len(x))/SR;return x*np.sin(np.pi*t/d)**1.5*0.9
def chalk(d):
    x=noise(d);x=x-lp(x,0.3);t=np.arange(len(x))/SR;return x*(0.5+0.5*np.abs(np.sin(2*np.pi*7*t)))*0.35
def laugh(d):
    x=lp(noise(d),0.12);t=np.arange(len(x))/SR;return x*(0.55+0.45*np.sin(2*np.pi*5.5*t))*np.minimum(1,t/0.15)*np.minimum(1,(d-t)/0.5)*1.4
def cricket(d):
    n=int(d*SR);t=np.arange(n)/SR;s=np.sin(2*np.pi*4500*t)*((t*14)%1<0.35)*((t%0.9)<0.5);return s*0.12
def door():
    n=int(0.4*SR);t=np.arange(n)/SR;return (np.sin(2*np.pi*90*t)+lp(noise(0.4),0.1))*env(n,0.002,0.08)
def shout(d):
    x=lp(noise(d),0.2);t=np.arange(len(x))/SR;v=sum(np.sign(np.sin(2*np.pi*f*t))*0.15 for f in(260,310,350,410));return (x*0.6+lp(v,0.2))*np.minimum(1,t/0.03)*np.exp(-t/0.5)
def sparkle():
    o=np.zeros(int(0.9*SR))
    for i,f in enumerate([1318,1568,1976,2637]):
        s=ding(f,0.5);j=int(i*0.08*SR);o[j:j+len(s)]+=s[:len(o)-j]
    return o
def riser(d):
    n=int(d*SR);return np.sin(2*np.pi*np.cumsum(np.geomspace(200,1200,n))/SR)*np.linspace(0,1,n)**2*0.25

def coin():
    return ding(1976,0.25)+0.0
def cash():
    o=np.zeros(int(0.6*SR));a=ding(2637,0.4);o[:len(a)]+=a;b=ding(3520,0.3);j=int(0.08*SR);o[j:j+len(b)]+=b[:len(o)-j];return o
def pop_(): 
    n=int(0.08*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*np.cumsum(np.linspace(900,300,n))/SR)*env(n,0.001,0.03)
def buzz(d=0.5):
    n=int(d*SR);t=np.arange(n)/SR;return lp(np.sign(np.sin(2*np.pi*110*t)),0.3)*0.5*np.minimum(1,(d-t)/0.05)
def bell():
    return ding(1318,0.8)+np.pad(ding(1046,0.6),(0,int(0.8*SR)-int(0.6*SR)))[:int(0.8*SR)]

def wind(d):
    x=lp(noise(d),0.02);t=np.arange(len(x))/SR;return x*(0.6+0.4*np.sin(2*np.pi*0.3*t))*np.minimum(1,t/0.5)*np.minimum(1,(d-t)/0.5)*2.5
def steps(t0,d):
    k=t0
    while k<t0+d: add(sfx,clank()*0.25,k,0.5);k+=0.32

cuts=[3.0,7.6,12.1,15.7,18.2,24.4,26.0,30.4,33.5,39.1,40.85,49.6,52.3,57.5,60.5,62.8,69.6,71.6,77.2,82.2,88.1,91.9]
for c in cuts: add(sfx,whoosh(),c-0.16,0.3)
add(sfx,sparkle(),0.2,0.7);add(sfx,cricket(15),3.0,0.6);add(sfx,cricket(10),24.4,0.5);add(sfx,cricket(8),49.6,0.5)
for c in(12.6,13.2,13.8,14.4): add(sfx,pop_(),c,0.8)
add(sfx,boom(),18.2,0.4);add(sfx,sparkle(),18.25,0.6)
for i in range(26): add(sfx,tick(),20.5+i*0.1,0.5)
add(sfx,ding(1568),23.1,0.7)
for i in range(7): add(sfx,pop_(),26.6+i*0.32,0.8)
add(sfx,buzz(0.4),29.0,0.4)
add(sfx,boom(),30.4,0.3);add(sfx,sparkle(),35.0,0.5)
add(sfx,pop_(),41.6,0.8);add(sfx,pop_(),45.13,0.8);add(sfx,cash(),47.2,0.7)
add(sfx,ding(988),54.0,0.6);add(sfx,buzz(0.5),55.4,0.6)
add(sfx,laugh(2.9),57.55,0.9);add(sfx,sparkle(),62.92,0.8)
add(sfx,riser(2.2),71.6,0.6);add(sfx,sparkle(),74.2,0.8)
add(sfx,boom(),77.2,0.3)
for i in range(9): add(sfx,pop_(),82.5+i*0.25,0.5)
add(sfx,cash(),84.0,0.7);add(sfx,pad(130.8,3.6,0.3),88.2,0.4)
add(sfx,sparkle(),91.95,0.8);add(sfx,cash(),96.4,0.8);add(sfx,ding(988),98.97,0.7);add(sfx,ding(1318),103.26,0.6)
def wr(fn,x):
    import wave
    x=x/max(1e-9,np.abs(x).max())*0.9;b=(x*32767).astype(np.int16)
    w=wave.open(fn,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(b.tobytes());w.close()
wr('music.wav',mus);wr('sfx.wav',sfx)
