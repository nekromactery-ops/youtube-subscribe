// Обложки 1280x720 из тех же декораций и шейдеров, что и фильм. V=1: «каждый день», V=2: день 1 и день 143, V=3: «всего один раз»
// node thumbnail.js out/thumbnail.png
const Q=require('./kit');const {createCanvas}=require('./core'),{ImageData}=require('@napi-rs/canvas'),fs=require('fs');const {lerp,at,text,rr,line,poly,soft,el,al,fs:P,sit,gi,sky,glow,cops,hole,mud,C,D,O}=Q;const {frame,prep}=require('./engine'),FX=require('./build/fx.node');
const V=process.env.V||'1',T=7.3;const W=1920,H=1080;
const cvs={b:createCanvas(W,H),f:createCanvas(W,H),o:createCanvas(W,H),l:createCanvas(480,270)},Lr=Object.fromEntries(Object.entries(cvs).map(([k,v])=>[k,v.getContext('2d')]));
const shot=s=>{const sh={day:null,nohud:1,nosub:1,intro:0,noin:1,dof:0,push:0,cam:[960,540,1],t:0,d:20,beats:[{t:0,d:20,who:'_',p:{}}],b:{},...s};prep([sh]);const p=frame(Lr,[sh,{t:20,d:1,a:{},beats:[]}],T),o=Buffer.allocUnsafe(W*H*4);FX.frame(cvs.b.data(),cvs.f.data(),cvs.o.data(),cvs.l.data(),p,o,0);const r=createCanvas(W,H);r.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(o.buffer,o.byteOffset,o.length),W,H),0,0);return r};
const cv=createCanvas(W,H),c=cv.getContext('2d');
const word=(s,x,y,z,col,r=0,a='center')=>{c.save();c.translate(x,y);c.rotate(r);c.transform(1,0,-.08,1,0,0);const o={f:'Rubik',w:'900',a};text(c,s,8,16,z,O,{...o,sw:z*.28,st:O});text(c,s,0,0,z,col,{...o,sw:z*.24,st:O});text(c,s,0,0,z,col,o);c.restore()};
const plate=(s,x,y,z,col,r=0)=>at(c,x,y,r,1,()=>{c.font=`900 ${z}px Rubik`;const w=c.measureText(s).width+z*.9;soft(c,10,20,w*.6,z*.9,'#000',.5);rr(c,-w/2,-z*.72,w,z*1.34,z*.28,'#15102a',z*.11,O);rr(c,-w/2+z*.1,-z*.62,w-z*.2,z*1.14,z*.2,null,z*.06,col);text(c,s,0,z*.33,z,'#fff',{f:'Rubik',w:'900'})});
const arrow=(x0,y0,x1,y1,b=-120)=>{const mx=(x0+x1)/2+b*.3,my=(y0+y1)/2+b,a=Math.atan2(y1-my,x1-mx);for(const[w,q]of[[58,O],[34,'#ff2a3a']]){c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(mx,my,x1-Math.cos(a)*40,y1-Math.sin(a)*40);c.strokeStyle=q;c.lineWidth=w;c.lineCap='round';c.stroke();at(c,x1,y1,a,1,()=>{poly(c,[[28,0],[-74,-66],[-74,66]],'#ff2a3a',w>50?24:0.01,O)})}};
const giant=(o)=>({d:.3,fn:(g,q)=>D.giant(g,q.T,{pal:'storm',arm:.8,look:[.2,.9],open:.55,alpha:1,...o})});
if(V=='1'){
 c.drawImage(shot({set:'dist_storm',cam:[960,560,1.12],gi:[sky([[330,-160,480,4],[1690,-160,460,9]]),giant({x:620,y:330,s:1.42})],a:{p:{n:'pxh',x:1420,y:1590,s:2.35,e:'sad',g:'hang',f:-1,look:[-.15,-.05],noShadow:1,tilt:.03}},light:(l,q)=>{glow(l,1180,760,560,'#9aff5a',.5);glow(l,1560,420,420,'#a8b8ff',.35)},sat:.18,vig:.35}),0,0);
 word('КАЖДЫЙ',556,800,200,'#ffffff',-.03);word('ДЕНЬ',470,1012,200,'#c8ff5a',-.03);
}else if(V=='2'){
 const A=shot({set:'yard_day',cam:[700,560,1.1],a:{p:{n:'patrick',x:330,y:1480,s:2.1,e:'joy',g:'hang',f:1,noShadow:1},d:{n:'dym1',x:625,y:1040,s:1.75,e:'happy',look:-.5,arm:1,z:3000}},sat:.15});
 const B=shot({set:'gar_storm',cam:[1060,560,1.1],gi:[sky([[300,-120,480,4]]),giant({x:1000,y:250,s:1.15})],light:(l,q)=>{cops({...q,T:7.02},.8)(l);glow(l,1400,620,520,'#f4f8ff',.12)},a:{k:{n:'cop',x:1745,y:1290,s:1.7,e:'stern',g:'hang',f:-1,noShadow:1},p:{n:'pxh',x:1320,y:1480,s:2.15,e:'scared',la:[128,-470],ra:[-128,-470],lh:'open',rh:'open',f:1,noShadow:1}},sat:.1});
 const X=960,cut=s=>{c.beginPath();const a=X+70,e=X-70,z=s<0?-50:1970;c.moveTo(z,-50);c.lineTo(a,-50);c.lineTo(e,1130);c.lineTo(z,1130);c.closePath()};
 c.save();cut(-1);c.clip();c.drawImage(A,-60,0);c.restore();c.save();cut(1);c.clip();c.drawImage(B,0,0);c.restore();line(c,[[X+70,-50],[X-70,1130]],32,O);line(c,[[X+70,-50],[X-70,1130]],14,'#fff');
 word('ДЕНЬ 1',420,190,180,'#ffffff',-.03);word('ДЕНЬ 143',1462,186,152,'#c8ff5a',.02);
}else{
 const KN={la:[66,-196],ra:[-66,-196],lh:'flat',rh:'flat'};
 c.drawImage(shot({set:'yard_rain',cam:[1120,560,1.05],gi:[giant({x:1330,y:260,s:1.25,pal:'night',look:[-.3,.9]})],light:(l,q)=>{glow(l,1500,560,700,'#8a4aff',.6);glow(l,520,700,620,'#ffcf8a',.45)},a:{k:{n:'kab',x:1180,y:1180,s:1.55,e:'sly',g:'hang',f:-1,look:[-.5,.1]},t:{n:'toh',x:1830,y:1200,s:1.55,z:1185,e:'sly',g:'hang',f:-1,look:[-.6,.1]},s:{n:'ser',x:1510,y:1260,s:1.8,e:'smirk',g:'hang',la:[225,-245],lh:'open',f:-1,look:[-.5,.1]},p:{n:'pr',x:600,y:1500,s:2.2,e:'scared',g:'hang',f:1,look:[.5,-.1],noShadow:1}},sat:.1,vig:.35}),0,0);
 word('ВСЕГО',520,210,190,'#ffffff',-.03);word('ОДИН РАЗ?',660,985,186,'#ffd934',-.02);
}
const o=createCanvas(1280,720),x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(cv,0,0,1280,720);fs.writeFileSync(process.argv[2],process.argv[2].endsWith('jpg')?o.toBuffer('image/jpeg',93):o.toBuffer('image/png'));
