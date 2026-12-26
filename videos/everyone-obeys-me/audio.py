# Original music and sound effects, synthesised from scratch, mixed under the voice track.
import json,sys,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
SR=44100; R=np.random.default_rng(7); TL=json.load(open('build/timeline.json')); N=int((TL['dur']+1)*SR)
def T(d): return np.arange(int(d*SR))/SR
def f(m): return 440*2**((m-69)/12)
def lp(x,c,o=2): return sosfilt(butter(o,min(c,20000),'low',fs=SR,output='sos'),x)
def hp(x,c,o=2): return sosfilt(butter(o,c,'high',fs=SR,output='sos'),x)
def bp(x,a,b): return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def nz(d): return R.standard_normal(int(d*SR))
def ad(t,a,d): return np.minimum(t/a,1)*np.exp(-t/d)
def end(x,k=.01): n=min(len(x),int(k*SR)); x=x.copy(); x[-n:]*=np.linspace(1,0,n); return x
memo={}
def inst(k,m,d):
    q=(k,m,round(d,3))
    if q in memo: return memo[q]
    w=2*np.pi*f(m)
    if k=='uke': t=T(1.1); x=sum(np.sin(w*h*t*(1+.0004*h*h))*np.exp(-t*(3+h*2.2))/h**1.1 for h in range(1,9))*np.minimum(t/.002,1)*.5
    elif k=='piz': t=T(.45); x=sum(np.sin(w*h*t)*np.exp(-t*(9+h*4))/h for h in range(1,7))*np.minimum(t/.003,1)*.7
    elif k=='mar': t=T(.6); x=(np.sin(w*t)*np.exp(-t*8)+.35*np.sin(w*3.93*t)*np.exp(-t*22))*.8
    elif k=='bell': t=T(2.2); x=(np.sin(w*t)*np.exp(-t*2.2)+.4*np.sin(w*2.76*t)*np.exp(-t*4)+.2*np.sin(w*5.4*t)*np.exp(-t*8))*.45
    elif k=='box': t=T(1.6); x=(np.sin(w*t)+.3*np.sin(w*2.01*t)+.18*np.sin(w*4.1*t))*np.exp(-t*3.2)*.5
    elif k=='pno': t=T(max(1.8,d+.6)); x=sum(np.sin(w*h*t*(1+.0003*h*h)+h)*np.exp(-t*(1.1+h*.8))/h**1.35 for h in range(1,10))*np.minimum(t/.004,1)*.5
    elif k=='pad': t=T(d+.8); x=sum(((w*q2/(2*np.pi)*t+p)%1*2-1) for q2,p in((1,.1),(1.006,.5),(.994,.8),(2.003,.3)))*.12; x=lp(x,900); x*=np.clip(t/.5,0,1)*np.clip((d+.8-t)/.8,0,1)
    elif k=='str': t=T(d+.05); x=lp(sum(((w*q2/(2*np.pi)*t+p)%1*2-1) for q2,p in((1,0),(1.005,.4),(.995,.7))),2600)*.2; x*=np.minimum(t/.02,1)*np.clip((d+.05-t)/.05,0,1)
    elif k=='bas': t=T(d+.08); x=(np.sin(w*t)+.45*np.sin(2*w*t)+.2*np.sin(3*w*t))*np.minimum(t/.006,1)*np.exp(-t*1.6)*np.clip((d+.08-t)/.06,0,1)*.6
    elif k=='syn': t=T(.32); x=lp((w/(2*np.pi)*t%1*2-1)+((w*1.006/(2*np.pi)*t)%1*2-1),3200)*np.exp(-t*9)*.35
    elif k=='ep': t=T(max(.9,d)); x=np.sin(w*t+1.6*np.sin(w*t)*np.exp(-t*5))*np.exp(-t*2.6)*np.minimum(t/.004,1)*.45
    memo[q]=end(x); return memo[q]
