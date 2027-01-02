# Озвучить реплики: python voice/gen.py [зерно] [ключ …]  -> build/voice/*.wav (уже готовые пропускаются)
# Модель: siriusfreak/qwen3-tts-12hz-1.7b-ru-stress-cf (дообучена на русских ударениях), папка в MODEL_RU
import torch,sys,time,json,os,soundfile as sf,numpy as np
torch.set_num_threads(int(os.environ.get('TH',4)))
from qwen_tts import Qwen3TTSModel
OUT='build/voice';os.makedirs(OUT,exist_ok=True);J=json.load(open('voice/refs.json'))
MAP={'n':'narr','n_soft':'narrsoft','p':'patrick','p_soft':'patricksoft','pk':'patrick','mom_soft':'momsoft','teach':'teacher2','har':'narc','osk':'kid','em':'alina','em_soft':'alinasoft','tr':'tracy','tr_soft':'tracysoft','fr1':'toh','fr2':'kab','ded':'jack'}
m=Qwen3TTSModel.from_pretrained(os.environ['MODEL_RU'],device_map='cpu',dtype=torch.bfloat16); pr={}
def prompt(v):
    if v not in pr: pr[v]=m.create_voice_clone_prompt(ref_audio=f'voice/refs/{v}.flac',ref_text=J[v][1])
    return pr[v]
L=json.load(open('voice/lines.json')); jobs=[]
for l in L:
    if l['who']=='all':
        for w in ('kid','alina','vitya','coach'): jobs.append((l['k']+'_'+w,w,l['say']))
    else:
        k=l['who']+('_'+l['r'] if l['r'] else ''); jobs.append((l['k'],MAP.get(k,MAP.get(l['who'],l['who'])),l['say']))
only=set(sys.argv[2:]); seed=int(sys.argv[1]) if len(sys.argv)>1 else 1
if only: jobs=[j for j in jobs if j[0] in only]
jobs.sort(key=lambda j:(j[1],len(j[2])))
todo=[j for j in jobs if os.path.exists(f'voice/refs/{j[1]}.flac') and (only or not os.path.exists(f'{OUT}/{j[0]}.wav'))]
i=0
while i<len(todo):
    v=todo[i][1]; B=[]
    while i<len(todo) and todo[i][1]==v and len(B)<4: B.append(todo[i]); i+=1
    t=time.time();todo2=B;sd=seed
    # модель иногда обрывает реплику или тянет её: такие переозвучиваем с другим зерном
    for _ in range(7):
        torch.manual_seed(sd);pm=prompt(v)
        w,sr=m.generate_voice_clone(text=[b[2] for b in todo2],language=['Russian']*len(todo2),voice_clone_prompt=pm*len(todo2) if isinstance(pm,list) else pm,max_new_tokens=400)
        bad=[]
        for b,x in zip(todo2,w):
            r=len(b[2].replace('\u0301',''))/(len(x)/sr)
            if len(x)/sr<.35 or r>24 or (r<5.5 and len(b[2])>12):bad.append(b)
            else:sf.write(f'{OUT}/{b[0]}.wav',x,sr)
        if not bad:break
        todo2=bad;sd+=17
    print(v,[b[0] for b in B],'не вышло: '+str([b[0] for b in bad]) if bad else 'ок',round(time.time()-t,1),f'{i}/{len(todo)}',flush=True)
