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
# грозовое вступление, предупреждение
'drone':dict(bpm=60,ch='Dm Dm Bb Dm',p=[(95,'*---------------',3,58,16),(43,'b---------------',2,86,16),(52,'1---------------',4,26,16)],dr='w...............',mel=(46,['','14-------','','13-------'],4,40)),
'storm':dict(bpm=92,ch='Dm Dm Bb A',p=[(48,'0000000000000000',3,74,1),(44,'*---------------',4,58,16),(43,'b---b---b---b---',2,104,4),(47,'b.....b.b.......',2,110,2),(52,'*---------------',4,54,16)],dr='t.....t.t...t.tt',mel=(60,['14-------9---','','10---14---17---','16-------13---'],3,84)),
'title':dict(bpm=104,ch='Dm Bb F A',p=[(61,'*.....*.*.......',4,100,3),(48,'0.1.2.1.0.1.2.1.',5,88,1),(47,'b.......b...b.b.',2,114,2),(52,'*---------------',5,74,16)],dr='K.K.S.K.K.K.S.SS'),
# двор, дом, лето
'yard':dict(bpm=106,ch='C G Am F C G F G',p=[(25,'*..*..*.*..*..*.',4,60,2),(21,'0---2---1---2---',5,34,4),(32,'b...b...b...b.b.',2,86,3),(45,'0.2.1.2.0.2.1.2.',5,50,1)],dr='x.x.r.x.x.x.r.xx',mel=(21,['7.9.12.9.16.14.12-','11.14.11.7.11---','9.12.16.14.12.9.7-','5.9.12.9.5---','7.9.12.9.16.17.16-','14.11.7.11.14---','12.9.5.9.12.14.12-','11-------'],5,62)),
'bench':dict(bpm=88,ch='Am7 Dm7 Am7 E7',p=[(33,'b..b..b...b.b...',2,96,2),(4,'..*.....*.*.....',4,56,2),(28,'....*.......*...',4,48,1)],dr='K..xS.x.K.KxS..x',mel=(70,['','9.8.9.12.9.4.','','8.7.8.11.8.4.'],4,50)),
'tension':dict(bpm=104,ch='Dm Dm Bb A',p=[(48,'0.0.0.0.0.0.0.0.',3,70,1),(44,'*---------------',4,54,16),(43,'b.......b.......',2,100,4),(115,'0...0...0...0...',5,50,1)],dr='w.......w.....w.',mel=(61,['','2---5---9---','','1---4---7---'],3,66)),
# Дымок
'smoke':dict(bpm=84,ch='Am Ab G Gb',p=[(89,'*---------------',4,60,16),(11,'0..1..2..3..2...',5,54,3),(32,'b.....b...b.....',2,90,3),(91,'1---------------',5,34,16)],dr='x...r...x..xr...',mel=(71,['9.12.16-.15.14-','8.12.15-.14.12-','7.11.14-.12.11-','6.10.13---'],4,60)),
'comic':dict(bpm=116,ch='C C G G F C D7 G',p=[(45,'b...2...b...2...',3,82,1),(45,'..*...*...*...*.',4,58,1),(13,'........2.1.0...',5,52,1),(70,'b...............',3,56,3)],dr='..r...r...r..r..',mel=(71,['7.8.7.4.0...4...','7.8.7.4.12---..','11.12.11.7.2...','5.4.2.-1.2---..','9.10.9.5.0...5.','7.8.7.4.0---..','6.9.12.14.12.9.','7---..7.9.11.'],5,62)),
'brain':dict(bpm=100,ch='Em7 CM7 Am7 B7',p=[(38,'b.b...b.b.b...b.',2,80,1),(81,'0.2.1.2.3.2.1.2.',5,26,1),(95,'*---------------',4,48,16),(12,'..0...2...1...3.',5,46,1)],dr='K..x..x.S..x..xx',mel=(98,['','16---14---11---','','15---18-------'],5,40)),
# грусть
'sadrain':dict(bpm=66,ch='Am F C G',p=[(0,'0..1..2..1..2..1',4,56,4),(48,'*---------------',4,38,16),(42,'b---------------',3,56,16)],mel=(0,['16-----14-12----','9---------------','7-----9-12-----','11--------------'],5,60)),
'sad':dict(bpm=62,ch='F C Dm Bb F C Gs4 G',p=[(0,'0...1...2...1...',4,54,4),(48,'*---------------',4,42,16),(42,'b---------------',3,60,16)],mel=(40,['9---12-------','7-------4---','5---9---12---','10-------9---','12---17---16---','14-------12---','12-------','11-------'],5,54)),
'night':dict(bpm=70,ch='Am Gbd F E',p=[(10,'0..2..1..2..1...',6,44,3),(44,'*---------------',4,42,16),(43,'b-------b-------',2,80,8),(89,'2---------------',4,34,16)],dr='x.......x.......'),
'econ':dict(bpm=112,ch='Dm Dm Gm A7',p=[(33,'b..b..b.b..b..b.',2,92,1),(4,'..*...*...*..*..',4,58,1),(45,'0...2...1...2...',5,50,1)],dr='K.H.S.H.KKH.S.HH',mel=(57,['14.13.12.11.10.9.8-','','10.9.8.7.6.5.4-',''],4,76)),
'horror':dict(bpm=76,ch='Am Gbd F E',p=[(10,'0..2..1..2..1...',6,54,3),(44,'*---------------',4,52,16),(43,'b-------b-------',2,92,8),(52,'1---------------',4,44,16),(95,'2---------------',3,44,16)],dr='w...w.....w.w...'),
# шоп, клад
'shop':dict(bpm=124,ch='Am F Dm E',p=[(81,'*..*..*..*..*.*.',4,42,1),(38,'bb.bb.bb.bb.b.b.',2,96,1),(62,'*.........*.....',4,62,1),(98,'0.1.2.3.2.1.2.3.',5,40,1)],dr='K.HOC.HOK.HOC.HO',mel=(80,['9.9.12.9.16-.15.','17.16.12.9.12---','14.14.17.14.21-.17-','20.16.14.11.8---'],5,38)),
'pirate':dict(bpm=132,ch='Dm Am Bb A Dm C Bb A',p=[(21,'*..*..*..*..*..*',4,56,2),(32,'b.....b.....b...',2,96,2),(45,'0.1.2.0.1.2.0.1.',5,54,1),(61,'*...........*...',4,54,2)],dr='K..x..S..x..K.S.',mel=(40,['14.14.14.16.17---','17.16.14.16.9---','10.10.14.17.22---','21.19.17.16---','14.14.17.21.26---','24.22.21.19.16---','17.14.10.14.17.19-','21-------'],5,70)),
'mud':dict(bpm=68,ch='Dm Gm Bb A',p=[(48,'*---------------',3,48,16),(43,'b-------b-------',2,86,8),(0,'0.....2.....1...',4,46,4),(116,'0.......0.......',3,40,2)],mel=(42,['14---17---','10---14---','13---17---','16-------'],3,58)),
'cell':dict(bpm=58,ch='Am Am Dm E',p=[(43,'b---------------',2,82,16),(48,'*---------------',3,42,16),(14,'0...............',4,46,6)],mel=(42,['9-------12---','','14---12-------','8-------'],3,56)),
# возвращение
'clinic':dict(bpm=78,ch='C G Am F',p=[(0,'0.1.2.1.2.1.2.1.',5,46,3),(48,'*---------------',4,36,16),(32,'b.......b.......',2,62,6)],mel=(71,['7---4---','11---7---','12---9---','9---5---'],5,46)),
'friend':dict(bpm=98,ch='C G Am F C G F G',p=[(25,'*..*..*.*..*..*.',4,62,2),(33,'b.....b.b.......',2,82,4),(48,'*---------------',4,36,16),(0,'0...2...1...2...',5,40,3)],dr='K...r..xK.x.r.x.',mel=(73,['4-7-12---11-7-','','9-12-16---14-12-','','16-14-12---7---','','9-7-5---7-9-11-',''],5,54)),
'hope':dict(bpm=118,ch='F G Am C F G C C',p=[(0,'0.2.1.2.0.2.1.2.',5,64,2),(48,'*.*.*.*.*.*.*.*.',4,58,1),(33,'b.b.b.b.b.b.b.b.',2,88,1),(61,'*---------------',4,42,16)],dr='K.H.S.H.K.K.S.HH',mel=(60,['12---14---17----','19---17---14----','16---19---21----','24---19---16----','17---21---24----','26---24---19----','24--------------',''],4,68)),
'end':dict(bpm=84,ch='C G Am F C G F C',p=[(0,'0.1.2.3.2.1.2.1.',4,56,3),(48,'*---------------',4,44,16),(25,'*.......*.......',4,44,6),(33,'b.......b.......',2,76,6)],dr='x...r...x.x.r...',mel=(73,['7---12---16---','14-------11---','12---16---21---','19---17-------','16---12---7---','11---14-------','9---12---14---','12-------'],5,52))}
def music(m,d):
    o=M[m];st=60/o['bpm']/4;C=o['ch'].split();nt=[];bar=0
    while bar*16*st<d+.2:
        t0=bar*16*st;r,q=ch(C[bar%len(C)]);first=bar==0 and d>9 and m in('yard','friend','end','comic')
        for pi,(p,pt,oc,v,L) in enumerate(o['p']):
            for i,x in enumerate(pt):
                if x in '.-':continue
                t=t0+i*st+R.integers(0,9)/1000;vv=v*(1.06 if i%8==0 else .97 if i%4==0 else .88)*(.96+.08*R.random());ln=L*st*.95
                base=12*(oc+1)+r
                if x=='b':nt.append((t,ln,p,base-(12 if r>7 else 0),vv))
                elif x=='*':
                    for j,s in enumerate(q):
                        k=base+s;k-=12 if k>12*(oc+1)+13 else 0;nt.append((t+j*.008,ln,p,k,vv))
                else:
                    j=int(x);nt.append((t,ln,p,base+q[j%len(q)]+12*(j//len(q))-(12 if r>7 else 0),vv))
        if o.get('dr') and not first:
            for i,x in enumerate(o['dr']):
                if x!='.':nt.append((t0+i*st+R.integers(0,6)/1000,.2,'d',D[x],(92 if x in'KSC' else 84 if x in 'tr' else 58)*(.9+.2*R.random())))
            if bar and bar%8==0:nt.append((t0,1,'d',49,64))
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
    nt=[(round(float(a),4),round(float(b),3),p,int(k),int(v)) for a,b,p,k,v in nt];return play(nt,m,gain=.5)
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
    if n=='scrub':b=Z(1.5);[add(b,bp(nz(.16),900,5200)*np.sin(np.pi*T(.16)/.16),i*.2,.8 if i%2 else 1) for i in range(7)];return b
LV={'clink':.42,'tear':.7,'snore':.5,'waves':.4,'cash':.6,'paper':.45,'clocktick':.5,'applause':.7,'clap':.7,'strum':.7,'ring':.5,'click':.6,'sigh':.4,'cough':.5,'door':1.15,'boom':1.35,'thud':1.3,'sparkle':.6,'birds':.4,'wind':.55,'rain':.5,'whistle':.35,'alarm':.3,'steps':.7,'breath':.45,'vision':.95,'bell':.35,'brake':.6,'rewind':.55,'thunder':1.5,'rumble':1.3,'roar':1.1,'dig':.75,'dympop':.8,'dymgig':.5,'dymlaugh':.8,'dymwhine':.4,'dymgrow':.7,'munch':.6,'coin':.45,'tamb':.35,'coo':.4,'seeds':.45,'stampit':.95,'tag1':.5,'drone1':.8,'laugh1':.45,'laugh3':.5,'heartb':1.5,'kettle':.28,'sad2':.6,'hammer':.5,'powerdn':.65,'printer':.45,'page':.5,'shiver':.35,'tick10':.35,'rise':.5,'moth':.35,'doorbell':.5,'strumsad':.7,'train':.95,'musicbox':.55,'scan':.4,'gurgle':.6,'servo':.45,'stinger':.85,'blink':.4,'ping':.5,'neon':.5,'tada':.75,'burn':.5,'cell':1.25,'gavel':1.1,'siren':.42,'lamp':.5,'ringb':.45,'hug':.5,'knock':1.1,'waveb':.95,'alarmc':.3,'scrub':.4,'meow':.4,'zap':.5,'pop':.6,'whoosh':.6,'scratch':.5}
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
    if k=='wash':return rn(d,800,6500)*.35*(1+.3*np.sin(2*np.pi*.9*t))+amb('city')*.5
AMBV={'rain':.030,'storm':.050,'rainin':.022,'wind':.020,'city':.014,'birds':.018,'cricket':.014,'hum':.013,'tone':.006,'sea':.030,'station':.018,'wash':.022}
def place(s):
    # место -> какой у него фон
    a,_,w=s.partition('_');IN=a in('room','kit','class','classe','clin','ward','group','stair','court','pawn','pol','corr','wash')
    if s=='sea_storm':return 'storm'
    if s in('sea_dawn','isle'):return 'sea'
    if 'storm' in w:return 'rainin' if IN else 'storm'
    if 'rain' in w:return 'rainin' if IN else 'rain'
    if a in('pol','corr','jail','pawn'):return 'hum'
    if a=='wash':return 'wash'
    if a=='plat':return 'station'
    if a in('maw','grid','brain','braind','none','ctl','void'):return None
    if IN:return 'tone'
    if 'night' in w:return 'cricket'
    if 'aut' in w:return 'wind'
    if 'eve' in w:return 'city'
    return 'birds'
if __name__=='__main__':
    ST=json.loads(subprocess.check_output(['node','-e','const {shots}=require("./render"),{ab}=require("./engine");const e=[],pl=[];for(const s of shots){s.beats.forEach(b=>(b.p.sfx||[]).forEach(x=>e.push([x[0],s.t+ab(b,x[1]),x[2]??1])));let p=null;for(let t=0;t<s.d;t+=.25){const q={t,T:s.t+t,D:s.d,sh:s,n:i=>s.beats[i]?t-s.beats[i].t:-99,m:(i,f)=>s.beats[i]?t-ab(s.beats[i],f):-99,u:i=>0,end:t-s.d};const k=s.setf?s.setf(q):s.set;if(k!==p){pl.push([s.t+t,k||"none"]);p=k}}}console.log(JSON.stringify({e,pl,tr:shots.map(s=>[s.t,s.tr||0])}))']))
    segs=[[s['m'],s['t']] for s in TL['shots'] if s.get('m')];MU=np.zeros((N,2));rms=lambda x:np.sqrt(np.mean(x**2)+1e-12)
    VOLM={'drone':.8,'storm':1.25,'title':1.7,'yard':1.05,'bench':1.0,'tension':1.05,'smoke':1.0,'comic':1.0,'brain':.95,'sadrain':.95,'sad':.95,'night':.85,'econ':1.0,'horror':1.0,'shop':1.15,'pirate':1.2,'mud':.9,'cell':.85,'clinic':.9,'friend':1.05,'hope':1.2,'end':1.1}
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
    # великан говорит под гром: на его репликах фон и эффекты ещё тише
    gm=np.ones(N)
    for s in TL['shots']:
        for b in s['beats']:
            if b['who']=='dymbig':i=int((s['t']+b['t'])*SR);gm[max(0,i-SR//20):i+int(b['d']*SR)]=.55
    gm=gaussian_filter1d(gm[::441],4);gm=np.interp(np.arange(N),np.arange(len(gm))*441,gm)[:,None];df=df*gm
    da=(1-.45*dk)[:,None]*gm;o=v[:,None]*1.0+MU*dm*.95+(F+wf*.18)*df+A*da;o=np.tanh(o*1.05)/1.05
    sf.write('build/mix_raw.wav',o,SR);sf.write('build/stem_music.wav',MU*dm*.95,SR);sf.write('build/stem_fx.wav',F*df+A*da,SR)
    db=lambda x:round(20*np.log10(rms(x)),1);sp=dk>.6;print('эффектов',cnt,'фонов',len(G),'музыкальных кусков',len(segs));print('голос',db(v[sp]),'дБ; музыка под голосом',db((MU*dm*.95)[sp]),'; музыка без голоса',db((MU*dm*.95)[~sp]),'; эффекты',db(F[np.abs(F).sum(1)>.01]))
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','build/mix_raw.wav','-af','loudnorm=I=-14:TP=-1.2:LRA=11','-ar','48000','build/mix.wav'],check=True)
