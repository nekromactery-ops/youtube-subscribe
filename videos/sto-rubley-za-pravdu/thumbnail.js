// Обложка 1280x720: рисуется в 1920x1080 и проходит через те же шейдеры, что и ролик
const K=require('./core');const {createCanvas,PI,TAU,el,rr,at,text,soft,fs,poly,rnd,seg}=K;const {ImageData}=require('@napi-rs/canvas');const p=require('./props'),SETS=require('./sets'),LT=require('./light'),FX=require('./build/fx.node'),{person}=require('./toon'),{CAST,E,G}=require('./cast'),{FACE}=require('./engine');const O='#120d14';
const cv={b:createCanvas(1920,1080),f:createCanvas(1920,1080),o:createCanvas(1920,1080),l:createCanvas(480,270)},b=cv.b.getContext('2d'),c=cv.f.getContext('2d'),w=cv.o.getContext('2d'),l=cv.l.getContext('2d');const T=2.2,q={T:.4,t:0,sh:{},n:()=>1},cam=[620,560,1];
b.save();SETS.draw(b,'gold',cam,q);b.restore();soft(b,620,560,760,700,'#fff6c0',.6);
// сотни летят в карман с двух сторон
const PX=560,PY=1385,SC=1.98,px=PX,py=PY-SC*194;for(let i=0;i<24;i++){const u=(i+.5)/24,s=i%2?1:-1,x0=px+s*(560+rnd(i)*160),e=u,X=px+s*600,a=(1-e)*(1-e),k=2*e*(1-e),d=e*e,x=a*x0+k*X+d*px,y=a*-60+k*(py-120)+d*(py-150);if(u<.8)at(c,x,y,Math.sin(i*2.1)*.6*(1-u)+PI/2*seg(u,.7,.95),[1,.66+.34*Math.cos(i)],()=>p.bill(c,1.35))}
const fan=c=>{for(let i=-2;i<=2;i++)at(c,0,0,i*.3,.72,()=>{c.translate(0,-62);c.rotate(PI/2);p.bill(c)})};
person(c,CAST.patrick,{...FACE,...E.star,...G.up,x:PX,y:PY,s:SC,f:1,seed:2,tilt:-.05,noShadow:1,open:.85,look:[.3,-.1],pocket:1.5,la:[158,-385],lh:'fist',li:c=>at(c,8,-44,.1,.72,()=>p.iphone(c,1)),ra:[-165,-385],rh:'fist',ri:fan},T);
// сотни торчат из кармана
c.save();c.beginPath();c.rect(0,0,1920,py+6);c.clip();for(const[x,y,r]of[[-34,-22,-.14],[34,-16,.12],[0,-46,-.02]])at(c,px+x,py+y,PI/2+r,1.02,()=>p.bill(c,1.1));c.restore();
at(w,1390,270,.03,1,()=>{fs(w,'M-330 90L-470 250L-190 150Z','#fff',16);rr(w,-440,-190,880,350,70,'#fff',15,O);fs(w,'M-322 90L-446 232L-196 146Z','#fff');text(w,'ТЫ МНЕ',0,-40,118,O,{f:'Rubik',w:'900'});text(w,'НРАВИШЬСЯ!',0,92,104,'#e0343f',{f:'Rubik',w:'900'})});
const big=(s,x,y,z,col,r)=>at(w,x,y,r,1,()=>{text(w,s,10,16,z,'rgba(0,0,0,.45)',{f:'Rubik',w:'900',sw:z*.26,st:'rgba(0,0,0,.4)'});text(w,s,0,0,z,col,{f:'Rubik',w:'900',sw:z*.24,st:O});text(w,s,0,0,z,col,{f:'Rubik',w:'900'})});
big('+100 ₽',1410,760,262,'#7dff8a',-.05);big('ЗА КАЖДУЮ ПРАВДУ',1360,950,82,'#ffffff',-.05);
l.fillStyle='#000';l.fillRect(0,0,480,270);const L=LT.get('gold');l.save();l.scale(.25,.25);LT.paint(l,L,q,(g,d)=>SETS.xf(g,cam,d));l.restore();
const out=Buffer.alloc(1920*1080*4);FX.frame(cv.b.data(),cv.f.data(),cv.o.data(),cv.l.data(),LT.params(L,{dof:0}),out,0);
const t=createCanvas(1920,1080);t.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(out.buffer,out.byteOffset,out.length),1920,1080),0,0);
const o=createCanvas(1280,720);o.getContext('2d').drawImage(t,0,0,1280,720);require('fs').writeFileSync(process.argv[2]||'out/thumbnail.png',o.toBuffer('image/png'));
