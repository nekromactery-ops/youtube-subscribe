// Обложка 1280x720. V=1: день 1 и день 97, V=2: Патрик и гора оливье. Рисуется в 1920x1080 и проходит через шейдеры ролика
const K=require('./core');const {createCanvas,PI,TAU,el,rr,at,text,soft,fs,poly,line,rnd,lerp,al,dk,lt,grad}=K;const {ImageData}=require('@napi-rs/canvas');const SETS=require('./sets'),LT=require('./light'),FX=require('./build/fx.node'),N=require('./ny'),{person}=require('./toon'),{CAST,E,G}=require('./cast'),{FACE}=require('./engine');const O='#120d14';
const V=process.env.V||'1';
const cv={b:createCanvas(1920,1080),f:createCanvas(1920,1080),o:createCanvas(1920,1080),l:createCanvas(480,270)},b=cv.b.getContext('2d'),c=cv.f.getContext('2d'),w=cv.o.getContext('2d'),l=cv.l.getContext('2d');const T=2.2,q={T:1.4,t:0,sh:{},n:()=>1,u:()=>0,m:()=>1};
const word=(s,x,y,z,col,sx=1,r=0)=>{w.save();w.translate(x,y);w.rotate(r);w.transform(1,0,-.1,1,0,0);w.scale(sx,1);const o={f:'Rubik',w:'900'};text(w,s,6,14,z,O,{...o,sw:z*.28,st:O});text(w,s,0,0,z,col,{...o,sw:z*.24,st:O});text(w,s,0,0,z,col,o);w.restore()};
const who=(id,o)=>person(c,CAST[id],{...FACE,...o,f:1,seed:2,noShadow:1},T);
let L;
if(V=='1'){
 const X=960,cut=(g,s)=>{g.beginPath();const a=X+60,e=X-60,z=s<0?-50:1970;g.moveTo(z,-50);g.lineTo(a,-50);g.lineTo(e,1130);g.lineTo(z,1130);g.closePath()};
 b.save();cut(b,-1);b.clip();b.fillStyle=grad(b,0,0,0,1080,'#1a1c70','#5a3ab0');b.fillRect(0,0,1920,1080);for(let i=0;i<60;i++)el(b,rnd(i)*960,rnd(i+9)*900,3,3,'#fff');for(const[x,y,R,k,s]of[[170,330,300,'#ffcf3f',3],[760,250,260,'#ff5a8a',5],[420,620,240,'#5ae0ff',8]])N.shell(b,1.35,x,1200,y,R,k,s);b.restore();
 b.save();cut(b,1);b.clip();b.fillStyle=grad(b,0,0,0,1080,'#8a7458','#d8b078');b.fillRect(0,0,1920,1080);el(b,1660,330,120,120,'#f0b060');N.smog(b,T,.9,{col:'#8a7050',y0:0,y1:1000,n:22});b.restore();
 c.save();cut(c,-1);c.clip();who('pn',{...E.joy,...G.up,x:500,y:1360,s:1.86,la:[196,-452],ra:[-196,-452]});c.restore();
 c.save();cut(c,1);c.clip();who('pn',{...E.tired,...G.hang,smile:-.5,brow:[.7,.1],sweat:1,x:1440,y:1330,s:1.78,fat:1.15,look:[0,.5]});N.bowl(c,1440,980,2.9,1);c.restore();
 line(c,[[X+60,-50],[X-60,1130]],30,O);line(c,[[X+60,-50],[X-60,1130]],13,'#fff');
 word('ДЕНЬ 1',400,170,170,'#ffffff',.96,-.03);word('ДЕНЬ 97',1470,170,170,'#ffd21f',.9,.02);
 L={...LT.get('livn'),d:[0,-1],rim:[1.1,1,.8,.8],glows:[[400,400,900,'#8a9aff',.3],[1500,500,900,'#ffb060',.3]],rays:[],dust:20,vig:.3,sat:1.16,bloom:.5}}
else{
 SETS.draw(b,'livd',[960,520,1.05],{...q,sh:{win:'fw'}});b.fillStyle=grad(b,0,0,0,1080,'rgba(255,70,40,.25)','rgba(120,20,60,.45)');b.fillRect(0,0,1920,1080);for(let i=0;i<18;i++){const a=i/18*TAU;poly(b,[[700,560],[700+Math.cos(a)*1900,560+Math.sin(a)*1900],[700+Math.cos(a+.17)*1900,560+Math.sin(a+.17)*1900]],'rgba(255,220,130,.16)')}
 who('pn',{...E.shock,...G.hang,x:640,y:1360,s:1.9,fat:1.1,sweat:1,look:[.6,.1]});N.bowl(c,640,980,3.3,1);
 for(const[x,y,s,r]of[[110,930,2.2,.1],[1180,980,2.3,-.2],[1290,930,1.7,.3]])at(c,x,y,r,s,()=>N.mand(c,0,0,1));
 at(c,1500,560,.07,1,()=>{for(let i=5;i>0;i--)rr(c,-300+i*9,-290+i*12,600,640,20,'#efe8da',8,O);N.calendar(c,0,0,3.2,1,'ЯНВАРЬ',{tear:0})});
 word('ДЕНЬ 97',1490,1010,170,'#ffd21f',.94,-.02);word('КАЖДЫЙ ДЕНЬ НОВЫЙ ГОД',960,150,128,'#ffffff',.94,-.012);
 L={...LT.get('livd'),d:[.2,-1],rim:[1.1,1,.8,.8],glows:[[700,500,1000,'#ffce70',.35]],rays:[],dust:30,vig:.3,sat:1.16,bloom:.5}}
l.fillStyle='#000';l.fillRect(0,0,480,270);l.save();l.scale(.25,.25);LT.paint(l,L,q,(g,d)=>SETS.xf(g,[960,540,1],d));l.restore();
const out=Buffer.alloc(1920*1080*4);FX.frame(cv.b.data(),cv.f.data(),cv.o.data(),cv.l.data(),LT.params(L,{dof:V=='1'?2:8}),out,0);
const t=createCanvas(1920,1080);t.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(out.buffer,out.byteOffset,out.length),1920,1080),0,0);
const o=createCanvas(1280,720);o.getContext('2d').drawImage(t,0,0,1280,720);require('fs').writeFileSync(process.argv[2]||'out/thumbnail.png',o.toBuffer('image/png'));
