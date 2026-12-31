// Обложка 1280x720 «Рэпер-убийца»: Вон крупно, красные глаза, цепь O BLOCK, за спиной друзья и кирпичные дома двора
// W=3 (по умолчанию) — «Самый опасный в Чикаго», на фоне только О-Блок; W=2 — «Убивал за свой район» и стрелка, W=1 — «Рэпер убийца»
// Q=1 (по умолчанию) — со знаком вопроса, Q=0 — без него: W=2 Q=1 node thumbnail_oblock.js out/файл.png
const K=require('./core');const {createCanvas,PI,TAU,el,rr,at,text,soft,fs,poly,line,rnd,lerp,al,dk,lt,grad}=K;const {ImageData}=require('@napi-rs/canvas');const SETS=require('./sets'),LT=require('./light'),FX=require('./build/fx.node'),{person}=require('./toon'),{CAST,E,G}=require('./cast'),{FACE}=require('./engine');const O='#120d14';
const ask=process.env.Q!=='0',WV=process.env.W||'3',W2=WV!=='1',W3=WV==='3';
const cv={b:createCanvas(1920,1080),f:createCanvas(1920,1080),o:createCanvas(1920,1080),l:createCanvas(480,270)},b=cv.b.getContext('2d'),c=cv.f.getContext('2d'),w=cv.o.getContext('2d'),l=cv.l.getContext('2d');const T=2.2,q={T:.4,t:0,sh:{},n:()=>1};
// ---------- двор: небо и дома из ролика, поверх крупная кирпичная кладка ----------
if(W3)require('./oblock_bg').draw(b);else{
SETS.draw(b,'yarde',[960,330,1.28],q);
b.fillStyle=grad(b,0,0,0,1080,'rgba(120,10,20,.42)','rgba(40,4,20,.62)');b.fillRect(0,0,1920,1080);
function wall(x0,x1,seed,top=-20){const g=b,W=x1-x0;g.save();g.beginPath();g.rect(x0,top,W,1120);g.clip();g.fillStyle='#54191a';g.fillRect(x0,-20,W,1120);
 const h=30,bw=74;for(let r=0;r<38;r++)for(let i=-1;i<W/bw+1;i++){const k=rnd(seed+r*31+i*7),x=x0+i*bw+(r%2?bw/2:0),y=-20+r*h;rr(g,x+2,y+2,bw-5,h-5,3,[ '#a8462f','#b8533a','#963c2a','#c0623f','#8a3426'][Math.floor(k*5)],0,O);line(g,[[x+7,y+7],[x+bw-12,y+7]],3,'rgba(255,190,140,.22)');if(k>.86)rr(g,x+12,y+11,22,8,2,'rgba(40,8,12,.3)',0,O)}
 g.restore();line(g,[[x0,top],[x0,1100]],9,O);line(g,[[x1,top],[x1,1100]],9,O)}
function win(x,y,s,lit){at(b,x,y,0,s,()=>{const g=b;rr(g,-70,-92,140,178,4,'#e0c8a8',7,O);rr(g,-56,-78,112,150,2,lit?'#ffd070':'#2a2c4c',5,O);if(lit)soft(g,0,0,90,110,'#fff0b0',.6);else poly(g,[[-50,20],[-10,-74],[14,-74],[-34,66]],'rgba(160,180,255,.22)');line(g,[[0,-78],[0,72]],6,O);line(g,[[-56,-4],[56,-4]],7,O);rr(g,-82,82,164,20,3,'#c8a888',6,O)})}
wall(470,1500,5,176);for(const[x,k]of[[620,1],[830,0],[1040,1],[1250,0],[1430,1]])for(const y of[330,560])win(x,y,.8,(k+(y>400))%2);rr(b,446,140,1078,44,0,'#d8b890',8,O);b.fillStyle='rgba(50,4,30,.12)';b.fillRect(474,184,1022,900);
wall(-20,470,3);wall(1500,1940,9);for(const[x,y,s,k]of[[120,170,1,1],[340,170,1,0],[120,470,1,0],[340,470,1,1],[1610,150,1,1],[1830,150,1,0],[1610,450,1,0],[1830,450,1,1]])win(x,y,s,k);
rr(b,-20,-30,496,58,0,'#d8b890',8,O);rr(b,1494,-30,450,58,0,'#d8b890',8,O);
b.fillStyle=grad(b,0,0,0,1080,'rgba(60,0,30,.08)','rgba(20,0,16,.5)');b.fillRect(0,0,1920,1080);}
// ---------- друзья ----------
CAST.keef={...CAST.durk,skin:'#6a4230',hair:'#1c1418',hi:'#8a6a4a',style:'dreads',dl:1.45,tip:'#c89a4a',tl:.6,body:'hoodie',col:'#2f7a78',goat:.75,chain:1};
CAST.durkt={...CAST.durk,chain:1};CAST.bookat={...CAST.booka,chain:1};for(const k of['keef','durkt','bookat'])CAST[k].id=k;
const pal=(id,x,y,s,e,o={})=>W3?0:person(c,CAST[id],{...FACE,...E[e],...G.hang,x,y,s,f:1,seed:3,noShadow:1,look:[0,0],...o},T);
const shades=(c)=>{for(const s of[-1,1]){rr(c,15+s*35-31,-14,62,42,13,'#17141c',5,O);poly(c,[[15+s*35-20,18],[15+s*35-4,-8],[15+s*35+7,-8],[15+s*35-9,18]],'rgba(255,120,110,.5)')}line(c,[[10,-2],[20,-2]],8,O)};
pal('f3',150,1290,1.86,'hard',{seed:5});
pal('bookat',1772,1290,1.86,'hard',{f:-1,seed:6});
pal('durkt',1130,1250,1.86,'hard',{f:-1});
pal('keef',1456,1262,1.86,'hard',{f:-1,seed:4,headtop:shades});
c.save();c.globalCompositeOperation='source-atop';c.fillStyle=grad(c,0,200,0,1080,'rgba(70,0,24,.20)','rgba(24,0,16,.60)');c.fillRect(0,0,1920,1080);c.restore();
// ---------- цепь: вся в белых бриллиантах, вместо подвески буквы O BLOCK, выложенные камнями ----------
const D8=[0,1,2,3,4,5,6,7],star=(g,x,y,r,a=.2)=>at(g,x,y,a,1,()=>poly(g,D8.map(i=>{const k=i%2?r*.16:r;return[Math.cos(i*PI/4)*k,Math.sin(i*PI/4)*k]}),'#fff'));
// огранка: светлая площадка, холодные грани, блик
const gem=(g,x,y,r,k=0)=>{el(g,x,y,r,r,['#dcebfb','#eef6ff','#c6dcf4'][Math.floor(rnd(k)*3)]);poly(g,[[x+r*.1,y+r*.95],[x+r*.95,y],[x+r*.45,y+r*.1]],'#9db9dc');poly(g,[[x-r*.95,y+r*.1],[x-r*.2,y+r*.95],[x-r*.2,y+r*.4]],'#b6cdea');el(g,x-r*.12,y-r*.16,r*.52,r*.48,'#ffffff')};
// буква: россыпь камней, вырезанная по форме буквы, вокруг светлая оправа и тёмный контур
const Z=8,letter=(g,ch,x,y,r,size)=>{const N=size*1.5*Z,k=createCanvas(N,N),h=k.getContext('2d'),f={f:'Rubik',w:'800'};h.scale(Z,Z);h.fillStyle='#86a0c6';h.fillRect(0,0,N,N);const R=2.35;let n=ch.charCodeAt(0);for(let yy=0,q=0;yy<size*1.5;yy+=R*1.74,q++)for(let xx=q%2?R:0;xx<size*1.5;xx+=R*2)gem(h,xx,yy,R*.98,n++*1.7);
 h.globalCompositeOperation='destination-in';text(h,ch,size*.75,size*1.05,size,'#000',f);
 at(g,x,y,r,1,()=>{text(g,ch,0,0,size,O,{...f,sw:11,st:O});text(g,ch,0,0,size,'#f6fbff',{...f,sw:3,st:'#f6fbff'});g.drawImage(k,-size*.75,-size*1.05,size*1.5,size*1.5)})};