t=T(.32); KICK=np.sin(2*np.pi*(48*t+11*(1-np.exp(-t*28))))*np.exp(-t*11)
t=T(.2); SNR=(bp(nz(.2),900,8000)*np.exp(-t*22)*.8+np.sin(2*np.pi*190*t)*np.exp(-t*26)*.5); CLAP=bp(nz(.2),1000,6000)*(np.exp(-t*24)+.6*np.exp(-np.abs(t-.012)*400))*.8
t=T(.06); HAT=hp(nz(.06),7500)*np.exp(-t*80)*.35; t=T(.09); SHK=hp(nz(.09),5000)*np.minimum(t/.03,1)*np.exp(-t*45)*.3
t=T(.07); SNAP=bp(nz(.07),1800,4200)*np.exp(-t*70)*1.1
DR={'K':KICK,'S':SNR,'C':CLAP,'H':HAT,'h':HAT*.5,'x':SHK,'n':SNAP}
C=lambda s:[int(q) for q in s.split()]
# mood: bpm, chords, comp(instrument, 16-step pattern of chord tone index), bass, drums, melody, volume
MO={
'chase':(152,[C('45 57 60 64'),C('41 53 57 60'),C('43 55 59 62'),C('40 52 56 59')],[('str','0123012301230123',.5,12),('piz','0.0.0.0.0.0.0.0.',.6,0)],'x.xxx.xxx.xxx.xx','K.H.S.HKK.H.S.HH',None,1),
'chase2':(140,[C('43 55 58 62'),C('43 55 58 62'),C('39 51 55 58'),C('38 50 54 57')],[('piz','0.2.1.2.0.2.1.2.',.8,12)],'x..xx..xx..xx.x.','K.H.S.H.K.K.S.H.',None,.9),
'title':(100,[C('45 57 60 64')],[('pad','0...............',1,0),('bell','0..1..2...3.....',.7,24)],None,None,None,1),
'epic':(92,[C('38 50 53 57'),C('46 58 62 65'),C('41 53 57 60'),C('45 57 61 64')],[('str','0..00.0.1..11.2.',.6,12),('pad','1...............',.7,0),('bell','3.......2.......',.3,24)],'x..xx.x.x..xx.x.','K.......S.....K.',None,1),
'boss':(148,[C('38 50 53 57'),C('38 50 53 58'),C('41 53 56 60'),C('37 49 53 57')],[('str','0010020010030020',.55,12),('syn','0.......3.......',.7,12)],'xxxxxxxxxxxxxxxx','K.HKS.H.K.HKS.HS',None,1),
'tense':(112,[C('45 57 60 64'),C('45 57 60 65'),C('44 56 59 64'),C('44 56 59 62')],[('str','0...0...0...0.0.',.45,12),('pad','2...............',.6,0),('piz','..1...2...1...3.',.5,24)],'x...x...x...x...','K.......K.......',None,.95),
'mystic':(80,[C('45 57 60 64 71'),C('46 58 62 65 69'),C('45 57 60 64 71'),C('44 56 59 64 68')],[('box','0.2.4.3.2.4.1.3.',.45,24),('pad','1...............',.8,0),('pad','3...............',.5,0)],'x.......x.......',None,None,.95),
'cozy':(94,[C('48 60 64 67'),C('45 57 60 64'),C('41 53 57 60'),C('43 55 59 62')],[('uke','1.23..1.2.3.1.2.',.9,0)],'x.....x.x.....x.','x.x.n.x.x.x.n.x.',('mar','4...7.4...2.0...',.35),.9),
'quirky':(110,[C('48 60 64 67'),C('43 55 59 62'),C('45 57 60 64'),C('41 53 57 60')],[('piz','..1...2...1.2...',.8,12),('mar','1.....3...2.....',.45,12)],'x...x...x...x.x.','....n.......n...',None,.9),
'dreamy':(76,[C('41 53 57 60 64'),C('43 55 59 62 66'),C('40 52 55 59 62'),C('45 57 60 64 67')],[('pad','0...............',.9,0),('pad','2...............',.7,0),('pad','3...............',.7,0),('bell','1..2..3..4..3.2.',.4,24)],'x.......x.......',None,None,1),
'night':(66,[C('45 57 60 64'),C('41 53 57 60'),C('48 60 64 67'),C('43 55 59 62')],[('pad','0...............',.9,0),('pad','2...............',.8,0),('bell','3.......1.....2.',.3,24)],None,None,None,1),
'star':(88,[C('48 60 64 67 71'),C('50 62 66 69 73'),C('48 60 64 67 71'),C('47 59 62 66 69')],[('pad','1...............',.7,0),('box','1.3.2.4.3.2.4.3.',.5,24)],'x.....x...x.....',None,None,.9),
'sneaky':(102,[C('45 57 60 64'),C('45 57 60 64'),C('38 50 53 57'),C('40 52 56 59')],[('piz','..1..2....1.2...',.7,12)],'x..x..x.x..x..x.','....n.......n..n',None,.9),
'funk':(108,[C('45 57 60 64 67'),C('38 50 54 57 60'),C('45 57 60 64 67'),C('43 55 59 62 65')],[('ep','1..1....1.1.....',.5,12),('ep','3..3....3.3.....',.45,12)],'x..x.x..x.xx.x..','K.H.C.HK.KH.C.H.',None,.9),
'party':(124,[C('41 53 57 60'),C('48 60 64 67'),C('43 55 59 62'),C('45 57 60 64')],[('syn','1.23.12.31.23.2.',.6,12),('pad','2...............',.6,0)],'..x...x...x...x.','K.H.C.H.K.H.C.HH',None,.85),
'soft':(72,[C('41 53 57 60'),C('43 55 59 62'),C('45 57 60 64'),C('48 60 64 67')],[('pno','0.1.2.3.2.1.2...',.6,12)],None,None,None,.9),
'creepy':(84,[C('45 57 60 64'),C('44 56 59 64'),C('43 55 58 64'),C('42 54 57 60')],[('box','1..2..3..2..1...',.6,24),('pad','0...............',.8,0)],'x...............',None,None,.95),
'sad':(66,[C('45 57 60 64'),C('41 53 57 60'),C('48 60 64 67'),C('43 55 59 62')],[('pno','0...1...2...1...',.8,12),('pad','1...............',.6,0),('pno','....3.......2...',.4,24)],None,None,None,1),
'warm':(84,[C('48 60 64 67'),C('43 55 59 62'),C('45 57 60 64'),C('41 53 57 60')],[('pno','0.1.2.1.3.1.2.1.',.55,12),('uke','....1.2.....3.2.',.35,12),('pad','1...............',.5,0)],'x.......x.......','....x.......x...',None,1),
'tender':(70,[C('41 53 57 60 64'),C('48 60 64 67 71'),C('43 55 59 62'),C('45 57 60 64 67')],[('pno','0.1.2.3.2.1.2.3.',.55,12),('pad','1...............',.8,0),('pad','3...............',.6,12)],None,None,('bell','..........3.....',.25),1)}
def put(b,x,i,g=1):
    i=int(i)
    if i<len(b): m=min(len(x),len(b)-i); b[i:i+m]+=x[:m]*g
