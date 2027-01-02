# Собирает озвучку в одну дорожку и тайминги сцен: build/timeline.json + build/voice.wav
# python timeline.py [--words]   (--words: распознать реплики, чтобы получить время каждого слова)
import json,os,re,sys,subprocess,difflib,numpy as np,soundfile as sf
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
SR=24000;FPS=24;H=SR//FPS;V='build/voice/'
script=json.loads(subprocess.check_output(['node','-e','console.log(JSON.stringify(require("./script")))']))
lines={l['k']:l for l in json.load(open('voice/lines.json'))}
norm=lambda w:re.sub('[^а-я0-9]','',w.lower().replace('ё','е').replace('\u0301',''))
VOL={'n':1,'n_soft':.95,'mom_soft':.9,'p_soft':.92,'v_soft':.92,'kat_soft':.92,'kid':.95,'dymbig':1.12,'dym_3':1.05}
TARGET=.115
ALL=('kid','alina','vitya','coach')
def trim(a,th=.012,pre=500,post=1500):
    e=np.abs(a);m=e.max()+1e-9;i=np.where(e>th*m*1.6)[0];return a[max(0,i[0]-pre):i[-1]+post]
def squeeze(a,mx=.62):
    # длинные паузы внутри реплики укорачиваем
    f=240;n=len(a)//f;e=np.sqrt(np.mean(a[:n*f].reshape(n,f)**2,1));q=e<.02*np.percentile(e,98)*2;out=[];i=0
    while i<n:
        j=i
        while j<n and q[j]:j+=1
        if j>i:
            L=(j-i)*f;K=int(mx*SR)
            if L>K: out+=[a[i*f:i*f+K//2],a[j*f-K//2:j*f]]
            else: out.append(a[i*f:j*f])
            i=j
        else: out.append(a[i*f:(i+1)*f]);i+=1
    return np.concatenate(out) if out else a
def level(a,vol=1):
    v=a[np.abs(a)>.03*np.abs(a).max()];a=a/(np.sqrt(np.mean(v**2))+1e-9)*TARGET*vol
    return np.tanh(a*1.15/.9)*.9/1.15*1.0
def pad(x,n):return np.pad(x,(0,max(0,n-len(x))))[:n]
def pitch(a,k,tempo=1):
    # высота без смены скорости
    a=a/(np.abs(a).max()+1e-9)*.8;r=subprocess.run(['ffmpeg','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',FX(k,tempo),'-f','f32le','-ar',str(SR),'-ac','1','-'],input=a.astype(np.float32).tobytes(),capture_output=True,check=True);return np.frombuffer(r.stdout,np.float32).astype(float)
FX=lambda k,t:f'rubberband=pitch={k}:tempo={t}:formant=shifted'
def hp(x,c):return sosfilt(butter(2,c,'high',fs=SR,output='sos'),x)
def load(k,l):
    if l['who']=='all':
        P=[f'{V}{k}_{w}.wav' for w in ALL]
        if not all(map(os.path.exists,P)):return None
        xs=[level(trim(sf.read(p)[0])) for p in P];n=max(map(len,xs))+6000;a=np.zeros(n)
        # подогнать длительности, чтобы кричали вместе
        L=np.median([len(x) for x in xs])
        for i,x in enumerate(xs):
            r=np.clip(len(x)/L,.8,1.25);y=np.interp(np.arange(0,len(x),r),np.arange(len(x)),x) if abs(r-1)>.04 else x;o=[0,500,300,800][i];a[o:o+len(y)][:]+=y[:max(0,n-o)]
        return level(trim(a),1.1)
    p=f'{V}{k}.wav'
    if not os.path.exists(p):return None
    a=sf.read(p)[0].astype(float);a=hp(squeeze(trim(a)),70)
    # Дымок растёт вместе с голосом: маленький пищит, большой басит, над домами гудит
    if l['who']=='dym':
        r=l['r'] or '1';a=pitch(a,{'1':1.3,'2':1.04,'3':.84}[r],{'1':1.04,'2':1,'3':1}[r])
        if r=='3':a=a+.35*pad(pitch(a,.5),len(a));a=a+.3*np.roll(a,int(.021*SR))
    if l['who']=='dymbig':
        b=pitch(a,.86,.95);s=pad(pitch(b,.5),len(b));b=b+.6*sosfilt(butter(2,420,fs=SR,output='sos'),s);b=b+.12*np.roll(b,int(.017*SR))+.05*np.roll(b,int(.041*SR));b=b+.7*sosfilt(butter(2,1800,'high',fs=SR,output='sos'),b);a=np.tanh(b/np.abs(b).max()*1.5)
    a=level(a,VOL.get(l['who']+('_'+l['r'] if l['r'] else ''),1))
    return a
cache='build/words.json';W=json.load(open(cache)) if os.path.exists(cache) else {}
wm=None
def words(k,a,text):
    global wm
    key=f'{k}:{len(a)}:{abs(a).sum():.1f}'
    if W.get(k,{}).get('key')!=key:
        if '--words' not in sys.argv:return None
        if wm is None:
            from faster_whisper import WhisperModel;wm=WhisperModel(os.environ['WHISPER'],device='cpu',compute_type='int8',cpu_threads=4)
        best=None
        # с подсказкой точнее, но иногда распознаётся ерунда: тогда ещё раз без подсказки
        for pr in(text,None):
            sg,_=wm.transcribe(resample_poly(a,2,3).astype(np.float32),language='ru',word_timestamps=True,initial_prompt=pr,beam_size=3,condition_on_previous_text=False)
            w=[[w.word.strip(),float(w.start),float(w.end)] for s in sg for w in s.words];q=difflib.SequenceMatcher(None,''.join(map(norm,text.split())),''.join(norm(x[0]) for x in w)).ratio()
            if best is None or q>best[0]:best=(q,w)
            if best[0]>.9:break
        W[k]={'key':key,'w':best[1]};json.dump(W,open(cache,'w'),ensure_ascii=False)
    hw=[w for w in W[k]['w'] if norm(w[0])];ow=text.split(' ');on=[norm(w) for w in ow];D=len(a)/SR
    T=[None]*len(ow)
    for t,i,j,n in ((*('m',),*b) for b in difflib.SequenceMatcher(None,on,[norm(h[0]) for h in hw],autojunk=False).get_matching_blocks()):
        for q in range(n):T[i+q]=[hw[j+q][1],hw[j+q][2]]
    i=0
    while i<len(T):
        if T[i] is None:
            j=i
            while j<len(T) and T[j] is None:j+=1
            s=T[i-1][1] if i else .02;e=T[j][0] if j<len(T) else D-.06
            if e-s<.08*(j-i):e=s+.08*(j-i)
            L=[len(x)+1 for x in on[i:j]];S=sum(L);c=s
            for q in range(i,j):x=(e-s)*L[q-i]/S;T[q]=[c,c+x];c+=x
            i=j
        else:i+=1
    p=0
    for x in T:x[0]=max(x[0],p);x[1]=max(x[1],x[0]+.05);p=x[1]
    return [dict(w=o,a=round(x[0],3),b=round(x[1],3)) for o,x in zip(ow,T)]
t=0;out=[];parts=[];miss=0
for sid,mus,beats in script:
    c=.12;B=[]
    for i,b in enumerate(beats):
        if b[0]=='_':B.append(dict(who='_',t=round(c,3),d=b[1]));c+=b[1];continue
        k=f'{sid}_{i}';l=lines[k];o=b[2] if len(b)>2 else {};a=load(k,l)
        if a is None:
            miss+=1;d=max(.5,len(b[1])/13.5);n=int(d*FPS);e=[.35+.5*abs(np.sin(j*.9)) for j in range(n)];ws=None
        else:
            d=len(a)/SR;parts.append((t+c,a,l['who'],sid));e=[round(float(np.sqrt(np.mean(a[j:j+H]**2)))/.17,3) for j in range(0,len(a),H)];ws=words(k,a,b[1])
        B.append(dict(who=b[0],text=b[1],t=round(c,3),d=round(d,3),env=[round(float(x),3) for x in e],words=ws));c+=d+o.get('g',.27)
    D=round(c*FPS)/FPS;out.append(dict(id=sid,m=mus or None,t=round(t,4),d=D,beats=B));t+=D
mix=np.zeros(int(t*SR)+SR)
ir=np.random.default_rng(1).standard_normal(int(1.1*SR))*np.exp(-np.arange(int(1.1*SR))/SR*6);ir/=np.sqrt((ir**2).sum())
# эхо помещений: камеры и коридоры гулкие, суд просторный, улица почти сухая
WET={'warn':.07,'hook1':.05,'hook2':.06,'title':.1,'home2':.04,'fork':.05,'br1':.13,'br2':.13,'br3':.15,'quit2':.06,'quit3':.07,'stat':.08,'pawn1':.05,'pawn2':.06,'exp1':.13,'body1':.1,'body2':.1,'par1':.05,'par2':.14,'par3':.12,'shop1':.14,'shop2':.12,'toha2':.17,'n143a':.07,'n143b':.07,'pol1':.11,'pol2':.09,'pol3':.09,'pol4':.1,'cl1':.06,'cl2':.1,'cl3':.05,'cl4':.07,'court':.15,'help':.04}
for p,a,who,sid in parts:
    w=WET.get(sid,.03)*(1 if who!='n' else .6)+(.04 if who=='dymbig' else 0)
    a=np.concatenate([a,np.zeros(int(.9*SR))]);y=a+w*fftconvolve(a,ir)[:len(a)];i=int(p*SR);y=y[:len(mix)-i];mix[i:i+len(y)]+=y
sf.write('build/voice.wav',mix.astype(np.float32),SR);json.dump(dict(fps=FPS,dur=t,shots=out),open('build/timeline.json','w'),ensure_ascii=False)
print(f'{t:.1f} с = {t/60:.2f} мин, сцен {len(out)}, реплик {len(parts)}, без звука {miss}')
