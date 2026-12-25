import subprocess,re,numpy as np,wave
gaps=[0,.6,.35,.25,.35,.25,.35,.25,.4,.25,.6,.25,.45,.35,.3,.3,.4,.25,.4,1.4,.3,.6,.25,.8,.35,.6,.5,.4,.4]  # gap before line i
sr=44100;out=[];t=0;times=[]
def load(f):
    subprocess.run(['ffmpeg','-y','-v','error','-i',f,'-ar',str(sr),'-ac','1','-f','s16le','/tmp/x.raw'])
    return np.fromfile('/tmp/x.raw',np.int16).astype(np.float32)/32768
for i in range(29):
    a=load(f'l{i+1:02d}.wav')
    env=np.convolve(np.abs(a),np.ones(441)/441,'same')
    idx=np.where(env>0.01)[0]
    s=max(0,idx[0]-int(.03*sr)); e=min(len(a),idx[-1]+int(.08*sr))
    a=a[s:e]
    t+=gaps[i]
    st=t; out.append((int(t*sr),a)); t+=len(a)/sr
    times.append((round(st,2),round(t,2)))
total=t+1.0
buf=np.zeros(int(total*sr)+10,np.float32)
for p,a in out: buf[p:p+len(a)]+=a
pk=np.abs(buf).max(); buf=buf/pk*0.89
w=wave.open('narration.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((buf*32767).astype(np.int16).tobytes());w.close()
for i,x in enumerate(times):print(i+1,x)
print('total',round(total,2))
