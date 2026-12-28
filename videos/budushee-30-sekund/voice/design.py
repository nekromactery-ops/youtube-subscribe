# Придумать голоса по описанию: python voice/design.py [зерно] [имя …]  -> voice/refs/*.flac
# Модель: Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign (Apache-2.0), папка в MODEL_DESIGN
import torch,sys,os,json,soundfile as sf
from qwen_tts import Qwen3TTSModel
m=Qwen3TTSModel.from_pretrained(os.environ['MODEL_DESIGN'],device_map='cpu',dtype=torch.bfloat16);J=json.load(open('voice/refs.json'));only=sys.argv[2:]
for n,(ins,text) in J.items():
    if only and n not in only:continue
    torch.manual_seed(int(sys.argv[1]) if len(sys.argv)>1 else 1);w,sr=m.generate_voice_design(text=text,language='Russian',instruct=ins);sf.write(f'voice/refs/{n}.flac',w[0],sr);print(n,round(len(w[0])/sr,2),'с',flush=True)
