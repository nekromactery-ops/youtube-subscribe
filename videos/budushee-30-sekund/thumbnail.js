// Обложка 1280x720 (рисуется в 1920x1080)
const K=require('./core');const {createCanvas,TAU,rad,grad,al,el,rr,at,text,soft,line,rnd,poly}=K;const X=require('./props'),SETS=require('./sets'),fx=require('./fx'),{person}=require('./body'),{E}=require('./cast');const {fall}=require('./stage1');
const cv=createCanvas(1920,1080),c=cv.getContext('2d');const sh={nobirds:1,nocars:1},T=2.2,q={T,t:2,sh,n:()=>-9,D:5};
const cam=[1010,500,1.25];const lk=fx.look('sunset');SETS.draw(c,'street',cam,q,'back');fx.blurAll(cv,c,7);
c.fillStyle=grad(c,0,0,1920,1080,'rgba(60,20,160,.45)','rgba(255,120,40,.25)');c.fillRect(0,0,1920,1080);
at(c,1380,620,0,1,()=>{for(let i=0;i<26;i++){const a=i*TAU/26;poly(c,[[0,0],[Math.cos(a)*1700,Math.sin(a)*1700],[Math.cos(a+.11)*1700,Math.sin(a+.11)*1700]],'rgba(255,240,170,.13)')}});soft(c,1380,640,760,640,'#fff0a0',.55);
// рояль сверху
at(c,1370,150,-.13,1.3,()=>{for(let i=0;i<9;i++)line(c,[[-230+i*56,-330-rnd(i)*160],[-230+i*56,-120-rnd(i)*60]],11,'rgba(255,255,255,.7)');X.piano(c)});
soft(c,1370,400,470,60,'#1a0538',.45);
c.save();const m=c.getTransform();const ac=fx.begin(m);
person(ac,'patrick',{x:1390,y:2290,s:1.16,f:-1,seed:2,...E.shock,brow:[.35,1.0],eye:'wide',glow:1,look:[0,-1],open:.7,round:.4,la:[360,-1330],ra:[-350,-1330],lh:'open',rh:'open',noShadow:1,sweat:1},T);fx.end(c,lk,2.2,null);c.restore();
fx.finish(cv,c,lk,{bloom:.8});
// таймер
at(c,380,330,-.06,1.12,()=>{soft(c,0,0,420,380,'#5dffe0',.55);el(c,0,0,250,250,rad(c,-90,-90,380,'#fff8d8','#ffc83a','#c07a18'),18,'#1a0f38');el(c,0,0,204,204,'#1a1040',11,'#1a0f38');c.beginPath();c.moveTo(0,0);c.arc(0,0,190,-TAU/4,-TAU/4+TAU*.83);c.closePath();c.fillStyle='#e0202e';c.fill();for(let i=0;i<12;i++){const a=i*TAU/12;line(c,[[Math.cos(a)*188,Math.sin(a)*188],[Math.cos(a)*160,Math.sin(a)*160]],10,'#fff')}text(c,'30',0,56,190,'#fff',{f:'Rubik',w:'900',sw:30,st:'#1a0f38'});text(c,'СЕК',0,138,62,'#ffd934',{f:'Rubik',w:'900',sw:16,st:'#1a0f38'})});
const big=(s,x,y,z,col,r=-.05)=>at(c,x,y,r,1,()=>{text(c,s,10,14,z,'rgba(0,0,0,.6)',{f:'Rubik',w:'900',sw:z*.26,st:'rgba(0,0,0,.5)',a:'left'});text(c,s,0,0,z,col,{f:'Rubik',w:'900',sw:z*.24,st:'#140a2e',a:'left'});text(c,s,0,0,z,col,{f:'Rubik',w:'900',a:'left'})});
big('ТЫ ВИДИШЬ',50,800,128,'#ffffff');big('БУДУЩЕЕ',40,985,192,'#ffd934');
const g=c.createRadialGradient(900,520,640,960,540,1250);g.addColorStop(0,'rgba(20,0,50,0)');g.addColorStop(1,'rgba(20,0,50,.55)');c.globalCompositeOperation='multiply';c.fillStyle=g;c.fillRect(0,0,1920,1080);
const o=createCanvas(1280,720);o.getContext('2d').drawImage(cv,0,0,1280,720);require('fs').writeFileSync(process.argv[2]||'out/thumbnail.png',o.toBuffer('image/png'));
