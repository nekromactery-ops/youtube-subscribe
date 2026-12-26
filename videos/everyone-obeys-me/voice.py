# Voices every line of build/story.json with word timings, then writes build/timeline.json and build/voice.wav.
# Speech: Supertonic 3 and Kokoro. Word timings and a transcript check: Parakeet. All run locally. VOICE_DIR holds the models (see build.sh).
import json,os,re,sys,glob,hashlib,difflib,numpy as np,soundfile as sf
from concurrent.futures import ProcessPoolExecutor
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
M=os.environ['VOICE_DIR'];SR=44100;FPS=24
# voice: engine, speaker, speed, pitch, loudness
V={'n':('st',5,1.14,1.05,1),'N':('st',5,1.12,1.06,1),'mom':('st',2,1.08,1.0,1),'gus':('kk','am_puck',1.08,1.10,1),'brock':('st',9,1.10,1.12,1.05),'ivy':('st',1,1.12,1.0,1),'pike':('kk','bf_isabella',.98,.95,1),
   'grubb':('st',6,1.12,.94,1.05),'iris':('st',4,.98,.94,1),'gold':('kk','bm_george',1.0,.97,1),'dana':('st',3,1.16,1.0,1),'lily':('st',0,1.0,1.17,.95),'mayor':('st',7,1.06,.92,1),'cop':('st',8,1.10,1.02,1),'eye':('st',9,.92,.80,1.1),'crowd':('*',0,1.1,1.0,.8)}
SAY={"Missus":"Missus","Bawk bawk bawk":"Bock bock bock","Bawk":"Bock"}
_K={}
def st():
    if 'st' not in _K:
        import sherpa_onnx as so;D=glob.glob(M+'/*supertonic-3*/')[0]
        m=so.OfflineTtsSupertonicModelConfig(D+'duration_predictor.int8.onnx',D+'text_encoder.int8.onnx',D+'vector_estimator.int8.onnx',D+'vocoder.int8.onnx',D+'tts.json',D+'unicode_indexer.bin',D+'voice.bin')
        _K['st']=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=m,num_threads=1)))
    return _K['st']
def kk():
    if 'kk' not in _K:
        import onnxruntime as ort;from kokoro_onnx import Kokoro
        o=ort.SessionOptions();o.intra_op_num_threads=1;_K['kk']=Kokoro.from_session(ort.InferenceSession(M+'/kokoro-v1.0.onnx',o),M+'/voices-v1.0.bin')
    return _K['kk']
def asr():
    if 'asr' not in _K:
        import sherpa_onnx as so;A=glob.glob(M+'/*parakeet-tdt-0.6b-v2-int8/')[0]
        _K['asr']=so.OfflineRecognizer.from_transducer(A+'encoder.int8.onnx',A+'decoder.int8.onnx',A+'joiner.int8.onnx',A+'tokens.txt',num_threads=1,model_type='nemo_transducer')
    return _K['asr']
def raw(eng,spk,speed,text):
    if eng=='st':
        import sherpa_onnx as so;g=so.GenerationConfig();g.sid=spk;g.num_steps=16;g.speed=speed;g.extra={'lang':'en'};r=st().generate(text,g);return np.array(r.samples),r.sample_rate
    a,r=kk().create(text,voice=spk,speed=speed,lang='en-gb' if spk[0]=='b' else 'en-us');return a,r
norm=lambda s:re.sub(r"[^a-z0-9']","",s.lower())
def words(a,text):
    # recogniser gives sub-word tokens with times; map them onto the script's words, fill gaps by letter count
    x=resample_poly(a,16000,SR).astype('f');s=asr().create_stream();s.accept_waveform(16000,np.concatenate([np.zeros(4000,'f'),x,np.zeros(6000,'f')]));asr().decode_stream(s);r=s.result
    H=[]
    for tok,t in zip(r.tokens,r.timestamps):
        if tok.startswith((' ','▁')) or not H: H.append([tok.strip(' ▁'),max(0,t-.25)])
        else: H[-1][0]+=tok
    W=text.split();A=[norm(w) for w in W];B=[norm(h[0]) for h in H];T=[None]*len(W)
    for i,j,n in difflib.SequenceMatcher(None,A,B,autojunk=False).get_matching_blocks():
        for k in range(n): T[i+k]=H[j+k][1]
    D=len(a)/SR
    if T[0] is None or T[0]>.3: T[0]=0.0
    i=0
    while i<len(W):
        if T[i] is None:
            j=i
            while j<len(W) and T[j] is None: j+=1
            t0=T[i-1];t1=T[j] if j<len(W) else D;L=[len(A[k])+2 for k in range(i-1,j)];c=np.cumsum(L)/sum(L)
            for k in range(i,j): T[k]=float(t0+(t1-t0)*c[k-i])
            i=j
        else: i+=1
    for i in range(1,len(T)): T[i]=max(T[i],T[i-1]+.04)
    return [[w,round(t,3)] for w,t in zip(W,T)],r.text.strip(),difflib.SequenceMatcher(None,A,B,autojunk=False).ratio()
