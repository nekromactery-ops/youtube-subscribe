# Музыка (своя, сыграна через fluidsynth), звуковые эффекты и сведение с голосом
import json,os,subprocess,sys,hashlib,numpy as np,soundfile as sf,mido
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
SR=44100;SF2=os.environ.get('SF2','/usr/share/sounds/sf2/FluidR3_GM.sf2');R=np.random.default_rng(7);TL=json.load(open('build/timeline.json'));N=int((TL['dur']+1)*SR);os.makedirs('build/mid',exist_ok=True)
T=lambda d:np.arange(int(d*SR))/SR
def flt(x,c,k,o=2):return sosfilt(butter(o,c,k,fs=SR,output='sos'),x,axis=0)
lp=lambda x,c,o=2:flt(x,min(c,20000),'low',o);hp=lambda x,c,o=2:flt(x,c,'high',o);bp=lambda x,a,b:flt(x,[a,b],'band')
nz=lambda d:R.standard_normal(int(d*SR))
def play(notes,name,gain=.6,tail=1.5,chorus=0):
    # notes: (сек, длит, программа|'d', нота, громкость[, панорама])
    key=hashlib.md5(repr(notes).encode()).hexdigest()[:12];f=f'build/mid/{name}_{key}.wav'
    if not os.path.exists(f):
        m=mido.MidiFile(ticks_per_beat=480);tr=mido.MidiTrack();m.tracks.append(tr);ch={};ev=[]
        for n in notes:
            t,d,p,k,v=n[:5]
            if p=='d':c=9
            else:
                if p not in ch:
                    ch[p]=[c for c in range(16) if c!=9][len(ch)];ev.append((0,0,mido.Message('program_change',channel=ch[p],program=p)));ev.append((0,1,mido.Message('control_change',channel=ch[p],control=10,value=[64,40,88,52,76,30,98,64,46,82][len(ch)%10])))
                c=ch[p]
            v=int(np.clip(v,1,127));k=int(np.clip(k,0,127));ev.append((max(0,t),3,mido.Message('note_on',channel=c,note=k,velocity=v)));ev.append((t+d,2,mido.Message('note_off',channel=c,note=k)))
        ev.sort(key=lambda e:(e[0],e[1]));last=0
        for t,_,msg in ev:
            q=int(round(t*960));msg.time=max(0,q-last);last=max(last,q);tr.append(msg)
        tr.append(mido.MetaMessage('end_of_track',time=int(tail*960)));m.save(f[:-4]+'.mid')
        subprocess.run(['fluidsynth','-ni','-q','-g',str(gain),'-r',str(SR),'-F',f,SF2,f[:-4]+'.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    a,_=sf.read(f);return a
def one(p,ks,d=1.5,v=100,tail=1.5,step=0):return play([(i*step,d,p,k,v) for i,k in enumerate(ks)],'one',tail=tail)
# ---- аккорды и настроения ----
Q={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'m7':(0,3,7,10),'M7':(0,4,7,11),'9':(0,4,7,14),'m9':(0,3,7,14),'d':(0,3,6),'s4':(0,5,7),'s2':(0,2,7),'5':(0,7,12),'+':(0,4,8)}
NN={'C':0,'Db':1,'D':2,'Eb':3,'E':4,'F':5,'Gb':6,'G':7,'Ab':8,'A':9,'Bb':10,'B':11}
def ch(s):
    r=s[:2] if s[:2] in NN else s[:1];return NN[r],Q[s[len(r):]]
D={'K':36,'S':38,'C':39,'H':42,'O':46,'R':51,'X':49,'x':70,'r':37,'t':41,'m':45,'h':48,'T':54,'w':75,'b':76,'B':40,'J':83,'Y':81,'s':82}
# партии: (программа, шаблон 16 шагов, октава, громкость, длительность в шагах). Цифры — ступени аккорда, * — весь аккорд, b — бас
# мелодия: по тактам, полутона от тональности (C=0), '.' пауза, '-' держать
M={
# Вся музыка своя: чистые гитары, пианино, бас 808 и дробные тарелки. Песни Лил Пипа не звучат.
# партии: dr — список дорожек ударных, k8 — бас 808 (b нота, o октавой выше), lofi — плёнка и треск, mel — мелодия
'drone':dict(bpm=60,ch='Dm Dm Bb Dm',p=[(95,'*---------------',3,58,16),(43,'b---------------',2,86,16),(52,'1---------------',4,26,16)],dr='w...............',mel=(46,['','14-------','','13-------'],4,40)),
'hello':dict(bpm=94,ch='C Am F G',p=[(25,'0.1.2.1.3.1.2.1.',4,62,3),(4,'*.....*.........',4,42,5),(33,'b.....b...b.....',2,84,4)],dr=['K.....K...K.....','....r.......r...','x.x.x.x.x.x.x.xx'],mel=(78,['','16.14.12.7---','','14.12.11.14---'],5,42)),
'title':dict(bpm=140,ch='Em C G D',p=[(30,'5-------5---5---',3,58,8),(27,'0.1.2.1.3.1.2.1.',5,76,3),(52,'*---------------',4,54,16)],k8='b.....b...b.....',dr=['K.....K...K.....','........S.......','H.H.H.H.H.HHHHH.','X...............'],mel=(48,['16---14---12---','','14---12---11---',''],5,58)),
'tender':dict(bpm=72,ch='C Em F G',p=[(0,'0.1.2.1.3.1.2.1.',4,46,4),(48,'*---------------',4,36,16),(42,'b---------------',2,52,16)],mel=(10,['7.12.16-.14.12-','11---7---','9.12.17-.16.14-','14-------'],5,58)),
'kid':dict(bpm=112,ch='G D C D G Em C D',p=[(24,'*..*..*.*..*..*.',4,62,2),(32,'b...b...b...b...',2,82,3),(9,'0...2...1...3...',5,40,2)],dr=['x.x.r.x.x.x.r.xx'],mel=(78,['14.11.7.11.14---','14.16.18.14.9---','16.14.12.16.19---','18.16.14---','19.18.16.14.11---','16.14.11.7---','12.14.16.12.14.16.','18-------'],5,46)),
'sad':dict(bpm=62,ch='F C Dm Bb F C Bb C',p=[(0,'0...1...2...1...',4,54,4),(48,'*---------------',4,42,16),(42,'b---------------',3,60,16)],mel=(40,['9---12-------','7-------4---','5---9---12---','10-------9---','12---17---16---','14-------12---','10-------','7-------'],5,52)),
'school':dict(bpm=104,ch='A D A E',p=[(28,'0.0.1.0.2.0.1.0.',3,74,1),(27,'*.......*.....*.',4,50,4),(33,'b..b..b.b..b..b.',2,88,2)],dr=['K.....K.K.......','....S.......S...','H.H.H.H.H.H.H.HO'],mel=(27,['16.13.9.13.16---','18.14.18---','21.16.13.16.9---','8.11.16---'],4,56)),
'lofi':dict(bpm=78,ch='Am7 FM7 CM7 Em7',lofi=1,p=[(4,'*.........*.....',4,56,6),(27,'0..1..2...3..1..',4,54,4)],k8='b.........b.....',dr=['K.......K.K.....','....r.......r..r','x.xxx.x.x.xxx.x.'],mel=(4,['','12.16.14.12---','','11.7.4---..'],5,46)),
'west':dict(bpm=104,ch='E A B A',p=[(25,'*..*..*.*..*..*.',4,58,2),(27,'0.1.2.3.2.1.2.1.',5,46,2),(33,'b.....b.b...b...',2,88,3)],dr=['K.....K.K.......','....C.......C...','x.x.x.x.x.x.x.xx'],mel=(27,['16.11.8.11.16---','21.20.16---','18.15.11.15.18---','16.13.9---'],5,54)),
'love':dict(bpm=82,ch='D A Bm G',lofi=1,p=[(27,'0.1.2.3.2.1.2.1.',4,62,4),(89,'*---------------',4,34,16),(33,'b.......b.......',2,74,6)],dr=['K.......K.......','....r.......r...','x.x.x.x.x.x.x.x.'],mel=(11,['18---21-.18.14-','16-------','14---18-.14.11-','19---18---'],5,52)),
'tension':dict(bpm=92,ch='Dm Dm Bb A',p=[(27,'0.2.1.2.0.2.1.2.',4,66,2),(44,'*---------------',4,50,16),(43,'b.......b.......',2,92,4)],k8='b.....b.....b...',dr=['w.......w.....w.','........r.......'],mel=(61,['','2---5---9---','','1---4---7---'],3,54)),
'star':dict(bpm=74,ch='F Em Dm C',p=[(88,'*---------------',4,46,16),(98,'0.1.2.3.2.1.2.1.',5,40,3),(25,'0..1..2..1..2..1',4,56,4)],k8='b.........b.....',dr=['x...r...x...r...'],mel=(11,['12.17.21-.19.17-','19-----16---','17.21.24-.21.17-','16-------'],5,54)),
'stage1':dict(bpm=124,ch='Am F C G',p=[(30,'5.55.5.55.5.5.55',3,54,1),(27,'0.1.2.1.0.1.2.1.',5,50,2)],k8='b.....b.b.....b.',dr=['K.....K.K.....K.','....S.......S...','H.H.H.H.H.H.H.H.','X...............'],mel=(27,['9---12-.9.4-','9-------','7---12-.7.4-','11-------'],5,64)),
'la':dict(bpm=90,ch='Em7 D CM7 Bm7',p=[(4,'..*...*...*...*.',4,50,2),(27,'0.1.2.3.2.1.0.2.',4,50,2),(39,'b..b..b...b.b...',2,84,2)],dr=['K..K..K...K.....','....C.......C...','H.HHH.H.H.HHH.HO'],mel=(80,['16-------','14---18---','19-----16---','14---11---'],5,26)),
'crybaby':dict(bpm=72,ch='Bm G D A',lofi=.6,p=[(27,'0.1.2.1.3.1.2.1.',4,68,4),(48,'*---------------',4,36,16)],k8='b.....b...b.....',dr=['K.....K...K.....','........C.......','H.H.H.H.H.HHH.H.'],mel=(0,['14---18-.14.11-','14-------','18---21-.18.14-','16---13---'],5,54)),
'duet':dict(bpm=80,ch='Dm Bb F C',p=[(25,'0.1.2.1.3.1.2.1.',4,60,3),(27,'..3.2.1...3.2.1.',5,46,3),(48,'*---------------',4,34,16)],k8='b.....b...b.....',dr=['K.....K...K.....','........C.......','H.H.HHH.H.H.H.HH'],mel=(27,['17---14-.12.9-','14-------','12---17-.16.12-','16-------'],5,60)),
'castle':dict(bpm=86,ch='G D Em C',p=[(10,'0.1.2.1.3.1.2.1.',5,54,3),(27,'..*...*...*...*.',4,42,2),(89,'*---------------',4,40,16)],k8='b.....b...b.....',dr=['K.....K...K.....','........C.......','H.H.HHH.H.H.H.HH'],mel=(11,['14---19-.18.14-','14---18---','16---19-.23.19-','19-----16---'],5,52)),
'comic':dict(bpm=116,ch='C C G G F C D7 G',p=[(45,'b...2...b...2...',3,82,1),(45,'..*...*...*...*.',4,58,1),(13,'........2.1.0...',5,52,1),(70,'b...............',3,56,3)],dr='..r...r...r..r..',mel=(71,['7.8.7.4.0...4...','7.8.7.4.12---..','11.12.11.7.2...','5.4.2.-1.2---..','9.10.9.5.0...5.','7.8.7.4.0---..','6.9.12.14.12.9.','7---..7.9.11.'],5,62)),
'hellboy':dict(bpm=142,ch='Gm Eb Bb F',p=[(30,'5-----5-5---5---',3,62,5),(27,'0.1.2.1.3.1.2.1.',5,62,2),(52,'*---------------',4,50,16)],k8='b.....b...b...b.',dr=['K.....K...K...K.','........S.......','H.HHH.H.HHH.HHHH','X...............'],mel=(61,['19---22---','17---15---','14---17---','12-------'],4,64)),
'xmas':dict(bpm=104,ch='F Bb C F Dm Gm C F',p=[(8,'0.1.2.1.3.1.2.1.',5,56,3),(48,'*---------------',4,40,16),(32,'b.......b.......',2,72,5)],dr=['T.T.T.T.T.T.T.TT'],mel=(9,['17---12---','14.17.22---','16.19.24---','21---17---','17.21.17---','14.19.22---','19.16.12---','17-------'],5,60)),
'stage2':dict(bpm=146,ch='Fm Db Ab Eb',p=[(14,'0...............',5,50,12),(27,'0.1.3.1.2.1.3.1.',5,64,2),(52,'*---------------',4,46,16)],k8='b..b..b...b.b...',dr=['K..K..K...K.K...','........C.......','HHH.HHH.H.HHH.HH','X...............'],mel=(81,['17---20---','17-----15---','12---15---','14---10---'],5,32)),
'travel':dict(bpm=118,ch='C G Dm F',p=[(25,'*.**.***.*.**.*.',4,56,1),(48,'*---------------',4,44,16),(33,'b.b.b.b.b.b.b.b.',2,80,1)],dr=['K...K...K...K...','....r.......r...','x.x.x.x.x.x.x.xx'],mel=(73,['7---12---','11---14---','9---14---','12---17---'],5,54)),
'stage3':dict(bpm=140,ch='Am F Dm E',p=[(15,'0.1.2.1.3.1.2.1.',5,64,2),(21,'*.......*.......',4,40,6),(30,'5-------5-------',3,46,8)],k8='b.....b...b.....',dr=['K.....K...K...K.','........S.......','H.H.H.HHH.H.HHH.','X...............'],mel=(21,['21---24-.21.16-','17---21---','14---17-.21.17-','16---20---'],5,54)),
'london':dict(bpm=92,ch='Cm Ab Eb Bb',p=[(6,'0.1.2.1.3.1.2.1.',4,50,2),(45,'..*...*...*...*.',4,50,1)],k8='b.......b...b...',dr=['K.......K.K.....','....C.......C...','H.H.HHH.H.H.H.HH'],mel=(71,['12---15-.12.7-','8---12---','15---19-.15.10-','14---10---'],5,48)),
'tour':dict(bpm=136,ch='Em G D A',p=[(28,'0.0.0.0.1.1.2.1.',3,78,1),(30,'5-------5-------',3,44,8),(33,'b.b.b.b.b.b.b.b.',2,90,1)],dr=['K...K...K...K...','....S.......S...','H.H.H.H.H.H.H.HO','X...............'],mel=(27,['16---19---','19---23---','21---18---','16-------'],4,62)),
'night':dict(bpm=66,ch='Am Gbd F E',p=[(27,'0.....2.....1...',4,48,6),(44,'*---------------',4,42,16),(43,'b-------b-------',2,80,8),(89,'2---------------',4,32,16)],k8='b...............',dr='x.......x.......'),
'desert':dict(bpm=68,ch='Dm Dm Gm Dm',p=[(25,'0.....1...2.....',3,54,6),(89,'*---------------',4,34,16),(43,'b---------------',2,58,16)],mel=(27,['14-----17---','16---14---','10-----14---','9-------'],4,52)),
'memory':dict(bpm=64,ch='C G Am F C G F G',p=[(0,'0.1.2.1.3.1.2.1.',4,50,4),(48,'*---------------',4,40,16),(42,'b---------------',2,58,16)],mel=(42,['7---12---16---','14-------11---','12---16---21---','19---17-------','16---12---7---','11---14-------','9---12---14---','14-------'],4,58)),
'outro':dict(bpm=76,ch='F C G Am',p=[(25,'0.1.2.1.3.1.2.1.',4,58,3),(89,'*---------------',4,36,16),(33,'b.......b.......',2,60,6)],mel=(0,['','16---12---','','12---9---'],5,44)),
'end':dict(bpm=84,ch='C G Am F C G F C',p=[(27,'0.1.2.3.2.1.2.1.',4,60,3),(48,'*---------------',4,42,16),(25,'*.......*.......',4,44,6),(33,'b.......b.......',2,76,6)],dr=['K.......K.K.....','....r.......r...','x.x.x.x.x.x.x.xx'],mel=(11,['7---12---16---','14-------11---','12---16---21---','19---17-------','16---12---7---','11---14-------','9---12---14---','12-------'],5,54))}
def bass808(C,pt,st,d):
    # синус с падением высоты и лёгким перегрузом; тянется до следующей ноты
    n=int((d+1.5)*SR);o=np.zeros(n);hits=[];bar=0
    while bar*16*st<d+.2:
        r,_=ch(C[bar%len(C)]);hits+=[((bar*16+i)*st,r+(12 if x=='o' else 0)) for i,x in enumerate(pt) if x in 'bo'];bar+=1
    for i,(a,r) in enumerate(hits):
        b=hits[i+1][0] if i+1<len(hits) else a+1.2;L=min(1.5,b-a);t=T(L);f=440*2**((r+24+(12 if r<4 else 0)-69)/12);ph=2*np.pi*(f*t+f*.9*(1-np.exp(-t*38))/38*3);x=np.tanh(np.sin(ph)*2.1)*np.exp(-t*1.7)*np.clip(t/.004,0,1)*np.clip((L-t)/.03,0,1)+np.sin(2*ph)*.12*np.exp(-t*6);j=int(a*SR);o[j:j+len(x)]+=x[:max(0,n-j)]
    return lp(o,900)
def crackle(n):
    x=bp(R.standard_normal(n),900,6000)*.010;k=int(n/SR*9);
    for p in R.integers(0,max(1,n-200),k):x[p:p+60]+=R.standard_normal(60)*np.exp(-np.arange(60)/9)*(.05+.16*R.random())
    return x
def music(m,d):
    o=M[m];st=60/o['bpm']/4;C=o['ch'].split();nt=[];bar=0
    while bar*16*st<d+.2:
        t0=bar*16*st;r,q=ch(C[bar%len(C)]);first=bar==0 and d>9 and m in('hello','kid','end','comic','lofi')
        for pi,(p,pt,oc,v,L) in enumerate(o['p']):
            for i,x in enumerate(pt):
                if x in '.-':continue
                if x=='5':
                    for j,z in enumerate((0,7,12)):nt.append((t0+i*st+j*.004,L*st*.95,p,12*(oc+1)+r-(12 if r>7 else 0)+z,v*(.95+.1*R.random())))
                    continue
                t=t0+i*st+R.integers(0,9)/1000;vv=v*(1.06 if i%8==0 else .97 if i%4==0 else .88)*(.96+.08*R.random());ln=L*st*.95
                base=12*(oc+1)+r
                if x=='b':nt.append((t,ln,p,base-(12 if r>7 else 0),vv))
                elif x=='*':
                    for j,s in enumerate(q):
                        k=base+s;k-=12 if k>12*(oc+1)+13 else 0;nt.append((t+j*.008,ln,p,k,vv))
                else:
                    j=int(x);nt.append((t,ln,p,base+q[j%len(q)]+12*(j//len(q))-(12 if r>7 else 0),vv))
        if o.get('dr') and not first:
            for dl in (o['dr'] if isinstance(o['dr'],list) else [o['dr']]):
                for i,x in enumerate(dl):
                    if x=='.' or (x=='X' and bar%8):continue
                    h=x in'HxT';nt.append((t0+i*st+(0 if x=='K' else R.integers(0,6)/1000),.2,'d',D[x],(96 if x in'KSC' else 82 if x in 'tr' else 64 if x=='X' else (62 if i%4==0 else 46 if i%2==0 else 38) if h else 58)*(.92+.16*R.random())))
                    # дробь тарелок в конце четвёртого такта
                    if x=='H' and bar%4==3 and i>=12 and 'k8' in o:nt.append((t0+(i+.5)*st,.1,'d',42,44+4*(i-12)))
        if o.get('mel') and not(first and m not in('comic','end')):
            p,B,oc,v=o['mel'];b=B[bar%len(B)]
            # разбор «число . -»
            i=0;s=0;tok=[]
            while i<len(b):
                if b[i]=='.':
                    s+=0 if tok and tok[-1][2]=='n' and not tok[-1][3] else 1
                    if tok:tok[-1][3]=1
                    i+=1
                elif b[i]=='-' and not(i+1<len(b) and b[i+1].isdigit() and (i==0 or b[i-1]=='.')):
                    if tok:tok[-1][1]+=1
                    s+=1;i+=1
                else:
                    j=i+1
                    while j<len(b) and b[j].isdigit():j+=1
                    tok.append([s,1,'n',0,int(b[i:j])]);s+=1;i=j
            un=2 if s<=10 else 1
            for a in tok:
                if a[0]*un<16:nt.append((t0+a[0]*un*st,a[1]*un*st+st*.5,p,12*(oc+1)+a[4],v*(.92+.14*R.random())))
        bar+=1
    nt=[(round(float(a),4),round(float(b),3),p,int(k),int(v)) for a,b,p,k,v in nt];x=play(nt,m,gain=.5)
    if o.get('k8'):
        b8=bass808(C,o['k8'],st,d);n=max(len(x),len(b8));x=np.pad(x,((0,n-len(x)),(0,0)));k=np.sqrt(np.mean(x**2)+1e-9);x=x+np.pad(b8/np.sqrt(np.mean(b8**2)+1e-9)*k*.62,(0,n-len(b8)))[:,None]
    if o.get('lofi'):
        n=len(x);w=np.arange(n)+22*np.sin(2*np.pi*.55*np.arange(n)/SR)+4*np.sin(2*np.pi*5.1*np.arange(n)/SR);x=np.stack([np.interp(w,np.arange(n),x[:,c]) for c in(0,1)],1);x=lp(x,5200)*.85+hp(lp(x,9000),5200)*.25;k=np.sqrt(np.mean(x**2)+1e-9);x=np.tanh(x/k*.5)/.5*k+(crackle(n)*k*6*o['lofi'])[:,None]
    return x
# ---- эффекты ----
def st2(x):return x if x.ndim==2 else np.stack([x,x],1)
def sweep(a,b,d,fn=np.sin):t=T(d);return fn(2*np.pi*np.cumsum(a*(b/a)**(t/d))/SR)
def add(b,x,s,g=1):
    x=st2(x);i=int(s*SR)
    if i<len(b):m=min(len(x),len(b)-i);b[i:i+m]+=x[:m]*g
    return b
Z=lambda d:np.zeros((int(d*SR),2))
def vowel(f0,F,br=.04):
    # голосовая щель + форманты: f0 — массив частот
    ph=np.cumsum(f0)/SR;x=(ph%1)*2-1;x=lp(x,3800)+br*nz(len(f0)/SR+.001)[:len(f0)];return sum(bp(x,a*.88,a*1.12)*g for a,g in F)
def env(t,a,d,D):return np.clip(t/a,0,1)*np.clip((D-t)/d,0,1)
fxpad=lambda x,n:np.pad(np.asarray(x,float),(0,max(0,n-len(x))))[:n]
def fx(n):
    if n=='pop':t=T(.14);return sweep(380,1150,.14)*np.exp(-t*24)
    if n=='sparkle':return one(98,[84,88,91,96,100,103],1,84,1.2,.055)+0
    if n=='vision':
        b=Z(2.6);t=T(1.1);add(b,bp(nz(1.1),400,5000)*(t/1.1)**3*.8,0);add(b,one(98,[60,67,72,79,84,91],2,100,1.5),.75,.9);add(b,one(52,[48,55,60],2,90,1.5),.7,.6);t=T(1.4);add(b,np.sin(2*np.pi*(44*t+9*(1-np.exp(-t*12))))*np.exp(-t*3.4),1.05,.9);return b
    if n=='rewind':t=T(.7);return (sweep(300,2400,.7,lambda q:np.sign(np.sin(q)))*.10*(np.sin(2*np.pi*22*t)>0)+bp(nz(.7),1500,6000)*.25)*np.sin(np.pi*t/.7)
    if n=='whoosh':t=T(.5);return bp(nz(.5),350,3800)*np.sin(np.pi*t/.5)**3
    if n=='boom':t=T(1.3);return st2(np.sin(2*np.pi*(42*t+9*(1-np.exp(-t*14))))*np.exp(-t*3.6)+lp(nz(1.3),300)*np.exp(-t*8)*.7)
    if n=='thud':t=T(.35);return np.sin(2*np.pi*(62*t+6*(1-np.exp(-t*30))))*np.exp(-t*13)*1.2+lp(nz(.35),900)*np.exp(-t*36)
    if n=='creak':t=T(.8);return bp(np.sign(np.sin(2*np.pi*np.cumsum(70+60*t+25*np.sin(17*t))/SR)),500,3000)*np.sin(np.pi*t/.8)
    if n=='steps' or n=='run':
        b=Z(1.5 if n=='run' else 3.2);k=9 if n=='run' else 6;gap=.125 if n=='run' else .47
        for i in range(k):t=T(.12);add(b,lp(nz(.12),520+R.random()*250)*np.exp(-t*38)+bp(nz(.12),1800,4000)*np.exp(-t*80)*.18,i*gap+.01*R.random(),.8+.3*R.random())
        return b
    if n=='scratch':t=T(.42);return bp(nz(.42),700,4200)*np.abs(np.sin(2*np.pi*(3+9*t)*t))*np.exp(-t*3)*1.3+sweep(1300,240,.42,lambda q:np.sign(np.sin(q)))*.12*np.exp(-t*5)
    if n=='brake':t=T(.6);return (sweep(1500,850,.6)*.4+bp(nz(.6),1200,3000)*.5)*np.exp(-t*4)
    if n=='thunder':t=T(2.6);return lp(nz(2.6),240)*np.exp(-t*1.4)*(1+.6*np.sin(23*t))*np.minimum(t/.02,1)*1.6+bp(nz(2.6),400,3000)*np.exp(-t*9)*.4
    if n=='bell':b=Z(1.6);t=T(1.4);x=sum(np.sin(2*np.pi*q*t) for q in(2100,2630,3480))*(np.sin(2*np.pi*24*t)>-.2)*np.minimum(t/.01,1)*np.clip((1.4-t)/.1,0,1);return x*.4
    if n in('alarm','alarmloud'):t=T(1.6);return lp(np.sign(np.sin(2*np.pi*np.cumsum(620+260*np.sign(np.sin(2*np.pi*2.6*t)))/SR)),3000)*np.clip((1.6-t)/.2,0,1)
    if n=='zap':t=T(1.3);return bp(nz(1.3)*(np.sin(2*np.pi*100*t)>.2),900,7000)*(R.random(len(t))>.4)*(t/1.3)+np.sin(2*np.pi*np.cumsum(120+500*t*t)/SR)*(t/1.3)*.5
    if n=='door':b=Z(1);add(b,fx('creak')[:int(.35*SR)],0,.4);add(b,fx('thud'),.36,1);t=T(.05);add(b,bp(nz(.05),1500,5000)*np.exp(-t*90),.42,.7);return b
    if n=='rain':t=T(3.6);b=bp(nz(3.6),900,9000)*.5+lp(nz(3.6),500)*.4;return b*np.minimum(t/.3,1)*np.clip((3.6-t)/.8,0,1)
    if n=='wind':t=T(5);return bp(nz(5),180,700)*(.6+.4*np.sin(2*np.pi*.37*t+1))*np.sin(np.pi*t/5)**.7
    if n=='birds':
        b=Z(4.4)
        for _ in range(7):
            s=R.random()*3.6;f0=2400+1800*R.random();pan=R.random()
            for j in range(int(2+R.random()*4)):d=.06+.06*R.random();x=sweep(f0*(1+.1*j%.3),f0*(1.2+.35*R.random()),d)*np.sin(np.pi*T(d)/d)**1.5;add(b,np.stack([x*(1-pan*.8),x*(.2+pan*.8)],1),s+j*.11,.5)
        return b
    KID=((1000,1),(1700,.7),(3300,.45));AD=((730,1),(1180,.7),(2600,.4))
    def crowd(d,k,base,F,mod=None,spread=.3):
        b=Z(d);t=T(d)
        for i in range(k):
            f0=base*(1+spread*(R.random()-.5)*2)*(1+.03*np.sin(2*np.pi*(4+3*R.random())*t+i)+.06*np.sin(2*np.pi*(.5+R.random())*t+i*2));x=vowel(f0,[(a*(.93+.14*R.random()),g) for a,g in F],.15)
            if mod:x*=mod(t,i)
            p=R.random();add(b,np.stack([x*(1-p*.7),x*(.3+p*.7)],1),0,1/k**.5)
        return b
    if n=='whistle':t=T(.7);return np.sin(2*np.pi*np.cumsum(2700+90*np.sin(2*np.pi*36*t))/SR)*np.sin(np.pi*t/.7)**.4
    if n in('catyowl','meow'):
        d=1.0 if n=='catyowl' else .55;t=T(d);u=t/d;f0=(520+420*np.sin(np.pi*u)**.8) if n=='catyowl' else 560+260*np.sin(np.pi*np.minimum(u*1.3,1));w=np.clip(u*1.6,0,1);x=vowel(f0,((700,1),(1300,.5),(3000,.5)),.05)*(1-w)*.4+vowel(f0,((1100,1),(1900,.8),(3400,.5)),.08)*w;return x*env(t,.05,.2,d)
    if n=='breath':b=Z(1.6);[add(b,bp(nz(.32),600,2600 if i%2 else 1700)*np.sin(np.pi*T(.32)/.32)**1.5,i*.38,.8) for i in range(4)];return b
    if n=='cash':
        b=Z(1.3);add(b,fx('paper'),0,.35);add(b,play([(0,.12,14,88,96),(.07,.7,14,95,108),(.07,.7,9,100,96)],'cash',tail=.6),.02,1);t=T(.05);add(b,bp(nz(.05),2500,9000)*np.exp(-t*90),0,.25);return b
    if n=='paper':t=T(.28);return bp(nz(.28),1500,8000)*(.4+.6*np.abs(np.sin(2*np.pi*(9+14*t)*t)))*np.sin(np.pi*t/.28)
    if n=='clocktick':t=T(.09);return bp(nz(.09),1800,5200)*np.exp(-t*110)+np.sin(2*np.pi*1450*t)*np.exp(-t*90)*.7
    if n=='applause':x=play([(0,2.6,126,60,120),(0,2.6,126,67,112),(0,2.6,126,55,104)],'appl2',tail=.8);t=np.arange(len(x))/SR;w=bp(R.standard_normal(len(x)),900,5200)*np.sin(np.pi*np.clip(t/3,0,1))**.6*.10;return x+w[:,None]
    if n=='strum':return play([(i*.022,1.6,25,k,100-i*3) for i,k in enumerate((48,55,60,64,67,72))],'strum',tail=1.2)
    if n=='ring':return play([(i*.055+j*.62,.05,11,[91,95][i%2],100) for j in range(2) for i in range(7)],'ring',tail=.5)
    if n=='click':t=T(.06);return bp(nz(.06),1400,6000)*np.exp(-t*150)+np.sin(2*np.pi*620*t)*np.exp(-t*110)*.6
    if n=='sigh':t=T(.9);return bp(nz(.9),500,2400)*np.sin(np.pi*(t/.9)**.6)**1.4
    if n=='cough':
        b=Z(.8)
        for o in(0,.3):d=.17;t=T(d);add(b,bp(nz(d),400,2600)*np.exp(-t*20)+vowel(190-200*t,((600,1),(1100,.6)),.5)*np.exp(-t*24),o,1)
        return b
    if n=='clink':t=T(.9);x=sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,a,k in((2350,1,7),(3720,.7,10),(5210,.5,14),(6900,.25,20)));b=Z(1.1);add(b,x,0);add(b,x,.07,.5);return b
    if n=='tear':
        t=T(.5);b=bp(nz(.5),1400,8500)*(.3+.7*(R.random(len(t))>.55))*np.sin(np.pi*np.minimum(t/.42,1))**.6+sweep(500,2200,.5)*.05*np.sin(np.pi*t/.5);z=Z(.8);add(z,b,0);add(z,fx('paper'),.42,.5);return z
    if n=='snore':t=T(2.2);u=t/2.2;a=np.where(u<.5,np.sin(np.pi*np.minimum(u/.5,1))**1.2,0);b2=np.where(u>.58,np.sin(np.pi*np.clip((u-.58)/.42,0,1)),0);return bp(np.sign(np.sin(2*np.pi*np.cumsum(58+14*u)/SR))*(.5+.5*R.random(len(t))),120,1100)*a+bp(nz(2.2),500,2600)*b2*.3
    if n=='waves':t=T(5);b=bp(nz(5),300,4200)*(np.sin(np.pi*np.clip(t/2.6,0,1))**2+.8*np.sin(np.pi*np.clip((t-2.3)/2.7,0,1))**2);return b+lp(nz(5),260)*.3*np.sin(np.pi*t/5)
    if n=='rumble':t=T(3);return lp(nz(3),110,4)*3*np.sin(np.pi*t/3)**.6*(1+.4*np.sin(2*np.pi*5.5*t))+np.sin(2*np.pi*(31+2*np.sin(3*t))*t)*.35*np.sin(np.pi*t/3)
    if n=='roar':
        t=T(1.8);u=t/1.8;f0=78-22*u+5*np.sin(2*np.pi*9*t);x=np.tanh((vowel(f0,((420,1.4),(900,.9),(1900,.35)),.5)+.6*vowel(f0*.5,((260,1.5),(700,.6)),.3))*2.4);return (x+lp(nz(1.8),300)*.8)*np.minimum(t/.08,1)*np.clip((1.8-t)/.7,0,1)
    if n=='dig':
        b=Z(.75);t=T(.3);add(b,bp(nz(.3),300,3200)*(.35+.65*(R.random(len(t))>.5))*np.sin(np.pi*t/.3)**.8,0);t=T(.25);add(b,lp(nz(.25),420)*np.exp(-t*20)*1.3,.3);[add(b,bp(nz(.02),700,3800)*np.exp(-T(.02)*170),.34+R.random()*.3,.25+.4*R.random()) for _ in range(9)];return b
    if n=='dympop':t=T(.5);b=Z(.7);add(b,sweep(260,900,.16)*np.exp(-T(.16)*16),0);add(b,bp(nz(.5),400,2800)*np.sin(np.pi*(t/.5)**.5)**2*.35,.06);add(b,one(98,[88,93],.5,70,.4),.1,.35);return b
    if n in('dymgig','dymlaugh'):
        lo=n=='dymlaugh';b=Z(1.5);s=0;B=150 if lo else 560
        for i in range(8 if lo else 7):
            d=.11 if lo else .075;t=T(d+.03);f0=B*(1+.22*np.sin(i*1.1))*(1+.25*np.exp(-t*30));add(b,vowel(f0,((620,1),(1150,.7),(2500,.3)) if lo else ((1000,1),(1900,.7),(3300,.4)),.2)*env(t,.012,.07,d+.03),s,1-.06*i);s+=.16 if lo else .11
        return b
    if n=='dymwhine':t=T(.9);u=t/.9;return vowel(620+170*np.sin(np.pi*u)-120*u+14*np.sin(2*np.pi*8*t),((900,1),(1700,.6),(3000,.3)),.08)*env(t,.06,.3,.9)
    if n=='dymgrow':t=T(1.5);u=t/1.5;return sweep(70,210,1.5,lambda q:np.sin(q)+.4*np.sin(2*q))*np.sin(np.pi*u)*(.7+.3*np.sin(2*np.pi*13*t))+bp(nz(1.5),200,1600)*np.sin(np.pi*u)**2*.4
    if n=='munch':
        b=Z(1);[add(b,bp(nz(.13),300,3600)*(R.random(int(.13*SR))>.4)*np.sin(np.pi*T(.13)/.13)+lp(nz(.13),260)*np.exp(-T(.13)*26)*.6,i*.22+.01*R.random()) for i in range(4)];return b
    if n=='coin':t=T(.5);return sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,a,k in((3150,1,13),(4720,.7,17),(6900,.35,24)))+bp(nz(.5),3000,9000)*np.exp(-t*120)*.5
    if n=='tamb':b=Z(.6);[add(b,hp(nz(.12),6000)*np.exp(-T(.12)*(26+6*i))+np.sin(2*np.pi*7300*T(.12))*np.exp(-T(.12)*40)*.3,i*.11,1-.2*i) for i in range(4)];return b
    if n=='coo':
        b=Z(1.5)
        for o,d,f in((0,.28,330),(.34,.5,370),(.95,.3,320)):t=T(d);add(b,np.sin(2*np.pi*np.cumsum(f+26*np.sin(np.pi*t/d)+9*np.sin(2*np.pi*24*t))/SR)*np.sin(np.pi*t/d)**.7*(.75+.25*np.sin(2*np.pi*24*t)),o)
        return b
    if n=='seeds':b=Z(.8);[add(b,bp(nz(.03),1800,7500)*np.exp(-T(.03)*130),i*.17+R.random()*.04,.5+.5*R.random()) for i in range(4)];return b
    if n=='stampit':t=T(.4);return np.sin(2*np.pi*(70*t+7*(1-np.exp(-t*34))))*np.exp(-t*14)*1.2+bp(nz(.4),500,4200)*np.exp(-t*55)*.9
    if n=='tag1':b=Z(.5);t=T(.1);add(b,bp(nz(.1),1500,7000)*np.exp(-t*50),0);add(b,sweep(700,1100,.12)*np.exp(-T(.12)*28)*.7,.02);return b
    if n=='drone1':t=T(3.2);e=np.sin(np.pi*t/3.2)**.8;return sum(np.sin(2*np.pi*f*t+p)*g for f,p,g in((55,0,1),(58.3,1,.8),(82.4,2,.45),(110.6,.4,.25)))*e*.5+lp(nz(3.2),240)*e*.5
    if n in('laugh1','laugh3'):return crowd(1.4,1 if n=='laugh1' else 3,135,AD,lambda t,i:np.clip(np.sin(2*np.pi*(4.9+i*.35)*t+i*.4),0,1)**.6*np.clip((1.4-t)/.6,0,1)*np.minimum(t/.05,1),.16)
    if n=='heartb':t=T(.3);k=np.sin(2*np.pi*(46*t+3*(1-np.exp(-t*30))))*np.exp(-t*15)+np.sin(2*np.pi*92*t)*np.exp(-t*26)*.4;b=Z(.65);add(b,k,0,1);add(b,k,.19,.7);return b
    if n=='kettle':t=T(1.8);return np.sin(2*np.pi*np.cumsum(1500+900*np.minimum(t/1,1)+18*np.sin(2*np.pi*17*t))/SR)*np.minimum(t/.9,1)*np.clip((1.8-t)/.25,0,1)*.5+bp(nz(1.8),1800,7000)*np.minimum(t/.7,1)*np.clip((1.8-t)/.3,0,1)*.4
    if n=='sad2':return play([(0,.9,0,57,62),(.02,.9,0,64,56),(.55,1.6,0,60,58),(1.0,2.2,42,52,54)],'sad2',tail=1.4)
    if n=='hammer':t=T(.3);return sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,a,k in((620,1,20),(1480,.6,26),(2950,.4,34)))+bp(nz(.3),800,5000)*np.exp(-t*80)
    if n=='powerdn':t=T(1.1);return lp(np.sign(np.sin(2*np.pi*np.cumsum(330*np.exp(-t*2.9)+26)/SR)),1500)*np.clip((1.1-t)/.5,0,1)*.8+bp(nz(1.1),1500,6000)*np.exp(-t*60)*.7
    if n=='printer':b=Z(1.4);[add(b,(bp(nz(.06),1400,6000)*.7+lp(np.sign(np.sin(2*np.pi*(210+40*(i%3))*T(.06))),2600)*.35)*np.sin(np.pi*T(.06)/.06),i*.085) for i in range(14)];add(b,fx('tear'),1.1,.5) if 0 else None;return b
    if n=='page':t=T(.42);return bp(nz(.42),1100,7500)*np.sin(np.pi*(t/.42)**.7)**2*(.6+.4*np.sin(2*np.pi*(6+20*t)*t))+lp(nz(.42),500)*np.exp(-((t-.34)/.03)**2)*.5
    if n=='shiver':t=T(1.1);return bp(nz(1.1),1800,7000)*(np.sin(2*np.pi*11*t)>.2)*np.sin(np.pi*t/1.1)**.6*.8+vowel(np.full(len(t),210.),((500,1),(1400,.4)),.3)*(.5+.5*np.sin(2*np.pi*11*t))*np.sin(np.pi*t/1.1)*.35
    if n=='tick10':b=Z(2.2);[add(b,np.sin(2*np.pi*(900+60*i)*T(.05))*np.exp(-T(.05)*70),i*.19,.7+.03*i) for i in range(10)];return b
    if n=='rise':t=T(1.6);return (sweep(180,1100,1.6)*.4+bp(nz(1.6),600,5000)*.4)*(t/1.6)**1.6*np.clip((1.6-t)/.05,0,1)
    if n=='moth':t=T(1.2);return bp(nz(1.2),900,4200)*(.5+.5*np.sin(2*np.pi*27*t))**2*np.sin(np.pi*t/1.2)
    if n=='doorbell':return play([(0,.8,14,88,90),(.16,.9,14,84,84)],'dbell',tail=.9)
    if n=='strumsad':return play([(i*.05,2,25,k,82-i*4) for i,k in enumerate((45,52,57,60,64))],'strumsad',tail=1.4)
    if n=='train':
        b=Z(5.2);t=T(5.2);e=env(t,.9,1.6,5.2);add(b,(lp(nz(5.2),300)*1.2+bp(nz(5.2),500,1800)*.25)*e,0)
        for i in range(10):
            for o in(0,.13):x=T(.16);add(b,(lp(nz(.16),700)*np.exp(-x*32)+np.sin(2*np.pi*140*x)*np.exp(-x*30)*.7),.25+i*.47+o,.9*float(np.interp(.25+i*.47,[0,.9,3.6,5.2],[0,1,1,0])))
        return b
    if n=='musicbox':return play([(i*.27,1.2,10,k,86-i*2) for i,k in enumerate((76,79,84,83,79,76,74,72))],'mbox',tail=1.4)
    if n=='scan':t=T(1.9);return np.sin(2*np.pi*np.cumsum(700+500*np.sin(2*np.pi*.8*t))/SR)*env(t,.1,.4,1.9)*.35+bp(nz(1.9),2500,6000)*env(t,.3,.6,1.9)*.12+(np.sin(2*np.pi*1760*t)*(np.sin(2*np.pi*4*t)>.8))*env(t,.1,.3,1.9)*.3
    if n=='gurgle':t=T(1.3);b=Z(1.4);[add(b,sweep(90+R.random()*120,200+R.random()*240,.09)*np.sin(np.pi*T(.09)/.09),R.random()*1.1,.4+.6*R.random()) for _ in range(20)];add(b,lp(nz(1.3),260)*np.sin(np.pi*t/1.3)*.6,0);return b
    if n=='servo':t=T(.7);return lp(np.sign(np.sin(2*np.pi*np.cumsum(330+120*np.sin(np.pi*t/.7))/SR)),2200)*env(t,.04,.08,.7)*.6+fxpad(fx('click'),len(t))*.8
    if n=='stinger':return play([(0,1.5,44,k,112) for k in(57,58,63,64)]+[(0,1.3,48,45,108),(0,1.2,47,33,116),(0,1.0,61,51,86)],'sting',tail=1)
    if n=='blink':t=T(.16);return (sweep(1300,420,.16)*np.exp(-t*20)+bp(nz(.16),900,3000)*np.exp(-t*40)*.5)
    if n=='ping':return play([(0,.4,11,91,92),(.09,.6,11,96,88)],'ping',tail=.5)
    if n=='neon':b=Z(1.6);[add(b,bp(nz(.05),1600,8000)*np.exp(-T(.05)*50)+lp(np.sign(np.sin(2*np.pi*100*T(.05))),2400)*.5,o) for o in(0,.12,.17,.4)];t=T(1);add(b,lp(np.sign(np.sin(2*np.pi*100*t)),1500)*env(t,.02,.6,1)*.35,.45);return b
    if n=='tada':return play([(0,.16,61,67,104),(0,.16,61,72,104),(.2,1.3,61,k,112) if 0 else (.2,1.3,61,76,112),(.2,1.3,61,72,104),(.2,1.3,61,79,108),(.2,1.3,48,60,90),(.2,1,'d',49,98),(0,.2,'d',38,96),(.2,.2,'d',36,108)],'tada',tail=1)
    if n=='burn':t=T(1.6);b=Z(1.7);add(b,bp(nz(1.6),300,1800)*env(t,.15,.6,1.6)*.5,0);[add(b,bp(nz(.02),1500,7000)*np.exp(-T(.02)*200),R.random()*1.4,.3+.7*R.random()) for _ in range(26)];return b
    if n=='cell':
        b=Z(2.6);t=T(.5);add(b,bp(nz(.5),500,2600)*np.sin(np.pi*t/.5)*.35,0);t=T(1.9);add(b,sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,a,k in((96,1.2,4),(213,1,3.2),(447,.7,4),(906,.45,6),(1730,.3,8)))+lp(nz(1.9),900)*np.exp(-t*18),.45);t=T(.2);add(b,bp(nz(.2),1500,6000)*np.exp(-t*50),1.0,.6);return b
    if n=='gavel':
        b=Z(1.3)
        for o in(0,.34):t=T(.4);add(b,sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,a,k in((240,1,22),(610,.8,28),(1240,.5,36)))+lp(nz(.4),1800)*np.exp(-t*60),o)
        return b
    if n=='siren':t=T(3);return lp(np.sign(np.sin(2*np.pi*np.cumsum(820+420*np.abs(((t*1.25)%1)*2-1))/SR)),2600)*env(t,.35,1.2,3)
    if n=='lamp':t=T(.9);return fxpad(fx('click'),len(t))+lp(np.sign(np.sin(2*np.pi*100*t)),900)*env(t,.03,.6,.9)*.2
    if n=='ringb':return play([(i*.05,.05,11,[88,92][i%2],96) for i in range(16)],'ringb',tail=.4)
    if n=='hug':t=T(.8);return bp(nz(.8),300,1900)*np.sin(np.pi*(t/.8)**.6)**1.5*.8+lp(nz(.8),200)*np.exp(-((t-.25)/.1)**2)*.8
    if n=='knock':b=Z(.8);[add(b,(np.sin(2*np.pi*(150*T(.16)+3*(1-np.exp(-T(.16)*40))))+lp(nz(.16),1200)*.7)*np.exp(-T(.16)*34),o) for o in(0,.2,.4)];return b
    if n=='waveb':t=T(3);return (bp(nz(3),160,2600)*np.sin(np.pi*(t/3)**.6)**2+lp(nz(3),160)*1.4*np.sin(np.pi*(t/3)**.5)**2)
    if n=='clap':return fx('applause')
    if n=='alarmc':t=T(1.3);return np.sin(2*np.pi*1960*t)*((t*8%2<1)&(t*2%1.3<1))*np.clip((1.3-t)/.05,0,1)+.3*np.sin(2*np.pi*3920*t)*((t*8%2<1)&(t*2%1.3<1))
    # ---- звуки этого ролика ----
    if n=='cheep':
        b=Z(.5)
        for o,f in((0,3100),(.15,3500)):d=.085;t=T(d);add(b,sweep(f,f*1.35,d)*np.sin(np.pi*t/d)**1.2+.25*sweep(f*2,f*2.7,d)*np.sin(np.pi*t/d),o,1)
        return b
    if n=='cheepsad':d=.34;t=T(d);return np.sin(2*np.pi*np.cumsum(3100-1500*(t/d)**.7+60*np.sin(2*np.pi*22*t))/SR)*np.sin(np.pi*(t/d)**.6)
    if n=='tape':b=Z(.9);add(b,fx('click'),0,1);add(b,bp(nz(.18),500,3000)*np.sin(np.pi*T(.18)/.18),.08,.5);t=T(.2);add(b,(lp(nz(.2),900)*1.2+np.sin(2*np.pi*180*t))*np.exp(-t*34),.32,1);return b
    if n=='tapeon':b=Z(1);add(b,fx('click'),0,1);t=T(.8);add(b,bp(nz(.8),300,2600)*env(t,.1,.4,.8)*.3+np.sin(2*np.pi*np.cumsum(60+160*np.minimum(t/.5,1))/SR)*.25*env(t,.05,.3,.8),.07);return b
    if n in('tapewind','tapeoff'):
        up=n=='tapewind';d=1.3 if up else .8;t=T(d);u=t/d;f=(300+2600*u) if up else 900*np.exp(-u*4.2)+40
        return (lp(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)),4200)*.28+bp(nz(d),900,6000)*.35*(.6+.4*np.sin(2*np.pi*(14+26*u)*t)))*env(t,.03,.15,d)+(0 if up else fxpad(fx('click'),len(t))*.6)
    if n=='stop':b=Z(.7);t=T(.45);add(b,lp(np.sign(np.sin(2*np.pi*np.cumsum(420*np.exp(-t*7)+30)/SR)),2000)*np.clip((.45-t)/.2,0,1)*.7,0);add(b,fx('click'),.02,1);return b
    if n=='drum':return play([(0,.2,'d',36,118),(0,.2,'d',38,96),(.16,.2,'d',38,104),(.32,.2,'d',36,116),(.32,1,'d',49,92)],'drum',tail=.8)
    if n=='beep':t=T(.14);return np.sin(2*np.pi*1050*t)*env(t,.004,.03,.14)
    if n=='ding':return play([(0,.9,11,83,92),(.28,1.2,11,79,88)],'ding',tail=1)
    if n=='dial':b=Z(2.2);[add(b,(np.sin(2*np.pi*425*T(.75)))*env(T(.75),.02,.03,.75),o) for o in(0,1.3)];return b
    if n=='boing':t=T(.6);return np.sin(2*np.pi*np.cumsum(170+150*np.exp(-t*5)*np.sin(2*np.pi*13*t)+70*t)/SR)*np.exp(-t*5)
    if n=='crack':
        b=Z(.9)
        for _ in range(9):q=.03+.03*R.random();add(b,bp(nz(q),500,6500)*np.exp(-T(q)*90),R.random()**2*.55,.5+.7*R.random())
        t=T(.5);add(b,lp(nz(.5),260)*np.exp(-t*12)*1.5,.02);return b
    if n=='brick':
        b=Z(1.1)
        for i in range(7):q=.12;f=140+R.random()*260;add(b,(np.sin(2*np.pi*f*T(q))*.7+lp(nz(q),1500))*np.exp(-T(q)*40),.05+i*.11+R.random()*.05,1-.1*i)
        return b
    if n in('crowdin','crowdlow','crowdchant'):
        d=3.4 if n!='crowdchant' else 3.0;U2=((820,1),(1350,.7),(2700,.35))
        if n=='crowdchant':
            md=lambda t,i:sum(np.exp(-((t-o-.02*(i%5))/.13)**2) for o in(.18,1.13,2.08));x=crowd(d,26,255,((340,1),(2150,.55),(3000,.3)),md,.35);w=bp(nz(d),700,3200)*sum(np.exp(-((T(d)-o)/.15)**2) for o in(.2,1.15,2.1))*.5;return x+np.stack([w,w],1)
        t=T(d);e=env(t,.35,1.6,d);x=crowd(d,22,235,U2,lambda t,i:.6+.4*np.sin(2*np.pi*(.7+.1*(i%7))*t+i),.45);w=np.stack([bp(nz(d),500,5200) for _ in(0,1)],1);o=(x*.9+w*.55)*e[:,None]
        return lp(o,900)*1.5 if n=='crowdlow' else o
    if n=='type':b=Z(1.3);s=0
    if n=='type':
        while s<1.15:q=.03;add(b,bp(nz(q),1500,6500)*np.exp(-T(q)*150)+lp(nz(q),500)*np.exp(-T(q)*120)*.6,s,.5+.5*R.random());s+=.06+.08*R.random()
        return b
    if n=='msg':b=Z(.5);add(b,np.sin(2*np.pi*880*T(.1))*np.exp(-T(.1)*30),0);add(b,np.sin(2*np.pi*1320*T(.2))*np.exp(-T(.2)*20),.075);return b
    if n=='tattoo':t=T(1.5);return lp(np.sign(np.sin(2*np.pi*np.cumsum(118+8*np.sin(2*np.pi*3*t))/SR)),2600)*env(t,.05,.1,1.5)*(.75+.25*np.sin(2*np.pi*1.7*t))+bp(nz(1.5),2000,6000)*.1
    if n=='clang':t=T(.7);return sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,a,k in((890,1,9),(1730,.7,12),(2960,.5,17),(4300,.3,22)))+bp(nz(.7),1500,6000)*np.exp(-t*70)
    if n=='chalk':b=Z(.8);[add(b,bp(nz(.11),1800,7500)*np.sin(np.pi*T(.11)/.11)**.6*(.6+.4*(R.random(int(.11*SR))>.4)),i*.17,.7+.3*R.random()) for i in range(4)];return b
    if n=='pencil':b=Z(1.2);[add(b,bp(nz(.14),2200,8500)*np.sin(np.pi*T(.14)/.14),i*.17+.02*R.random(),.5+.4*R.random()) for i in range(6)];return b
    if n=='tada2':return play([(0,.15,9,79,92),(.13,.15,9,83,92),(.26,.9,9,86,100),(.26,.9,10,74,80)],'tada2',tail=.9)
    if n=='bell2':b=Z(1.6);[add(b,one(14,[91],.4,70,.6),i*.17,.6) for i in range(5)];return b
    if n=='bells':return play([(i*.3,1.6,14,k,100) for i,k in enumerate((72,67,64,67,72))],'bells',tail=1.6)
    if n=='plane':t=T(4);u=t/4;return (lp(nz(4),420)*1.2+bp(nz(4),500,2600)*.35+np.sin(2*np.pi*np.cumsum(190-40*u)/SR)*.12)*np.sin(np.pi*u)**.8
    if n=='honk':return play([(0,.28,61,58,104),(0,.28,61,62,100),(.36,.45,61,58,104),(.36,.45,61,62,100)],'honk',tail=.5)
    if n=='photo':b=Z(.5);add(b,bp(nz(.05),1500,8000)*np.exp(-T(.05)*80),0);add(b,bp(nz(.06),900,5000)*np.exp(-T(.06)*70),.085,.8);t=T(.35);add(b,np.sin(2*np.pi*np.cumsum(4200+2600*t/.35)/SR)*.07*np.sin(np.pi*t/.35),.1);return b
    if n=='cartw':b=Z(2.4);t=T(2.4);add(b,bp(nz(2.4),300,1800)*.35*env(t,.2,.5,2.4),0);[add(b,bp(np.sin(2*np.pi*(1700+90*(i%3))*T(.07))*np.exp(-T(.07)*26),800,5000),i*.19,.35) for i in range(12)];return b
    if n=='counter':b=Z(1.2);[add(b,fx('click'),i*.055+(i*i)*.0016,.7) for i in range(16)];return b
    if n=='switch':b=Z(.3);add(b,fx('click'),0,.8);add(b,lp(nz(.06),900)*np.exp(-T(.06)*60),.03,1);return b
    if n=='trainp':return fx('train')
    if n=='snowstep':t=T(.3);return bp(nz(.3),900,5200)*np.sin(np.pi*t/.3)**.8*(.5+.5*(R.random(len(t))>.5))
    if n=='micfb':t=T(1.1);return np.sin(2*np.pi*np.cumsum(1900+500*t+30*np.sin(2*np.pi*6*t))/SR)*env(t,.3,.25,1.1)
    if n=='city':t=T(3);return (lp(nz(3),300)*1.2+bp(nz(3),400,1400)*.12)*env(t,.3,1,3)
    if n=='fridge':b=Z(.8);add(b,fx('thud'),0,.6);t=T(.6);add(b,lp(np.sign(np.sin(2*np.pi*100*t)),500)*env(t,.05,.3,.6)*.3,.1);return b
    if n=='crick':b=Z(2.6);q=T(.16);c=np.sin(2*np.pi*4300*q)*(np.sin(2*np.pi*34*q)>0)*np.sin(np.pi*q/.16);[add(b,c,i*.5+.02*R.random(),.8) for i in range(5)];return b
    if n=='carsq':t=T(1.4);b=Z(1.5);add(b,lp(np.sign(np.sin(2*np.pi*np.cumsum(70+50*t)/SR)),700)*env(t,.1,.4,1.4)*.6+lp(nz(1.4),500)*env(t,.1,.4,1.4)*.7,0);return b
    if n=='busm':t=T(3.4);return lp(np.sign(np.sin(2*np.pi*np.cumsum(44+5*np.sin(2*np.pi*.4*t))/SR)),420)*env(t,.5,1.2,3.4)*.7+lp(nz(3.4),380)*env(t,.5,1.2,3.4)*1.3
    if n=='gulls':
        b=Z(2.4)
        for o,g in((0,1),(.45,.8),(1.35,.6)):
            for j in range(3):d=.2;t=T(d);add(b,lp(np.sign(np.sin(2*np.pi*np.cumsum(1250-420*t/d+40*np.sin(2*np.pi*30*t))/SR)),3600)*np.sin(np.pi*t/d),o+j*.15,g*(1-.25*j))
        return b
    if n=='hallway':x=crowd(3,16,290,((750,1),(1400,.7),(2700,.4)),lambda t,i:np.clip(np.sin(2*np.pi*(2.2+.2*(i%6))*t+i),0,1),.3);return x*env(T(3),.2,1,3)[:,None]
    if n=='spray':t=T(1);return hp(nz(1),3200)*env(t,.03,.12,1)*(.8+.2*np.sin(2*np.pi*5*t))
    if n=='heels':b=Z(1.4);[add(b,(np.sin(2*np.pi*760*T(.05))*.6+bp(nz(.05),1200,5200))*np.exp(-T(.05)*95),i*.29) for i in range(4)];return b
    if n=='glass':t=T(.7);return sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,a,k in((2950,1,9),(4480,.6,13),(7100,.3,20)))
    if n=='blow':t=T(.55);return bp(nz(.55),400,2600)*np.sin(np.pi*(t/.55)**.6)**1.5
    if n=='salt':b=Z(1.4);[add(b,hp(nz(.02),3800)*np.exp(-T(.02)*190),R.random()*1.2,.3+.7*R.random()) for _ in range(90)];return b
    if n=='scrub':b=Z(1.5);[add(b,bp(nz(.16),900,5200)*np.sin(np.pi*T(.16)/.16),i*.2,.8 if i%2 else 1) for i in range(7)];return b
