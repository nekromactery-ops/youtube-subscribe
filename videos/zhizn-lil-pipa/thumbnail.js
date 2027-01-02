// Обложки 1280x720 из тех же декораций и шейдеров, что и фильм. V=1: 1996 и 2017, V=2: половина Патрик, половина Лил Пип, V=3: пустая сцена, V=4: с Трейси у замка, V=5: могила в разрезе, мама плачет
// node thumbnail.js out/thumbnail.png
const Q=require('./kit');const {createCanvas}=require('./core'),{ImageData}=require('@napi-rs/canvas'),fs=require('fs');const {lerp,at,text,rr,line,poly,soft,el,al,sit,glow,U,PR,castle,it,chick,O}=Q,PP=Q.P,F=Q.fs;const {frame,prep}=require('./engine'),FX=require('./build/fx.node');
const V=process.env.V||'1',T=7.3;const W=1920,H=1080;
const cvs={b:createCanvas(W,H),f:createCanvas(W,H),o:createCanvas(W,H),l:createCanvas(480,270)},Lr=Object.fromEntries(Object.entries(cvs).map(([k,v])=>[k,v.getContext('2d')]));
const shot=s=>{const sh={day:null,nohud:1,nosub:1,intro:0,noin:1,dof:0,push:0,cam:[960,540,1],t:0,d:20,beats:[{t:0,d:20,who:'_',p:{}}],b:{},...s};prep([sh]);const p=frame(Lr,[sh,{t:20,d:1,a:{},beats:[]}],T),o=Buffer.allocUnsafe(W*H*4);FX.frame(cvs.b.data(),cvs.f.data(),cvs.o.data(),cvs.l.data(),p,o,0);const r=createCanvas(W,H);r.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(o.buffer,o.byteOffset,o.length),W,H),0,0);return r};
const cv=createCanvas(W,H),c=cv.getContext('2d');
const word=(s,x,y,z,col,r=0,a='center')=>{c.save();c.translate(x,y);c.rotate(r);c.transform(1,0,-.08,1,0,0);const o={f:'Rubik',w:'900',a};text(c,s,8,16,z,O,{...o,sw:z*.28,st:O});text(c,s,0,0,z,col,{...o,sw:z*.24,st:O});text(c,s,0,0,z,col,o);c.restore()};
const plate=(s,x,y,z,col,r=0)=>at(c,x,y,r,1,()=>{c.font=`900 ${z}px Rubik`;const w=c.measureText(s).width+z*.9;soft(c,10,20,w*.6,z*.9,'#000',.5);rr(c,-w/2,-z*.72,w,z*1.34,z*.28,'#15102a',z*.11,O);rr(c,-w/2+z*.1,-z*.62,w-z*.2,z*1.14,z*.2,null,z*.06,col);text(c,s,0,z*.33,z,'#fff',{f:'Rubik',w:'900'})});
const arrow=(x0,y0,x1,y1,b=-120)=>{const mx=(x0+x1)/2+b*.3,my=(y0+y1)/2+b,a=Math.atan2(y1-my,x1-mx);for(const[w,q]of[[58,O],[34,'#ff2a3a']]){c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(mx,my,x1-Math.cos(a)*40,y1-Math.sin(a)*40);c.strokeStyle=q;c.lineWidth=w;c.lineCap='round';c.stroke();at(c,x1,y1,a,1,()=>{poly(c,[[28,0],[-74,-66],[-74,66]],'#ff2a3a',w>50?24:0.01,O)})}};

