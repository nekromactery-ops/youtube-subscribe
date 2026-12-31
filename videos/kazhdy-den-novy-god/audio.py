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
'morning':dict(bpm=108,ch='C G Am F C G F G',p=[(25,'*..*..*.*..*..*.',4,58,2),(45,'0.2.1.2.0.2.1.2.',5,62,1),(32,'b...b...b...b.b.',2,84,3)],dr='x.x.r.x.x.x.r.xx',mel=(78,['7.4.7.9.12---..','11.7.2.7.11---..','9.12.16.14.12-9.','5.9.12-9.5---..','7.4.7.9.12-16-','14.11.7.11.14---','12.9.5.9.12-14-','11-7-2-7-'],5,66)),
'vision':dict(bpm=80,ch='Am Ab G Gb',p=[(95,'*---------------',4,74,16),(91,'2---------------',5,62,16),(98,'0.1.2.3.2.1.2.3.',6,48,3),(43,'b---------------',2,92,16)],dr='w...w...w...w...'),
'funk':dict(bpm=106,ch='Am7 D7 Am7 D7 F7 E7 Am7 E7',p=[(36,'b..b.bb.b..b.b.b',2,96,1),(4,'..*...*....*..*.',4,70,1),(7,'*.*..*.*.*..*.*.',5,46,1),(61,'............*.*.',4,58,1)],dr='K.H.S.HKKHH.S.HO',mel=(59,['....9.12.14.12.9','','....12.15.14.12-','','....17-15.12.9.','','....9.7.4.7.9---',''],5,64)),
'title':dict(bpm=120,ch='Am F C G',p=[(61,'*..*..*...*...*.',4,104,2),(48,'0.1.2.1.0.1.2.1.',5,92,1),(47,'b.......b...b.b.',2,112,2),(52,'*---------------',5,78,16)],dr='K.K.S.K.K.K.S.SS'),
'cozy':dict(bpm=92,ch='C Am F G',p=[(24,'0.1.2.1.3.2.1.2.',4,64,2),(45,'b.......b.......',3,68,2),(48,'1---------------',4,34,16)],dr='x...r...x..xr...',mel=(8,['7-4-7-12---9-7-','9-7-4-0---4-7-','9-5-9-12---9-5-','7-2-7-11-------'],5,60)),
'quirky':dict(bpm=112,ch='C C G G F C D7 G',p=[(45,'b...2...b...2...',3,80,1),(45,'..*...*...*...*.',4,56,1),(70,'b...............',3,62,3),(13,'........2.1.0...',5,54,1)],dr='..r...r...r..r..',mel=(71,['7.8.7.4.0...4...','7.8.7.4.12---..','11.12.11.7.2...','5.4.2.-1.2---..','9.10.9.5.0...5.','7.8.7.4.0---..','6.9.12.14.12.9.','7---..7.9.11.'],5,66)),
'chase':dict(bpm=158,ch='Am Am F G Am C F E',p=[(48,'0120120120120121',4,74,1),(32,'b.b.b.b.b.b.b.b.',2,96,1),(61,'*.....*.....*...',4,72,1),(105,'0.2.1.2.0.2.1.2.',5,40,1)],dr='K.S.K.S.KKS.K.SH',mel=(56,['','','9.12.17-16.14.12','14---11---7---..','9-12-16-21---..','19.16.12.16.19--','17.16.14.12.9---','8-11-16-20-----'],4,66)),
'sad':dict(bpm=64,ch='Am F C G',p=[(0,'0..1..2..1..2..1',4,58,4),(48,'*---------------',4,40,16),(42,'b---------------',3,58,16)],mel=(0,['16-----14-12----','9---------------','7-----9-12-----','11--------------'],5,64)),
'sneaky':dict(bpm=102,ch='Am Am Dm E7',p=[(32,'b...2...b...1.2.',2,92,2),(45,'..*..*....*..*..',4,62,1),(37+0,'................',4,1,1)],dr='....r..x....r.xx',mel=(70,['9.8.9.12.9...4..','9.8.9.12.16---..','14.12.9.5.2...5.','4.5.8.11.8---..'],3,78)),
'creepy':dict(bpm=80,ch='Am Gbd F E',p=[(10,'0..2..1..2..1...',6,56,3),(44,'*---------------',4,46,16),(43,'b-------b-------',2,84,8),(52,'1---------------',4,36,16)]),
'dreamy':dict(bpm=88,ch='FM7 G9 Em7 Am9',p=[(4,'*.....*...*.....',4,56,4),(89,'*---------------',4,54,16),(46,'0.1.2.3.4.3.2.1.',5,50,2),(33,'b.....b.b.......',2,82,4)],dr='K...r..xK.K.r.x.',mel=(11,['','14-11-7-------','','12-16-19-------'],5,54)),
'party':dict(bpm=124,ch='F C G Am',p=[(81,'*..*..*..*..*.*.',4,50,1),(38,'bb.bb.bb.bb.b.b.',2,94,1),(1,'*...*...*...*...',5,62,2),(61,'*.........*.....',4,64,1)],dr='K.HOC.HOK.HOC.HO',mel=(80,['9.9.12.9.17-16.','12-7-4---..4.7.','11.11.14.11.19-17.','16-12-9-------'],5,40)),
'epic':dict(bpm=140,ch='Dm Bb F C Dm Bb C A',p=[(48,'0020012000200120',4,86,1),(47,'b...b.b.b...b.bb',2,112,2),(61,'*-------*---*---',3,82,6),(52,'*---------------',4,72,16),(43,'b.b.b.b.b.b.b.b.',2,86,1)],dr='K..KS..KK..KS.SS',mel=(60,['14---17---21----','22---21-17------','17---21---24----','24---22-21-19---','21---26---29----','26-----24-22----','24---28---31----','28--------25----'],4,90)),
'tender':dict(bpm=74,ch='F C Gs4 Am FM7 C G Am',p=[(0,'0.1.2.3.2.1.2.1.',4,52,3),(48,'*---------------',4,36,16),(46,'....0.1.2.......',6,36,2)],mel=(73,['12---9---5------','7---4---0-------','2---7---12-11---','9---------------','16---14--12-----','7---12---16-----','14----11--7-----','9---------------'],5,54)),
'warm':dict(bpm=90,ch='C G Am F C G F G',p=[(25,'*..*..*.*..*.*..',4,52,2),(0,'0...2...1...2...',5,48,3),(48,'*---------------',4,36,16),(33,'b.....b.b.......',2,80,4)],dr='K...r..xK.x.r.x.',mel=(78,['4-7-12---11-7-','','9-12-16---14-12-','','16-14-12---7---','','9-7-5---7-9-11-',''],5,48)),
'lab':dict(bpm=96,ch='Em Em C Bd',p=[(38,'b.b.b.b.b.b.b.b.',2,78,1),(81,'0.2.1.2.3.2.1.2.',4,30,1),(95,'*---------------',4,52,16),(98,'........2...3...',6,44,4)],dr='K..x..x.K..x..xx'),
'hope':dict(bpm=126,ch='F G Am C F G C C',p=[(0,'0.2.1.2.0.2.1.2.',5,68,2),(48,'*.*.*.*.*.*.*.*.',4,64,1),(33,'b.b.b.b.b.b.b.b.',2,88,1),(61,'*---------------',4,46,16)],dr='K.H.S.H.K.K.S.HH',mel=(60,['12---14---17----','19---17---14----','16---19---21----','24---19---16----','17---21---24----','26---24---19----','24--------------',''],4,74)),
'tension':dict(bpm=112,ch='Dm Dm Bb A',p=[(48,'0000000000000000',3,72,1),(44,'*---------------',4,58,16),(43,'b...b...b...b...',2,104,2),(47,'b.......b.......',2,104,2),(115,'0...0...0...0...',5,64,1)],dr='w...w...w...w.ww',mel=(61,['','2---5---9-------','','1---4---7-------'],3,78)),
'climax':dict(bpm=96,ch='Dm Bb F A',p=[(48,'*-------*-------',5,96,8),(52,'*---------------',5,88,16),(47,'b...b.b.b..bbbbb',2,118,2),(61,'*---------------',4,86,16),(43,'b---------------',2,104,16)],dr='t...t.t.t..ttttt',mel=(48,['14---17---21----','22---21---17----','24---29---33----','31---28---25----'],5,104)),
'joy':dict(bpm=126,ch='C G Am F C G F C',p=[(25,'*.**.**.*.**.**.',4,64,1),(33,'b..bb..bb..bb..b',2,90,2),(1,'..*...*...*...*.',5,54,1),(61,'*.......*.*.....',4,64,2)],dr='K.TTC.TTKKTTC.TT',mel=(78,['12-12.14.16---..','14-11-7---....','16-16.17.19---..','17-14-12---....','19-16-12-16-19-','23-19-14---....','21-17-16-14-','12---------....'],5,66))}
# ---- темы этого ролика ----
M.update({
'eve':dict(bpm=84,ch='C Am FM7 G Em Am Dm7 G7',p=[(10,'0.1.2.3.2.1.2.1.',5,50,2),(48,'*---------------',4,38,16),(45,'b.......b...b...',3,70,2),(52,'1---------------',4,26,16)],dr='J.......J...J...',mel=(8,['16---14.12.7-','12---9.7.4-','9---12.16.14-','14-------','11---12.14.16-','12---14.12.9-','14---17.16.14-','19-------'],5,78)),
'ny':dict(bpm=132,ch='C F C G Am F G C',p=[(45,'b...b...b...b.b.',3,84,2),(48,'..*...*...*...*.',4,60,1),(24,'0.1.2.1.0.1.2.1.',4,58,1),(61,'*.......*.......',4,44,3)],dr='K.J.S.J.K.J.S.JJ',mel=(9,['7.12.16.12.14.12.7-','9.12.17.12.14.12.9-','7.12.16.19.17.16.14-','14.11.7.11.14---','16.12.9.12.16.17.16-','17.12.9.12.17---','19.17.14.11.14.17.19-','16.14.12-----'],5,82)),
'nyparty':dict(bpm=126,ch='Am F C G Am Dm E Am',p=[(38,'b.bb.bb.b.bb.bb.',2,92,1),(50,'*---------------',4,46,16),(1,'..*...*...*...*.',5,62,1),(61,'*.....*.....*...',4,62,1)],dr='K.HOS.HOK.HOS.HO',mel=(21,['9.9.12.9.16-.14-','12.12.9.12.17---','16.16.12.16.19-.16-','14.11.14.17.14---','9.9.12.9.16-.14-','14.14.17.14.21-.17-','20.17.16.14.11.14.16-','9-----.9.12'],4,92)),
'nyslow':dict(bpm=74,ch='C Fm C G Am Fm G C',p=[(58,'b.......b.......',2,92,4),(45,'....*.......*...',4,56,1),(71,'1---------------',4,40,16)],dr='J.......r.......',mel=(70,['7-.12-.16-.12-','14.13.12.8.7---','8-.12-.17-.12-','14.13.12.11.7---','16-.12-.9-.8-','9.8.9.12.8---','14-.11-.7-.6-','7.4.0-----'],4,88)),
'smog':dict(bpm=76,ch='Dm Bb Gm A',p=[(95,'*---------------',4,56,16),(89,'2---------------',4,46,16),(43,'b-------b-------',2,96,8),(11,'0.....2...1.....',5,40,4)],dr='w.......w...w...',mel=(42,['14---17---','17---14---','10---14---','13-------'],3,80)),
'econ':dict(bpm=116,ch='Dm Dm Gm A7',p=[(33,'b..b..b.b..b..b.',2,90,1),(4,'..*...*...*..*..',4,60,1),(81,'0.2.1.2.0.2.1.2.',4,28,1),(45,'0...2...1...2...',5,52,1)],dr='K.H.S.H.KKH.S.HH',mel=(57,['14.13.12.11.10.9.8-','','10.9.8.7.6.5.4-',''],4,84)),
'cafe':dict(bpm=118,ch='G D Em C G D C D',p=[(45,'b...2...b...2...',3,84,1),(21,'..*...*...*...*.',4,50,1),(24,'0.1.2.1.0.1.2.1.',5,48,1)],dr='..r...r...r.r.r.',mel=(21,['7.11.14.11.16.14.11-','6.9.14.9.12.11.9-','7.11.16.11.14.11.7-','4.7.12.7.11.9.7-','14.11.14.16.19.16.14-','18.14.9.14.18---','16.12.7.12.16.14.12-','14-----.9.6'],5,72)),
'winter':dict(bpm=70,ch='Am Em F C Am Em F E',p=[(8,'0...1...2...3...',6,48,3),(48,'*---------------',4,46,16),(43,'b---------------',2,74,16),(91,'2---------------',5,28,16)],dr='J...............',mel=(73,['16---12---','11---7---','12---9---','7-------','9---12---','16---11---','14---12---','11-------'],5,66)),
'summer':dict(bpm=116,ch='C Am F G',p=[(12,'*..*..*...*.*...',4,72,1),(33,'b..b..b.b..b..b.',2,88,1),(24,'0.2.1.2.0.2.1.2.',4,48,1)],dr='K.sxr.sxK.sKr.sx',mel=(114,['12.16.19.16.17.16.14-','12.9.12.16.12---','17.14.12.14.17.19.17-','14.11.14.17.14---'],5,78)),
'ded':dict(bpm=96,ch='Dm Gm A Dm',p=[(15,'0.1.2.1.0.1.2.1.',5,46,2),(45,'b...2...b...2...',3,72,1),(48,'*---------------',4,38,16)],dr='J.......J.......',mel=(69,['14-.17-.16.14.9-','10-.14-.12.10.7-','9-.13-.16.14.13-','14-------'],4,76)),
'wish':dict(bpm=72,ch='F G Em Am F G C C',p=[(0,'0.1.2.3.2.1.2.1.',4,62,3),(48,'*---------------',4,58,16),(52,'*---------------',4,46,16),(43,'b---------------',2,78,16),(8,'....0.1.2.......',6,44,2)],dr='J...............',mel=(48,['9---12---','11---14---','7---11.12.14-','12-------','17---16.14.12-','14---19---','16-------','12-------'],5,74)),
'spring':dict(bpm=104,ch='G D C G Em C D G',p=[(25,'*..*..*.*..*..*.',4,58,2),(33,'b.....b.b.......',2,82,4),(48,'*---------------',4,36,16)],dr='x...r...x.x.r...',mel=(73,['11.14.19-.18.14.11-','9.14.18-.16.14.9-','12.16.19-.16.14.12-','11-----.7.9','11.16.19-.18.16.11-','12.16.24-.21.19.16-','18.21.18.14.12.11.9-','7-------'],5,70))})
def music(m,d):
    o=M[m];st=60/o['bpm']/4;C=o['ch'].split();nt=[];bar=0
    while bar*16*st<d+.2:
        t0=bar*16*st;r,q=ch(C[bar%len(C)]);first=bar==0 and d>9 and m in('morning','cozy','warm','funk','quirky','dreamy','tender','joy')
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
        if o.get('mel') and not(first and m not in('morning','quirky','tender')):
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
WHO=lambda:0
def fx(n):
    if n=='pop':t=T(.14);return sweep(380,1150,.14)*np.exp(-t*24)
    if n=='ding':return one(9,[88,95],1.2,104,1)
    if n=='tick':t=T(.05);return (bp(nz(.05),2500,6000)*np.exp(-t*160)+np.sin(2*np.pi*2100*t)*np.exp(-t*140))
    if n=='sparkle':return one(98,[84,88,91,96,100,103],1,84,1.2,.055)+0
    if n=='magic':return one(46,[60,64,67,71,72,76,79,83,84,88,91,95,96],1.2,90,1.5,.045)
    if n=='vision':
        b=Z(2.6);t=T(1.1);add(b,bp(nz(1.1),400,5000)*(t/1.1)**3*.8,0);add(b,one(98,[60,67,72,79,84,91],2,100,1.5),.75,.9);add(b,one(52,[48,55,60],2,90,1.5),.7,.6);t=T(1.4);add(b,np.sin(2*np.pi*(44*t+9*(1-np.exp(-t*12))))*np.exp(-t*3.4),1.05,.9);return b
    if n=='rewind':t=T(.7);return (sweep(300,2400,.7,lambda q:np.sign(np.sin(q)))*.10*(np.sin(2*np.pi*22*t)>0)+bp(nz(.7),1500,6000)*.25)*np.sin(np.pi*t/.7)
    if n=='whoosh':t=T(.5);return bp(nz(.5),350,3800)*np.sin(np.pi*t/.5)**3
    if n=='fallwhistle':t=T(1.1);return np.sin(2*np.pi*np.cumsum(1900*(.24)**(t/1.1)*(1+.012*np.sin(2*np.pi*9*t)))/SR)*np.minimum(t/.05,1)*np.clip((1.1-t)/.05,0,1)*.6+bp(nz(1.1),500,2500)*(t/1.1)**2*.25
    if n in('pianocrash','pianohit'):
        big=n=='pianocrash';b=Z(3.4);t=T(1.2);add(b,np.sin(2*np.pi*(40*t+10*(1-np.exp(-t*14))))*np.exp(-t*4.5)+lp(nz(1.2),380)*np.exp(-t*8)*.9,0,1.0 if big else .3)
        if big:add(b,bp(nz(.9),700,6500)*np.exp(-T(.9)*9),0,.55);[add(b,bp(nz(.12),300+R.random()*900,1800+R.random()*2500)*np.exp(-T(.12)*40),.05+R.random()**1.6*1.3,.5*R.random()+.15) for _ in range(26)]
        ks=[24,25,27,30,33,36,37,42,43,48,49,54,55,61,62,68,73,79] if big else [29,30,36,41,42,48];nt=[(R.random()*.05,2.6,0,k,120) for k in ks]+([(.12+R.random()*.9,1,0,int(R.integers(48,100)),int(60+R.random()*50)) for _ in range(16)] if big else []);add(b,play([(round(float(a),3),d,p,k,v) for a,d,p,k,v in nt],'piano',gain=.6,tail=1.5),0,1.5 if big else 1.8);return b
    if n=='lastnote':return one(0,[91],2.2,84,1.8)
    if n=='ropeslip':t=T(.6);return bp(nz(.6),900,5200)*(.5+.5*np.sin(2*np.pi*(20+70*t)*t))*np.minimum(t/.03,1)*np.exp(-t*3)
    if n=='slip':return sweep(420,1500,.28)*np.sin(np.pi*T(.28)/.28)*.7
    if n=='boom':t=T(1.3);return st2(np.sin(2*np.pi*(42*t+9*(1-np.exp(-t*14))))*np.exp(-t*3.6)+lp(nz(1.3),300)*np.exp(-t*8)*.7)
    if n=='thud':t=T(.35);return np.sin(2*np.pi*(62*t+6*(1-np.exp(-t*30))))*np.exp(-t*13)*1.2+lp(nz(.35),900)*np.exp(-t*36)
    if n=='pillow':t=T(.4);return lp(nz(.4),600)*np.exp(-t*16)+np.sin(2*np.pi*90*t)*np.exp(-t*22)*.6
    if n=='bonk':t=T(.5);b=np.sin(2*np.pi*330*t)*np.exp(-t*18)+.6*np.sin(2*np.pi*512*t)*np.exp(-t*26)+lp(nz(.5),1500)*np.exp(-t*60);return b
    if n=='boing':t=T(.7);return np.sin(2*np.pi*np.cumsum(260+170*np.sin(2*np.pi*11*t)*np.exp(-t*4)+260*t)/SR)*np.exp(-t*5)
    if n=='slap':t=T(.18);return bp(nz(.18),900,7000)*np.exp(-t*42)+lp(nz(.18),500)*np.exp(-t*50)*.8
    if n=='kick':t=T(.3);return np.sin(2*np.pi*(85*t+9*(1-np.exp(-t*40))))*np.exp(-t*18)+bp(nz(.3),500,3500)*np.exp(-t*60)*.8
    if n=='dart':t=T(.5);b=bp(nz(.5),2500,9000)*np.exp(-t*30)+bp(nz(.5),900,3000)*np.exp(-((t-.12)/.07)**2)*.7;return b
    if n=='splash':t=T(1.4);b=bp(nz(1.4),350,5000)*np.exp(-t*4.5)*np.minimum(t/.01,1)+lp(nz(1.4),260)*np.exp(-t*9);[b.__setitem__(slice(i,i+len(g)),b[i:i+len(g)]+g) for i,g in [(int((.3+R.random()*.8)*SR),sweep(500+R.random()*600,1300+R.random()*700,.06)*np.exp(-T(.06)*30)*.3) for _ in range(14)]];return b
    if n=='crash' or n=='shelfcrash':
        b=Z(2.2)
        for i in range(24):
            f0=900+R.random()*3800;t=T(.6);add(b,sum(np.sin(2*np.pi*f0*q*t)*np.exp(-t*(9+q*6)) for q in(1,2.32,4.1))*.4+hp(nz(.6),3000)*np.exp(-t*34)*.6,R.random()**1.8*1.2,.3+.6*R.random())
        add(b,fx('thud'),0,1);add(b,fx('thud'),.12,.7);return b
    if n=='creak':t=T(.8);return bp(np.sign(np.sin(2*np.pi*np.cumsum(70+60*t+25*np.sin(17*t))/SR)),500,3000)*np.sin(np.pi*t/.8)
    if n=='steps' or n=='run':
        b=Z(1.5 if n=='run' else 3.2);k=9 if n=='run' else 6;gap=.125 if n=='run' else .47
        for i in range(k):t=T(.12);add(b,lp(nz(.12),520+R.random()*250)*np.exp(-t*38)+bp(nz(.12),1800,4000)*np.exp(-t*80)*.18,i*gap+.01*R.random(),.8+.3*R.random())
        return b
    if n=='scratch':t=T(.42);return bp(nz(.42),700,4200)*np.abs(np.sin(2*np.pi*(3+9*t)*t))*np.exp(-t*3)*1.3+sweep(1300,240,.42,lambda q:np.sign(np.sin(q)))*.12*np.exp(-t*5)
    if n=='brake':t=T(.6);return (sweep(1500,850,.6)*.4+bp(nz(.6),1200,3000)*.5)*np.exp(-t*4)
    if n=='zoom':t=T(.5);return lp(np.sign(np.sin(2*np.pi*np.cumsum(180+700*t)/SR)),2600)*np.sin(np.pi*t/.5)
    if n=='slowmo':t=T(1.5);return sweep(130,46,1.5)*np.exp(-t*1.2)+lp(nz(1.5),420)*np.sin(np.pi*t/1.5)*.6
    if n=='heartbeat':
        t=T(.3);k=np.sin(2*np.pi*(46*t+3*(1-np.exp(-t*30))))*np.exp(-t*15)+np.sin(2*np.pi*92*t)*np.exp(-t*26)*.4;b=Z(.65);add(b,k,0,1);add(b,k,.19,.7);return b
    if n=='thunder':t=T(2.6);return lp(nz(2.6),240)*np.exp(-t*1.4)*(1+.6*np.sin(23*t))*np.minimum(t/.02,1)*1.6+bp(nz(2.6),400,3000)*np.exp(-t*9)*.4
    if n=='tromb':
        nt=[(0,.24,57,58,96),(.27,.24,57,57,96),(.54,.24,57,56,96)]+[(.81,1,57,55,104),(.81,1,59,43,70)];return play(nt,'tromb',tail=.8)
    if n=='fanfare':return play([(0,.1,56,67,104),(.13,.1,56,67,104),(.26,.1,56,67,104),(.39,.9,56,72,112),(.39,.9,56,76,104),(.39,.9,57,60,104),(.39,.9,57,64,96),(.39,1,'d',49,90)],'fanf',tail=1)
    if n=='choir':return play([(0,2.2,52,k,96) for k in(60,64,67,72,76)],'choir',tail=1)
    if n=='choirdark':return play([(0,2.4,52,k,104) for k in(45,48,51,57)]+[(0,2.4,48,33,96),(0,1.4,47,33,110)],'choird',tail=1)
    if n=='bell':b=Z(1.6);t=T(1.4);x=sum(np.sin(2*np.pi*q*t) for q in(2100,2630,3480))*(np.sin(2*np.pi*24*t)>-.2)*np.minimum(t/.01,1)*np.clip((1.4-t)/.1,0,1);return x*.4
    if n=='bellshop':return play([(0,1,14,91,84),(.12,1,14,96,84),(.3,1,14,91,60)],'shop',tail=1)
    if n in('alarm','alarmloud'):t=T(1.6);return lp(np.sign(np.sin(2*np.pi*np.cumsum(620+260*np.sign(np.sin(2*np.pi*2.6*t)))/SR)),3000)*np.clip((1.6-t)/.2,0,1)
    if n=='phone':return play([(i*.06+j*.7,.05,80,[88,93][i%2],80) for j in range(2) for i in range(8)],'phone',tail=.4)
    if n=='beep':t=T(.13);return np.sin(2*np.pi*990*t)*env(t,.005,.02,.13)
    if n=='zap':t=T(1.3);return bp(nz(1.3)*(np.sin(2*np.pi*100*t)>.2),900,7000)*(R.random(len(t))>.4)*(t/1.3)+np.sin(2*np.pi*np.cumsum(120+500*t*t)/SR)*(t/1.3)*.5
    if n=='bulb':b=Z(1.4);t=T(.5);add(b,hp(nz(.5),2500)*np.exp(-t*14),0,1);[add(b,one(9,[int(R.integers(96,108))],.3,80,.5),.02+R.random()**2*.5,.4) for _ in range(9)];return b
    if n=='door':b=Z(1);add(b,fx('creak')[:int(.35*SR)],0,.4);add(b,fx('thud'),.36,1);t=T(.05);add(b,bp(nz(.05),1500,5000)*np.exp(-t*90),.42,.7);return b
    if n=='flush':t=T(3);return bp(nz(3),250,2600)*np.minimum(t/.25,1)*np.exp(-np.maximum(t-1,0)*1.7)*(1+.3*np.sin(2*np.pi*7*t))+lp(nz(3),200)*np.exp(-t)*.6
    if n=='gas':t=T(2.4);return hp(nz(2.4),2600)*np.minimum(t/.08,1)*np.clip((2.4-t)/1.4,0,1)*.8
    if n=='rain':t=T(3.6);b=bp(nz(3.6),900,9000)*.5+lp(nz(3.6),500)*.4;return b*np.minimum(t/.3,1)*np.clip((3.6-t)/.8,0,1)
    if n=='wind':t=T(5);return bp(nz(5),180,700)*(.6+.4*np.sin(2*np.pi*.37*t+1))*np.sin(np.pi*t/5)**.7
    if n=='street':t=T(5);b=st2(lp(nz(5),320)*np.sin(np.pi*t/5)**.5*.8);h=vowel(np.full(int(.35*SR),392.),((900,1),(1800,.6)));add(b,h*np.sin(np.pi*T(.35)/.35)**.3,2.6,.10);return b
    if n=='birds':
        b=Z(4.4)
        for _ in range(7):
            s=R.random()*3.6;f0=2400+1800*R.random();pan=R.random()
            for j in range(int(2+R.random()*4)):d=.06+.06*R.random();x=sweep(f0*(1+.1*j%.3),f0*(1.2+.35*R.random()),d)*np.sin(np.pi*T(d)/d)**1.5;add(b,np.stack([x*(1-pan*.8),x*(.2+pan*.8)],1),s+j*.11,.5)
        return b
    if n=='pigeons':b=Z(1.4);[add(b,bp(nz(.05),500,3500)*np.sin(np.pi*T(.05)/.05),i*.045+R.random()*.02,1-i/34) for i in range(30)];return b
    if n=='cricket':
        b=Z(1.5);t=T(.16);c=np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*34*t)>0)*np.sin(np.pi*t/.16);[add(b,c,o) for o in(.05,.45,.95)];return b
    KID=((1000,1),(1700,.7),(3300,.45));AD=((730,1),(1180,.7),(2600,.4))
    if n=='babycry':
        b=Z(2.9)
        for i,(s,d) in enumerate(((0,.85),(1.0,.7),(1.85,.9))):
            t=T(d);f0=430+130*np.sin(np.pi*np.minimum(t/d*1.25,1))+14*np.sin(2*np.pi*7*t)+25*R.standard_normal()*0;x=vowel(f0,KID,.12)*env(t,.05,.16,d);x*=1+.25*np.sin(2*np.pi*31*t);add(b,x,s)
        return b
    if n=='babylaugh':
        b=Z(2);s=0
        for i in range(11):d=.09;t=T(d+.03);f0=480+90*np.sin(i*.9)-i*8+160*np.exp(-t*30);add(b,vowel(f0,KID,.25)*env(t,.012,.07,d+.03),s,1-.04*i);s+=.13+(.18 if i==5 else 0)
        return b
    def crowd(d,k,base,F,mod=None,spread=.3):
        b=Z(d);t=T(d)
        for i in range(k):
            f0=base*(1+spread*(R.random()-.5)*2)*(1+.03*np.sin(2*np.pi*(4+3*R.random())*t+i)+.06*np.sin(2*np.pi*(.5+R.random())*t+i*2));x=vowel(f0,[(a*(.93+.14*R.random()),g) for a,g in F],.15)
            if mod:x*=mod(t,i)
            p=R.random();add(b,np.stack([x*(1-p*.7),x*(.3+p*.7)],1),0,1/k**.5)
        return b
    if n=='kids':return crowd(2.4,8,330,KID,lambda t,i:np.clip(np.sin(2*np.pi*(1.7+(i%5)*.45)*t+i*2),0,1)*np.sin(np.pi*t/2.4)**.6)
    if n=='laugh':return crowd(1.5,7,230,AD,lambda t,i:np.clip(np.sin(2*np.pi*(4.8+(i%4)*.35)*t+i*.3),0,1)**.7*np.clip((1.5-t)/.6,0,1)*np.minimum(t/.05,1))
    if n in('cheer','crowd'):
        d=3.2;t=T(d);b=crowd(d,18,250,((760,1),(1200,.8),(2700,.4)),lambda t,i:np.sin(np.pi*np.minimum(t/d,1))**.5*(.7+.3*np.sin(2*np.pi*(1+i%3*.6)*t+i)));x=play([(0,2.8,126,60,120),(0,2.8,126,67,110)],'appl',tail=.6)
        w=bp(nz(d),700,4500)*np.sin(np.pi*t/d)**.6*.25;add(b,w,0,1);add(b,x,0,2.2)
        if n=='cheer':
            for i in range(4):q=T(.5);add(b,np.sin(2*np.pi*np.cumsum(1900+900*np.sin(np.pi*q/.5)+R.random()*300)/SR)*np.sin(np.pi*q/.5)**.6*.25,.2+R.random()*2)
        return b
    if n=='party':b=Z(1.6);[add(b,fx('pop'),R.random()*.4,.6) for _ in range(5)];t=T(.7);x=vowel(np.linspace(420,560,len(t)),((900,1),(1500,.8),(2800,.6)))*env(t,.03,.15,.7);add(b,x,.1,.7);add(b,hp(nz(.4),2500)*np.exp(-T(.4)*14),0,.7);return b
    if n=='whistle':t=T(.7);return np.sin(2*np.pi*np.cumsum(2700+90*np.sin(2*np.pi*36*t))/SR)*np.sin(np.pi*t/.7)**.4
    if n in('catyowl','meow'):
        d=1.0 if n=='catyowl' else .55;t=T(d);u=t/d;f0=(520+420*np.sin(np.pi*u)**.8) if n=='catyowl' else 560+260*np.sin(np.pi*np.minimum(u*1.3,1));w=np.clip(u*1.6,0,1);x=vowel(f0,((700,1),(1300,.5),(3000,.5)),.05)*(1-w)*.4+vowel(f0,((1100,1),(1900,.8),(3400,.5)),.08)*w;return x*env(t,.05,.2,d)
    if n=='camera':b=Z(.4);t=T(.03);add(b,bp(nz(.03),1800,8000)*np.exp(-t*120),0);add(b,bp(nz(.03),1200,6000)*np.exp(-t*120),.07,.8);t=T(.25);add(b,sweep(3000,6000,.25)*np.exp(-t*12)*.15,.08);return b
    if n=='balls':b=Z(2.2);[add(b,np.sin(2*np.pi*(700+R.random()*900)*T(.05))*np.exp(-T(.05)*90),R.random()*2,.4+.6*R.random()) for _ in range(60)];return b
    if n=='balloon':t=T(1.3);f0=700-420*t/1.3+60*np.sin(2*np.pi*13*t);return bp((np.cumsum(f0)/SR%1*2-1)*(.6+.4*np.sin(2*np.pi*41*t)),500,3200)*env(t,.02,.2,1.3)+bp(nz(1.3),800,4000)*.2*env(t,.02,.3,1.3)
    if n=='chew':b=Z(1);[add(b,bp(nz(.07),500,3000)*np.exp(-T(.07)*45),i*.24+R.random()*.03) for i in range(4)];return b
    if n=='breath':b=Z(1.6);[add(b,bp(nz(.32),600,2600 if i%2 else 1700)*np.sin(np.pi*T(.32)/.32)**1.5,i*.38,.8) for i in range(4)];return b
    if n=='muffled':return lp(music('party',1.6)[:int(1.6*SR)],900)*np.clip((1.6-T(1.6))/.4,0,1)[:,None]
    if n=='cash':
        b=Z(1.3);add(b,fx('paper'),0,.35);add(b,play([(0,.12,14,88,96),(.07,.7,14,95,108),(.07,.7,9,100,96)],'cash',tail=.6),.02,1);t=T(.05);add(b,bp(nz(.05),2500,9000)*np.exp(-t*90),0,.25);return b
    if n=='softcash':b=Z(1.6);add(b,play([(0,1.2,11,84,56),(.09,1.2,11,91,48)],'softc',tail=.8),0,1);add(b,fx('paper'),0,.25);return b
    if n=='fine':
        b=Z(2.2);add(b,play([(i*.085,.12,56,k,108) for i,k in enumerate((72,69,66,63,60,57,54))]+[(.62,.8,57,42,118),(.62,.8,58,36,118)],'fine',tail=.6),0,1);add(b,fx('boom'),.6,.5);[add(b,fx('paper'),.05+i*.09,.3) for i in range(9)];return b
    if n=='paper':t=T(.28);return bp(nz(.28),1500,8000)*(.4+.6*np.abs(np.sin(2*np.pi*(9+14*t)*t)))*np.sin(np.pi*t/.28)
    if n=='rustle':
        # новая купюра шуршит о ткань кармана: много мелких щелчков бумаги + мягкий шорох
        b=Z(.62);t=T(.6);add(b,bp(nz(.6),2200,9500)*(.25+.75*np.abs(np.sin(2*np.pi*(7+9*t)*t)))**1.5*np.sin(np.pi*np.minimum(t/.5,1))**.8*.55,0,1);add(b,lp(nz(.6),900)*np.sin(np.pi*t/.6)**2*.35,0,1)
        for i in range(26):d=.006+.012*R.random();add(b,bp(nz(d),2500,11000)*np.exp(-T(d)*260),.02+R.random()*.5,.5+.9*R.random())
        return b
    if n=='peel':t=T(2.1);k=t/2.1;return bp(nz(2.1),1200,7500)*(.35+.65*(R.random(len(t))>.82))*np.sin(np.pi*k)**.5*(.6+.4*np.sin(2*np.pi*(18+30*k)*t))+sweep(500,1500,2.1)*.05*np.sin(np.pi*k)
    if n=='splat':
        t=T(.5);b=lp(nz(.5),1300)*np.exp(-t*17)*1.1+np.sin(2*np.pi*(80*t+5*(1-np.exp(-t*30))))*np.exp(-t*15)*.8+bp(nz(.5),700,3600)*np.exp(-t*26)*(.5+.5*np.sin(2*np.pi*37*t));return b
    if n=='drip':t=T(.16);return sweep(520,1500,.16)*np.exp(-t*26)
    if n=='clocktick':t=T(.09);return bp(nz(.09),1800,5200)*np.exp(-t*110)+np.sin(2*np.pi*1450*t)*np.exp(-t*90)*.7
    if n=='applause':x=play([(0,2.6,126,60,120),(0,2.6,126,67,112),(0,2.6,126,55,104)],'appl2',tail=.8);t=np.arange(len(x))/SR;w=bp(R.standard_normal(len(x)),900,5200)*np.sin(np.pi*np.clip(t/3,0,1))**.6*.10;return x+w[:,None]
    if n=='strum':return play([(i*.022,1.6,25,k,100-i*3) for i,k in enumerate((48,55,60,64,67,72))],'strum',tail=1.2)
    if n=='ring':return play([(i*.055+j*.62,.05,11,[91,95][i%2],100) for j in range(2) for i in range(7)],'ring',tail=.5)
    if n=='click':t=T(.06);return bp(nz(.06),1400,6000)*np.exp(-t*150)+np.sin(2*np.pi*620*t)*np.exp(-t*110)*.6
    if n=='bark':
        b=Z(.7)
        for o in(0,.27):d=.15;t=T(d);f0=330+190*np.exp(-t*26)-300*t;add(b,vowel(f0,((620,1),(1250,.8),(2500,.4)),.35)*env(t,.008,.08,d),o,1)
        return b
    if n=='water':t=T(5);x=bp(nz(5),900,6500)*.5+bp(nz(5),300,900)*.5;return x*(1+.25*np.sin(2*np.pi*5.3*t)*np.sin(2*np.pi*1.7*t))*np.clip(t/.3,0,1)*np.clip((5-t)/.8,0,1)
    if n=='tinkle':return play([(i*.09,.9,9,k,92-i*8) for i,k in enumerate((96,91,88,84,79,76,72))],'tinkle',tail=1)
    if n=='sigh':t=T(.9);return bp(nz(.9),500,2400)*np.sin(np.pi*(t/.9)**.6)**1.4
    if n=='seagull':
        b=Z(1.6)
        for o in(0,.5,.85):d=.36;t=T(d);add(b,lp(np.sign(np.sin(2*np.pi*np.cumsum(1500+650*np.sin(np.pi*t/d))/SR)),3600)*np.sin(np.pi*t/d),o,.6)
        return b
    if n=='jingle':return play([(i*.11,.14,61,k,108) for i,k in enumerate((60,64,67,72))]+[(.46,.12,61,76,112),(.62,1.1,61,79,118),(.62,1.1,61,72,108),(.62,1.1,56,84,100),(.62,1,'d',49,100)]+[(i*.11,.1,'d',38,88) for i in range(6)],'jingle',tail=1)
    if n=='duck':t=T(.22);return bp(np.sign(np.sin(2*np.pi*np.cumsum(250-160*t)/SR)),700,2600)*env(t,.01,.08,.22)
    if n=='drumroll':return play([(i*.045,.05,'d',38,46+i) for i in range(42)]+[(1.95,1,'d',49,110),(1.95,.2,'d',36,110)],'roll',tail=.8)
    if n=='cough':
        b=Z(.8)
        for o in(0,.3):d=.17;t=T(d);add(b,bp(nz(d),400,2600)*np.exp(-t*20)+vowel(190-200*t,((600,1),(1100,.6)),.5)*np.exp(-t*24),o,1)
        return b
    if n=='sing':
        # Витька поёт: мелодия простая, часть нот нарочно мимо
        q=60/126;N_=[(0,1,76),(1,1,76),(2,1,79),(3,1,73),(4,1.5,74),(5.5,.5,71),(6,2,68),(8,1,72),(9,1,76),(10,1,82),(11,1,79),(12,3,77)];return play([(a*q,d*q*.95,53,k-12,112) for a,d,k in N_]+[(a*q,d*q*.95,85,k-12,44) for a,d,k in N_],'sing',tail=.8)
    if n=='chime':
        # куранты: большой колокол, негармонические призвуки
        t=T(2.8);b=sum(a*np.sin(2*np.pi*196*q*t+q)*np.exp(-t*k) for q,a,k in((.5,.5,1.1),(1,1,1.3),(1.19,.7,1.8),(1.5,.5,2.1),(2,.7,2.3),(2.74,.4,3.2),(3.01,.3,3.8),(4.1,.2,5)));return b*np.minimum(t/.003,1)+bp(nz(2.8),900,4000)*np.exp(-t*60)*.6
    if n in('fw','fwd'):
        # салют: свист вверх, хлопок, треск искр
        b=Z(2.8);t=T(.5);add(b,(sweep(700,2300,.5)*.16+bp(nz(.5),1200,5000)*.12)*np.sin(np.pi*t/.5),0);t=T(1.1);add(b,np.sin(2*np.pi*(52*t+11*(1-np.exp(-t*20))))*np.exp(-t*5)+lp(nz(1.1),900)*np.exp(-t*10)*1.2,.5,1)
        for i in range(46):d=.02+.02*R.random();p=R.random();x=bp(nz(d),1800,9000)*np.exp(-T(d)*150);add(b,np.stack([x*(1-p*.8),x*(.2+p*.8)],1),.62+R.random()**.8*1.6,.34*R.random()+.08)
        return b if n=='fw' else lp(b,700)
    if n=='fire':
        b=Z(1.4);t=T(1.4);add(b,bp(nz(1.4),250,1400)*(.5+.5*np.sin(2*np.pi*3.1*t))*np.sin(np.pi*t/1.4)*.4,0);[add(b,bp(nz(.02),1500,7000)*np.exp(-T(.02)*200),R.random()*1.3,.3+.7*R.random()) for _ in range(20)];return b
    if n=='gulp':b=Z(.4);t=T(.13);add(b,sweep(330,130,.13)*np.sin(np.pi*t/.13),0);add(b,sweep(180,420,.12)*np.sin(np.pi*T(.12)/.12)*.8,.15);return b
    if n=='clink':t=T(.9);x=sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,a,k in((2350,1,7),(3720,.7,10),(5210,.5,14),(6900,.25,20)));b=Z(1.1);add(b,x,0);add(b,x,.07,.5);return b
    if n=='bells':
        b=Z(2);[add(b,hp(play([(0,.2,'d',83,112),(0,.1,9,int(100+(i%2)*2),40)],'slb',tail=.5),900),i*.22,1-.05*i) for i in range(7)]
        for i in range(14):t=T(.2);add(b,(bp(nz(.2),5200,12000)*.5+np.sin(2*np.pi*(6100+R.random()*900)*t)*.3)*np.exp(-t*24),i*.11,.55 if i%2 else 1)
        return b
    if n=='tear':
        t=T(.5);b=bp(nz(.5),1400,8500)*(.3+.7*(R.random(len(t))>.55))*np.sin(np.pi*np.minimum(t/.42,1))**.6+sweep(500,2200,.5)*.05*np.sin(np.pi*t/.5);z=Z(.8);add(z,b,0);add(z,fx('paper'),.42,.5);return z
    if n=='snore':t=T(2.2);u=t/2.2;a=np.where(u<.5,np.sin(np.pi*np.minimum(u/.5,1))**1.2,0);b2=np.where(u>.58,np.sin(np.pi*np.clip((u-.58)/.42,0,1)),0);return bp(np.sign(np.sin(2*np.pi*np.cumsum(58+14*u)/SR))*(.5+.5*R.random(len(t))),120,1100)*a+bp(nz(2.2),500,2600)*b2*.3
    if n=='news':return play([(0,.12,80,69,84),(.12,.12,80,69,84),(.24,.12,80,76,90),(.36,.5,80,74,90),(0,.9,48,57,96),(0,.9,48,64,90),(.42,.9,48,55,96),(.42,.9,48,62,90),(0,.4,47,45,112),(.42,.6,47,43,112),(.95,.9,61,69,96),(.95,.9,61,64,90),(.95,1,'d',49,80)],'news',tail=1)
    if n=='curtain':t=T(.7);return bp(nz(.7),1200,6000)*np.sin(np.pi*t/.7)*(.6+.4*np.sin(2*np.pi*27*t))
    if n=='radio':t=T(.5);return bp(nz(.5),700,3200)*env(t,.01,.1,.5)*.8+np.sin(2*np.pi*1300*t)*env(t,.36,.02,.5)*.4*(t>.38)
    if n=='crunch':
        b=Z(.75)
        for o in(0,.36):t=T(.26);add(b,bp(nz(.26),600,5200)*(R.random(len(t))>.62)*np.sin(np.pi*t/.26)**.7+lp(nz(.26),300)*np.exp(-t*20)*.5,o)
        return b
    if n=='horn':t=T(.7);x=lp(np.sign(np.sin(2*np.pi*392*t))+np.sign(np.sin(2*np.pi*494*t)),2600)*(1-(t>.18)*(t<.26));return x*env(t,.01,.08,.7)
    if n=='mixer':
        t=T(3);b=st2(lp(np.sign(np.sin(2*np.pi*np.cumsum(46+4*np.sin(2*np.pi*.7*t))/SR)),500)*.6+bp(nz(3),200,900)*(.5+.5*np.sin(2*np.pi*1.4*t))*.6);b*=env(t,.2,.4,3)[:,None];[add(b,fx('splat'),.2+i*.7,.35) for i in range(4)];return b
    if n=='burp':t=T(.5);return bp(np.sign(np.sin(2*np.pi*np.cumsum(92+30*np.sin(2*np.pi*4*t)-40*t)/SR))*(.7+.3*R.random(len(t))),200,1500)*env(t,.02,.15,.5)
    if n=='ice':b=Z(1);[add(b,np.sin(2*np.pi*(2600+R.random()*3800)*T(.14))*np.exp(-T(.14)*38)+bp(nz(.14),3000,9000)*np.exp(-T(.14)*70)*.5,R.random()**1.4*.7,.4+.6*R.random()) for _ in range(16)];return b
    if n=='plane':t=T(4);u=t/4;return (bp(nz(4),160,1500)*.9+np.sin(2*np.pi*np.cumsum(620-160*u)/SR)*.06+lp(nz(4),160)*.8)*np.sin(np.pi*u)**1.3
    if n=='waves':t=T(5);b=bp(nz(5),300,4200)*(np.sin(np.pi*np.clip(t/2.6,0,1))**2+.8*np.sin(np.pi*np.clip((t-2.3)/2.7,0,1))**2);return b+lp(nz(5),260)*.3*np.sin(np.pi*t/5)
    if n=='sneeze':b=Z(1);t=T(.35);add(b,vowel(300+300*t,((700,1),(1200,.7)),.3)*env(t,.05,.05,.35)*.6,0);t=T(.4);add(b,bp(nz(.4),900,7000)*np.exp(-t*12)*np.minimum(t/.01,1)*1.6+vowel(420-500*t,((900,1),(1700,.6)),.4)*np.exp(-t*10),.4);return b
    if n=='powerdown':t=T(1.3);return lp(np.sign(np.sin(2*np.pi*np.cumsum(330*np.exp(-t*2.6)+26)/SR)),1500)*np.clip((1.3-t)/.5,0,1)*.8+np.sin(2*np.pi*60*t)*np.exp(-t*3)*.6
    if n=='powerup':t=T(1.2);b=Z(2.4);add(b,lp(np.sign(np.sin(2*np.pi*np.cumsum(60+420*(t/1.2)**2)/SR)),2200)*(t/1.2)*np.clip((1.2-t)/.05,0,1)*.6,0);[add(b,fx('click'),.1+i*.16,.6) for i in range(7)];add(b,one(98,[72,76,79,84,88],1.4,100,1),1.0,.9);return b
    if n=='sledge':t=T(4);return bp(nz(4),500,3600)*(.7+.3*np.sin(2*np.pi*2.2*t+2*np.sin(3*t)))*env(t,.3,.7,4)*.7+lp(nz(4),260)*env(t,.3,.7,4)*.6
    if n=='neigh':t=T(1.3);return vowel(760-330*t/1.3+120*np.sin(2*np.pi*11*t),((1000,1),(1900,.8),(3000,.6)),.25)*env(t,.05,.4,1.3)
    if n=='clang':t=T(1.1);return sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,a,k in((840,1,6),(1370,.8,8),(2290,.6,10),(3480,.4,14)))+bp(nz(1.1),1500,7000)*np.exp(-t*70)
    if n=='gears':b=Z(2.6);[add(b,fx('clocktick'),i*.16,.8+.2*(i%2)) for i in range(15)];[add(b,fx('clang'),i*.8,.12) for i in range(3)];t=T(2.4);add(b,lp(nz(2.4),420)*env(t,.2,.5,2.4)*.5,0);return b
    if n=='crank':b=Z(1);[add(b,bp(nz(.03),900,4200)*np.exp(-T(.03)*140)+np.sin(2*np.pi*420*T(.03))*np.exp(-T(.03)*90)*.6,i*.085,.7+.3*(i%3==0)) for i in range(10)];add(b,fx('creak'),.05,.3);return b
    if n=='fail':return play([(0,.2,58,48,104),(.22,.6,58,43,110)],'fail',tail=.6)
    raise KeyError(n)
