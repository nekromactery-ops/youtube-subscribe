// Голова в ракурсе 3/4 (смотрит влево). Координаты: 0..400, как на аватарке канала.
const K=require('./core');const {P,Path2D,TAU,clamp,lerp,rnd,rng,mix,dk,lt,al,grad,rad,fs,el,line,clip,at,blur,soft,cached,put}=K;
const Q=3; // запас разрешения кэша
const ol=k=>k.ol||mix(k.skin,'#360d14',.78);
function faceD(k){const L=k.len??1,J=k.jaw??0,C=k.cheek??0,cy=230+185*L;return`M60 96C48 160 49 200 54 226C57 246 ${53-C*7} 262 ${52-C*8} 278C${52-C*8} ${230+72*L} ${61-C*8} ${230+100*L} ${74-J*14} ${230+130*L}C${86-J*12} ${230+158*L} ${102-J*8} ${cy-14} ${118-J*8} ${cy-5}C${134-J*4} ${cy+4} ${160+J*6} ${cy+3} ${176+J*12} ${cy-7}C${206+J*16} ${cy-24} ${228+C*8+J*8} ${230+142*L} ${238+C*8} ${230+112*L}C${243+C*4} ${230+95*L} 246 ${230+80*L} 247 ${230+66*L}L264 240L270 90Z`}
const EAR='M238 250C238 234 262 230 273 252C278 268 266 298 256 304C247 310 240 302 239 296Z';
function faceBase(c,k){const L=k.len??1,o=ol(k),lw=k.lw||2.6,F=faceD(k),s=k.skin,cy=230+185*L;
 // ухо
 fs(c,EAR,s,lw,o);clip(c,EAR,()=>{soft(c,250,268,16,30,dk(s,.45),.7);soft(c,266,258,8,20,lt(s,.4),.6,-.2)});fs(c,'M243 262C246 268 248 274 244 280M262 246C268 258 262 276 252 290',null,1.8,o);
 if(k.earring)el(c,254,309,5,6,k.earring,1.5,o);
 fs(c,F,s);
 clip(c,F,()=>{
  c.fillStyle=grad(c,60,200,260,380,al(lt(s,.35),.55),al(s,0),al(dk(s,.32),.55));c.fillRect(0,80,300,360);
  soft(c,250,330*Math.min(1,L+.04),62,120,dk(s,.5),.5);soft(c,160,cy+8,110,34,dk(s,.45),.42);
  if(['patrick','long','messy','bob'].includes(k.style)||k.hat)soft(c,150,166,130,42,dk(s,.5),.6); // тень от чёлки
  soft(c,112,228,20,34,dk(s,.42),.30);soft(c,82,238,32,22,dk(s,.35),.2);soft(c,172,238,42,24,dk(s,.35),.2);
  soft(c,76,300,28,26,k.blushc||'#e8604e',k.bl??.24);soft(c,188,300,40,30,k.blushc||'#e8604e',k.bl??.26);
  soft(c,190,276,34,14,lt(s,.7),.5);soft(c,128,cy-26,30,16,lt(s,.6),.5);soft(c,150,185,46,16,lt(s,.6),.25);
  if(k.stub){const R=rng(9);c.fillStyle=al(dk(k.hair,.2),.35);for(let i=0;i<620;i++){const x=60+R()*186,y=230+(82+R()*110)*L;if(y>230+100*L||x>205){c.beginPath();c.arc(x,y,.9,0,TAU);c.fill()}}soft(c,140,230+150*L,100,50,k.hair,.22)}
  if(k.freck){const R=rng(4);c.fillStyle=al(dk(s,.5),.55);for(let i=0;i<34;i++){const x=58+R()*150,y=268+R()*36;c.beginPath();c.arc(x,y,1.2+R()*1.3,0,TAU);c.fill()}}
  if(k.old){c.save();c.globalAlpha=.55*k.old;fs(c,`M70 178C110 170 160 170 200 180M76 190C112 183 160 183 196 192M214 232C224 230 230 226 234 220M214 240C224 241 230 242 236 240M213 247C222 252 228 256 232 260M88 ${230+80*L}C78 ${230+92*L} 74 ${230+108*L} 78 ${230+124*L}M160 ${230+84*L}C174 ${230+96*L} 180 ${230+112*L} 174 ${230+128*L}M150 268C168 276 186 276 200 268M62 268C72 275 84 276 94 270`,null,2,dk(s,.55));c.restore()}
  if(k.scar)fs(c,'M196 262L214 312M198 276L208 272M203 292L213 288',null,3,dk(s,.45));
 });
 fs(c,F,null,lw,o);
 // нос
 const n=k.nose??1,ny=230+60*L;c.save();c.translate(118,ny);c.scale(n,n);c.translate(-118,-290);
 soft(c,112,284,14,18,lt(s,.75),.6);soft(c,128,298,20,12,dk(s,.4),.4);
 if(k.fem){fs(c,'M97 290C94 299 98 307 106 308M112 311C117 314 121 311 123 308',null,2.2,o)}
 else{fs(c,'M103 262C101 276 93 288 93 297C93 308 101 314 110 312M130 311C138 309 140 301 135 295',null,2.4,o);el(c,117,310,6,3.2,dk(s,.7),0,o,-.12)}
 c.restore()}