def music(m,d):
    bpm,ch,comp,bas,dr,mel,vol=MO[m]; n=int((d+1.2)*SR); L=np.zeros(n); D=np.zeros(n); st=60/bpm/4*SR; bar=0
    while bar*16*st<(d+.1)*SR:
        c=ch[bar%len(ch)]; o=bar*16*st
        for k,p,g,tr in comp:
            for i,x in enumerate(p):
                if x!='.': put(L,inst(k,c[min(int(x),len(c)-1)]+tr,(16 if k=='pad' else 2)*st/SR),o+i*st+R.integers(0,160),g*(1 if i%4==0 else .8))
        if mel and bar%2==1:
            for i,x in enumerate(mel[1]):
                if x!='.': put(L,inst(mel[0],72+[0,2,4,5,7,9,11,12][int(x)],.3),o+i*st,mel[2])
        if bas:
            for i,x in enumerate(bas):
                if x=='x': put(L,inst('bas',c[0]-(12 if c[0]>=43 else 0) + (12 if c[0]<40 else 0),st*1.7/SR),o+i*st,.75)
        if dr and not(bar==0 and m in('cozy','warm')):
            for i,x in enumerate(dr):
                if x!='.': put(D,DR[x],o+i*st,.8 if x in'KSC' else .7)
        bar+=1
    x=(L*.8+D*.5)*vol; return x
# ---- effects ----
def sweep(a,b,d,fn=np.sin): t=T(d); fr=a*(b/a)**(t/d); return fn(2*np.pi*np.cumsum(fr)/SR)
def voices(d,base,n,fmt): # crowd-like texture
    t=T(d); x=np.zeros(len(t))
    for i in range(n): p=base*(1+.25*R.random()); vib=1+.012*np.sin(2*np.pi*(5+R.random())*t+i); x+=((p*np.cumsum(vib)/SR+R.random())%1*2-1)
    return sum(bp(x,a*.85,a*1.15)*g for a,g in fmt)/n**.5
