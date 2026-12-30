// Обложка 1280x720: Патрик говорит правду, девушка обижается. Рисуется в 1920x1080 и проходит через те же шейдеры, что и ролик
const K=require('./core');const {createCanvas,PI,TAU,el,rr,at,text,soft,fs,poly,line,rnd,seg,lerp,al,dk,lt,grad}=K;const {ImageData}=require('@napi-rs/canvas');const p=require('./props'),SETS=require('./sets'),LT=require('./light'),HAIR=require('./hair'),FX=require('./build/fx.node'),{person,tube}=require('./toon'),{CAST,E,G}=require('./cast'),{FACE}=require('./engine');const O='#120d14';
const cv={b:createCanvas(1920,1080),f:createCanvas(1920,1080),o:createCanvas(1920,1080),l:createCanvas(480,270)},b=cv.b.getContext('2d'),c=cv.f.getContext('2d'),w=cv.o.getContext('2d'),l=cv.l.getContext('2d');const T=2.2,q={T:.4,t:0,sh:{},n:()=>1};
// вечернее кафе не в фокусе
b.save();SETS.draw(b,'cafe',[960,600,1.25],q);b.restore();b.fillStyle=grad(b,0,0,0,1080,'rgba(44,24,92,.86)','rgba(92,42,120,.74)','rgba(52,22,70,.88)');b.fillRect(0,0,1920,1080);
for(const[x,y,z,k]of[[110,430,150,'#ff9a4a'],[790,420,120,'#ffb45a'],[1010,300,90,'#ff7a9a'],[1130,520,130,'#ff9a4a'],[1850,470,150,'#ffb45a'],[330,250,80,'#ff7ab0'],[1660,250,90,'#ffc870'],[960,760,170,'#ff8a5a']])rr(b,x-z/2,y-z*.42,z,z*.84,16,al(k,.75));
// длинные волны для крупного плана
const strands=(c,L,col)=>{for(const[d,a,k]of L)fs(c,d,null,a,al(k?lt(col,.5):dk(col,.5),k?.55:.4))};
HAIR.waves={back:(c,h)=>{const d='M-100 -40C-132 -122 -62 -152 0 -150C76 -152 134 -104 112 -30C152 8 122 50 148 90C176 130 134 162 162 206C182 248 146 282 112 262C84 262 70 226 82 196C92 160 60 130 70 84L-70 84C-60 130 -92 160 -82 196C-70 226 -84 262 -112 262C-146 282 -180 242 -160 204C-132 162 -172 128 -148 88C-122 50 -150 10 -100 -40Z',k=dk(h.hair,.24);fs(c,d,k,10.4);fs(c,d,k);strands(c,[['M-122 20C-108 60 -134 96 -128 130C-122 170 -140 196 -128 236',4],['M124 20C112 60 136 96 128 132C124 170 142 196 130 238',4],['M-138 96C-150 130 -124 160 -142 206',5,1],['M138 96C152 130 126 160 146 208',5,1]],h.hair)},
 front:(c,h)=>{for(const s of[-1,1]){const d=`M${s*100} 4C${s*128} 48 ${s*96} 88 ${s*120} 130C${s*142} 172 ${s*104} 196 ${s*122} 236C${s*92} 226 ${s*74} 192 ${s*86} 158C${s*98} 124 ${s*70} 98 ${s*84} 60C${s*92} 40 ${s*88} 20 ${s*86} 0Z`;fs(c,d,h.hair,9);fs(c,d,h.hair);strands(c,[[`M${s*98} 30C${s*108} 66 ${s*84} 96 ${s*102} 134C${s*116} 168 ${s*92} 190 ${s*104} 214`,3.6],[`M${s*106} 40C${s*112} 66 ${s*98} 92 ${s*112} 128`,5,1]],h.hair)}
  const d='M-107 42C-130 -46 -100 -140 0 -142C102 -142 130 -46 109 46C104 62 98 56 95 40C97 4 82 -40 36 -78C14 -46 -34 -34 -84 -30C-95 -4 -93 24 -95 46C-97 60 -105 54 -107 42Z';fs(c,d,h.hair,10.4);fs(c,d,h.hair);
  strands(c,[['M30 -82C8 -58 -36 -46 -84 -42',4],['M24 -98C-4 -74 -46 -60 -86 -56',4],['M50 -72C74 -48 90 -20 97 12',4],['M58 -98C86 -70 100 -38 104 -6',4],['M14 -116C-18 -96 -52 -82 -84 -76',4,1],['M-78 -72C-62 -102 -36 -116 -6 -118',7,1],['M40 -112C62 -102 78 -84 88 -62',7,1]],h.hair);at(c,86,-50,1.0,1,()=>{rr(c,-22,-9,44,18,9,'#35c9c0',4.6);el(c,-7,-2,5,3,'#d8ffe4')})}};
