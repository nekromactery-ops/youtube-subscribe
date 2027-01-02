// Обложки 1280x720 из тех же декораций и шейдеров, что и фильм. V=1: «каждый день», V=2: день 1 и день 143, V=3: «всего один раз», V=4: день 1 и день 143 в подъезде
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
}else if(V=='4'){
 // день 1 / день 143: лежит на матрасе в подъезде
 const SS=require('./sets').S,LT=require('./light'),I=require('./sets_in'),{rnd,dk,grad}=require('./core'),B=Q.B,F0=742,fs=P;
 const can=(x,y,r,col,s=1)=>at(c0,x,y,r,s,()=>{rr(c0,-19,-62,38,62,7,col,5);c0.fillStyle=al('#fff',.3);c0.fillRect(-12,-56,7,50);B(c0,-15,-69,30,9,'#c8ccd4',4,4);rr(c0,-19,-42,38,18,0,al('#fff',.75))}),btl=(x,y,r,col,s=1)=>at(c0,x,y,r,s,()=>{fs(c0,'M-20 0L-20 -74C-20 -92 -9 -94 -9 -112L-9 -128L9 -128L9 -112C9 -94 20 -92 20 -74L20 0Z',col,5);rr(c0,-11,-138,22,13,3,'#e8574c',4);c0.fillStyle=al('#fff',.4);c0.fillRect(-13,-72,6,62);rr(c0,-20,-58,40,28,0,al('#fff',.7))}),butt=(x,y,r)=>at(c0,x,y,r,1,()=>{rr(c0,-17,-5,34,10,3,'#f4f0e6',3);rr(c0,-17,-5,12,10,3,'#e8a03a',3)}),wad=(x,y,r)=>{fs(c0,`M${x-r} ${y}L${x-r*.7} ${y-r*.9}L${x} ${y-r*1.15}L${x+r*.9} ${y-r*.7}L${x+r} ${y}L${x+r*.3} ${y+r*.25}Z`,'#dcd8cc',4.4);fs(c0,`M${x-r*.5} ${y-r*.2}L${x-r*.1} ${y-r*.7}L${x+r*.4} ${y-r*.2}`,null,2.6,al(O,.5))};let c0;
 SS.priton=()=>({layers:[{d:.94,paint(g){c0=g;g.fillStyle=grad(g,0,0,0,F0,'#6f6c60','#5c594f');g.fillRect(-420,-240,2760,1400);g.fillStyle=grad(g,0,330,0,F0,'#2f5f52','#1d4038');g.fillRect(-420,330,2760,F0-330);line(g,[[-420,330],[2340,330]],8,O);line(g,[[-420,343],[2340,343]],4,al('#fff',.3));
   for(let i=0;i<46;i++){const x=860+rnd(i*3+1)*1120,y=350+rnd(i*5)*360,w=12+rnd(i)*34;fs(g,`M${x} ${y}l${w} ${-w*.3}l${w*.5} ${w*.5}l${-w*.4} ${w*.6}l${-w} ${w*.15}z`,i%4?'#8f8a78':'#74402e',2.6,al(O,.45))}
   for(let i=0;i<26;i++)soft(g,860+rnd(i*7)*1120,-40+rnd(i*3)*780,60+rnd(i)*130,40+rnd(i+4)*100,i%3?'#1c1a10':'#4a3a1a',.16);
   for(const[x,y,a]of[[1020,40,3],[1880,120,9],[1250,300,15]])I.crack(g,x,y,8,a);
   // кирпич под отбитой штукатуркой
   const hole='M1790 372l60 -18l74 20l40 62l-30 70l-86 24l-66 -34l-22 -66z';g.save();fs(g,hole,'#9a4f38',6);g.clip(new (require('./core').Path2D)(hole));for(let r=0;r<7;r++){line(g,[[1740,360+r*28],[2000,360+r*28]],4,al('#3a1c14',.8));for(let k=0;k<5;k++)line(g,[[1760+k*54+(r%2)*27,360+r*28],[1760+k*54+(r%2)*27,388+r*28]],4,al('#3a1c14',.8))}g.restore();
   // почтовые ящики: один сорван, из другого торчит бумага
   for(let i=0;i<6;i++){const x=1640+i*58,y=F0-44*(i+1);B(g,x,y,420,44,i%2?'#8a8678':'#949082',5);B(g,x-8,y-8,420,14,'#b0ac9c',4.4);el(g,x+30+rnd(i)*20,y+20,4,3,al(O,.4))}for(let i=0;i<5;i++){const x=1668+i*72,y=F0-54*i-52;line(g,[[x,y],[x,y-130]],12,O);line(g,[[x,y],[x,y-130]],5,'#4a6a8a')}line(g,[[1640,F0-166],[1990,F0-430]],28,O);line(g,[[1640,F0-166],[1990,F0-430]],16,'#a8623a');line(g,[[1640,F0-171],[1990,F0-435]],4,al('#fff',.35));
   g.save();g.translate(1318,500);g.scale(.78,.86);g.translate(-1440,-498);B(g,1440,498,380,216,'#3a5a86',7,5);for(let r=0;r<3;r++)for(let i=0;i<5;i++){const x=1450+i*73,y=507+r*67,open=i==3&&r==0;B(g,x,y,67,62,open?'#15182a':'#4f78ac',4,3);if(!open){line(g,[[x+10,y+13],[x+54,y+13]],6,O);text(g,String(31+r*5+i),x+33,y+48,22,'#e8f0ff',{f:'Rubik',w:'700'});if((i*5+r*3)%7==1)at(g,x+34,y+13,-.14,1,()=>B(g,-20,-22,40,24,'#fff',3.4))}else at(g,x+70,y+4,.5,1,()=>B(g,0,0,18,60,'#4f78ac',4,3))}for(let i=0;i<7;i++)soft(g,1460+rnd(i)*340,520+rnd(i+3)*180,40,24,'#3a2414',.3);g.restore();
   text(g,'НЕ КУРИ',1144,512,62,al('#ff6a58',.95),{f:'Neucha'});text(g,'ТУТ!',1118,566,62,al('#ff6a58',.95),{f:'Neucha'});
   // провода и плинтус
   fs(g,'M860 372C1100 392 1300 360 1420 384S1800 356 1980 376',null,6,O);rr(g,1344,352,64,58,6,'#d8d4c4',5);for(const q of[-10,10])el(g,1376+q,381,4,4,O);
   B(g,-420,F0-26,2760,28,'#5a3c2c',6)}},
  {d:1,paint(g){c0=g;g.fillStyle=grad(g,0,F0,0,1320,'#55535a','#2a2832');g.fillRect(-420,F0,2760,700);line(g,[[-420,F0+3],[2340,F0+3]],8,O);for(let i=0;i<5;i++)line(g,[[960+(i-2)*310,F0],[960+(i-2)*560,1120]],4,al(O,.34));for(const y of[826,944])line(g,[[-420,y],[2340,y]],4,al(O,.3));for(let i=0;i<260;i++)el(g,860+rnd(i)*1100,F0+10+rnd(i+70)*330,1.6+rnd(i)*3.4,1+rnd(i)*1.8,al(i%3?O:'#fff',.3));for(let i=0;i<9;i++)soft(g,900+rnd(i*3)*1000,F0+60+rnd(i)*240,90,26,'#14100c',.34);
   btl(1848,838,.06,'#7ab08a',1);btl(1896,862,-.05,'#a8764a',.94);can(1792,846,0,'#c8403a',.98)}}]});
 LT.L.priton={...LT.INN,d:[-.35,-.94],glows:[[1250,420,760,'#ffd890',.42],[1800,500,420,'#8a5aff',.3]],rays:[[1230,-60,1230,1040,120,760,'#ffe0a0',.2]],dust:34,dustc:'#ffe8b0',vig:.4,stk:0,sha:null,wet:null,warm:[.03,.014,-.01],cool:[-.012,0,.03]};
 const A=shot({set:'yard_day',cam:[700,560,1.1],a:{p:{n:'patrick',x:330,y:1480,s:2.1,e:'joy',g:'hang',f:1,noShadow:1},d:{n:'dym1',x:625,y:1040,s:1.75,e:'happy',look:-.5,arm:1,z:3000}},sat:.15});
 const mat=(g)=>{c0=g;soft(g,1460,1010,560,70,'#0a0810',.6);
   fs(g,'M985 905C980 868 1010 858 1060 856L1850 842C1905 842 1925 868 1926 900L1932 972C1932 1006 1905 1014 1860 1016L1050 1034C1004 1034 990 1016 988 984Z','#b8ab94',9);fs(g,'M990 940C1200 962 1700 940 1930 922L1932 972C1932 1006 1905 1014 1860 1016L1050 1034C1004 1034 990 1016 988 984Z',dk('#b8ab94',.22),5);
   for(let i=0;i<13;i++)fs(g,`M${1046+i*70} ${858-i*1.2}C${1030+i*71} 890 ${1052+i*70} 920 ${1040+i*71} ${944-i*1.4}`,null,9,al(i%2?'#5a7a9a':'#8a5a5a',.5));for(const[x,y,r]of[[1120,915,58],[1560,896,76],[1820,905,46],[1350,985,40]]){soft(g,x,y,r*1.3,r*.5,'#6a4a20',.55);fs(g,`M${x-r} ${y}C${x-r*.8} ${y-r*.4} ${x+r*.8} ${y-r*.44} ${x+r} ${y}C${x+r*.7} ${y+r*.36} ${x-r*.7} ${y+r*.4} ${x-r} ${y}Z`,null,3,al('#4a3014',.5))}
   for(const[x,y,r]of[[1700,978,-.2],[1180,1002,.15]])at(g,x,y,r,1,()=>{rr(g,-34,-24,68,46,5,'#7a8a6a',4);for(let i=-2;i<3;i++)line(g,[[i*13,-30],[i*13,-19]],3,O)});fs(g,'M1900 1004l36 26l-20 12l22 22l-50 -18z','#e8e0cc',4)};
 const B2=shot({set:'priton',back:mat,a:{d:{n:'dym3',x:1806,y:850,z:700,s:.66,e:'sly',look:-.6,noShadow:1},p:{n:'px',x:1480,y:1268,z:1500,s:1.5,rot:-1.44,e:process.env.E||'sad',tilt:.46,f:1,la:[34,-236],ra:[-178,-262],lh:'flat',rh:'open',lf:[64,-34,.2],rf:[-14,-6,0],look:[0,.2],still:1,noShadow:1}},
  top:g=>{c0=g;can(1010,1066,-1.45,'#3a7ac8',1);butt(1330,1052,.4);butt(1392,1068,-.5);butt(1270,1070,1.2);wad(1500,1066,30);wad(1660,1060,22)},light:(l,q)=>{glow(l,1230,760,460,'#ffe6b0',.42);glow(l,1800,620,300,'#9a6aff',.4)},sat:.02,vig:.42});
 const X=960,cut=s=>{c.beginPath();const a=X+70,e=X-70,z=s<0?-50:1970;c.moveTo(z,-50);c.lineTo(a,-50);c.lineTo(e,1130);c.lineTo(z,1130);c.closePath()};
 c.save();cut(-1);c.clip();c.drawImage(A,-60,0);c.restore();c.save();cut(1);c.clip();c.drawImage(B2,0,0);c.restore();line(c,[[X+70,-50],[X-70,1130]],32,O);line(c,[[X+70,-50],[X-70,1130]],14,'#fff');
 word('ДЕНЬ 1',420,190,180,'#ffffff',-.03);word('ДЕНЬ 143',1480,164,150,'#c8ff5a',.02);
 word('КУРИЛ',1480,300,94,'#ffffff',.02);word('КАЖДЫЙ ДЕНЬ',1480,404,94,'#ffffff',.02);arrow(1600,476,1330,640,34);
}else{
 const KN={la:[66,-196],ra:[-66,-196],lh:'flat',rh:'flat'};
 c.drawImage(shot({set:'yard_rain',cam:[1120,560,1.05],gi:[giant({x:1330,y:260,s:1.25,pal:'night',look:[-.3,.9]})],light:(l,q)=>{glow(l,1500,560,700,'#8a4aff',.6);glow(l,520,700,620,'#ffcf8a',.45)},a:{k:{n:'kab',x:1180,y:1180,s:1.55,e:'sly',g:'hang',f:-1,look:[-.5,.1]},t:{n:'toh',x:1830,y:1200,s:1.55,z:1185,e:'sly',g:'hang',f:-1,look:[-.6,.1]},s:{n:'ser',x:1510,y:1260,s:1.8,e:'smirk',g:'hang',la:[225,-245],lh:'open',f:-1,look:[-.5,.1]},p:{n:'pr',x:600,y:1500,s:2.2,e:'scared',g:'hang',f:1,look:[.5,-.1],noShadow:1}},sat:.1,vig:.35}),0,0);
 word('ВСЕГО',520,210,190,'#ffffff',-.03);word('ОДИН РАЗ?',660,985,186,'#ffd934',-.02);
}
const o=createCanvas(1280,720),x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(cv,0,0,1280,720);fs.writeFileSync(process.argv[2],process.argv[2].endsWith('jpg')?o.toBuffer('image/jpeg',93):o.toBuffer('image/png'));