// ---------- глаза ----------
function eye(c,k,x,y,hw,side,e,T){const o=ol(k),es=(k.eyes||1);hw*=Math.pow(es,.8);const kind=e.eye||'open';let bl=1;const s=e.seed||1;if(kind=='open'||kind=='wide'||kind=='half'){const p=(T*.27+s*.37)%1;bl=p<.032?Math.abs(p-.016)/.016:1}
 c.save();c.translate(x,y);const LW=2.8;
 if(kind=='closed'||(bl<.12)){fs(c,`M${-hw} 0C${-hw*.5} 9 ${hw*.5} 9 ${hw} -1`,null,LW+1.4,'#2a1216');if(k.lash)fs(c,`M${-hw} 0l-5 5M${-hw*.6} 5l-3 6M${hw*.6} 5l3 6M${hw} -1l5 5`,null,2.4,o);fs(c,`M${-hw*.8} -12C${-hw*.3} -17 ${hw*.4} -17 ${hw*.9} -11`,null,1.5,al(o,.5));c.restore();return}
 if(kind=='happy'){fs(c,`M${-hw} 5C${-hw*.5} -13 ${hw*.5} -13 ${hw} 4`,null,LW+2,'#2a1216');if(k.lash)fs(c,`M${side*hw} 4l${side*6} -4`,null,2.4,o);fs(c,`M${-hw*.7} 14C${-hw*.2} 18 ${hw*.3} 18 ${hw*.7} 13`,null,1.4,al(o,.45));c.restore();return}
 if(kind=='squeeze'){fs(c,side<0?`M${-hw*.8} -10L${hw*.8} 0L${-hw*.8} 10`:`M${hw*.8} -10L${-hw*.8} 0L${hw*.8} 10`,null,LW+2,o);c.restore();return}
 if(kind=='dizzy'){c.beginPath();for(let i=0;i<40;i++){const a=i*.45+T*6,r=i*.42;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.strokeStyle=o;c.lineWidth=2.6;c.stroke();c.restore();return}
 const w=kind=='wide'?1:0,h=kind=='half'?1:0;let up=(k.lid??12)*es*(1+w*.95)*(h?.45:1)*(e.lid??1)*bl,lo=8*es*(1+w*.75)*(1-(e.low||0)*.8);up=Math.max(1,up);
 const sl=(e.slant||0)*7,inn=side<0?1:-1; // inn: сторона переносицы
 const yl=side<0?0+0:sl,yr=side<0?sl:0;const lx=-hw,rx=hw;
 const d=`M${lx} ${2+yl}C${lx*.55} ${-up*1.18+yl*.8} ${rx*.45} ${-up*1.25+yr*.8} ${rx} ${-1+yr}C${rx*.55} ${lo*1.2} ${lx*.5} ${lo*1.25} ${lx} ${2+yl}Z`;const p=new Path2D(d);
 c.fillStyle='#fbf8f6';c.fill(p);c.save();c.clip(p);
 const lk=e.look||[0,0],ix=clamp(lk[0],-1.2,1.2)*hw*.46-hw*.06,iy=clamp(lk[1],-1,1)*7+(w?0:-1),r=(w?8.2:11.4)*Math.pow(es,.75);
 if(e.glow){const g=e.glow;el(c,ix,iy,r+2,r+2,'#3fd0ff');el(c,ix,iy,r*.8,r*.8,'#b8f3ff');el(c,ix,iy,r*.45,r*.45,'#fff');c.strokeStyle='#0e5fd0';c.lineWidth=1.6;for(let i=0;i<3;i++){c.beginPath();c.arc(ix,iy,r*(.35+.3*i),T*(3+i)+i,T*(3+i)+i+4);c.stroke()}}
 else{el(c,ix,iy,r,r,rad(c,ix,iy+2,r,lt(k.iris,.18),k.iris,dk(k.iris,.55)),1.6,'#140b0a');for(let i=0;i<9;i++){const a=i*.7;line(c,[[ix+Math.cos(a)*r*.5,iy+Math.sin(a)*r*.5],[ix+Math.cos(a)*r*.85,iy+Math.sin(a)*r*.85]],1,al(lt(k.iris,.35),.5))}el(c,ix,iy,r*.48,r*.48,'#0d0808');el(c,ix-r*.38,iy-r*.42,r*.3,r*.34,'#fff');el(c,ix+r*.42,iy+r*.42,r*.15,r*.15,'rgba(255,255,255,.75)')}
 c.fillStyle='rgba(60,30,70,.26)';c.beginPath();c.ellipse(0,-up*1.35,hw*1.3,up*.95,0,0,TAU);c.fill();
 if(e.wet){soft(c,0,lo*.7,hw*.8,6,'#bfe8ff',.95);el(c,ix+5,iy+5,3.4,3,'#fff')}
 c.restore();
 fs(c,`M${lx} ${2+yl}C${lx*.5} ${lo*1.25} ${rx*.55} ${lo*1.2} ${rx} ${-1+yr}`,null,1.5,al(o,.8));
 fs(c,`M${lx-1} ${3+yl}C${lx*.55} ${-up*1.18+yl*.8} ${rx*.45} ${-up*1.25+yr*.8} ${rx+2} ${-1+yr}`,null,LW+(k.lash?1.6:.9),'#1a0f12');
 if(k.lash){const a=side<0?lx:rx,z=side;fs(c,`M${a} ${1+(side<0?yl:yr)}l${z*8} -7M${a*.8} ${-up*.45}l${z*7} -8M${a*.52} ${-up*.75}l${z*4} -8`,null,2.6,'#1a0f12')}
 if(!w)fs(c,`M${lx*.85} ${-up*.95-3+yl*.8}C${lx*.4} ${-up*1.2-6+yl*.7} ${rx*.5} ${-up*1.25-6+yr*.7} ${rx*.95} ${-up*.7-4+yr*.8}`,null,1.5,al(o,.6));
 if((e.low||0)>.2||k.bags)fs(c,`M${lx*.7} ${lo+6}C${lx*.2} ${lo+11} ${rx*.4} ${lo+11} ${rx*.8} ${lo+5}`,null,1.5,al(o,.5));
 if(k.shadow)c.globalAlpha=1;c.restore()}
function brow(c,k,x,y,hw,side,e){const b=(k.brow??1),up=(e.brow?.[1]||0)*(e.browS?(side<0?1-e.browS:1+e.browS):1),an=(e.brow?.[0]||0);c.save();c.translate(x,y-up*15);const inn=side<0?1:-1;c.rotate(inn*-an*.42);const h=(k.fem?4:6.6)*b,ar=(8+Math.max(0,up)*5)*(1-Math.max(0,-an)*.6);const i=inn*hw,q=-inn*hw;
 fs(c,`M${i} ${3-h/2}C${i*.5} ${-ar-h*.4} ${q*.2} ${-ar-h*.8} ${q} ${5}C${q*.3} ${-ar+h*1.1} ${i*.5} ${-ar+h*1.5} ${i} ${3+h}Z`,k.browc||dk(k.hair,.12),1.4,al(dk(k.hair,.4),.7));c.restore()}
// ---------- рот ----------
function mouth(c,k,x,y,e){const o=ol(k),lip=k.lip||mix(k.skin,'#b8433f',.5),op=e.open||0,s=clamp(e.smile??.4,-1,1),r=e.round||0,w=(1+s*.12-r*.45)*(e.mw||1)*(k.mouth||1),L=-39*w,R=43*w;const yl=-s*7,yr=-s*9.5;c.save();c.translate(x,y);
 if(e.grit){const h=13+op*9,d=`M${L} ${-h*.55+yl*.3}C${L*.4} ${-h*.85} ${R*.4} ${-h*.85} ${R} ${-h*.6+yr*.3}C${R*1.04} 0 ${R*1.02} ${h*.6} ${R*.92} ${h*.7}C${R*.4} ${h} ${L*.4} ${h} ${L*.94} ${h*.7}C${L*1.04} ${h*.3} ${L*1.04} 0 ${L} ${-h*.55+yl*.3}Z`;fs(c,d,'#fdfaf6',2.8,o);clip(c,d,()=>{line(c,[[L,1],[R,0]],1.8,al(o,.6));for(let i=-4;i<5;i++)line(c,[[i*10*w+2,-h],[i*10*w+2,h]],1.3,al(o,.35))});c.restore();return}
 if(op<.07){const m=s*8;const d=`M${L} ${yl}C${L*.45} ${m+(k.fem?-2:0)} ${R*.4} ${m} ${R} ${yr}`;if(k.fem||k.lipst){fs(c,`M${L*.86} ${yl*.7+m*.1}C${L*.5} ${m-8} -8 ${m-10} -2 ${m-6}C4 ${m-10} ${R*.5} ${m-8} ${R*.86} ${yr*.7+m*.1}C${R*.4} ${m+11} ${L*.4} ${m+11} ${L*.86} ${yl*.7+m*.1}Z`,lip)}else{c.save();c.globalAlpha=.55;fs(c,`M${L*.55} ${m*.7+4}C${L*.2} ${m+9} ${R*.3} ${m+9} ${R*.6} ${m*.6+3}`,null,4,lip);c.restore()}
  fs(c,d,null,2.8,o);fs(c,`M${L*.5} ${m+15}C${L*.1} ${m+18} ${R*.3} ${m+18} ${R*.45} ${m+14}`,null,1.3,al(o,.35));
  if(s>.25)fs(c,`M${L-3} ${yl-4}l-3 7M${R+2} ${yr-4}l4 7`,null,1.8,al(o,.7))}
 else{const h=10+op*46+r*8,m=s*7-op*3;const top=`${L} ${yl}C${L*.55} ${m-1-r*8} ${R*.45} ${m-1-r*8} ${R} ${yr}`;const d=`M${top}C${R*.92} ${m+h*.62} ${R*.5} ${m+h} 2 ${m+h}C${L*.5} ${m+h} ${L*.92} ${m+h*.62} ${L} ${yl}Z`;const p=new Path2D(d);
  c.strokeStyle=lip;c.lineWidth=k.fem?12:8.5;c.lineJoin='round';c.stroke(p);
  c.fillStyle='#571420';c.fill(p);c.save();c.clip(p);soft(c,2,m+h*.25,40,h*.6,'#2a0510',.8);el(c,0,m+h*1.0,33*w,h*.42,'#dd5a62');soft(c,-4,m+h*.86,16,6,'#ff9ba0',.7);
  const th=Math.min(12,4+h*.2);c.fillStyle='#fffdf8';c.beginPath();c.moveTo(L,yl-4);c.bezierCurveTo(L*.55,m-3-r*8,R*.45,m-3-r*8,R,yr-4);c.lineTo(R*.9,yr+th*.4);c.bezierCurveTo(R*.45,m+th-r*7,L*.5,m+th-r*7,L*.9,yl+th*.4);c.fill();for(let i=-3;i<4;i++)line(c,[[i*11*w,m-8],[i*11*w,m+th-2]],1,'rgba(120,90,90,.28)');
  if(h>26&&!r){c.fillStyle='rgba(255,250,244,.9)';c.fillRect(L*.5,m+h-4,(R-L)*.5,8)}
  c.restore();c.strokeStyle=o;c.lineWidth=2.8;c.stroke(p);
  if(s>.1)fs(c,`M${L-6} ${yl-26}C${L-16} ${yl-14} ${L-17} ${yl+2} ${L-13} ${yl+10}M${R+8} ${yr-20}C${R+20} ${yr-10} ${R+22} ${yr+4} ${R+17} ${yr+13}`,null,1.7,al(o,.55))}
 c.restore()}

// ---------- волосы ----------
// silhouette, корень (макушка), пряди до целей: много тонких полос дают живую фактуру
function strands(c,k,D,cr,tg,o={}){const h=k.hair,H=k.hi||lt(h,.22),R=rng(o.seed||7);const [x0,y0,x1,y1]=o.box||[30,15,360,380];
 fs(c,D,grad(c,x0,y0,x1,y1,mix(h,H,.35),h,dk(h,.45)));
 clip(c,D,()=>{tg=[[tg[0][0]+4,tg[0][1]-26,x0-(cr[0]-x0)*.12,y0-(cr[1]-y0)*.1-8],...tg];const N=o.n||150;for(let i=0;i<N;i++){const j=i/N*(tg.length-1),a=Math.floor(j),f=j-a,g0=tg[a],g1=tg[a+1]||g0;const jx=(R()-.5)*16,jy=(R()-.5)*18;const tx=lerp(g0[0],g1[0],f)+jx,ty=lerp(g0[1],g1[1],f)+jy,qx=lerp(g0[2],g1[2],f)+jx*.7,qy=lerp(g0[3],g1[3],f)+jy*.7;const sx=cr[0]+(R()-.5)*(o.sp||34),sy=cr[1]+(R()-.5)*10;
   const v=R();c.strokeStyle=v<.42?al(dk(h,.6),.55):v<.78?al(H,.30):al(lt(H,.25),.34);c.lineWidth=v<.42?1+R()*2.6:.8+R()*2.2;c.lineCap='round';c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(qx,qy,tx,ty);c.stroke()}
  // крупные объёмные пряди
  for(let i=0;i<(o.big??13);i++){const j=(i+.5)/(o.big??13)*(tg.length-1),a=Math.floor(j),f=j-a,g0=tg[a],g1=tg[a+1]||g0;const tx=lerp(g0[0],g1[0],f),ty=lerp(g0[1],g1[1],f),qx=lerp(g0[2],g1[2],f),qy=lerp(g0[3],g1[3],f);c.strokeStyle=al(dk(h,.7),.75);c.lineWidth=2.6;c.beginPath();c.moveTo(lerp(cr[0],qx,.35),lerp(cr[1],qy,.35));c.quadraticCurveTo(qx,qy,tx,ty);c.stroke();
   const mx=lerp(lerp(cr[0],qx,.62),lerp(qx,tx,.62),.62),my=lerp(lerp(cr[1],qy,.62),lerp(qy,ty,.62),.62);soft(c,mx+5,my,8,26,lt(H,.4),.5,Math.atan2(ty-qy,tx-qx)-1.57)}
  soft(c,x1-10,(y0+y1)/2+40,60,150,dk(h,.8),.5)});
 fs(c,D,null,o.lw||3,dk(h,.72))}
const HAIR={};
HAIR.patrick={back:(c,k)=>strands(c,k,'M352 190C352 225 345 240 335 260C338 278 334 292 336 300C330 316 328 324 322 332C318 344 322 356 321 366C312 360 300 358 293 362C293 368 292 374 290 379C284 370 278 362 265 361C262 330 268 296 250 250L262 180Z',[270,150],[[350,240,350,190],[336,300,345,240],[322,366,340,300],[291,379,300,300],[266,361,276,290]],{n:70,big:7,box:[250,160,350,380],seed:3}),
 front:(c,k)=>strands(c,k,'M54 201C47 186 36 172 33 160C32 125 36 95 50 75C75 45 110 20 150 19C164 19 175 22 180 25C195 18 215 20 234 24C262 22 290 34 312 52C340 75 352 110 357 150C361 192 356 232 342 262C340 282 334 296 326 308C322 296 318 288 316 280C312 296 306 306 298 316C294 300 291 288 288 278C284 286 280 292 274 296C272 280 266 262 260 258L254 256C250 244 246 240 243 256C240 264 238 270 236 271C234 254 224 240 221 224C222 228 222 230 221 229C216 216 212 206 208 190C206 200 203 205 202 206C201 196 200 188 206 180C204 174 200 172 198 170C194 178 187 184 184 191C182 178 181 164 178 156C168 158 154 160 148 172C147 180 152 184 157 185C150 186 146 184 145 186C146 194 145 196 146 198C140 188 136 176 136 158C128 162 122 172 121 182C122 188 126 192 129 195C118 193 110 184 108 172C107 166 108 160 107 158C102 162 98 172 96 184C97 194 100 198 103 203C92 200 84 192 80 180C80 176 80 174 78 172C70 178 68 184 69 192L71 198C68 196 64 192 62 190C60 194 58 198 54 201Z',[205,40],[[40,180,62,56],[58,198,80,58],[80,182,104,62],[103,200,122,70],[129,194,150,76],[146,196,172,80],[184,190,196,90],[202,204,222,90],[222,228,244,84],[238,268,262,90],[262,254,284,90],[292,256,306,90],[326,262,330,96],[352,190,340,80],[330,70,280,30],[250,24,230,26]],{n:260,big:17,box:[35,18,355,280]})};
const cap=(d)=>d;
HAIR.short={back:0,front:(c,k)=>strands(c,k,'M56 168C44 120 52 66 96 42C140 14 226 12 274 40C318 64 326 128 300 190C296 220 286 244 276 256C268 244 262 236 252 236C248 224 246 206 244 186C238 170 226 158 214 146C176 156 120 150 92 134C80 142 66 154 56 168Z',[215,40],[[60,160,64,70],[92,134,96,60],[150,150,140,54],[212,146,190,60],[244,186,240,80],[262,236,276,110],[296,190,304,90],[290,70,270,40]],{n:170,big:11,box:[50,20,320,250]})};
HAIR.messy={back:0,front:(c,k)=>strands(c,k,'M56 186C40 150 34 110 46 82L30 78C46 60 62 48 80 42L74 22C98 28 112 26 128 28L136 4C152 18 168 22 184 24L208 2C214 18 224 26 240 32L268 18C268 34 278 44 292 56L322 58C310 74 316 90 320 110L336 126C322 134 322 150 316 168C312 206 298 236 278 256C268 244 262 236 252 236C248 214 246 200 240 182L222 160L206 186L184 150L158 184L138 148L108 180L96 146C80 152 66 168 56 186Z',[190,46],[[56,180,50,90],[108,176,96,60],[158,180,150,60],[206,182,196,66],[240,182,236,80],[276,250,290,110],[316,160,310,80],[300,60,280,40]],{n:180,big:14,box:[40,10,330,250]})};
HAIR.long={back:(c,k)=>strands(c,k,'M60 120C30 190 44 260 30 330C22 386 30 440 54 470C70 452 80 440 96 436L230 430C250 470 290 500 330 496C322 480 330 470 344 456C366 400 340 330 348 270C356 190 340 120 300 80Z',[220,60],[[34,350,30,180],[56,466,34,300],[96,436,70,280],[240,430,250,260],[320,494,320,300],[344,400,352,220],[340,200,340,100]],{n:200,big:14,box:[30,80,350,490]}),
 front:(c,k)=>strands(c,k,'M46 250C24 180 26 90 84 46C130 14 230 6 286 46C340 84 352 170 340 250C344 300 330 340 318 372C300 350 290 330 292 300C284 280 278 262 270 250C254 226 236 190 226 142C196 172 126 186 84 158C66 180 56 214 46 250Z',[232,38],[[46,244,32,100],[84,158,92,60],[130,172,150,60],[190,166,200,70],[226,142,226,70],[262,240,266,110],[300,350,310,160],[334,300,350,140],[336,170,330,70]],{n:220,big:14,box:[30,10,345,370]})};
HAIR.bun={back:(c,k)=>{strands(c,k,'M236 44C220 -6 256 -44 300 -34C346 -24 352 26 322 50C300 66 256 66 236 44Z',[290,10],[[240,30,250,-20],[290,-30,280,0],[340,0,320,-20],[320,50,330,20],[260,58,280,40]],{n:60,big:8,box:[230,-40,340,60],sp:20});fs(c,'M60 120C52 200 70 240 90 250L290 280C330 220 330 130 300 80Z',dk(k.hair,.3),3,dk(k.hair,.7))},
 front:(c,k)=>strands(c,k,'M52 226C28 150 44 74 92 44C140 14 230 10 280 46C324 80 330 150 316 210C308 236 296 254 280 262C270 246 262 238 252 238C248 220 240 170 210 128C180 98 150 92 140 90C110 100 74 140 66 176C60 196 56 212 52 226Z',[262,40],[[54,220,40,110],[70,170,70,70],[140,90,160,40],[210,128,220,60],[250,230,250,110],[290,256,300,130],[320,190,318,90]],{n:190,big:12,box:[40,16,320,250]})};
HAIR.bald={back:0,front:(c,k)=>{const s=k.skin;fs(c,'M52 160C36 70 100 14 180 14C270 14 322 80 304 180L262 230L240 130L60 150Z',grad(c,0,96,0,168,s,al(s,0)));fs(c,'M232 40L300 60L316 120L304 180L262 230L240 130Z',s);clip(c,'M52 160C36 70 100 14 180 14C270 14 322 80 304 180L262 230L240 130L60 150Z',()=>soft(c,280,110,60,90,dk(s,.45),.6));fs(c,'M52 160C36 70 100 14 180 14C270 14 322 80 304 180',null,2.8,ol(k));soft(c,130,56,44,18,'#ffffff',.55,-.4);strands(c,k,'M306 120C326 170 316 240 284 268C274 250 264 240 252 240C246 214 246 180 254 160C270 168 292 150 306 120Z',[290,130],[[254,234,252,170],[284,262,290,200],[312,220,316,160]],{n:60,big:6,box:[246,120,320,268],sp:30})}};
HAIR.einstein={back:(c,k)=>strands(c,k,'M250 60C300 0 380 20 372 70C420 90 410 150 384 160C410 200 390 250 356 252C350 290 300 300 276 270L240 180Z',[270,140],[[300,10,280,40],[376,60,340,60],[400,130,350,110],[390,210,350,180],[350,260,320,220],[290,280,290,220]],{n:110,big:12,box:[240,20,400,290]}),
 front:(c,k)=>{HAIR.bald.front(c,{...k});strands(c,k,'M60 126C24 120 10 84 34 66C14 34 54 6 84 24C96 -10 150 -8 158 14C200 -14 260 2 262 36C300 40 322 90 306 140C290 100 250 60 200 56C150 50 100 66 60 126Z',[160,40],[[20,90,40,50],[40,30,70,40],[100,0,110,30],[180,0,170,30],[260,20,230,40],[306,120,290,60],[200,56,200,40],[80,100,90,70]],{n:120,big:12,box:[20,0,310,130],sp:110})}};
HAIR.buzz={back:0,front:(c,k)=>{const D='M54 150C44 80 110 20 184 20C262 20 316 80 304 170C298 210 290 236 278 254C268 242 262 236 252 238C250 214 248 190 244 166C232 146 220 138 200 130C150 122 100 128 78 122C66 130 60 140 54 150Z';fs(c,D,grad(c,60,20,300,250,mix(k.hair,k.skin,.25),k.hair,dk(k.hair,.4)),2.8,dk(k.hair,.7));clip(c,D,()=>{const R=rng(5);for(let i=0;i<900;i++){const x=50+R()*260,y=18+R()*236;line(c,[[x,y],[x+(x-190)*.02,y+5]],1.1,al(R()<.5?dk(k.hair,.6):lt(k.hair,.4),.5))}soft(c,130,56,50,16,'#fff',.25,-.3)})}};
HAIR.slick={back:0,front:(c,k)=>strands(c,k,'M58 146C50 80 104 18 190 16C272 14 326 80 312 170C306 212 294 244 278 260C268 246 262 238 252 238C248 206 240 170 220 146C190 118 120 106 80 122C70 128 64 136 58 146Z',[90,100],[[250,230,200,90],[278,256,250,60],[310,180,250,30],[300,90,200,10],[240,30,150,20]],{n:150,big:9,box:[50,20,310,250],sp:60})};
HAIR.pig={back:(c,k)=>{for(const[x,y,r]of[[20,200,.25],[330,210,-.25]])at(c,x,y,r,1,()=>strands(c,k,'M0 -30C-40 -10 -44 60 -20 110C-10 124 6 128 14 116C40 60 44 -6 0 -30Z',[0,-20],[[-20,100,-34,40],[0,116,0,40],[16,110,34,40]],{n:36,big:5,box:[-40,-30,40,120],sp:12}))},
 front:(c,k)=>{HAIR.bun.front(c,k);for(const[x,y]of[[34,178],[318,190]])el(c,x,y,13,13,'#ff5d7e',2.6,'#5a1230')}};
HAIR.curly={back:0,front:(c,k)=>{const R=rng(3);const pts=[];for(let i=0;i<30;i++){const a=PI2(i/30);pts.push([188+Math.cos(a)*(118+R()*14),112+Math.sin(a)*(88+R()*12)])}const q=pts.filter(p=>p[1]<150||p[0]>250);c.fillStyle=k.hair;for(const p of q)el(c,p[0],p[1],26,26,k.hair,3,dk(k.hair,.7));for(const p of q)el(c,p[0],p[1],25,25,k.hair);fs(c,'M70 140C60 60 120 30 190 28C260 30 300 80 296 170C290 210 280 240 270 250L250 236C246 180 240 160 214 140C170 150 110 146 70 140Z',k.hair);for(let i=0;i<70;i++){const x=70+R()*230,y=20+R()*130;if(y>130&&x<236)continue;c.beginPath();c.arc(x,y,7+R()*9,R()*6,R()*6+3.6);c.strokeStyle=R()<.5?al(dk(k.hair,.7),.7):al(k.hi||lt(k.hair,.25),.6);c.lineWidth=2.4;c.stroke()}}};
function PI2(x){return x*TAU}
HAIR.bob={back:(c,k)=>strands(c,k,'M56 120C36 200 40 280 58 330C90 344 110 330 120 320L240 320C262 344 306 350 338 328C352 260 350 160 306 84Z',[220,60],[[46,300,38,180],[100,330,80,240],[250,330,250,220],[334,320,340,200],[340,200,336,110]],{n:120,big:10,box:[40,80,345,340]}),front:(c,k)=>HAIR.long.front(c,k)};

// ---------- аксессуары ----------
function extras(c,k,o,T){
 if(k.must){const m=k.mustc||k.hair,L=k.len??1,y=230+92*L;c.save();c.translate(118,y);const op=(o.open||0)*4;c.translate(0,-op);const D='M-2 -8C-20 -16 -46 -8 -56 14C-44 12 -34 18 -20 14C-10 12 -4 8 -1 4C4 10 14 14 26 14C40 18 50 12 62 16C52 -8 22 -16 -2 -8Z';fs(c,D,grad(c,0,-14,0,16,lt(m,.2),m),2.4,dk(m,.6));clip(c,D,()=>{for(let i=-9;i<11;i++)line(c,[[i*4,-8],[i*7,18]],1.2,al(i%2?dk(m,.6):lt(m,.5),.5))});c.restore()}
 if(k.beard){const m=k.hair,L=k.len??1,D=`M56 ${230+80*L}C60 ${230+140*L} 80 ${230+190*L} 130 ${230+206*L}C200 ${230+206*L} 246 ${230+140*L} 248 ${230+50*L}C230 ${230+80*L} 206 ${230+92*L} 176 ${230+84*L}C160 ${230+130*L} 90 ${230+132*L} 76 ${230+88*L}Z`;fs(c,D,grad(c,60,300,250,430,m,dk(m,.4)),2.6,dk(m,.6))}
 if(k.glasses){const g=k.glasses;c.save();c.lineWidth=4.5;c.strokeStyle=g;const z=k.gs||1;for(const[x,y,w,h]of[[78,240,24,25],[172,239,33,27]]){c.beginPath();c.ellipse(x,y,w*z,h*z,0,0,TAU);c.fillStyle='rgba(215,238,255,.16)';c.fill();c.strokeStyle=g;c.lineWidth=4.5;c.stroke();line(c,[[x-w*.45,y+h*.25],[x+w*.05,y-h*.5]],4,'rgba(255,255,255,.5)')}line(c,[[78+24*z,236],[172-33*z,235]],4.5,g);line(c,[[172+33*z,236],[250,246]],4.5,g);c.restore()}
 if(k.shades){const D1='M44 226L104 224C108 252 98 264 80 264C60 264 48 252 44 226Z',D2='M128 224L216 226C218 256 200 268 174 268C146 268 130 254 128 224Z';for(const D of[D1,D2]){fs(c,D,grad(c,50,220,200,270,'#3b3f52','#0c0d14'),3.2,'#07070b')}line(c,[[104,228],[128,228]],5,'#07070b');line(c,[[214,230],[256,246]],5,'#07070b');fs(c,'M56 232L74 231L62 252ZM146 231L176 231L156 258Z','rgba(255,255,255,.28)')}
 if(k.kerchief){const m=k.kerchief,D='M34 190C16 90 90 6 190 8C300 10 350 90 330 200C324 270 300 330 268 372C240 390 210 396 190 402C220 372 252 330 262 280C270 210 250 140 210 116C160 96 90 110 60 150C50 164 42 176 34 190Z';fs(c,D,grad(c,40,20,330,380,lt(m,.15),m,dk(m,.4)),3.4,dk(m,.65));clip(c,D,()=>{const R=rng(8);for(let i=0;i<26;i++){const x=30+R()*310,y=10+R()*380,s=8+R()*7,q=['#fff1d6','#ffd24d','#79d0c0'][i%3];for(let j=0;j<5;j++){const a=j*TAU/5+i;el(c,x+Math.cos(a)*s*.7,y+Math.sin(a)*s*.7,s*.5,s*.5,q)}el(c,x,y,s*.35,s*.35,'#c0392b')}soft(c,300,260,50,160,'#1a0f2e',.5)});fs(c,'M196 398C170 400 150 420 128 446C160 452 190 440 200 414C214 440 240 452 270 446C254 420 226 398 196 398Z',m,3,dk(m,.65))}
 if(k.hat=='kepka'){fs(c,'M40 118C40 50 130 8 214 14C300 20 340 76 318 128C240 104 130 96 40 118Z',grad(c,50,20,310,130,'#6c6458','#3d3730'),3.2,'#1d1915');clip(c,'M40 118C40 50 130 8 214 14C300 20 340 76 318 128C240 104 130 96 40 118Z',()=>{for(let i=-10;i<24;i++){line(c,[[i*20,0],[i*20+40,150]],1.6,'rgba(255,240,210,.14)');line(c,[[i*20+50,0],[i*20-40,150]],1.6,'rgba(0,0,0,.2)')}});fs(c,'M40 118C10 124 -8 140 -4 152C40 146 120 128 206 128C150 100 90 104 40 118Z','#4a433a',3.2,'#1d1915');el(c,206,16,9,5,'#5d564b',2,'#1d1915')}
 if(k.hat=='beanie'){fs(c,'M44 128C36 50 110 2 190 4C276 6 326 60 314 146Z',grad(c,50,0,310,140,lt(k.hatc,.15),k.hatc,dk(k.hatc,.35)),3.2,dk(k.hatc,.7));for(let i=0;i<9;i++)fs(c,`M${64+i*30} 120C${70+i*28} 70 ${120+i*16} 30 ${160+i*8} 8`,null,2,al(dk(k.hatc,.6),.5));fs(c,'M38 122C120 92 240 100 322 140C326 156 324 172 318 182C240 144 120 138 44 164C38 150 36 136 38 122Z',lt(k.hatc,.12),3.2,dk(k.hatc,.7))}
 if(k.hat=='cap'){fs(c,'M46 122C42 46 120 6 198 10C282 14 326 70 312 144C230 112 120 104 46 122Z',grad(c,50,10,310,140,lt(k.hatc,.2),k.hatc,dk(k.hatc,.35)),3.2,dk(k.hatc,.7));fs(c,'M180 10C120 40 100 80 96 112M190 10C250 40 270 90 268 124',null,2,al(dk(k.hatc,.6),.6));fs(c,'M46 122C4 122 -34 140 -36 156C20 160 110 134 206 134C160 110 100 106 46 122Z',dk(k.hatc,.18),3.2,dk(k.hatc,.7));K.text(c,k.hatt||'',120,88,34,'#fff',{w:''})}
 if(k.hat=='med'){fs(c,'M46 134C40 60 90 8 190 8C290 8 330 70 316 150C230 116 120 116 46 134Z',grad(c,50,10,310,140,'#dff5f2','#8fcfc6'),3,'#2f5e59');fs(c,'M46 134C120 110 230 110 316 150L314 168C230 132 120 134 48 156Z','#a9ddd5',3,'#2f5e59')}
 if(o.phones){fs(c,'M70 90C110 -10 280 -14 300 230',null,17,'#20202c');fs(c,'M70 90C110 -10 280 -14 300 230',null,9,'#ff6a8a');fs(c,'M234 236C236 210 280 206 290 236C300 276 290 306 268 312C244 316 232 270 234 236Z','#ff6a8a',3.5,'#20202c');fs(c,'M230 244C232 224 258 222 264 244C268 276 262 296 248 300C234 300 228 270 230 244Z','#2b2b3a',3,'#20202c')}
 if(o.wires){for(let i=0;i<5;i++){const x=70+i*50,y=60+Math.abs(i-2)*14;fs(c,`M${x} ${y}C${x+20} ${y-120} ${x+120} ${y-190} ${x+240} ${y-260}`,null,5,['#ff5d5d','#ffd24d','#5dc9ff','#7dff9a','#d58cff'][i]);el(c,x,y,13,13,'#dfe6f2',3,'#30384a');el(c,x,y,5,5,(Math.floor(T*4+i)%2)?'#7dff9a':'#ff5d5d')}}
 if(o.bandage){fs(c,'M40 126C120 92 240 98 326 140L322 184C240 140 120 136 44 168Z','#f7f3ea',3,'#8a8172');fs(c,'M60 128L74 156M120 112L132 142M190 110L196 142M260 122L262 156',null,2,'#cfc6b4');soft(c,110,130,16,10,'#e0484a',.75)}
}
function head(c,k,o,T){const L=k.len??1;const sway=o.sway||0;const ck=k.id;
 const hs=HAIR[k.style];
 if(hs&&hs.back&&!(k.style=='long'||k.style=='bob')){c.save();c.transform(1,0,-sway*.5,1,sway*60,0);put(c,cached(ck+'hb',-60,-60,520,600,Q,g=>hs.back(g,k)));c.restore()}
 const f=cached(ck+'f',0,60,320,400,Q,g=>faceBase(g,k)),op=(o.open||0)*(o.grit?0:1);
 // челюсть опускается, когда рот открыт
 const cut=230+84*L,st=1+op*.10;c.drawImage(f.v,0,0,320*Q,(cut-60)*Q,0,60,320,cut-60);c.drawImage(f.v,0,(cut-60)*Q,320*Q,(400-cut+60)*Q,0,cut-.4,320,(400-cut+60)*st);
 if(o.redface){c.save();c.globalAlpha=o.redface;clip(c,faceD(k),()=>{c.fillStyle='rgba(235,60,50,.4)';c.fillRect(0,60,320,400)});c.restore()}
 const ex=o.yaw||0;const e=o;
 if(!k.shades){eye(c,k,80+ex,240,18,-1,e,T);eye(c,k,171+ex*1.2,239,25,1,e.eyeR?{...e,eye:e.eyeR}:e,T)}
 mouth(c,k,118+ex,230+111*L,e);
 if(hs)put(c,cached(ck+'hf',-60,-60,520,560,Q,g=>hs.front(g,k)));
 if(!k.nobrow){brow(c,k,82+ex,204,23,-1,e);brow(c,k,173+ex*1.2,205,36,1,e)}
 extras(c,k,o,T);
 if(o.foam)at(c,102,286,0,1,()=>{for(const[x,y,r]of[[0,0,9],[9,-4,8],[-7,-5,7],[3,-10,7]])el(c,x,y,r,r,'#fffaf0',1.6,'#b79f86')});
 if(o.tear){for(const[x,q]of[[70,0],[184,.45]]){const z=(T*.7+q)%1;c.save();c.globalAlpha=1-z*z;fs(c,`M${x} ${262+z*95}C${x+7} ${272+z*95} ${x+6} ${282+z*95} ${x} ${282+z*95}C${x-6} ${282+z*95} ${x-7} ${272+z*95} ${x} ${262+z*95}Z`,'#a9e2ff',1.8,'#3d8fc4');c.restore()}soft(c,80,256,20,7,'#bfeaff',.8);soft(c,172,256,26,7,'#bfeaff',.8)}
 if(o.sweat){for(const[x,y,q]of[[232,150,0],[60,160,.5]]){const z=(T*.9+q)%1;c.save();c.globalAlpha=1-z;fs(c,`M${x} ${y+z*60}c8 12 8 22 0 22c-8 0 -8 -10 0 -22Z`,'#b5e6ff',1.8,'#3d8fc4');c.restore()}}
 if(o.anger){at(c,232,120,Math.sin(T*9)*.1,1+Math.sin(T*9)*.12,()=>fs(c,'M-22 -8C-8 -8 -8 -8 -8 -22M22 -8C8 -8 8 -8 8 -22M-22 8C-8 8 -8 8 -8 22M22 8C8 8 8 8 8 22',null,6,'#e8283c'))}
}
module.exports={head,faceD,HAIR,strands};