const YP=1610,SP=2.42;
// Патрик: сказал как есть, самому неловко
person(c,CAST.patrick,{...FACE,...G.hang,x:430,y:YP,s:SP,f:1,seed:2,tilt:.05,noShadow:1,eye:process.env.EYE||'half',look:[.8,-.05],brow:[.8,.1],smile:.5,open:.48,sweat:1,blushx:1,la:[186,-366],lh:'open',lr:.55,ra:[-92,-190],rh:'fist',pocket:1},T);
// обиженная девушка
person(c,{...CAST.alina,style:'waves',browW:19,brow:1.25,hair:'#f0ae32',browc:'#8a5410',hi:'#fff0b0',iris:'#3a7fc8',col:'#ff6f9c',col2:'#ffd9e6'},{...FACE,x:1460,y:YP-4,s:SP,f:-1,seed:5,tilt:-.07,yaw:-8,noShadow:1,eye:'open',look:[.5,-.1],brow:[-.95,-.3],smile:-1.1,mw:1.15,wet:0,blushx:1,redface:.2,...G.hang},T);
// скрещённые руки поверх свитера
c.save();c.beginPath();c.rect(0,0,1920,1080);c.ellipse(1464,590,257,245,0,0,TAU);c.clip('evenodd');at(c,1460,YP-4,0,SP,()=>{const k='#ff6f9c',S='#fcdcc4';rr(c,-34,-322,68,76,8,k);soft(c,0,-318,46,16,'#7a1040',.35);
 tube(c,[-50,-312,-70,-270,40,-286],33,k);tube(c,[50,-312,74,-266,-34,-276],33,k);at(c,-36,-276,.06,1,()=>{rr(c,-9,-20,15,40,5,dk(k,.2),4.2,O);for(const W of[O,S])for(const q of[-11,0,11])line(c,[[-18,q],[-34+Math.abs(q)*.3,q]],W==O?20:11.5,W);el(c,-18,0,14,17,S);for(const q of[-5.5,5.5])line(c,[[-24,q],[-35,q]],2.4,O)})});c.restore();
// слёзы и пар обиды
const drop=(x,y,s,r=0)=>at(c,x,y,r,s,()=>{fs(c,'M0 -26C12 -8 17 0 17 9A17 17 0 0 1 -17 9C-17 0 -12 -8 0 -26Z','#7fd0ff',5);el(c,-6,8,4,7,'#eafaff')});
module.exports={cv,c,w,drop};
const steam=(x,y,s,f)=>at(c,x,y,0,[s*f,s],()=>{const L=[[0,0,20],[30,-14,27],[64,-4,21],[34,12,20]];for(const[a,d,r]of L)el(c,a,d,r,r,'#fff',9);for(const[a,d,r]of L)el(c,a,d,r,r,'#fff')});
drop(1308,690,1.45,.2);drop(1268,792,.95,.25);drop(1620,694,1.45,-.2);drop(1652,800,.95,-.25);
steam(1786,420,1.35,1);steam(1172,318,1.0,-1);
// стол и коктейли
c.fillStyle=O;c.fillRect(-20,972,1960,140);c.fillStyle=grad(c,0,980,0,1080,'#c8743c','#7a3a24');c.fillRect(-20,981,1960,130);c.fillStyle='rgba(255,220,160,.5)';c.fillRect(-20,981,1960,8);for(let i=0;i<9;i++)line(c,[[60+i*230,1000+rnd(i)*50],[200+i*230,1000+rnd(i)*50]],3,al(O,.25));
for(const[x,k]of[[850,'#8a5a3a'],[1040,'#ff9ab8']]){soft(c,x,1000,95,14,'#1a0810',.5);at(c,x,980,0,1.6,()=>p.shake(c,k,1,.92))}
// правда превращается в сотню: светящийся след от рта и купюра
const trail=(W,k)=>{c.beginPath();c.moveTo(548,700);c.bezierCurveTo(660,770,700,560,800,540);c.strokeStyle=k;c.lineWidth=W;c.lineCap='round';c.stroke()};
soft(c,935,500,330,230,'#6aff7a',.55);trail(46,'rgba(90,255,120,.22)');trail(26,'rgba(110,255,130,.5)');trail(12,'#c8ffd0');
at(c,940,500,-.13,1.95,()=>p.bill(c,1.15));for(const[x,y,z]of[[770,410,1],[1128,452,1.1],[1104,610,1],[800,620,.8]])at(c,x,y,.2,z*2,()=>poly(c,[[0,-14],[3.4,-3.4],[14,0],[3.4,3.4],[0,14],[-3.4,3.4],[-14,0],[-3.4,-3.4]],'#fffbd0',3,O));
// надпись в одну строку
const word=(s,x,y,z,col,sx,r)=>{w.save();w.translate(x,y);w.rotate(r);w.transform(1,0,-.12,1,0,0);w.scale(sx,1);const o={f:'Rubik',w:'900',a:'left'};text(w,s,8,14,z,O,{...o,sw:z*.30,st:O});text(w,s,0,0,z,col,{...o,sw:z*.26,st:O});text(w,s,0,0,z,col,o);w.restore()};
word('+100 ₽',44,186,172,'#ffd91f',.80,-.035);word('«ТЫ НЕКРАСИВАЯ!»',618,166,150,'#ffffff',.765,-.010);
l.fillStyle='#000';l.fillRect(0,0,480,270);const L={...LT.get('cinema'),d:[.1,-1],rim:[1.2,1,.72,.95],glows:[[960,1000,900,'#ff9a5a',.30],[935,500,420,'#5aff7a',.34],[200,300,600,'#a060ff',.2],[1750,300,600,'#ff6ab0',.2]],rays:[],dust:26,dustc:'#ffd8a0',vig:.34,sh:[-22,20,.4],sat:1.16,bloom:.5};
l.save();l.scale(.25,.25);LT.paint(l,L,q,(g,d)=>SETS.xf(g,[960,540,1],d));l.restore();
const out=Buffer.alloc(1920*1080*4);FX.frame(cv.b.data(),cv.f.data(),cv.o.data(),cv.l.data(),LT.params(L,{dof:30}),out,0);
const t=createCanvas(1920,1080);t.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(out.buffer,out.byteOffset,out.length),1920,1080),0,0);
const o=createCanvas(1280,720);o.getContext('2d').drawImage(t,0,0,1280,720);require('fs').writeFileSync(process.argv[2]||'out/thumbnail.png',o.toBuffer('image/png'));