// высокая гранёная O (срезанные углы, крупные камни по центру, мелкие по краям), крепление-корона, под ней BLOCK
const oct=(w,h,k)=>[[-w+k,-h],[w-k,-h],[w,-h+k*1.25],[w,h-k*1.25],[w-k,h],[-w+k,h],[-w,h-k*1.25],[-w,-h+k*1.25]],pts=a=>'M'+a.map(p=>p.map(v=>v.toFixed(2)).join(' ')).join('L')+'Z';
const along=(a,step,f)=>{const n=a.length,len=a.map((p,i)=>Math.hypot(a[(i+1)%n][0]-p[0],a[(i+1)%n][1]-p[1])),all=len.reduce((x,y)=>x+y,0),m=Math.round(all/step);for(let i=0;i<m;i++){let d=i/m*all,e=0;while(d>len[e]){d-=len[e];e++}const A=a[e],B=a[(e+1)%n],u=d/len[e];f(lerp(A[0],B[0],u),lerp(A[1],B[1],u),i)}};
const bigO=(c,x,y)=>at(c,x,y,0,1,()=>{const A=oct(31,36,16.5),B=oct(10.5,16.5,6.5),d=pts(A)+pts([...B].reverse());
 for(const[dx,dy,col,w]of[[4,2.4,O,9],[0,0,O,9],[4,2.4,'#7f98bd',2],[2,1.2,'#93abcd',2]]){c.save();c.translate(dx,dy);const q=new K.Path2D(d);c.lineJoin='round';c.strokeStyle=col;c.lineWidth=w;c.stroke(q);c.fillStyle=col;c.fill(q,'evenodd');c.restore()}
 const q=new K.Path2D(d);c.fillStyle='#dfeaf8';c.fill(q,'evenodd');c.strokeStyle='#f8fcff';c.lineWidth=2.6;c.stroke(q);
 along(oct(28,33,15),4.5,(a,b,n)=>gem(c,a,b,2.15,n));along(oct(13.4,19.4,8),4.5,(a,b,n)=>gem(c,a,b,2.15,n+7));
 along(oct(20.7,26.2,11.4),9.6,(a,b,n)=>{el(c,a,b,5,5,'#6f8ab2');gem(c,a,b,4.5,n+3)})});
