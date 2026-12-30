import json,re,sys
def words(name):
    a=json.load(open(name+'.json')); ch=a['characters']; s=a['character_start_times_seconds']; e=a['character_end_times_seconds']
    out=[];cur='';st=None
    for c,a0,b0 in zip(ch,s,e):
        if c.isspace():
            if cur: out.append([cur,st,last]); cur=''
            continue
        if not cur: st=a0
        cur+=c; last=b0
    if cur: out.append([cur,st,last])
    return out
def sentences(ws):
    S=[];cur=[]
    for w in ws:
        cur.append(w)
        if re.search(r'[.!?]$',w[0]): S.append(cur);cur=[]
    if cur:S.append(cur)
    return S
if __name__=='__main__':
    for n in sys.argv[1:]:
        for i,s in enumerate(sentences(words(n))): print(n,i,'%.2f-%.2f'%(s[0][1],s[-1][2]),' '.join(w[0] for w in s))