LV={'cheep':.34,'cheepsad':.3,'tape':.7,'tapeon':.6,'tapewind':.45,'tapeoff':.6,'stop':.6,'drum':.9,'beep':.3,'ding':.5,'dial':.3,'boing':.6,'crack':1.1,'brick':.8,'crowdin':.85,'crowdlow':.6,'crowdchant':1.15,'type':.4,'msg':.45,'tattoo':.4,'clang':.5,'chalk':.4,'pencil':.35,'tada2':.6,'bell2':.5,'bells':.7,'plane':.75,'honk':.45,'photo':.6,'cartw':.45,'counter':.5,'switch':.6,'trainp':.8,'snowstep':.45,'micfb':.18,'city':.5,'fridge':.6,'crick':.3,'carsq':.6,'busm':.6,'gulls':.3,'hallway':.6,'spray':.35,'heels':.5,'glass':.35,'blow':.5,'salt':.45,'clink':.42,'tear':.7,'snore':.5,'waves':.4,'cash':.6,'paper':.45,'clocktick':.5,'applause':.7,'clap':.7,'strum':.7,'ring':.5,'click':.6,'sigh':.4,'cough':.5,'door':1.15,'boom':1.35,'thud':1.3,'sparkle':.6,'birds':.4,'wind':.55,'rain':.5,'whistle':.35,'alarm':.3,'steps':.7,'breath':.45,'vision':.95,'bell':.35,'brake':.6,'rewind':.55,'thunder':1.5,'rumble':1.3,'roar':1.1,'dig':.75,'dympop':.8,'dymgig':.5,'dymlaugh':.8,'dymwhine':.4,'dymgrow':.7,'munch':.6,'coin':.45,'tamb':.35,'coo':.4,'seeds':.45,'stampit':.95,'tag1':.5,'drone1':.8,'laugh1':.45,'laugh3':.5,'heartb':1.5,'kettle':.28,'sad2':.6,'hammer':.5,'powerdn':.65,'printer':.45,'page':.5,'shiver':.35,'tick10':.35,'rise':.5,'moth':.35,'doorbell':.5,'strumsad':.7,'train':.95,'musicbox':.55,'scan':.4,'gurgle':.6,'servo':.45,'stinger':.85,'blink':.4,'ping':.5,'neon':.5,'tada':.75,'burn':.5,'cell':1.25,'gavel':1.1,'siren':.42,'lamp':.5,'ringb':.45,'hug':.5,'knock':1.1,'waveb':.95,'alarmc':.3,'scrub':.4,'meow':.4,'zap':.5,'pop':.6,'whoosh':.6,'scratch':.5}
# ---- фон мест: дождь, ветер, двор, гудение ламп; по названию места из режиссуры ----
def loop(x,n,f=.8):
    # бесшовный повтор с перекрёстным затуханием
    k=int(f*SR);L=len(x)-k;w=np.linspace(0,1,k)[:,None];y=x[:L].copy();y[:k]=x[:k]*w**.5+x[L:]*(1-w)**.5;r=int(np.ceil(n/L));return np.tile(y,(r,1))[:n]