const chain=(c,sh)=>{const n=12,pt=u=>{const a=1-u;return[a*a*a*-60+3*a*a*u*-56+3*a*u*u*56+u*u*u*60,a*a*a*(sh-16)+3*a*a*u*(sh+80)+3*a*u*u*(sh+80)+u*u*u*(sh-16)]};
 // крупные плоские звенья внахлёст, каждое в камнях
 for(let i=0;i<=n;i++){const p=pt(i/n),b=pt(i/n+.01),a0=pt(i/n-.01),a=Math.atan2(b[1]-a0[1],b[0]-a0[0]);at(c,p[0],p[1],a+.5,1,()=>{el(c,0,0,10.4,7,'#dbe8f7',3.4,O);el(c,0,0,9.4,6,null,1.6,'#ffffff');gem(c,0,0,3.5,i);gem(c,-6,0,2.1,i+4);gem(c,6,0,2.1,i+8)})}
 const y=sh+102;
 bigO(c,0,y);
 // крепление
 at(c,0,sh+61,0,.82,()=>{const d='M-11 7L-14 -9L-6 -2L0 -13L6 -2L14 -9L11 7Z';fs(c,d,'#eef5ff',9);fs(c,d,'#eef5ff');for(const[a,b]of[[-7.4,3.4],[0,3.4],[7.4,3.4],[0,-4.6]])gem(c,a,b,2.7,a+9)});
 const z=31,W='BLOCK';c.font=`800 ${z}px Rubik`;const ww=[...W].map(q=>c.measureText(q).width+4.4),all=ww.reduce((a,b)=>a+b,0);let x=-all/2;const L=[...W].map((q,i)=>{const m=x+ww[i]/2;x+=ww[i];return[q,m,sh+164-m*m*.0016,-m*.0026,z]});
 for(const q of L)text(c,q[0],q[1],q[2],z,O,{f:'Rubik',w:'800',sw:13,st:O});for(const q of L)letter(c,...q)};