def synth(job):
    who,text,k=job;eng,spk,sp,pitch,vol=V[who];h=hashlib.md5(repr((job,V[who],4)).encode()).hexdigest()[:12];f=f'build/voice/{h}.wav';j=f[:-3]+'json'
    if not os.path.exists(j):
        say=text
        for q,w in SAY.items(): say=say.replace(q,w)
        best=None
        for tr in range(3):
            outs=[]
            for e,s,pp in ([('st',5,1.06),('st',1,1),('st',8,1),('st',3,1)] if eng=='*' else [(eng,spk,pitch)]):
                a,r=raw(e,s,sp*k*(1+.02*tr),say);a=resample_poly(a,SR,r) if r!=SR else a;outs.append(resample_poly(a,100,round(100*pp)) if pp!=1 else a)
            a=np.zeros(max(map(len,outs))+5000)
            for i,o in enumerate(outs): a[i*900:i*900+len(o)]+=o
            env=np.convolve(abs(a),np.ones(441)/441,'same');idx=np.where(env>.02*env.max())[0];a=a[max(0,idx[0]-900):idx[-1]+2600]
            w,hyp,sc=words(a,text)
            if best is None or sc>best[3]: best=(a,w,hyp,sc)
            if sc>.92 or len(text.split())<3: break
        a,w,hyp,sc=best
        # shorten long silences inside a line so the pace stays quick
        e=np.convolve(abs(a),np.ones(882)/882,'same')>.018*abs(a).max();keep=np.ones(len(a),bool);i=0;lim=int(.30*SR)
        while i<len(a):
            if not e[i]:
                q=i
                while q<len(a) and not e[q]: q+=1
                if q-i>lim and q<len(a): keep[i+lim//2:q-lim//2]=False
                i=q
            else: i+=1
        m=np.concatenate([[0],np.cumsum(keep)])/SR;w=[[x,round(float(m[min(len(m)-1,int(t*SR))]),3)] for x,t in w];a=a[keep]
        n=int(.012*SR);a[:n]*=np.linspace(0,1,n);a[-n:]*=np.linspace(1,0,n)
        if who=='eye':
            t=np.arange(len(a))/SR;low=resample_poly(resample_poly(a,3,2),1,1)[:len(a)];b=a+.55*np.roll(a,int(.013*SR))*np.sin(2*np.pi*31*t)+.35*np.roll(a,int(.027*SR));b=sosfilt(butter(2,3800,'low',fs=SR,output='sos'),b)
            R=np.random.default_rng(3);ir=R.standard_normal(int(1.1*SR))*np.exp(-np.arange(int(1.1*SR))/SR*5);ir/=np.sqrt((ir**2).sum());b=np.concatenate([b,np.zeros(int(.5*SR))]);a=b+.5*fftconvolve(b,ir)[:len(b)]
        r=np.sqrt(np.mean(a[abs(a)>.02*abs(a).max()]**2));a=a*.13/r*vol;a=np.tanh(a*1.15)/1.15
        sf.write(f,a,SR);json.dump(dict(words=w,hyp=hyp,score=sc),open(j,'w'))
    return f,json.load(open(j))
def shape(a):
    h=SR//FPS;env=[];vis=[]
    for j in range(0,len(a),h):
        w=a[j:j+h];env.append(round(float(np.sqrt(np.mean(w**2)))/.19,3));q=abs(np.fft.rfft(w*np.hanning(len(w)),2048))**2;fr=np.fft.rfftfreq(2048,1/SR);m=(fr>250)&(fr<5000);ce=(q[m]*fr[m]).sum()/(q[m].sum()+1e-9);vis.append(round(float(np.clip((ce-600)/1500,0,1)),2))
    return env,vis
if __name__=='__main__':
    S=json.load(open('build/story.json'));jobs=[(b['who'],b['text'],b.get('sp') or 1) for s in S for b in s['beats'] if b['who']!='_']
    if len(sys.argv)>1: k,n=map(int,sys.argv[1:3]); [synth(j) for j in jobs[k::n]]; sys.exit()
    files=[synth(j) for j in jobs];t=0;out=[];it=iter(files);parts=[];rep=[]
    for s in S:
        c=s.get('head') or .08;B=[]
        for b in s['beats']:
            if b['who']=='_': B.append(dict(who='_',t=round(c,3),d=b['text'],sfx=b.get('sfx')));c+=b['text'];continue
            f,m=next(it);a,_=sf.read(f);d=len(a)/SR;parts.append((t+c,a));e,v=shape(a);rep.append((m['score'],b['who'],b['text'],m['hyp']))
            B.append(dict(who=b['who'],text=b['text'],t=round(c,3),d=round(d,3),env=e,vis=v,words=m['words'],sfx=b.get('sfx')));c+=d+(.23 if b.get('gap') is None else b['gap'])
        D=round((c+(s.get('tail') or 0))*FPS)/FPS;out.append(dict(id=s['id'],m=s.get('m'),t=t,d=D,beats=B));t+=D
    mix=np.zeros(int(t*SR)+SR)
    for p,a in parts: i=int(p*SR);mix[i:i+len(a)]+=a[:len(mix)-i]
    sf.write('build/voice.wav',mix,SR);json.dump(dict(fps=FPS,dur=t,shots=out),open('build/timeline.json','w'))
    print(f'total {t:.1f}s = {t/60:.2f} min, {len(out)} shots, {len(jobs)} lines');rep.sort()
    for r in rep:
        if r[0]<.93: print(round(r[0],2),r[1],'|',r[2],'|',r[3])