def fx(n):
    if n=='pop': d=.14;t=T(d);return sweep(380,1150,d)*np.exp(-t*24)
    if n=='ding': t=T(1.3);return sum(np.sin(2*np.pi*q*t)*np.exp(-t*k)*g for q,k,g in((1568,4,.6),(2093,5,.45),(3136,8,.2)))
    if n=='sparkle':
        b=np.zeros(int(1.5*SR)); [put(b,inst('bell',m,1),i*.06*SR,.5) for i,m in enumerate((84,88,91,96,100,103,108))]; return b
    if n=='magic':
        b=np.zeros(int(1.9*SR)); [put(b,inst('bell',72+i*2+(i%3),1),i*.045*SR,.35) for i in range(18)]; t=T(1.3); put(b,bp(nz(1.3),1500,7000)*np.sin(np.pi*t/1.3)**2*.35,0); return b
    if n=='whoosh': t=T(.5);return bp(nz(.5),350,3800)*np.sin(np.pi*t/.5)**3*1.3
    if n=='shoot': t=T(1.1);return (sweep(2600,500,1.1)*.25+bp(nz(1.1),2000,8000)*.4)*np.sin(np.pi*t/1.1)**1.5
    if n=='gust': t=T(.8);return bp(nz(.8),300,1600)*np.sin(np.pi*t/.8)**2*1.3
    if n=='boom': t=T(1.1);return np.sin(2*np.pi*(42*t+9*(1-np.exp(-t*14))))*np.exp(-t*4)*1.3+lp(nz(1.1),300)*np.exp(-t*8)*.8
    if n=='thud': t=T(.3);return np.sin(2*np.pi*(62*t+6*(1-np.exp(-t*30))))*np.exp(-t*14)*1.2+lp(nz(.3),900)*np.exp(-t*40)
    if n=='bonk': t=T(.4);return (np.sin(2*np.pi*330*t)*np.exp(-t*18)+.6*np.sin(2*np.pi*512*t)*np.exp(-t*26)+lp(nz(.4),1500)*np.exp(-t*60))*1.0
    if n=='clang': t=T(.9);return sum(np.sin(2*np.pi*q*t)*np.exp(-t*k) for q,k in((420,6),(1013,8),(1570,10),(2380,14)))*.4
    if n=='boing': t=T(.6);return np.sin(2*np.pi*np.cumsum(260+170*np.sin(2*np.pi*11*t)*np.exp(-t*4)+260*t)/SR)*np.exp(-t*5)*.8
    if n=='slip': return sweep(420,1500,.28)*np.sin(np.pi*T(.28)/.28)*.7
    if n=='scratch': t=T(.42);return bp(nz(.42),700,4200)*np.abs(np.sin(2*np.pi*(3+9*t)*t))*np.exp(-t*3)*1.3+sweep(1300,240,.42,lambda q:np.sign(np.sin(q)))*.12*np.exp(-t*5)
    if n=='brake': t=T(.5);return (sweep(1500,900,.5)*.35+bp(nz(.5),1200,3000)*.5)*np.exp(-t*4)
    if n=='splat': t=T(.4);return lp(nz(.4),1300)*np.exp(-t*16)*1.6+sweep(300,90,.4)*np.exp(-t*14)*.8
    if n=='crash': t=T(1.1);return hp(nz(1.1),1500)*np.exp(-t*5)*.6+sum(np.sin(2*np.pi*q*t)*np.exp(-t*9) for q in(730,1190,1870))*.2+fx('thud')[0]*0
    if n=='shatter':
        b=np.zeros(int(1.8*SR)); t=T(.7); put(b,hp(nz(.7),3000)*np.exp(-t*9)*.9,0); [put(b,inst('bell',R.integers(92,112),1),R.random()**2*.9*SR,.3) for _ in range(26)]; return b
    if n=='thunder': t=T(2);return lp(nz(2),220)*np.exp(-t*1.7)*(1+.6*np.sin(23*t))*2.2
    if n=='heartbeat': b=np.zeros(int(.55*SR)); t=T(.2); k=np.sin(2*np.pi*(46*t+3*(1-np.exp(-t*30))))*np.exp(-t*17); put(b,k,0,1.4); put(b,k,.17*SR,1); return b
    if n=='tick': t=T(.05);return (bp(nz(.05),2500,6000)*np.exp(-t*160)+np.sin(2*np.pi*2100*t)*np.exp(-t*140))*.8
    if n=='rim': b=np.zeros(int(1.2*SR)); put(b,SNR,0,.8); put(b,SNR,.13*SR,.8); put(b,KICK,.28*SR,.9); put(b,hp(nz(.8),5000)*np.exp(-T(.8)*6)*.5,.28*SR); return b
    if n=='tromb':
        b=np.zeros(int(1.7*SR)); 
        for i,(m,d) in enumerate(((58,.24),(57,.24),(56,.24),(55,.8))): t=T(d); v=1+.012*np.sin(2*np.pi*6*t)*(i==3); q=(f(m)*np.cumsum(v)/SR)%1*2-1; put(b,lp(q,1100+500*np.sin(np.pi*t[-1]*0+1))*np.minimum(t/.03,1)*np.clip((d-t)/.08,0,1)*.5,i*.26*SR)
        return b
    if n=='zoom': t=T(.5);return np.sign(np.sin(2*np.pi*np.cumsum(180+500*t)/SR))*.13*np.sin(np.pi*t/.5)
    if n=='rewind': t=T(.7);return (sweep(300,2400,.7,lambda q:np.sign(np.sin(q)))*.10*(np.sin(2*np.pi*22*t)>0)+bp(nz(.7),1500,6000)*.25)*np.sin(np.pi*t/.7)
    if n=='door': t=T(.5);return bp(nz(.5),500,2500)*np.sin(np.pi*t/.5)**2*.6
    if n=='creak': t=T(.7);return np.sign(np.sin(2*np.pi*np.cumsum(70+60*t+25*np.sin(17*t))/SR))*bp(nz(.7),300,2000)*.5*np.sin(np.pi*t/.7)
    if n=='rip': t=T(.7);return bp(nz(.7),1500,7000)*(.5+.5*np.sin(2*np.pi*38*t))*np.sin(np.pi*t/.7)*.9
    if n=='whistle': t=T(.55);return np.sin(2*np.pi*np.cumsum(2700+90*np.sin(2*np.pi*36*t))/SR)*np.sin(np.pi*t/.55)**.5*.35
    if n=='cricket':
        b=np.zeros(int(1.4*SR)); t=T(.16); c=np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*34*t)>0)*np.sin(np.pi*t/.16)*.3; [put(b,c,o*SR) for o in(.05,.45,.95)]; return b
    if n=='birds':
        b=np.zeros(int(4.2*SR)); 
        for _ in range(16): d=.07+.08*R.random(); a=2600+1800*R.random(); put(b,sweep(a,a*(1.2+.3*R.random()),d)*np.sin(np.pi*T(d)/d)*.2,R.random()*4*SR)
        return b
    if n in('stampede','run'):
        d=3.2 if n=='stampede' else 1; b=np.zeros(int((d+.3)*SR)); t=T(.12); h=lp(nz(.12),420)*np.exp(-t*34)*1.4
        for i in range(int(d*(26 if n=='stampede' else 8))): put(b,h,(R.random()*d if n=='stampede' else i*.125)*SR,.5+.5*R.random())
        b*=np.clip((d+.3-np.arange(len(b))/SR)/.5,0,1); return b
    if n=='fight':
        b=np.zeros(int(1.7*SR)); [put(b,fx(R.choice(['bonk','thud','boing','splat'])),i*.16*SR,.5) for i in range(9)]; return b
    F=((720,1),(1150,.7),(2600,.4))
    if n=='cheer': t=T(1.6);return (voices(1.6,290,14,((800,1),(1250,.8),(2700,.4)))*(1+.2*np.sin(9*t))+bp(nz(1.6),1000,5000)*.25)*np.sin(np.pi*np.minimum(t/1.6,1))**.6*.9
    if n=='laugh': t=T(1.3);return voices(1.3,270,12,F)*np.clip(np.sin(2*np.pi*5.4*t),0,1)*np.clip((1.3-t)/.4,0,1)*np.minimum(t/.05,1)*1.3
    if n=='giggle': t=T(.9);return voices(.9,330,3,F)*np.clip(np.sin(2*np.pi*6.2*t),0,1)*np.clip((.9-t)/.4,0,1)*.8
    if n=='choir':
        b=np.zeros(int(2.8*SR)); t=T(2.6); e=np.sin(np.pi*t/2.6)**.5
        for m in(64,67,72): p=f(m)*(1+.006*np.sin(2*np.pi*5.2*t+m)); x=(np.cumsum(p)/SR%1*2-1); put(b,(bp(x,350,700)+.5*bp(x,900,1300))*e*.5,0)
        return b
    if n=='power': t=T(1.1);return sweep(180,1900,1.1)*.22*np.sin(np.pi*t/1.1)+np.sin(2*np.pi*np.cumsum(90+260*t)/SR)*.4*np.sin(np.pi*t/1.1)+bp(nz(1.1),2500,9000)*(t/1.1)**3*.5*(t<1.02)
    if n=='order': t=T(1.6);return np.sin(2*np.pi*(38*t+12*(1-np.exp(-t*12))))*np.exp(-t*3)*1.3+sum(np.sin(2*np.pi*f(m)*t)*np.exp(-t*2.6) for m in(50,57,62,65))*.22+bp(nz(1.6),800,6000)*np.exp(-t*9)*.7
    if n=='rumble': t=T(2.2);return lp(nz(2.2),130)*np.sin(np.pi*t/2.2)*(1+.5*np.sin(31*t))*3
    if n=='glitch':
        b=np.zeros(int(.7*SR))
        for i in range(12): d=.02+.05*R.random(); put(b,np.sign(np.sin(2*np.pi*(120+1800*R.random())*T(d)))*.3+nz(d)*.12,R.random()*.6*SR)
        return b
    if n=='cluck':
        b=np.zeros(int(.6*SR))
        for i,(a,z,d) in enumerate(((620,480,.07),(640,500,.07),(700,1250,.2))): t=T(d); p=np.cumsum(a+(z-a)*np.sin(np.pi*t/d)); x=(p/SR%1*2-1); put(b,(bp(x,700,1500)+.6*bp(x,2200,3400))*np.sin(np.pi*t/d)**.6*1.6,i*.13*SR)
        return b
    if n=='drill': t=T(.9);p=np.cumsum(150+60*np.minimum(t/.15,1)+14*np.sin(2*np.pi*13*t));return (np.sign(np.sin(2*np.pi*p/SR))*.25+bp(nz(.9),1500,6000)*.4)*np.minimum(t/.05,1)*np.clip((.9-t)/.1,0,1)
    if n=='cash': b=np.zeros(int(1.1*SR)); put(b,hp(nz(.05),3000)*np.exp(-T(.05)*60),0,.8); put(b,hp(nz(.05),3000)*np.exp(-T(.05)*60),.09*SR,.8); t=T(.9); put(b,sum(np.sin(2*np.pi*q*t)*np.exp(-t*5) for q in(2637,3520,5274))*.35,.16*SR); return b
    if n=='coin': t=T(.6);return (np.sin(2*np.pi*3100*t)*(t<.07)+np.sin(2*np.pi*4150*t)*(t>=.07))*np.exp(-t*7)*.5
    if n=='shutter': b=np.zeros(int(.25*SR)); put(b,hp(nz(.03),2500)*np.exp(-T(.03)*90),0); put(b,hp(nz(.04),1800)*np.exp(-T(.04)*70),.08*SR); return b
    if n=='knock': b=np.zeros(int(.7*SR)); [put(b,fx('thud')+0,i*.17*SR,.9) for i in range(3)]; return b
    if n=='rain': t=T(3.6);return (hp(nz(3.6),2500)*.25+bp(nz(3.6),500,1800)*.12)*np.sin(np.pi*t/3.6)**.5
    if n=='buzz': t=T(1.1);return np.sign(np.sin(2*np.pi*60*t))*.18*(np.sin(2*np.pi*7*t)>-.3)*np.exp(-t*1.5)+bp(nz(1.1),3000,7000)*.06
    if n=='poof': t=T(.6);return bp(nz(.6),200,2400)*np.exp(-t*8)*1.6
    if n=='splash': t=T(.7);return bp(nz(.7),700,4500)*np.exp(-t*8)*1.1+sweep(900,300,.7)*np.exp(-t*12)*.4
    if n=='crunch':
        b=np.zeros(int(.4*SR)); [put(b,bp(nz(.03),1500,7000)*np.exp(-T(.03)*90),R.random()**1.5*.32*SR,1.2) for _ in range(12)]; return b
    if n=='flutter':
        b=np.zeros(int(.9*SR)); [put(b,bp(nz(.05),800,4000)*np.sin(np.pi*T(.05)/.05),i*.075*SR,.8-.05*i) for i in range(11)]; return b
    if n=='tock': return fx('tick')*.0+0 if False else (lambda t:np.sin(2*np.pi*880*t)*np.exp(-t*7)*.8)(T(.5))
    raise KeyError(n)