// ---------- Вон ----------
CAST.vont={...CAST.von,chain:0,logo:' ',col:'#23262f',col2:'#e8dcc0',sleeve:'#b02a2a',trim:'#e8dcc0',iris:'#ff1c10',eye:1.16,brow:1.5};CAST.vont.id='vont';
// глаза: злой прищур, красная радужка, свечение вокруг
const glow=(c)=>{for(const m of[-1,1]){const x=15+m*36,y=11,ly=t=>-13-m*t*9+Math.abs(t)*2;el(c,x-m*3,y-4,33,25,'#7d5038');soft(c,x,y-6,46,34,'#1c0508',.7);
  c.save();c.translate(x,y);c.beginPath();c.moveTo(-32,ly(-1));c.quadraticCurveTo(0,ly(0)+4,32,ly(1));c.lineTo(32,40);c.lineTo(-32,40);c.closePath();c.clip();
  el(c,0,1,22,21,O);el(c,0,1,18.6,17.6,'#b80806');el(c,0,3,15.5,14.4,'#ff1708');el(c,0,9,10.5,7,'#ff7a40');el(c,0,1,6.2,8.2,'#140203');el(c,-7.5,-3,3.8,3.8,'#fff2ea');c.restore();
  c.beginPath();c.moveTo(x-27,y+ly(-1)+(m<0?-1:1));c.quadraticCurveTo(x,y+ly(0)+4,x+27,y+ly(1)+(m<0?1:-1));c.strokeStyle=O;c.lineWidth=7;c.lineCap='round';c.stroke();
  c.save();c.globalCompositeOperation='lighter';soft(c,x,y+5,58,38,'#ff1404',.42);c.restore()}};
soft(c,580,420,540,540,'#ff2a18',.34);
person(c,CAST.vont,{...FACE,...E.angry,...G.hang,la:[112,-172],ra:[-112,-172],x:580,y:1652,s:2.8,f:1,seed:2,noShadow:1,look:[0,0],brow:[-1.05,-.25],smile:-.75,open:0,held:chain,headtop:glow},T);
// искры поверх шейдеров, чтобы камни светились белым
for(const[x,y,z,a]of[[510,800,42,.1],[668,872,26,.4],[424,946,32,.15],[462,694,26,.3],[700,690,22,.1],[738,986,30,.1]]){w.save();w.globalCompositeOperation='source-over';soft(w,x,y,z*.9,z*.9,'#e6f2ff',.55);w.restore();star(w,x,y,z,a)}
// ---------- надпись ----------
const word=(s,x,y,z,col,sx,r)=>{w.save();w.translate(x,y);w.rotate(r);w.transform(1,0,-.1,1,0,0);w.scale(sx,1);const o={f:'Rubik',w:'900'};text(w,s,7,16,z,O,{...o,sw:z*.28,st:O});text(w,s,0,0,z,col,{...o,sw:z*.24,st:O});text(w,s,0,0,z,col,o);w.restore()};
if(!W2){word('РЭПЕР',1376,ask?772:760,190,'#ffffff',.94,-.02);word(ask?'УБИЙЦА?':'УБИЙЦА',1376,ask?966:972,ask?196:208,'#ff2b1e',.94,-.02);}
else{if(W3){word('САМЫЙ',1378,752,118,'#ffffff',.94,-.02);word('ОПАСНЫЙ',1378,908,180,'#ff2b1e',.94,-.02);word('В ЧИКАГО',1378,1024,118,'#ffffff',.94,-.02)}else{word('УБИВАЛ',1366,790,218,'#ff2b1e',.94,-.02);word(ask?'ЗА СВОЙ РАЙОН?':'ЗА СВОЙ РАЙОН',1366,956,ask?112:120,'#ffffff',.94,-.02)}
 // красная стрелка на Вона: белая кайма, тёмный контур, блик
 const P0=[40,64],P1=[190,6],P2=[318,150],bz=u=>{const a=1-u;return[a*a*P0[0]+2*a*u*P1[0]+u*u*P2[0],a*a*P0[1]+2*a*u*P1[1]+u*u*P2[1]]},A=Math.atan2(P2[1]-P1[1],P2[0]-P1[0]),nx=-Math.sin(A),ny=Math.cos(A),dx=Math.cos(A),dy=Math.sin(A);
 const up=[],dn=[],m=26,e=.80;for(let k=0;k<=m;k++){const u=k/m*e,p=bz(u),n=bz(u+.01),t=Math.atan2(n[1]-p[1],n[0]-p[0]),h=lerp(15,29,k/m);up.push([p[0]-Math.sin(t)*h,p[1]+Math.cos(t)*h]);dn.push([p[0]+Math.sin(t)*h,p[1]-Math.cos(t)*h])}
 const b0=bz(e),tip=[P2[0]+dx*26,P2[1]+dy*26],H=70,arr=[...dn,[b0[0]-nx*H,b0[1]-ny*H],tip,[b0[0]+nx*H,b0[1]+ny*H],...up.reverse()];
 const pth=new K.Path2D('M'+arr.map(q=>q.join(' ')).join('L')+'Z');w.save();w.lineJoin='round';w.save();w.translate(6,12);w.strokeStyle='rgba(10,4,10,.55)';w.lineWidth=40;w.stroke(pth);w.restore();
 for(const[col,lw]of[[O,40],['#ffffff',24],[O,8]]){w.strokeStyle=col;w.lineWidth=lw;w.stroke(pth)}w.fillStyle='#ff1f14';w.fill(pth);w.clip(pth);w.beginPath();for(let k=0;k<=m;k++){const q=bz(k/m*.82);w[k?'lineTo':'moveTo'](q[0]+3,q[1]-9)}w.strokeStyle='rgba(255,170,150,.75)';w.lineWidth=8;w.lineCap='round';w.stroke();w.restore()}
