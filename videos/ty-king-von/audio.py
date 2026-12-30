# Музыка (своя: одна тема A–C–B–E проходит через весь фильм), звуковые эффекты и сведение с голосом
import json,os,subprocess,hashlib,numpy as np,soundfile as sf,mido
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
SR=44100;SF2=os.environ.get('SF2','/usr/share/sounds/sf2/FluidR3_GM.sf2');R=np.random.default_rng(11);TL=json.load(open('build/timeline.json'));N=int((TL['dur']+1)*SR);os.makedirs('build/mid',exist_ok=True)
BPS=2.35 # удары в секунду: та же сетка, по которой качается картинка
T=lambda d:np.arange(int(d*SR))/SR
def flt(x,c,k,o=2):return sosfilt(butter(o,c,k,fs=SR,output='sos'),x,axis=0)
lp=lambda x,c,o=2:flt(x,min(c,20000),'low',o);hp=lambda x,c,o=2:flt(x,c,'high',o);bp=lambda x,a,b:flt(x,[a,b],'band')
nz=lambda d:R.standard_normal(int(d*SR))
st2=lambda x:x if x.ndim==2 else np.stack([x,x],1)
Z=lambda d:np.zeros((int(d*SR),2))
def add(b,x,s,g=1):
    x=st2(x);i=int(s*SR)
    if i<0:x=x[-i:];i=0
    if i<len(b):m=min(len(x),len(b)-i);b[i:i+m]+=x[:m]*g
    return b