const split=(A,B)=>{const X=960,cut=s=>{c.beginPath();const a=X+70,e=X-70,z=s<0?-50:1970;c.moveTo(z,-50);c.lineTo(a,-50);c.lineTo(e,1130);c.lineTo(z,1130);c.closePath()};c.save();cut(-1);c.clip();c.drawImage(A,0,0);c.restore();c.save();cut(1);c.clip();c.drawImage(B,0,0);c.restore();line(c,[[X+70,-50],[X-70,1130]],32,O);line(c,[[X+70,-50],[X-70,1130]],14,'#fff')};
const PINK='#ff8ac8';
if(V=='1'){
 // слева малыш и мама, справа Лил Пип на сцене
 const A=shot({set:'ward96',cam:[960,560,1.15],a:{m:{n:'lizw',x:735,y:1290,s:1.85,e:'love',g:'hang',f:-1,look:[-.6,.3],noShadow:1},b:{n:'pbaby',x:330,y:1075,s:1.72,e:'happy',g:'up',f:1,z:1600,noShadow:1}},sat:-.02});
 const B=shot({set:'st_p',cam:[960,560,1.1],a:{p:{n:'lp',x:1450,y:1530,s:2.25,e:'cry',g:'hang',f:1,noShadow:1,tilt:.05}},back:(g,q)=>{},light:(l,q)=>{glow(l,1450,560,700,'#ffb0e0',.3)},front:(g,q)=>U.crowd(g,2.2,{rows:2,y:1130,jump:20,rim:'#ff8ad0'}),sat:.1,vig:.35});
 split(A,B);
 word('1996',430,210,210,'#ffffff',-.03);word('2017',1230,210,210,PINK,.02);
 word('ЖИЗНЬ ЛИЛ ПИПА',520,1020,100,PINK,-.02);arrow(900,905,1205,740,-90);
}else if(V=='2'){
 const o={x:960,y:1650,s:2.55,e:'sad',g:'hang',f:1,noShadow:1,look:[0,0]};
 const A=shot({set:'room_eve0',cam:[960,560,1.15],a:{p:{n:'patrick',...o}}}),B=shot({set:'st_p',cam:[960,560,1.15],a:{p:{n:'lp',...o}},light:(l,q)=>{glow(l,1300,520,700,'#ffb0e0',.4)},front:(g,q)=>U.crowd(g,2.2,{rows:2,y:1160,jump:20,rim:'#ff8ad0'})});
 const X=960;c.drawImage(A,0,0);c.save();c.beginPath();c.rect(X,-10,1000,1100);c.clip();c.drawImage(B,0,0);c.restore();line(c,[[X,-20],[X,1100]],26,O);line(c,[[X,-20],[X,1100]],11,'#fff');
 word('ПРОЖИЛ',385,200,150,'#ffffff',-.04);word('ЖИЗНЬ',1535,200,160,PINK,.04);word('ЛИЛ ПИПА',960,1010,230,'#ffffff',-.02);
}else if(V=='3'){
 c.drawImage(shot({set:'st_b',off:1,cam:[960,560,1.1],back:(g,q)=>{PR.micstand(g,620,985,420)},a:{p:{n:'lpj',x:1360,y:1600,s:2.3,e:'sad',g:'hang',f:-1,noShadow:1,look:[-.4,.3]},k:{n:'chk',x:610,y:1000,s:0.01}},light:(l,q)=>{glow(l,1360,620,700,'#ffb0e0',.5);glow(l,620,600,500,'#cfe0ff',.4)},front:(g,q)=>{U.crowd(g,2.2,{rows:3,y:1130,jump:6,v:2,rim:'#8ab0ff'})},vig:.3}),0,0);
 word('ЕМУ БЫЛ',470,210,170,'#ffffff',-.03);word('21 ГОД',470,420,230,PINK,-.03);plate('ЖИЗНЬ ЛИЛ ПИПА',560,985,92,PINK,-.02);arrow(760,560,1080,640,-100);
}else if(V=='5'){
 // наверху у надгробия плачет мама, внизу в гробу спит Лил Пип, на него показывает стрелка
 require('./sets_grave')(require('./sets').S);
 c.drawImage(shot({set:'grave',a:{m:Q.kneel('lizb',1655,{y:632,s:1.34,e:'cry',g:'heart',f:-1,look:[-.5,.9],tilt:-.1,z:800}),p:{n:'lp',x:728,y:1276,s:1.64,e:'calm',g:'hang',la:[10,-262],ra:[-20,-238],rot:-1.52,tilt:.2,noShadow:1,z:1500}},
  front:(g,q)=>{at(g,790,886,1.2,1.15,()=>PR.flowers(g,1,0))},light:(l,q)=>{glow(l,420,850,420,'#ffd0e4',.14);glow(l,1560,330,520,'#ffc8a0',.2)},sat:.1,vig:.3}),0,0);
 word('УМЕР МОЛОДОЙ',570,160,118,'#ffffff',-.02);word('ЛЕГЕНДОЙ',560,350,176,PINK,-.02);arrow(905,500,632,722,-50);
}else{
 c.drawImage(shot({set:'heav',cam:[960,560,1.05],back:(g,q)=>castle(g,965,900,1.15,1,q.T,{}),a:{p:{n:'lps',x:430,y:1560,s:2.15,e:'joy',g:'hang',f:1,noShadow:1,tilt:.04},t:{n:'tr',x:1490,y:1570,s:2.15,e:'joy',g:'hang',f:-1,noShadow:1,tilt:-.04}},light:(l,q)=>glow(l,960,500,800,'#ffd0f0',.3)}),0,0);
 word('ЛИЛ ПИП',960,190,190,'#ffffff',-.02);word('ВСЯ ЖИЗНЬ',960,1000,190,PINK,-.02);
}
const o=createCanvas(1280,720),x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(cv,0,0,1280,720);fs.writeFileSync(process.argv[2],process.argv[2].endsWith('jpg')?o.toBuffer('image/jpeg',93):o.toBuffer('image/png'));
