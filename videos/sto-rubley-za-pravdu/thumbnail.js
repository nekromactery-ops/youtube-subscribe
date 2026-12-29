// Обложка 1280x720 (рисуется в 1920x1080)
const K=require('./core');const {createCanvas,TAU,PI,al,el,rr,at,text,soft,line,fs,poly,rnd}=K;const p=require('./props'),SETS=require('./sets'),{person}=require('./toon'),{CAST,E,G}=require('./cast'),{FACE}=require('./engine');const O='#120d14';
const cv=createCanvas(1920,1080),c=cv.getContext('2d');const T=2.2;SETS.draw(c,'gold',[620,560,1],{T:.4,t:0});soft(c,620,560,760,700,'#fff6c0',.75);
for(let i=0;i<26;i++){const x=(i*271)%1960-20,y=(i*397)%1080;if(x>250&&x<950&&y>200)continue;at(c,x,y,(rnd(i)-.5)*2,[1,.6+.4*rnd(i+4)],()=>p.bill(c,1.15+rnd(i+8)*.8))}
p.pile(c,560,1130,1300,150,4);
const P=(n,x,y,s,e,g,o={})=>person(c,CAST[n],{...FACE,...E[e],...G[g],x,y,s,f:1,seed:2,tilt:0,noShadow:1,...o},T);
const fan=c=>{for(let i=-2;i<=2;i++)at(c,0,0,i*.3,.72,()=>{c.translate(0,-62);c.rotate(PI/2);p.bill(c)})};
P('patrick',560,1500,2.35,'star','up',{li:fan,ri:fan,open:.8,la:[150,-400],ra:[-150,-400],lh:'fist',rh:'fist',look:[.3,-.1],tilt:-.05});
// правда и цена
at(c,1390,300,.03,1,()=>{fs(c,'M-330 90L-470 250L-190 150Z','#fff',16);rr(c,-440,-210,880,390,70,'#fff',15,O);fs(c,'M-322 90L-446 232L-196 146Z','#fff');text(c,'Я НЕ ЧИСТИЛ',0,-36,110,O,{f:'Rubik',w:'900'});text(c,'ЗУБЫ!',0,118,150,'#e0343f',{f:'Rubik',w:'900'})});
const big=(s,x,y,z,col,r)=>at(c,x,y,r,1,()=>{text(c,s,10,16,z,'rgba(0,0,0,.45)',{f:'Rubik',w:'900',sw:z*.26,st:'rgba(0,0,0,.4)'});text(c,s,0,0,z,col,{f:'Rubik',w:'900',sw:z*.24,st:O});text(c,s,0,0,z,col,{f:'Rubik',w:'900'})});
big('+100 ₽',1380,790,280,'#7dff8a',-.05);big('ЗА КАЖДУЮ ПРАВДУ',1330,962,82,'#ffffff',-.05);
const g=c.createRadialGradient(960,520,700,960,540,1280);g.addColorStop(0,'rgba(40,10,0,0)');g.addColorStop(1,'rgba(40,10,0,.42)');c.fillStyle=g;c.fillRect(0,0,1920,1080);
const o=createCanvas(1280,720);o.getContext('2d').drawImage(cv,0,0,1280,720);require('fs').writeFileSync(process.argv[2]||'out/thumbnail.png',o.toBuffer('image/png'));