def sweep(a,b,d,fn=np.sin):t=T(d);return fn(2*np.pi*np.cumsum(a*(b/a)**(t/d))/SR)
def play(notes,name,gain=.6,tail=1.5):
    # notes: (сек, длит, программа|'d', нота, громкость)
    notes=[(round(float(a),4),round(float(b),3),p,int(k),int(v)) for a,b,p,k,v in notes];key=hashlib.md5(repr((notes,gain,tail)).encode()).hexdigest()[:12];f=f'build/mid/{name}_{key}.wav'
    if not os.path.exists(f):
        m=mido.MidiFile(ticks_per_beat=480);tr=mido.MidiTrack();m.tracks.append(tr);ch={};ev=[]
        for t,d,p,k,v in notes:
            if p=='d':c=9
            else:
                if p not in ch:
                    ch[p]=[c for c in range(16) if c!=9][len(ch)];ev.append((0,0,mido.Message('program_change',channel=ch[p],program=p)));ev.append((0,1,mido.Message('control_change',channel=ch[p],control=10,value=[64,40,88,52,76,30,98,64,46,82][len(ch)%10])));ev.append((0,1,mido.Message('control_change',channel=ch[p],control=91,value=70)))
                c=ch[p]
            v=int(np.clip(v,1,127));k=int(np.clip(k,0,127));ev.append((max(0,t),3,mido.Message('note_on',channel=c,note=k,velocity=v)));ev.append((t+d,2,mido.Message('note_off',channel=c,note=k)))
        ev.sort(key=lambda e:(e[0],e[1]));last=0
        for t,_,msg in ev:q=int(round(t*960));msg.time=max(0,q-last);last=max(last,q);tr.append(msg)
        tr.append(mido.MetaMessage('end_of_track',time=int(tail*960)));m.save(f[:-4]+'.mid')
        subprocess.run(['fluidsynth','-ni','-q','-g',str(gain),'-r',str(SR),'-F',f,SF2,f[:-4]+'.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    return sf.read(f)[0]
def one(p,ks,d=1.5,v=100,tail=1.5,step=0):return play([(i*step,d,p,k,v) for i,k in enumerate(ks)],'one',tail=tail)
# ---- гармония ----
Q={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'m7':(0,3,7,10),'M7':(0,4,7,11),'m9':(0,3,7,14),'9':(0,4,7,14),'s4':(0,5,7),'s2':(0,2,7),'d':(0,3,6)}
NN={'C':0,'Db':1,'D':2,'Eb':3,'E':4,'F':5,'Gb':6,'G':7,'Ab':8,'A':9,'Bb':10,'B':11}
def ch(s):r=s[:2] if s[:2] in NN else s[:1];return NN[r],Q[s[len(r):]]
D={'K':36,'S':38,'r':37,'H':42,'O':46,'x':70,'t':41,'m':45,'w':75}
# партии: (программа, 16 шагов, октава, громкость, длина в шагах): цифры — ступени аккорда, * — аккорд, b — бас
# мелодия: по тактам, «шаг:нота:длина», нота в полутонах от до пятой октавы (ля = 9)
TH=['0:9:4 4:12:4 8:11:8','0:4:12','0:9:4 4:12:4 8:14:4 12:12:4','0:11:14'] # главная тема
M={
'night':dict(bpm=66,ch='Am9 FM7 Am9 Es4',p=[(89,'*---------------',4,52,16),(43,'b---------------',2,66,16),(0,'....2...1...0...',5,34,5)],mel=(0,['']*2+TH,4,62)),
'title':dict(bpm=141,ch='Am F',p=[(48,'*.....*.....*...',4,96,3),(47,'b.....b.....b.bb',2,118,3),(52,'*---------------',4,84,16),(43,'b---------------',2,92,16)],dr='K.....K.....S.S.',mel=(60,['0:9:4 4:12:4 8:11:8','0:16:6 6:14:4 10:12:6'],4,96)),
'tender':dict(bpm=70,ch='FM7 G Am C FM7 G C Es4',p=[(0,'0.1.2.3.2.1.2.1.',4,48,3),(48,'*---------------',4,34,16),(43,'b---------------',3,40,16)],mel=(73,['','0:7:8 8:11:8','0:9:4 4:12:4 8:11:8','0:7:12','0:9:4 4:12:4 8:14:8','0:14:6 6:12:4 10:11:6','0:12:14',''],4,58)),
'street':dict(bpm=88,ch='Am7 FM7 Dm7 Em7',p=[(4,'*..*....*..*....',4,58,3),(33,'b..b..b...b..b..',2,92,2),(28,'....2.......3...',4,44,1)],dr='K.H.S.HHK.K.S.HH',mel=(11,['','4:12:2 6:11:2 8:9:6','','2:9:2 4:12:2 6:14:2 8:11:6'],4,50)),
'sad':dict(bpm=60,ch='Am F C Em',p=[(0,'0..1..2..1..2..1',4,46,4),(48,'*---------------',4,36,16),(42,'b---------------',3,56,16)],mel=(0,TH,5,58)),
'rules':dict(bpm=94,ch='Am Am Dm E',p=[(45,'0.0.1.0.2.0.1.0.',4,62,1),(43,'b.......b.......',2,92,7),(89,'*---------------',3,46,16)],dr='w...w..rw...w.r.'),
'tension':dict(bpm=100,ch='Am Am F E',p=[(48,'0000000000000000',3,58,1),(44,'*---------------',4,48,16),(43,'b...b...b...b...',2,92,2),(47,'b.......b.......',2,92,2)],dr='w...w...w...w.ww',mel=(42,['','0:9:8 8:12:8','','0:11:8 8:8:8'],3,72)),
'cell':dict(bpm=60,ch='Am Am F E',p=[(95,'*---------------',3,56,16),(43,'b---------------',2,70,16),(47,'b...............',2,96,4),(98,'....2.......1...',5,34,3)],dr='w...w...w...w...'),
'cell2':dict(bpm=70.5,ch='Am F C G',p=[(0,'0.1.2.1.0.1.2.1.',4,46,3),(89,'*---------------',4,40,16),(42,'b---------------',3,44,16)],mel=(11,['','']+TH,5,46)),
'hope':dict(bpm=94,ch='F G Am C F G C C',p=[(0,'0.2.1.2.0.2.1.2.',5,60,2),(48,'*...*...*...*...',4,54,3),(33,'b...b...b...b.b.',2,84,3),(61,'*---------------',4,34,16)],dr='K.H.S.H.K.K.S.HH',mel=(60,['0:12:4 4:14:4 8:17:8','0:19:4 4:17:4 8:14:8','0:21:4 4:24:4 8:23:8','0:19:14','0:21:4 4:24:4 8:26:8','0:26:6 6:24:4 10:23:6','0:24:16',''],3,66)),
'tension2':dict(bpm=141,ch='Am Bb Am E',p=[(48,'0000000000000000',4,78,1),(44,'*---------------',4,70,16),(47,'b..b..b.b..b..bb',2,112,2),(43,'b---------------',2,100,16)],dr='t..t..t.t..t..tt'),
'finale':dict(bpm=66,ch='F G Am C F G Am Am',p=[(0,'0.1.2.3.2.1.2.1.',4,52,3),(48,'*---------------',4,46,16),(43,'b---------------',3,54,16),(52,'*---------------',4,34,16)],mel=(0,['0:9:4 4:12:4 8:11:8','0:14:4 4:11:4 8:7:8','0:9:4 4:12:4 8:16:8','0:19:4 4:16:4 8:12:8','0:9:4 4:12:4 8:14:8','0:14:6 6:12:4 10:11:6','0:9:16','0:9:16'],5,70)),
}
def score(o,d,off=0,quiet=0):
    st=60/o['bpm']/4;C=o['ch'].split();nt=[];bar=0
    while bar*16*st<d+.2:
        t0=off+bar*16*st;r,q=ch(C[bar%len(C)])
        for p,pt,oc,v,L in o['p']:
            base=12*(oc+1)+r-(12 if r>7 else 0)
            for i,x in enumerate(pt):
                if x in '.-':continue
                t=t0+i*st+R.integers(0,9)/1000;vv=v*(1.06 if i%8==0 else .97 if i%4==0 else .88)*(.96+.08*R.random());ln=L*st*.96
                if x=='b':nt.append((t,ln,p,base,vv))
                elif x=='*':nt+=[(t+j*.008,ln,p,base+s+(12 if base+s<12*(oc+1)-3 else 0),vv) for j,s in enumerate(q)]
                else:j=int(x);nt.append((t,ln,p,base+q[j%len(q)]+12*(j//len(q)),vv))
        for i,x in enumerate(o.get('dr') or ''):
            if x!='.':nt.append((t0+i*st+R.integers(0,6)/1000,.2,'d',D[x],(88 if x in'KS' else 54)*(.9+.2*R.random())))
        if o.get('mel'):
            p,B,oc,v=o['mel']
            for tk in B[bar%len(B)].split():s,k,l=map(int,tk.split(':'));nt.append((t0+s*st+R.integers(0,12)/1000,l*st*.98,p,12*(oc+1)+k,v*(.93+.12*R.random())))
        bar+=1
    return nt
# ---- бит: барабаны и бас синтезированы здесь же ----
def kick():t=T(.32);return np.tanh(2.4*np.sin(2*np.pi*(48*t+7*(1-np.exp(-t*42))))*np.exp(-t*9))+bp(nz(.32),1500,6000)*np.exp(-t*160)*.3
def snare():t=T(.26);b=bp(nz(.26),900,8500)*np.exp(-t*20)*.8+np.sin(2*np.pi*(185*t+3*(1-np.exp(-t*50))))*np.exp(-t*28)*.7;[b.__setitem__(slice(int(o*SR),None),b[int(o*SR):]+bp(nz(.26),1200,6000)[:len(b)-int(o*SR)]*np.exp(-T(.26)[:len(b)-int(o*SR)]*55)*.5) for o in(.008,.019)];return b
def hat(d=.05):t=T(d+.03);return hp(nz(d+.03),7500)*np.exp(-t/d*3.4)
def sub(f0,f1,d):
    t=T(d);u=np.clip((t-d*.55)/(d*.3),0,1);f=f0*(f1/f0)**(u*u*(3-2*u));return np.tanh(2.1*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*1.1))*np.clip(t/.004,0,1)*np.clip((d-t)/.03,0,1)
def drill(lv,d,off):
    st=1/BPS/4;bar=16*st;b=Z(d+2);C=['Am','F','Dm','E'];F0={'Am':55.,'F':43.65,'Dm':36.71*2,'E':41.2};K,S_=kick(),snare();H=[hat(.05),hat(.035),hat(.16)]
    nt=[];n=0
    BELL=['0:9:3 3:12:3 6:11:2 10:4:4','0:9:3 3:12:3 6:14:2 10:12:4','0:14:3 3:12:3 6:9:2 10:5:4','0:11:3 3:8:3 6:4:2 10:11:2 13:12:2']
    CNT=['','8:16:2 10:17:2 12:16:4','','8:20:2 10:21:2 12:20:4']
    while n*bar<d+.1:
        t0=off+n*bar;c=C[n%4];r,q=ch(c);g=lambda s:t0+s*st
        nt+=[(t0,bar*.98,89,60+(r if r<8 else r-12)+s-(12 if r+s>10 else 0),44) for s in q]
        nt+=[(g(s),l*st,11 if lv<3 else 14,60+k,(56 if lv else 40)*(.94+.1*R.random())) for s,k,l in (map(int,x.split(':')) for x in BELL[n%4].split())]
        nt+=[(g(s),l*st,0,48+k,64) for s,k,l in (map(int,x.split(':')) for x in BELL[n%4].split())] if lv>=1 else []
        if lv>=2:nt+=[(g(s),st*.8,45,60+(r if r<8 else r-12)+q[i%3],58) for i,s in enumerate((0,3,6,8,11,14))]
        if lv>=3:nt+=[(t0,bar*.96,52,60+(r if r<8 else r-12)+s,50) for s in q]+[(g(s),l*st,48,72+k-12,62) for s,k,l in (map(int,x.split(':')) for x in CNT[n%4].split())]
        if lv>=4:nt+=[(g(s),st*2.4,61,48+(r if r<8 else r-12)+x,82) for s in((0,6,12) if n%2 else (0,)) for x in q]
        for s in range(16):
            if s%2==0 or (n%2 and s in(7,15)):
                roll=(s==14 and n%2) or (s==6 and n%4==2)
                if roll:[add(b,H[1],g(s)+j*2*st/6,(.2+.05*j)*(.7 if not lv else 1)) for j in range(6)]
                else:add(b,H[0],g(s)+R.random()*.004,(.42 if s%4==0 else .3)*(.7 if not lv else 1))
        if lv>=1:
            add(b,S_,g(8),.85);n%4==3 and add(b,S_,g(15),.42)
            f=F0[c];nx=F0[C[(n+1)%4]]
            for s,l,a,z in(((0,5,f,f),(6,4,f,f),(11,5,f,f*2)) if n%2==0 else ((0,3,f,f),(3,4,f*1.5,f),(10,3,f,f),(13,3,f*2,nx))):add(b,sub(a,z,l*st),g(s),.33);add(b,K,g(s),.4)
        elif n%2==0:add(b,K,g(0),.4)
        n+=1
    m=play(nt,f'drill{lv}',gain=.55);x=Z(d+2);add(x,m,0,3.3);t=np.arange(len(x))/SR
    if lv==0: # фильтр медленно открывается
        lo=lp(x+b,500);k=np.clip(t/d,0,1)[:,None]**1.5;return lo*(1-k)+(x+b)*k
    return x+b
def music(m,d,a):
    off=(-a*BPS%1)/BPS # начать ровно в долю общей сетки
    if m[:5]=='drill':return drill(int(m[5]),d,off)
    o=M[m];return play(score(o,d,off if m in('cell2','title','tension2') else 0),m,gain=.5)
# ---- эффекты ----
def vowel(f0,F,br=.04):ph=np.cumsum(f0)/SR;x=(ph%1)*2-1;x=lp(x,3800)+br*nz(len(f0)/SR+.001)[:len(f0)];return sum(bp(x,a*.88,a*1.12)*g for a,g in F)
def env(t,a,d,D):return np.clip(t/a,0,1)*np.clip((D-t)/d,0,1)
KID=((1000,1),(1700,.7),(3300,.45));AD=((730,1),(1180,.7),(2600,.4))
def voices(d,k,base,F,mod=None,spread=.3):
    b=Z(d);t=T(d)
    for i in range(k):
        f0=base*(1+spread*(R.random()-.5)*2)*(1+.03*np.sin(2*np.pi*(4+3*R.random())*t+i)+.06*np.sin(2*np.pi*(.5+R.random())*t+i*2));x=vowel(f0,[(a*(.93+.14*R.random()),g) for a,g in F],.15);x=x*mod(t,i) if mod else x;p=R.random();add(b,np.stack([x*(1-p*.7),x*(.3+p*.7)],1),0,1/k**.5)
    return b
def far(x,c=700,echo=.5):
    # далёкий звук: глухой, с эхом между домами
    x=st2(x);b=Z(len(x)/SR+1.6);add(b,lp(x,c),0);[add(b,lp(x,c*.7),o,echo*g) for o,g in((.19,.6),(.37,.4),(.62,.25),(.95,.14))];return b
def fx(n,L=0):
    if n=='pop':t=T(.14);return sweep(380,1150,.14)*np.exp(-t*24)
    if n=='ding':return one(9,[88,95],1.2,104,1)
    if n=='chime':return one(98,[69,72,76,81,84],1.2,80,1.4,.09)
    if n=='shing':return one(9,[93,100,105],1.4,96,1.2,.05)
    if n=='tick':
        b=Z(4.6)
        for i in range(10):t=T(.09);add(b,(bp(nz(.09),1800,5200)*np.exp(-t*110)+np.sin(2*np.pi*(1450 if i%2 else 1250)*t)*np.exp(-t*90)*.7),i*.42,1)
        return b
    if n=='hit':t=T(1.1);return st2(np.tanh(1.8*np.sin(2*np.pi*(46*t+9*(1-np.exp(-t*16))))*np.exp(-t*4))+lp(nz(1.1),700)*np.exp(-t*16)*.6)
    if n=='low':t=T(2.4);return st2((np.sin(2*np.pi*(38*t+4*(1-np.exp(-t*6))))+.4*np.sin(2*np.pi*57.5*t))*np.exp(-t*1.5)*np.minimum(t/.02,1)+lp(nz(2.4),160)*np.exp(-t*2)*.8)
    if n=='flat':return one(0,[33,45],4,86,3)
    if n=='rise':t=T(.9);return sweep(180,900,.9)*np.sin(np.pi*t/.9)**.7*.3+bp(nz(.9),600,5000)*(t/.9)**2*.4
    if n=='whoosh':t=T(.5);return bp(nz(.5),350,3800)*np.sin(np.pi*t/.5)**3
    if n=='slide':t=T(.32);return bp(nz(.32),900,5200)*np.sin(np.pi*(t/.32)**.7)**2
    if n=='rewind':t=T(.9);return (sweep(300,2400,.9,lambda q:np.sign(np.sin(q)))*.10*(np.sin(2*np.pi*22*t)>0)+bp(nz(.9),1500,6000)*.25)*np.sin(np.pi*t/.9)
    if n=='thud':t=T(.35);return np.sin(2*np.pi*(62*t+6*(1-np.exp(-t*30))))*np.exp(-t*13)*1.2+lp(nz(.35),900)*np.exp(-t*36)
    if n=='bagdrop':b=Z(.9);add(b,fx('thud'),0,1);add(b,fx('paper'),.04,.4);add(b,fx('thud'),.13,.35);return b
    if n=='shove':b=Z(.6);add(b,bp(nz(.18),300,2600)*np.sin(np.pi*T(.18)/.18)**2,0,.7);add(b,fx('thud'),.1,1);return b
    metal=lambda d,f0,k:sum(np.sin(2*np.pi*f0*q*T(d)+q)*np.exp(-T(d)*k*(1+q*.35))/(1+q*.3) for q in(1,1.51,2.32,3.17,4.6,5.9))
    if n in('cell','bars'):
        # решётка: катится и бьётся о засов
        b=Z(2.6);t=T(.36);add(b,bp(nz(.36),500,3200)*(.5+.5*np.sign(np.sin(2*np.pi*34*t)))*(t/.36)*.5,0);add(b,metal(1.9,148,2.6)*.7+hp(nz(1.9),1800)*np.exp(-T(1.9)*22)*.7,.36);add(b,fx('thud'),.36,1.1);add(b,metal(1.2,310,6)*.35,.47);return b
    if n=='gate':b=Z(2.6);t=T(1.1);add(b,bp(np.sign(np.sin(2*np.pi*np.cumsum(66+40*t+18*np.sin(13*t))/SR)),400,2400)*np.sin(np.pi*t/1.1)*.35,0);t=T(1.1);add(b,bp(np.sign(np.sin(2*np.pi*110*t))*(np.sin(2*np.pi*.9*t)>-.2),300,2200)*.0,0);add(b,metal(1.4,120,3)*.6,1.05);add(b,fx('thud'),1.05,1);return b
    if n=='cuff':b=Z(.7);[add(b,hp(metal(.25,1500,22),900)*.7+hp(nz(.25),4000)*np.exp(-T(.25)*90)*.6,o) for o in(0,.05,.1,.15,.38,.43)];return b
    if n=='gavel':b=Z(1.2);[add(b,(np.sin(2*np.pi*240*T(.3))*np.exp(-T(.3)*32)+np.sin(2*np.pi*620*T(.3))*np.exp(-T(.3)*50)*.6+lp(nz(.3),2500)*np.exp(-T(.3)*90)),o,g) for o,g in((0,1),(.3,.85))];return b
    if n=='siren':
        t=T(4.6);f=700+330*np.sin(2*np.pi*.42*t-1);x=lp((np.cumsum(f)/SR%1*2-1),1700)*np.sin(np.pi*t/4.6)**.7;return far(x,1100,.5)
    if n in('shots','shots2'):
        # далеко и глухо, без натурализма
        b=Z(2.4);[add(b,lp(nz(.22),420)*np.exp(-T(.22)*30)*3+np.sin(2*np.pi*70*T(.22))*np.exp(-T(.22)*26)*.8,o,g) for o,g in(((0,1),(.2,.8),(.36,.9),(.62,.7)) if n=='shots' else ((0,1),(.17,.8),(.31,.7)))];return far(b,520 if n=='shots' else 380,.7)
    if n=='steps' or n=='snowsteps':
        b=Z(3.4)
        for i in range(6):
            if n=='steps':t=T(.12);x=lp(nz(.12),520+R.random()*250)*np.exp(-t*38)+bp(nz(.12),1800,4000)*np.exp(-t*80)*.18
            else:t=T(.24);x=bp(nz(.24),700,4200)*(.4+.6*(R.random(len(t))>.7))*np.sin(np.pi*t/.24)**1.5*.6
            add(b,x,i*.52+.02*R.random(),.8+.3*R.random())
        return b
    if n=='wind':t=T(5);return bp(nz(5),180,700)*(.6+.4*np.sin(2*np.pi*.37*t+1))*np.sin(np.pi*t/5)**.7
    if n=='citynight':
        b=Z(9);t=T(9);add(b,lp(nz(9),260)*(.8+.2*np.sin(2*np.pi*.2*t))*np.sin(np.pi*t/9)**.4,0)
        c=T(.16);cr=np.sin(2*np.pi*4300*c)*(np.sin(2*np.pi*34*c)>0)*np.sin(np.pi*c/.16);[add(b,cr,o+.4*R.random(),.07) for o in np.arange(.5,8,1.1)];q=T(2.6);add(b,bp(nz(2.6),200,1200)*np.sin(np.pi*q/2.6)**2,3.4,.5);return b
    if n=='musicmuf':x=drill(1,9,0)[:int(9*SR)];t=T(9);return lp(lp(x,210),260)*np.clip(t/.4,0,1)[:,None]*np.clip((9-t)/2,0,1)[:,None]
    if n=='party':L=L or 6;x=lp(drill(2,L,0)[:int(L*SR)],900);x/=np.abs(x).max();y=voices(L,12,240,AD,lambda t,i:np.clip(np.sin(2*np.pi*(1.2+(i%4)*.3)*t+i*2),0,1));add(x,y/np.abs(y).max(),0,.5);return x
    if n in('car','carin'):
        d=3;t=T(d);f=52+34*np.sin(np.pi*np.minimum(t/d*1.2,1));x=lp((np.cumsum(f)/SR%1*2-1),320)+lp(nz(d),500)*.5;return (lp(x,240) if n=='carin' else x)*np.sin(np.pi*t/d)**.8
    if n=='honk':t=T(.62);g=((t<.2)|(t>.3))*1.;return lp(sum(np.sign(np.sin(2*np.pi*f*t)) for f in(392,494)),2200)*np.convolve(g,np.hanning(900)/450,'same')*np.clip((.62-t)/.03,0,1)*np.clip(t/.01,0,1)
    if n=='camera':b=Z(.4);t=T(.03);add(b,bp(nz(.03),1800,8000)*np.exp(-t*120),0);add(b,bp(nz(.03),1200,6000)*np.exp(-t*120),.07,.8);t=T(.25);add(b,sweep(3000,6000,.25)*np.exp(-t*12)*.15,.08);return b
    if n=='clapper':t=T(.2);return bp(nz(.2),900,6500)*np.exp(-t*55)+np.sin(2*np.pi*420*t)*np.exp(-t*60)*.8
    if n=='projector':b=Z(4.4);[add(b,bp(nz(.03),900,4500)*np.exp(-T(.03)*150),i*.062,.6+.4*R.random()) for i in range(68)];return b*np.sin(np.pi*T(4.4)/4.4)[:,None]**.4
    if n=='paper':t=T(.3);return bp(nz(.3),1500,8000)*(.4+.6*np.abs(np.sin(2*np.pi*(9+14*t)*t)))*np.sin(np.pi*t/.3)
    if n=='page':t=T(.42);return bp(nz(.42),1100,6500)*np.sin(np.pi*(t/.42)**1.6)**2*(.6+.4*np.sin(2*np.pi*17*t))
    if n=='pen':
        b=Z(2.6)
        for i in range(17):d=.05+.08*R.random();add(b,bp(nz(d),2200,7500)*np.sin(np.pi*T(d)/d),i*.15+.03*R.random(),.5+.5*R.random())
        return b
    if n=='tapbeat':
        # пальцы по железному столу, ровно в сетку
        b=Z(10);tap=lambda f,k:np.sin(2*np.pi*f*T(.16))*np.exp(-T(.16)*k)+bp(nz(.16),1200,5200)*np.exp(-T(.16)*120)*.5;d=np.sin(2*np.pi*(88*T(.25)+3*(1-np.exp(-T(.25)*50))))*np.exp(-T(.25)*18)
        for i in range(20):
            o=i/BPS;add(b,d,o,1 if i%2==0 else .5)
            for q,g in(((.5,.6),(.75,.8)) if i%2 else ((.5,.5),)):add(b,tap(520,40),o+q/BPS,g)
        return b
    if n=='cash':b=Z(.8);[add(b,bp(nz(.035),1800,8500)*np.exp(-T(.035)*90),i*.035,.5+.5*R.random()) for i in range(8)];add(b,fx('paper'),.26,.8);return b
    if n=='beep':t=T(.13);return np.sin(2*np.pi*990*t)*env(t,.005,.02,.13)
    if n=='click':t=T(.06);return bp(nz(.06),1400,6000)*np.exp(-t*150)+np.sin(2*np.pi*620*t)*np.exp(-t*110)*.6
    if n=='ring':b=Z(2.6);[add(b,lp(np.sign(np.sin(2*np.pi*165*T(.55))),900)*env(T(.55),.03,.05,.55),o) for o in(0,1.05)];return b
    if n=='heart':
        t=T(.3);k=np.sin(2*np.pi*(46*t+3*(1-np.exp(-t*30))))*np.exp(-t*15)+np.sin(2*np.pi*92*t)*np.exp(-t*26)*.4;b=Z(2.2);[add(b,k,o+q,g) for o in(0,.62,1.2) for q,g in((0,1),(.19,.7))];return b
    if n=='bell':t=T(4.5);b=sum(np.sin(2*np.pi*196*q*t)*np.exp(-t*(.7+q*.35))/q**.6 for q in(1,2,2.4,3,4.2,5.4));return b
    if n=='baby':
        b=Z(2.9)
        for i,(s,d) in enumerate(((0,.85),(1.0,.7),(1.85,.9))):t=T(d);f0=430+130*np.sin(np.pi*np.minimum(t/d*1.25,1))+14*np.sin(2*np.pi*7*t);x=vowel(f0,KID,.12)*env(t,.05,.16,d);x*=1+.25*np.sin(2*np.pi*31*t);add(b,x,s)
        return b
    if n=='kids':return voices(3.2,8,330,KID,lambda t,i:np.clip(np.sin(2*np.pi*(1.7+(i%5)*.45)*t+i*2),0,1)*np.sin(np.pi*t/3.2)**.6)
    if n=='shout':return far(voices(2.6,7,190,AD,lambda t,i:np.clip(np.sin(2*np.pi*(1.9+(i%4)*.4)*t+i*1.7),0,1)*np.sin(np.pi*t/2.6)**.5),1600,.3)
    if n=='crowd':
        d=3.6;t=T(d);b=voices(d,18,240,((760,1),(1200,.8),(2700,.4)),lambda t,i:np.sin(np.pi*np.minimum(t/d,1))**.5*(.7+.3*np.sin(2*np.pi*(1+i%3*.6)*t+i)));x=play([(0,3,126,60,120),(0,3,126,67,110)],'appl',tail=.6);add(b,bp(nz(d),700,4500)*np.sin(np.pi*t/d)**.6*.25,0,1);add(b,x,0,2.2);return b
    raise KeyError(n)
LV={'hit':1.15,'low':1.2,'pop':.7,'slide':.4,'whoosh':.6,'shing':.55,'chime':.5,'ding':.5,'siren':.4,'cell':1.05,'bars':1,'gate':.9,'cuff':.6,'gavel':1.1,'paper':.45,'page':.5,'pen':.28,'steps':.6,'snowsteps':.5,'wind':.5,'citynight':.5,'musicmuf':.6,'party':.6,'car':.6,'carin':.55,'honk':.4,'camera':.7,'clapper':.8,'projector':.3,'tapbeat':.75,'cash':.55,'beep':.3,'click':.5,'ring':.35,'heart':1.6,'bell':.6,'baby':.7,'kids':.42,'shout':.5,'crowd':.75,'shots':1.2,'shots2':1.05,'rewind':.6,'tick':.55,'flat':1,'rise':.5,'shove':.95,'bagdrop':1.2,'thud':1.2}
if __name__=='__main__':
    ST=json.loads(subprocess.check_output(['node','-e','const {shots}=require("./render"),{ab}=require("./engine");const e=[];for(const s of shots)s.beats.forEach(b=>(b.p.sfx||[]).forEach(x=>e.push([x[0],s.t+ab(b,x[1]),x[2]??1])));console.log(JSON.stringify({e,tr:shots.map(s=>[s.t,s.tr||0])}))']))
    segs=[[s['m'],s['t']] for s in TL['shots'] if s.get('m')];MU=np.zeros((N,2));rms=lambda x:np.sqrt(np.mean(x**2)+1e-12)
    VOLM={'title':1.7,'drill0':.95,'drill1':1.15,'drill2':1.2,'drill3':1.35,'drill4':1.5,'tension2':1.35,'hope':1.15,'finale':1.1,'cell':.9,'sad':.95,'night':.9,'street':1.05}
    for i,(m,a) in enumerate(segs):
        if m=='none':continue
        b=segs[i+1][1] if i+1<len(segs) else TL['dur'];x=hp(st2(music(m,b-a,a)),32);n=int((b-a+.5)*SR);x=np.pad(x[:n],((0,max(0,n-len(x))),(0,0)));t=np.arange(n)/SR;cut=segs[i+1][0]=='none' if i+1<len(segs) else 0
        x=x*(np.clip(t/.03,0,1)*(np.clip((b-a-t)/.02,0,1) if cut else np.clip((b-a+.45-t)/(.5 if i+1<len(segs) else 2.2),0,1)))[:,None];x=x/rms(x[int(.3*SR):])*.085*VOLM.get(m,1);x=np.tanh(x*1.6)/1.6;j=int(a*SR);x=x[:N-j];MU[j:j+len(x)]+=x
    F=np.zeros((N,2));ca={};cnt=0
    for k,tt,vol in ST['e']:
        L=0
        if k=='party':L=round(min(t2 for q,t2,_ in ST['e'] if q=='shots' and t2>tt)-tt,2)
        if k=='tapbeat':tt=np.ceil(tt*BPS)/BPS
        if k not in ca:x=st2(np.asarray(fx(k,L),float)).copy();x[-300:]*=np.linspace(1,0,300)[:,None];ca[k]=x/np.abs(x).max()
        x=ca[k]
        if k=='tapbeat': # стихает к концу сцены
            e=next(s['t']+s['d'] for s in TL['shots'] if s['t']+s['d']>tt)-tt;t=np.arange(len(x))/SR;x=x*np.clip((e+.1-t)/.3,0,1)[:,None]
        add(F,x,max(0,tt),.33*vol*LV.get(k,1));cnt+=1
    w=st2(fx('whoosh'));w/=np.abs(w).max()
    for tt,k in ST['tr'][1:]:
        if k=='wipe':add(F,w,max(0,tt-.3),.16)
    v,_=sf.read('build/voice.wav');v=resample_poly(v,147,80)[:N];v=np.pad(v,(0,N-len(v)));v=hp(v,70);v=v+.18*hp(v,3500)
    e=np.convolve(np.abs(v)[::441],np.hanning(45)/22.5,'same');g=np.clip(e/.022,0,1);dk=np.interp(np.arange(N),np.arange(len(e))*441,g);dm=(1-.62*dk)[:,None];df=(1-.30*dk)[:,None]
    ir=np.stack([lp(nz(1.0)*np.exp(-T(1.0)*6.5),4200) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0));wf=np.stack([fftconvolve(F[:,i],ir[:,i])[:N] for i in(0,1)],1)
    o=v[:,None]*1.0+MU*dm*.95+(F+wf*.18)*df;o=np.tanh(o*1.05)/1.05
    sf.write('build/mix_raw.wav',o,SR);sf.write('build/stem_music.wav',MU*dm*.95,SR);sf.write('build/stem_fx.wav',F*df,SR)
    db=lambda x:round(20*np.log10(rms(x)),1);sp=dk>.6;print('эффектов',cnt,'музыкальных кусков',len(segs))
    if sp.any():print('голос',db(v[sp]),'дБ; музыка под голосом',db((MU*dm*.95)[sp]),'; музыка без голоса',db((MU*dm*.95)[~sp]))
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','build/mix_raw.wav','-af','loudnorm=I=-14:TP=-1.2:LRA=11','-ar','48000','build/mix.wav'],check=True)
