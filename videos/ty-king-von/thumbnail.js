// Обложка 1280x720: одно лицо, две жизни: слева камера, справа сцена. Рисуется в 1920x1080 и проходит через шейдеры ролика
const K=require('./core');const {createCanvas,PI,TAU,el,rr,at,text,soft,fs,poly,line,rnd,seg,lerp,al,dk,lt,grad}=K;const {ImageData}=require('@napi-rs/canvas');const PR=require('./props'),SETS=require('./sets'),LT=require('./light'),FX=require('./build/fx.node'),{person}=require('./toon'),{CAST,E,G}=require('./cast'),{FACE}=require('./engine');const O='#120d14';
const V=process.env.V||'1';
const cv={b:createCanvas(1920,1080),f:createCanvas(1920,1080),o:createCanvas(1920,1080),l:createCanvas(480,270)},b=cv.b.getContext('2d'),c=cv.f.getContext('2d'),w=cv.o.getContext('2d'),l=cv.l.getContext('2d');const T=2.2,q={T:.4,t:0,sh:{},n:()=>1};
const X=960,cut=(g,s,k=0)=>{g.beginPath();if(s<0){g.moveTo(-50,-50);g.lineTo(X+46+k,-50);g.lineTo(X-46+k,1130);g.lineTo(-50,1130)}else{g.moveTo(1970,-50);g.lineTo(X+46+k,-50);g.lineTo(X-46+k,1130);g.lineTo(1970,1130)}g.closePath()};
// фон: слева камера ночью, справа двор на закате
b.save();cut(b,-1);b.clip();SETS.draw(b,'celln',[900,470,1.25],q);b.fillStyle=grad(b,0,0,0,1080,'rgba(10,22,70,.35)','rgba(8,12,44,.6)');b.fillRect(0,0,1920,1080);b.restore();
b.save();cut(b,1);b.clip();SETS.draw(b,'yarde',[760,430,1.2],q);b.fillStyle=grad(b,0,0,0,1080,'rgba(255,150,40,.30)','rgba(190,40,60,.25)');b.fillRect(0,0,1920,1080);for(let i=0;i<14;i++){const a=-.9+i*.24;poly(b,[[X,560],[X+Math.cos(a)*1500,560+Math.sin(a)*1500],[X+Math.cos(a+.11)*1500,560+Math.sin(a+.11)*1500]],'rgba(255,226,130,.16)')}b.restore();
const Y=1545,S=2.3,pose=(id,s,o)=>{c.save();cut(c,s);c.clip();person(c,CAST[id],{...FACE,...E.numb,...G.hang,x:X,y:Y,s:S,f:1,seed:2,noShadow:1,...o},T);c.restore()};
pose('vonj',-1,{...E.sad,wet:0,look:[0,0],brow:[-.5,.1],smile:-.5,open:0});
pose('von',1,{...E.sad,wet:0,look:[0,0],brow:[-.1,.1],smile:-.5,open:0});
// прутья камеры и деньги
c.save();cut(c,-1);c.clip();for(const x of[96,300,504]){line(c,[[x,-40],[x,1120]],46,O);line(c,[[x,-40],[x,1120]],29,'#6f7f98');line(c,[[x-8,-40],[x-8,1120]],6,'rgba(255,255,255,.5)')}rr(c,-40,866,690,40,0,'#5c6a80',9,O);c.restore();
for(const[x,y,z,r]of[[1500,330,1.5,.3],[1760,520,1.7,-.4],[1540,700,1.35,-.2],[1330,300,1,.6],[1790,800,1.3,.5]])at(c,x,y,r,z,()=>PR.bill(c));
// линия раздела
line(w,[[X+46,-50],[X+20,250]],0,'#fff');
line(c,[[X+46,-50],[X-46,1130]],15,O);line(c,[[X+46,-50],[X-46,1130]],6,'#fff6d8');
// корона
at(c,X+4,V=='2'?262:272,.05,1.5,()=>PR.crown(c,0,0,1.02));
const word=(s,x,y,z,col,sx,r)=>{w.save();w.translate(x,y);w.rotate(r);w.transform(1,0,-.1,1,0,0);w.scale(sx,1);const o={f:'Rubik',w:'900'};text(w,s,6,14,z,O,{...o,sw:z*.28,st:O});text(w,s,0,0,z,col,{...o,sw:z*.24,st:O});text(w,s,0,0,z,col,o);w.restore()};
if(V=='1'){word('ТЫ —',400,196,190,'#ffffff',.92,-.02);word('КИНГ ВОН',1440,196,180,'#ffd21f',.84,.012);word('И ЭТО ВСЯ ТВОЯ ЖИЗНЬ',930,1020,118,'#ffffff',.98,-.008)}
else{word('ТЫ —',400,196,190,'#ffffff',.92,-.02);word('КИНГ ВОН',1440,196,180,'#ffd21f',.84,.012);word('16 ЛЕТ',360,1004,150,'#9ed0ff',.95,-.02);word('26 ЛЕТ',1420,1004,150,'#ffd21f',.95,.01)}
l.fillStyle='#000';l.fillRect(0,0,480,270);const L={...LT.get('yarde'),d:[.2,-1],rim:[1.1,1,.8,.8],glows:[[1500,560,900,'#ff9a3a',.38],[960,250,420,'#ffd060',.3],[300,500,700,'#3a6aff',.26]],rays:[],dust:30,dustc:'#ffe0a0',vig:.32,sh:[-16,18,.36],sat:1.14,bloom:.5};
l.save();l.scale(.25,.25);LT.paint(l,L,q,(g,d)=>SETS.xf(g,[960,540,1],d));l.restore();
const out=Buffer.alloc(1920*1080*4);FX.frame(cv.b.data(),cv.f.data(),cv.o.data(),cv.l.data(),LT.params(L,{dof:14}),out,0);
const t=createCanvas(1920,1080);t.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(out.buffer,out.byteOffset,out.length),1920,1080),0,0);
const o=createCanvas(1280,720);o.getContext('2d').drawImage(t,0,0,1280,720);require('fs').writeFileSync(process.argv[2]||'out/thumbnail.png',o.toBuffer('image/png'));
