# Озвучить реплики: python voice/gen.py [зерно] [ключ …]  -> build/voice/*.wav (уже готовые пропускаются)
# Модель: siriusfreak/qwen3-tts-12hz-1.7b-ru-stress-cf (дообучена на русских ударениях), папка в MODEL_RU
import torch,sys,time,soundfile as sf,json,os,numpy as np
torch.set_num_threads(4)
from qwen_tts import Qwen3TTSModel
OUT='build/voice';os.makedirs(OUT,exist_ok=True);J=json.load(open('voice/refs.json'))
MAP={'n':'narr','n_soft':'narrsoft','p':'patrick','p_soft':'patricksoft','p_loud':'patrickloud','pt':'patrick','doc':'doc2','sem':'sem2','agent':'agent2','teach':'teacher2','alina_soft':'alinasoft','kiosk':'gran'}
m=Qwen3TTSModel.from_pretrained(os.environ['MODEL_RU'],device_map='cpu',dtype=torch.bfloat16); pr={}
def prompt(v):
    if v not in pr: pr[v]=m.create_voice_clone_prompt(ref_audio=f'voice/refs/{v}.flac',ref_text=J[v][1])
    return pr[v]
L=json.load(open('voice/lines.json')); jobs=[]
for l in L:
    if l['who']=='all':
        for w in ('mom','gran','kid','coach','tolik','alina'): jobs.append((l['k']+'_'+w,w,l['say']))
    else:
        k=l['who']+('_'+l['r'] if l['r'] else ''); jobs.append((l['k'],MAP.get(k,MAP.get(l['who'],l['who'])),l['say']))
only=set(sys.argv[2:]); seed=int(sys.argv[1]) if len(sys.argv)>1 else 1
if only: jobs=[j for j in jobs if j[0] in only]
jobs.sort(key=lambda j:(j[1],len(j[2])))
todo=[j for j in jobs if only or not os.path.exists(f'{OUT}/{j[0]}.wav')]
i=0
while i<len(todo):
    v=todo[i][1]; B=[]
    while i<len(todo) and todo[i][1]==v and len(B)<4: B.append(todo[i]); i+=1
    t=time.time(); torch.manual_seed(seed)
    w,sr=m.generate_voice_clone(text=[b[2] for b in B],language=['Russian']*len(B),voice_clone_prompt=prompt(v)*len(B) if isinstance(prompt(v),list) else prompt(v),max_new_tokens=400)
    for b,x in zip(B,w): sf.write(f'{OUT}/{b[0]}.wav',x,sr)
    print(v,[b[0] for b in B],round(sum(len(x) for x in w)/sr,1),'s за',round(time.time()-t,1),f'{i}/{len(todo)}',flush=True)