def rn(d,a,b):return np.stack([bp(nz(d),a,b) for _ in(0,1)],1)
def amb(k):
    d=9.;t=T(d)[:,None]
    def drops(n,a,b,g):
        b0=Z(d)
        for _ in range(n):q=.012+.02*R.random();p=R.random();x=bp(nz(q),a,b)*np.exp(-T(q)*160);add(b0,np.stack([x*(1-p*.8),x*(.2+p*.8)],1),R.random()*(d-.1),g*(.3+.7*R.random()))
        return b0
    if k=='rain':return rn(d,700,8500)*.34+np.stack([lp(nz(d),420) for _ in(0,1)],1)*.25+drops(380,1200,6500,.5)
    if k=='storm':return rn(d,400,7500)*.5*(1+.25*np.sin(2*np.pi*.33*t))+np.stack([lp(nz(d),300) for _ in(0,1)],1)*.7+rn(d,180,620)*.5*(1+.7*np.sin(2*np.pi*.22*t+1))+drops(420,900,5500,.7)
    if k=='rainin':return np.stack([lp(x,900) for x in(amb('rain').T)],1)*1.3+drops(50,300,1500,.5)
    if k=='wind':return rn(d,170,650)*.6*(1+.6*np.sin(2*np.pi*.22*t))+rn(d,1800,5200)*.05*(1+np.sin(2*np.pi*.33*t))
    if k=='city':return np.stack([lp(nz(d),260) for _ in(0,1)],1)*.7+rn(d,300,1100)*.06
    if k=='birds':
        b=amb('city')*.55
        for _ in range(11):add(b,st2(fx('birds'))[:int(1.1*SR)]*np.linspace(1,0,int(1.1*SR))[:,None],R.random()*(d-1.2),.28*R.random()+.05)
        return b
    if k=='cricket':
        b=amb('city')*.5;q=T(.16);c=np.sin(2*np.pi*4300*q)*(np.sin(2*np.pi*34*q)>0)*np.sin(np.pi*q/.16)
        for i in range(17):add(b,np.stack([c*.9,c*.5],1),i*.52+R.random()*.02,.05)
        return b
    if k=='hum':return st2(lp(np.sign(np.sin(2*np.pi*100*T(d))),700)*.10+lp(nz(d),320)*.25)+rn(d,2500,6000)*.012
    if k=='tone':return np.stack([lp(nz(d),240) for _ in(0,1)],1)*.4+rn(d,300,900)*.02
    if k=='sea':return rn(d,260,3200)*.35*(.35+np.sin(np.pi*t/4.5)**2)+np.stack([lp(nz(d),200) for _ in(0,1)],1)*.4
    if k=='station':return amb('city')+rn(d,500,1500)*.06*(1+np.sin(2*np.pi*.11*t))
    if k=='fire':
        b=amb('cricket')*.8+rn(d,200,900)*.10
        for _ in range(60):add(b,bp(nz(.02),1200,6500)*np.exp(-T(.02)*190),R.random()*(d-.1),.10+.25*R.random())
        return b
    if k=='bus':return np.stack([lp(nz(d),150) for _ in(0,1)],1)*1.1+rn(d,200,700)*.05+st2(lp(np.sign(np.sin(2*np.pi*46*T(d))),260)*.10)
    if k=='crowd':return rn(d,350,1900)*.22*(1+.35*np.sin(2*np.pi*.22*t))+np.stack([lp(nz(d),240) for _ in(0,1)],1)*.3
    if k=='wash':return rn(d,800,6500)*.35*(1+.3*np.sin(2*np.pi*.9*t))+amb('city')*.5