if __name__=='__main__':
    M=np.zeros(N); segs=[]
    for s in TL['shots']:
        if s.get('m'): segs.append([s['m'],s['t'],None])
    # keep the score from jumping around: merge repeats and drop changes that would last under 7 s
    S2=[]
    for i,q in enumerate(segs):
        nx=segs[i+1][1] if i+1<len(segs) else TL['dur']
        if S2 and (q[0]==S2[-1][0] or (nx-q[1]<7 and q[0] not in('none','title','chase','boss','creepy','sad') and S2[-1][0] not in('none','title'))): continue
        S2.append(q)
    segs=S2
    for i,q in enumerate(segs): q[2]=segs[i+1][1] if i+1<len(segs) else TL['dur']
    for m,a,b in segs:
        if m=='none': continue
        x=music(m,b-a); d=b-a; t=np.arange(len(x))/SR; x*=np.clip(t/.04,0,1)*np.clip((d+.5-t)/.55,0,1); r=np.sqrt(np.mean(x[:int(d*SR)]**2)); put(M,x/r*.1,a*SR)
    F=np.zeros(N); cache={}; cnt=0
    for s in TL['shots']:
        for b in s['beats']:
            for e in (b.get('sfx') or []):
                n,o=e[0],e[1]; v=e[2] if len(e)>2 else 1
                if n not in cache: x=fx(n); cache[n]=end(x/abs(x).max(),.02)
                put(F,cache[n],(s['t']+b['t']+o)*SR,.27*v*(1.5 if n in('heartbeat','boom','thud','order','rumble') else .8 if n in('ding','sparkle','magic','cricket') else 1)); cnt+=1
    v,_=sf.read('build/voice.wav'); v=v[:N]; v=np.pad(v,(0,N-len(v)))
    for s in TL['shots']: # the eye has a dark, echoing voice: lift it so every order stays clear
        for b in s['beats']:
            if b.get('who')=='eye': i,j=int((s['t']+b['t'])*SR),int((s['t']+b['t']+b['d']+.1)*SR); v[i:j]=1.15*v[i:j]+.9*hp(v[i:j],1800)
    v=hp(v,75); v=v+.22*hp(v,3500)
    e=np.convolve(np.abs(v)[::441],np.hanning(41)/20.5,'same'); duck=np.interp(np.arange(N),np.arange(len(e))*441,np.clip(e/.03,0,1)); duck=1-.62*duck
    ir=nz(.9)*np.exp(-T(.9)*7); ir=lp(ir,4500); ir/=np.sqrt((ir**2).sum())
    F*=1-.5*(1-duck)/.62; wet=fftconvolve(M,ir)[:N]; wf=fftconvolve(F,ir)[:N]; w2=np.roll(wet,700); wf2=np.roll(wf,500)
    Lc=v*1.0+(M*.8+wet*.35)*duck*.72+F*.85+wf*.16; Rc=v*1.0+(M*.8+w2*.35)*duck*.72+F*.85+wf2*.16
    o=np.stack([Lc,Rc],1); o=np.tanh(o*1.1)/1.1
    sf.write('build/mix.wav',o,SR); print('music segments',len(segs),'effects',cnt)
    db=lambda x:20*np.log10(np.sqrt(np.mean(x**2))+1e-9); sp=e>.02; sp=np.repeat(sp,441)[:N]; k=len(sp); print('voice rms dB',round(db(v[:k][sp]),1),'music under voice',round(db((M*.8*duck*.72)[:k][sp]),1),'music alone',round(db((M*.8*duck*.72)[:k][~sp]),1))