const tag=(s,x,y,a)=>at(w,x,y,a,1,()=>{const z=44;w.font=`900 ${z}px Rubik`;const W=w.measureText(s).width+36;rr(w,-W/2,-33,W,62,9,'#ffd21f',7,O);text(w,s,0,16,z,O,{f:'Rubik',w:'900'})});
if(W3){const k=1.0;at(w,1476,66,-.02,k,()=>{const z=58;w.font=`900 ${z}px Rubik`;const W=w.measureText('O BLOCK').width+118;rr(w,-W/2,-44,W,84,14,'#ffd21f',9,O);text(w,'O BLOCK',32,21,z,O,{f:'Rubik',w:'900'});at(w,-W/2+48,30,0,.36,()=>{fs(w,'M0 0C-50 -70 -66 -90 -66 -126C-66 -164 -36 -192 0 -192C36 -192 66 -164 66 -126C66 -90 50 -70 0 0Z','#e0241c',16);el(w,0,-126,27,27,'#fff',10)})})}else{tag('LIL DURK',1118,142,-.03);tag('CHIEF KEEF',1440,100,.02);tag('BOOKA 600',1762,178,-.02)}
// ---------- свет и шейдеры ----------
l.fillStyle='#000';l.fillRect(0,0,480,270);const L={...LT.get('yarde'),d:[.35,-.94],rim:[1.3,.42,.3,1.25],glows:W3?[[580,420,560,'#ff2a18',.26],[1405,430,620,'#ffb060',.2]]:[[580,420,620,'#ff2a18',.3],[960,300,700,'#ff6a30',.26],[1340,200,520,'#ff9a50',.18]],rays:[],dust:34,dustc:'#ffb090',vig:.42,sh:[-16,18,.36],sat:1.16,con:.26,bloom:.55,warm:[.04,0,-.02],cool:[.01,-.01,.02]};
l.save();l.scale(.25,.25);LT.paint(l,L,q,(g,d)=>SETS.xf(g,[960,540,1],d));l.restore();
const out=Buffer.alloc(1920*1080*4);FX.frame(cv.b.data(),cv.f.data(),cv.o.data(),cv.l.data(),LT.params(L,{dof:W3?.7:1.6}),out,0);
const t=createCanvas(1920,1080);t.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(out.buffer,out.byteOffset,out.length),1920,1080),0,0);
const o=createCanvas(1280,720);o.getContext('2d').drawImage(t,0,0,1280,720);require('fs').writeFileSync(process.argv[2]||'out/thumbnail_chicago.png',o.toBuffer('image/png'));