AMBV={'fire':.016,'bus':.022,'crowd':.014,'rain':.030,'storm':.050,'rainin':.022,'wind':.020,'city':.014,'birds':.018,'cricket':.014,'hum':.013,'tone':.006,'sea':.030,'station':.018,'wash':.022}
def place(s):
    # место -> какой у него фон
    a=s.split('_')[0]
    if a=='beach':return 'sea'
    if a in('hill','cal'):return 'cricket' if 'night' in s else 'birds'
    if a in('gard',):return 'birds'
    if a=='forest':return 'fire'
    if a in('des','msk'):return 'wind'
    if a=='lond':return 'rain'
    if a in('skid','lb'):return 'city'
    if a=='queens':return 'station'
    if a in('st','club'):return 'crowd'
    if a=='busin':return 'bus'
    if a in('busq','clas','hall','ward96'):return 'hum'
    if a in('usmap','space','heav','heavn','void','tun','wins','fly'):return 'wind' if a=='fly' else None
    return 'tone'
if __name__=='__main__':
    ST=json.loads(subprocess.check_output(['node','-e','const {shots}=require("./render"),{ab}=require("./engine");const e=[],pl=[];for(const s of shots){s.beats.forEach(b=>(b.p.sfx||[]).forEach(x=>e.push([x[0],s.t+ab(b,x[1]),x[2]??1])));let p=null;for(let t=0;t<s.d;t+=.25){const q={t,T:s.t+t,D:s.d,sh:s,n:i=>s.beats[i]?t-s.beats[i].t:-99,m:(i,f)=>s.beats[i]?t-ab(s.beats[i],f):-99,u:i=>0,end:t-s.d};const k=s.setf?s.setf(q):s.set;if(k!==p){pl.push([s.t+t,k||"none"]);p=k}}}console.log(JSON.stringify({e,pl,tr:shots.map(s=>[s.t,s.tr||0])}))']))
    segs=[[s['m'],s['t']] for s in TL['shots'] if s.get('m')];MU=np.zeros((N,2));rms=lambda x:np.sqrt(np.mean(x**2)+1e-12)
    VOLM={'drone':.8,'hello':1.0,'title':1.55,'tender':.95,'kid':1.0,'sad':.95,'school':1.05,'lofi':1.05,'west':1.05,'love':1.0,'tension':1.0,'star':1.05,'stage1':1.25,'la':1.05,'crybaby':1.05,'duet':1.1,'comic':.95,'castle':1.05,'hellboy':1.35,'xmas':1.0,'stage2':1.3,'travel':1.05,'stage3':1.3,'london':1.0,'tour':1.2,'night':.9,'desert':.95,'memory':1.0,'outro':.95,'end':1.05}
    for i,(m,a) in enumerate(segs):
        if m=='none':continue
        b=segs[i+1][1] if i+1<len(segs) else TL['dur'];x=music(m,b-a);n=int((b-a+.5)*SR);x=np.pad(x[:n],((0,max(0,n-len(x))),(0,0)));t=np.arange(n)/SR;x=x*(np.clip(t/.03,0,1)*np.clip((b-a+.45-t)/(.5 if i+1<len(segs) else 1.6),0,1))[:,None];x=x/rms(x)*.085*VOLM.get(m,1);j=int(a*SR);x=x[:N-j];MU[j:j+len(x)]+=x
    F=np.zeros((N,2));ca={};cnt=0
    for k,tt,vol in ST['e']:
        if k not in ca:x=st2(np.asarray(fx(k),float)).copy();x[-300:]*=np.linspace(1,0,300)[:,None];ca[k]=x/np.abs(x).max()
        add(F,ca[k],max(0,tt),.33*vol*LV.get(k,1));cnt+=1
    ca['_w']=st2(fx('whoosh'));ca['_w']/=np.abs(ca['_w']).max()
    for tt,k in ST['tr'][1:]:
        if k=='wipe':add(F,ca['_w'],max(0,tt-.3),.2)
        if k=='iris':add(F,ca['_w'],max(0,tt-.3),.14)
    # фон места
    A=np.zeros((N,2));PL=[[place(k),t] for t,k in ST['pl']];G=[]
    for k,t in PL:
        if not G or G[-1][0]!=k:G.append([k,t])
    al_={}
    for i,(k,a) in enumerate(G):
        if not k:continue
        b=G[i+1][1] if i+1<len(G) else TL['dur']
        if k not in al_:x=amb(k);al_[k]=x/rms(x)
        n=int((b-a+.5)*SR);t=np.arange(n)/SR;x=loop(al_[k],n)*AMBV[k]*(np.clip(t/.25,0,1)*np.clip((b-a+.5-t)/.5,0,1))[:,None];j=int(a*SR);x=x[:N-j];A[j:j+len(x)]+=x
    v,_=sf.read('build/voice.wav');v=resample_poly(v,147,80)[:N];v=np.pad(v,(0,N-len(v)));v=hp(v,75);v=v+.20*hp(v,3500)
    e=np.convolve(np.abs(v)[::441],np.hanning(45)/22.5,'same');g=np.clip(e/.022,0,1);dk=np.interp(np.arange(N),np.arange(len(e))*441,g);dm=(1-.60*dk)[:,None];df=(1-.28*dk)[:,None]
    ir=np.stack([lp(nz(1.0)*np.exp(-T(1.0)*6.5),4200) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0));wf=np.stack([fftconvolve(F[:,i],ir[:,i])[:N] for i in(0,1)],1)
    # разборчивость: пока звучит реплика, музыка тише голоса хотя бы на 9 дБ, эффекты на 7 дБ
    from scipy.ndimage import maximum_filter1d,gaussian_filter1d
    H=441;ev=lambda x:gaussian_filter1d(np.sqrt((x[:len(x)//H*H].reshape(-1,H)**2).mean(1)),15);V=maximum_filter1d(ev(v),45);sp=np.clip(V/.02,0,1)
    lim=lambda x,d,lo:np.interp(np.arange(N),np.arange(len(V))*H,gaussian_filter1d(1-sp*(1-np.clip(V*10**(-d/20)/(ev(x)+1e-6),lo,1)),9))[:,None]
    dm=dm*lim((MU*dm*.95).mean(1),9,.3);df=df*lim((F*df).mean(1),7,.32)
    da=(1-.45*dk)[:,None];o=v[:,None]*1.0+MU*dm*.95+(F+wf*.18)*df+A*da;o=np.tanh(o*1.05)/1.05
    sf.write('build/mix_raw.wav',o,SR);sf.write('build/stem_music.wav',MU*dm*.95,SR);sf.write('build/stem_fx.wav',F*df+A*da,SR)
    db=lambda x:round(20*np.log10(rms(x)),1);sp=dk>.6;print('эффектов',cnt,'фонов',len(G),'музыкальных кусков',len(segs));print('голос',db(v[sp]),'дБ; музыка под голосом',db((MU*dm*.95)[sp]),'; музыка без голоса',db((MU*dm*.95)[~sp]),'; эффекты',db(F[np.abs(F).sum(1)>.01]))
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','build/mix_raw.wav','-af','loudnorm=I=-14:TP=-1.2:LRA=11','-ar','48000','build/mix.wav'],check=True)