LV={'chime':1.0,'fw':.85,'fwd':.55,'fire':.4,'gulp':.6,'clink':.42,'bells':.45,'tear':.7,'snore':.5,'news':.75,'curtain':.5,'radio':.5,'crunch':.5,'horn':.45,'mixer':.6,'burp':.6,'ice':.5,'plane':.6,'waves':.4,'sneeze':.7,'powerdown':.75,'powerup':.7,'sledge':.45,'neigh':.45,'clang':.5,'gears':.6,'crank':.7,'fail':.75,'rustle':.62,'peel':.5,'splat':.95,'drip':.5,'cash':.62,'softcash':.42,'fine':.95,'paper':.45,'clocktick':.5,'applause':.75,'strum':.7,'ring':.5,'click':.6,'bark':.5,'water':.3,'tinkle':.6,'sigh':.4,'seagull':.2,'jingle':.9,'duck':.5,'drumroll':.6,'cough':.45,'sing':.62,'door':1.2,'heartbeat':1.7,'boom':1.35,'thud':1.3,'pianocrash':1.55,'pianohit':1.3,'ding':.7,'sparkle':.6,'birds':.4,'street':.5,'wind':.55,'cricket':.35,'rain':.6,'crowd':.75,'cheer':.9,'kids':.45,'beep':.35,'tick':.7,'gas':.45,'whistle':.45,'babycry':.8,'phone':.45,'fallwhistle':.5,'alarm':.3,'alarmloud':.4,'laugh':.55,'camera':.6,'steps':.7,'breath':.45,'vision':.95,'bell':.35,'choir':.55,'lastnote':.7,'brake':.6,'rewind':.55}
if __name__=='__main__':
    ST=json.loads(subprocess.check_output(['node','-e','const {shots,EV=[]}=require("./render"),{ab}=require("./engine");const e=[];for(const s of shots)s.beats.forEach(b=>(b.p.sfx||[]).forEach(x=>e.push([x[0],s.t+ab(b,x[1]),x[2]??1])));for(const v of EV){const d=v.d||.95;if(v.none){e.push(["softcash",v.T+.5,.8]);continue}if(v.v<0)e.push(["fine",v.T,1]);else{if(!v.soft)e.push(["pop",v.T,.45],["cash",v.T+d-.12,.75]);else e.push(["softcash",v.T+d-.1,.8]);e.push(["rustle",v.T+d-.3,1])}};console.log(JSON.stringify({e,tr:shots.map(s=>[s.t,s.tr||0])}))']))
    segs=[[s['m'],s['t']] for s in TL['shots'] if s.get('m')];MU=np.zeros((N,2));rms=lambda x:np.sqrt(np.mean(x**2)+1e-12)
    VOLM={'eve':1.0,'ny':1.15,'nyparty':1.15,'nyslow':1.0,'smog':1.0,'econ':1.0,'cafe':.95,'winter':.95,'summer':1.1,'ded':.95,'wish':1.25,'spring':1.05,'chase':1.15,'epic':1.25,'title':1.7,'climax':1.6,'vision':.95,'sad':.95,'tender':.95,'party':1.05,'joy':1.15,'creepy':.9,'lab':.8,'hope':1.15,'tension':1.1}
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
    v,_=sf.read('build/voice.wav');v=resample_poly(v,147,80)[:N];v=np.pad(v,(0,N-len(v)));v=hp(v,75);v=v+.20*hp(v,3500)
    e=np.convolve(np.abs(v)[::441],np.hanning(45)/22.5,'same');g=np.clip(e/.022,0,1);dk=np.interp(np.arange(N),np.arange(len(e))*441,g);dm=(1-.60*dk)[:,None];df=(1-.28*dk)[:,None]
    ir=np.stack([lp(nz(1.0)*np.exp(-T(1.0)*6.5),4200) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0));wf=np.stack([fftconvolve(F[:,i],ir[:,i])[:N] for i in(0,1)],1)
    # разборчивость: пока звучит реплика, музыка тише голоса хотя бы на 9 дБ, эффекты на 7 дБ
    from scipy.ndimage import maximum_filter1d,gaussian_filter1d
    H=441;ev=lambda x:gaussian_filter1d(np.sqrt((x[:len(x)//H*H].reshape(-1,H)**2).mean(1)),15);V=maximum_filter1d(ev(v),45);sp=np.clip(V/.02,0,1)
    lim=lambda x,d,lo:np.interp(np.arange(N),np.arange(len(V))*H,gaussian_filter1d(1-sp*(1-np.clip(V*10**(-d/20)/(ev(x)+1e-6),lo,1)),9))[:,None]
    dm=dm*lim((MU*dm*.95).mean(1),9,.3);df=df*lim((F*df).mean(1),7,.32)
    o=v[:,None]*1.0+MU*dm*.95+(F+wf*.18)*df;o=np.tanh(o*1.05)/1.05
    sf.write('build/mix_raw.wav',o,SR);sf.write('build/stem_music.wav',MU*dm*.95,SR);sf.write('build/stem_fx.wav',F*df,SR)
    db=lambda x:round(20*np.log10(rms(x)),1);sp=dk>.6;print('эффектов',cnt,'музыкальных кусков',len(segs));print('голос',db(v[sp]),'дБ; музыка под голосом',db((MU*dm*.95)[sp]),'; музыка без голоса',db((MU*dm*.95)[~sp]),'; эффекты',db(F[np.abs(F).sum(1)>.01]))
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','build/mix_raw.wav','-af','loudnorm=I=-14:TP=-1.2:LRA=11','-ar','48000','build/mix.wav'],check=True)
