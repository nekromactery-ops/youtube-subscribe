# Субтитры для YouTube из build/timeline.json (те же фразы, что в кадре)
import json,re
T=json.load(open('build/timeline.json'));out=[]
def chunks(W):
    r=[];cur=[];n=0
    for i,x in enumerate(W):
        cur.append(x);n+=len(x['w'])+1;left=len(W)-i-1
        if left and ((re.search(r'[.!?…]["»]*$',x['w']) and n>16) or (re.search(r'[,:;]$',x['w']) and n>30) or (n>42 and left>1)):r.append(cur);cur=[];n=0
    if cur:r.append(cur)
    return r
f=lambda t:'%02d:%02d:%02d,%03d'%(t//3600,t//60%60,t%60,round(t%1*1000)%1000)
for s in T['shots']:
    for b in s['beats']:
        if b['who']=='_':continue
        W=b.get('words') or [dict(w=w,a=i*b['d']/len(b['text'].split()),b=(i+1)*b['d']/len(b['text'].split())) for i,w in enumerate(b['text'].split())]
        for c in chunks(W):out.append([s['t']+b['t']+c[0]['a'],s['t']+b['t']+c[-1]['b'],' '.join(x['w'] for x in c)])
for i,o in enumerate(out):
    o[1]=max(o[1]+.15,o[0]+.7)
    if i+1<len(out):o[1]=min(o[1],out[i+1][0]-.01)
open('out/subtitles.ru.srt','w').write('\n'.join(f'{i+1}\n{f(a)} --> {f(b)}\n{t}\n' for i,(a,b,t) in enumerate(out)));print(len(out),'титров')
