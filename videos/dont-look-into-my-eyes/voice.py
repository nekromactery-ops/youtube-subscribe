# Voices every line of story.json, then writes build/timeline.json and build/voice.wav
import json,sys,os,re,hashlib,numpy as np,soundfile as sf
from concurrent.futures import ProcessPoolExecutor
from scipy.signal import resample_poly
M=os.environ['KOKORO_DIR']; SR=24000; FPS=24
V={'n':('am_puck',1.0,1.04,1),'N':('am_puck',1.0,1.05,1),'mom':('af_bella',.96,1,1),'maya':('af_heart',.97,1.02,1),'leo':('am_fenrir',1.04,1.05,1),'teach':('bm_george',.9,.97,1),
   'chloe':('af_kore',1.02,1.05,1),'jin':('af_aoede',1.02,1.05,1),'zoe':('af_sky',1.0,1.06,1),'aisha':('af_nova',1.0,1.04,1),'priya':('af_sarah',1.02,1.05,1),'star':('bf_emma',.97,1.03,1),'crowd':('*',1.05,1.04,.75)}
def synth(job):
    global K
    who,text,k=job; vs,sp,pitch,vol=V[who]; sp*=k; text=text.replace('*','')
    f='build/voice/'+hashlib.md5(repr((job,V[who])).encode()).hexdigest()[:12]+'.wav'
    if not os.path.exists(f):
        if 'K' not in globals():
            import onnxruntime as ort; from kokoro_onnx import Kokoro
            o=ort.SessionOptions(); o.intra_op_num_threads=1
            K=Kokoro.from_session(ort.InferenceSession(M+'/kokoro-v1.0.onnx',o),M+'/voices-v1.0.bin')
        outs=[]
        for v in (['af_kore','af_nova','af_sky','af_sarah','af_aoede'] if vs=='*' else [vs]):
            a,_=K.create(text,voice=v,speed=sp,lang='en-gb' if v[0]=='b' else 'en-us')
            a=resample_poly(a,100,round(100*pitch)); outs.append(a)
        n=max(map(len,outs))+4000; a=np.zeros(n)
        for i,o in enumerate(outs): a[i*700:i*700+len(o)]+=o
        idx=np.where(abs(a)>.012*abs(a).max())[0]; a=a[max(0,idx[0]-600):idx[-1]+1400]
        r=np.sqrt(np.mean(a[abs(a)>.02*abs(a).max()]**2)); a=np.clip(a*.11/r*vol,-.95,.95)
        sf.write(f,a,SR)
    return f
if __name__=='__main__':
    S=json.load(open('build/story.json')); jobs=[(b['who'],b['text'],b.get('sp') or 1) for s in S for b in s['beats'] if b['who']!='_']
    with ProcessPoolExecutor(4) as ex: files=list(ex.map(synth,jobs,chunksize=4))
    t=0; out=[]; it=iter(files); parts=[]
    for s in S:
        c=s.get('head') or .12; B=[]
        for b in s['beats']:
            if b['who']=='_': B.append(dict(who='_',t=round(c,3),d=b['text'],sfx=b.get('sfx'))); c+=b['text']; continue
            a,_=sf.read(next(it)); d=len(a)/SR; parts.append((t+c,a)); h=SR//FPS
            e=[round(float(np.sqrt(np.mean(a[j:j+h]**2)))/.17,3) for j in range(0,len(a),h)]
            B.append(dict(who=b['who'],text=b['text'],t=round(c,3),d=round(d,3),env=e,sfx=b.get('sfx'))); c+=d+(.27 if b.get('gap') is None else b['gap'])
        D=round((c+(s.get('tail') or 0))*FPS)/FPS; out.append(dict(id=s['id'],m=s.get('m'),t=t,d=D,beats=B)); t+=D
    mix=np.zeros(int(t*SR)+SR)
    for p,a in parts: i=int(p*SR); mix[i:i+len(a)]+=a
    sf.write('build/voice.wav',mix,SR); json.dump(dict(fps=FPS,dur=t,shots=out),open('build/timeline.json','w'))
    print(f'total {t:.1f}s = {t/60:.2f} min, {len(out)} shots, {len(jobs)} lines')
