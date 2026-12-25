// Character rig: every character is drawn from vectors, feet at (0,0), about 600 units tall.
const {Path2D}=require('@napi-rs/canvas');
const O='#0d0b14',TAU=Math.PI*2;
const cache=new Map();const P=d=>{let p=cache.get(d);if(!p){p=new Path2D(d);if(cache.size<4000)cache.set(d,p)}return p};
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,k)=>a+(b-a)*k;
const seg=(t,a,b)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k)};
const pop=(t,a,d=.45)=>{const k=clamp((t-a)/d);return k<=0?0:k>=1?1:1+Math.pow(2,-9*k)*Math.sin((k*10-.75)*TAU/3)*1};
const rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
function fs(c,d,fill,lw=7,st=O){const p=typeof d=='string'?P(d):d;if(fill){c.fillStyle=fill;c.fill(p)}if(lw){c.strokeStyle=st;c.lineWidth=lw;c.lineJoin=c.lineCap='round';c.stroke(p)}}
function el(c,x,y,rx,ry,fill,lw=0,st=O,r=0){c.beginPath();c.ellipse(x,y,Math.abs(rx),Math.abs(ry),r,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(lw){c.strokeStyle=st;c.lineWidth=lw;c.stroke()}}
function line(c,pts,w,col){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.lineWidth=w;c.strokeStyle=col;c.lineCap=c.lineJoin='round';c.stroke()}
function clip(c,d,fn){c.save();c.clip(typeof d=='string'?P(d):d);fn();c.restore()}
function heart(c,x,y,s,col='#e8304f',lw=6,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);fs(c,'M0 34C-46 4 -36 -34 -14 -32C-4 -31 0 -22 0 -18C0 -22 4 -31 14 -32C36 -34 46 4 0 34Z',col,lw?lw/s:0);c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(-16,-16,6,9,.6,0,TAU);c.fill();c.restore()}
function shade(h,k){const n=parseInt(h.slice(1),16);return '#'+[16,8,0].map(b=>Math.round(clamp(((n>>b)&255)*k,0,255)).toString(16).padStart(2,'0')).join('')}

const LOOKS={
 nekro:{skin:'#fde6d8',hair:'#17141f',hi:'#3a354a',cream:'#ece5d5',iris:'#8a4b22',style:'nekro',body:'puffer',col:'#24222e',pants:'#34313f',shoe:'#e9e6ee',mark:1},
 maya:{skin:'#f3c9a5',hair:'#7a4024',hi:'#a35f38',iris:'#3d7a4e',style:'wavy',body:'cardigan',col:'#3f9170',tee:'#fff2d8',pants:'#3e5486',shoe:'#e06a4f',glasses:1,freckles:1},
 mom:{skin:'#fbdcca',hair:'#1d1925',hi:'#403a52',cream:'#ece5d5',iris:'#8a4b22',style:'bun',body:'apron',col:'#a83a56',apron:'#f6e7c8',pants:'#4a4560',shoe:'#e9a5b4',lash:1},
 chloe:{skin:'#fbdac4',hair:'#eab54a',hi:'#ffd985',iris:'#3a7fc0',style:'pony',body:'sweater',col:'#f07f5a',pants:'#4d6ca8',shoe:'#fff',lash:1},
 aisha:{skin:'#8e5a3c',hair:'#241612',hi:'#4a2f26',iris:'#4a2a16',style:'puffs',body:'hoodie',col:'#48b8a4',pants:'#2f3558',shoe:'#ffd25e',lash:1},
 jin:{skin:'#f8dcbd',hair:'#231f33',hi:'#4b4468',iris:'#4a3020',style:'bob',body:'sweater',col:'#a78be0',pants:'#2c2f52',shoe:'#e8566e',lash:1},
 priya:{skin:'#c08457',hair:'#2a1720',hi:'#5b3040',iris:'#5a3216',style:'braid',body:'overalls',col:'#ffd35c',pants:'#3f66a5',shoe:'#fff',lash:1},
 zoe:{skin:'#fde0cf',hair:'#d2502e',hi:'#f28255',iris:'#3c9a72',style:'buns',body:'stripes',col:'#f4f0ff',col2:'#5866c9',pants:'#39344f',shoe:'#59c2d8',freckles:1,lash:1},
 tom:{skin:'#eab994',hair:'#54361f',hi:'#7d5535',iris:'#54361f',style:'short',body:'hoodie',col:'#5b7fd0',pants:'#3a3a4c',shoe:'#eee'},
 leo:{skin:'#7b4c33',hair:'#1b1413',hi:'#3a2b28',iris:'#3a2010',style:'short',body:'tee',col:'#e9b03c',pants:'#40506e',shoe:'#eee'}};
const GIRLS=['chloe','aisha','jin','priya','zoe'];

function wavyBlob(c,cx,cy,r,n,col,lw=7){c.beginPath();for(let i=0;i<=n;i++){const a=i/n*TAU,a0=(i-.5)/n*TAU;if(!i)c.moveTo(cx+r*Math.cos(a),cy+r*Math.sin(a));else c.quadraticCurveTo(cx+r*1.28*Math.cos(a0),cy+r*1.28*Math.sin(a0),cx+r*Math.cos(a),cy+r*Math.sin(a))}c.closePath();c.fillStyle=col;c.fill();c.strokeStyle=O;c.lineWidth=lw;c.stroke()}

function hairBack(c,k,sw,f){const h=k.hair;
 switch(k.style){
 case'nekro':fs(c,'M-92 -30C-108 40 -98 78 -84 92C-60 70 60 70 84 92C98 78 108 40 92 -30Z',h);break;
 case'wavy':c.save();c.transform(1,0,sw*.25,1,0,0);fs(c,'M-92 -30C-122 20 -100 50 -116 88C-126 120 -108 150 -78 146C-40 156 40 156 78 146C108 150 126 120 116 88C100 50 122 20 92 -30Z',h);fs(c,'M-96 60C-88 90 -100 110 -92 130M94 60C86 90 100 110 92 130',null,5,k.hi);c.restore();break;
 case'bob':fs(c,'M-96 -30C-112 40 -108 84 -98 96C-60 104 60 104 98 96C108 84 112 40 96 -30Z',h);break;
 case'pony':c.save();c.translate(f>=0?-66:66,-66);c.rotate((f>=0?1:-1)*(.25+sw*1.1));if(f<0)c.scale(-1,1);fs(c,'M10 -14C-60 -50 -110 -6 -96 60C-90 100 -100 120 -118 134C-70 140 -40 110 -36 60C-34 30 -10 20 14 18Z',h);fs(c,'M-70 -6C-80 30 -66 70 -78 104',null,5,k.hi);el(c,0,0,16,20,'#e8566e',6);c.restore();break;
 case'puffs':wavyBlob(c,-84,-84+sw*8,46,9,h);wavyBlob(c,84,-84-sw*8,46,9,h);break;
 case'buns':for(const s of[-1,1]){el(c,s*64,-104,34,32,h,7);fs(c,s<0?'M-78 -112C-70 -124 -54 -122 -50 -108':'M50 -112C58 -124 74 -122 78 -108',null,5,k.hi)}break;
 case'braid':break;
 case'bun':el(c,14+sw*6,-128,46,38,h,7);fs(c,'M-14 -136C0 -154 34 -152 44 -134M-4 -118C10 -128 30 -126 40 -114',null,5,k.hi);fs(c,'M-92 -30C-104 30 -96 60 -88 70L88 70C96 60 104 30 92 -30Z',h);break;
 }}
function hairFront(c,k,sw,f){const h=k.hair;c.save();c.translate(f*7,0);
 switch(k.style){
 case'nekro':for(const s of[-1,1]){c.save();c.scale(s,1);
   fs(c,'M0 -82C44 -76 78 -28 76 60C92 40 98 -10 84 -52C66 -92 20 -98 0 -92Z',k.cream,5);fs(c,'M14 -74C52 -58 78 -20 78 26',null,4,'#b9ae97');
   c.save();c.transform(1,0,-sw*.12*s,1,0,0);fs(c,'M-3 -108C26 -128 84 -122 104 -66C114 -30 112 24 100 88C92 84 88 66 86 50C92 0 74 -52 0 -84Z',h);fs(c,'M30 -106C64 -104 88 -78 94 -40M44 -90C70 -82 84 -58 90 -20',null,5,k.hi);c.restore();c.restore()}break;
 case'wavy':fs(c,'M-92 34C-112 -60 -70 -122 6 -120C82 -120 112 -58 94 40C82 6 78 -18 60 -44C20 -30 -20 -40 -34 -62C-46 -36 -78 -16 -92 34Z',h);fs(c,'M-70 -56C-50 -96 -10 -106 20 -102M44 -96C70 -84 82 -60 86 -36',null,5,k.hi);
   c.save();c.translate(66,-54);c.rotate(.4);fs(c,'M0 -20L6 -6L20 -5L9 5L13 19L0 11L-13 19L-9 5L-20 -5L-6 -6Z','#ffd35c',5);c.restore();break;
 case'bob':fs(c,'M-94 60C-116 -60 -80 -122 0 -122C80 -122 116 -60 94 60C84 40 80 10 78 -18C40 -30 -40 -30 -78 -18C-80 10 -84 40 -94 60Z',h);fs(c,'M-60 -82C-30 -100 20 -102 54 -86M-28 -28V-60M22 -28V-56',null,5,k.hi);break;
 case'pony':fs(c,'M-90 20C-108 -70 -66 -122 0 -122C66 -122 108 -70 90 20C82 -20 66 -46 40 -62C10 -36 -50 -30 -74 -36C-84 -20 -88 0 -90 20Z',h);fs(c,'M-56 -80C-30 -104 20 -104 50 -88',null,5,k.hi);break;
 case'puffs':fs(c,'M-90 10C-104 -76 -60 -118 0 -118C60 -118 104 -76 90 10C80 -34 46 -58 0 -58C-46 -58 -80 -34 -90 10Z',h);fs(c,'M0 -116V-60M-50 -84C-40 -94 -28 -98 -18 -100',null,5,k.hi);break;
 case'buns':fs(c,'M-90 24C-108 -70 -66 -120 0 -120C66 -120 108 -70 90 24C84 -10 74 -30 62 -42L46 -22L26 -46L4 -22L-20 -46L-42 -22L-62 -42C-74 -30 -84 -10 -90 24Z',h);fs(c,'M-50 -86C-24 -104 24 -104 50 -86',null,5,k.hi);break;
 case'braid':fs(c,'M-92 40C-110 -70 -66 -120 0 -120C66 -120 110 -70 92 40C88 -10 60 -60 0 -84C-60 -60 -88 -10 -92 40Z',h);fs(c,'M-44 -88C-64 -72 -76 -50 -82 -20M44 -88C64 -72 76 -50 82 -20',null,5,k.hi);break;
 case'bun':fs(c,'M-92 40C-112 -64 -70 -122 0 -122C70 -122 112 -64 92 40C86 -8 66 -40 34 -66C0 -34 -56 -34 -76 -16C-86 0 -88 20 -92 40Z',h);fs(c,'M34 -66C60 -96 40 -116 10 -121C24 -100 20 -84 6 -58Z',k.cream,5);break;
 case'short':fs(c,'M-88 6C-108 -80 -60 -132 6 -124C70 -132 108 -78 88 6C82 -20 76 -36 62 -48C30 -34 0 -60 -24 -46C-44 -56 -70 -44 -76 -30Z',h);fs(c,'M-50 -88C-20 -108 24 -106 52 -88',null,5,k.hi);break;}
 c.restore()}

const FACE='M-80 -24C-86 44 -56 92 0 102C56 92 86 44 80 -24C80 -100 -80 -100 -80 -24Z';
function eye(c,k,x,y,side,e,T){const kind=e.eye||'open';if(kind=='none')return;const lk=e.look||[0,0];c.save();c.translate(x,y);
 let b=1;if(!['closed','happy','hearts'].includes(kind)){const s=e.seed||1,p=(T*.31+s*.37)%1;b=p<.03?Math.abs(p-.015)/.015:1}
 if(kind=='closed'){fs(c,'M-20 4C-10 14 10 14 20 4',null,7)}
 else if(kind=='happy'){fs(c,'M-20 8C-12 -10 12 -10 20 8',null,7)}
 else if(kind=='hearts'){const z=.8+.09*Math.sin(T*9);heart(c,0,2,z,'#ee2b52',5)}
 else{const R=kind=='wide'?1.16:1,q=(kind=='half'?.62:1)*b;c.scale(1,Math.max(.08,q));const ep=new Path2D();ep.ellipse(0,0,20*R,25*R,0,0,TAU);
  c.fillStyle='#fff';c.fill(ep);c.save();c.clip(ep);const ix=lk[0]*8,iy=lk[1]*9,r=kind=='wide'?11:15.5;
  if(e.glow){el(c,ix,iy,r+3,r+4,'#ff3f8e');c.strokeStyle='#ffd1ea';c.lineWidth=3;c.beginPath();for(let i=0;i<34;i++){const a=i*.42-T*5,rr=i*.46;c.lineTo(ix+Math.cos(a)*rr,iy+Math.sin(a)*rr)}c.stroke();el(c,ix-5,iy-7,4.5,5.5,'#fff')}
  else{el(c,ix,iy,r,r+2,k.iris,4,'#1a0f0a');el(c,ix,iy+1,r*.5,r*.55,'#120b0a');el(c,ix-5,iy-7,5.5,6.5,'#fff');el(c,ix+6,iy+7,2.6,2.8,'rgba(255,255,255,.8)')}
  c.restore();
  c.strokeStyle=O;c.lineCap='round';c.lineWidth=7.5;c.beginPath();c.ellipse(0,0,20*R,25*R,0,Math.PI*1.06,Math.PI*1.94);c.stroke();c.lineWidth=2.6;c.beginPath();c.ellipse(0,0,20*R,25*R,0,0,TAU);c.stroke();
  if(k.lash)fs(c,side<0?'M-18 -13L-28 -20M-12 -20L-19 -29':'M18 -13L28 -20M12 -20L19 -29',null,5)}
 c.restore()}
function mouth(c,x,y,open,sm,k){c.save();c.translate(x,y);
 if(open<.1){const q=sm*13;fs(c,`M-22 ${-q*.55}C-10 ${q*.85} 10 ${q*.85} 22 ${-q*.55}`,null,6.5)}
 else{const w=19+open*5+Math.max(0,sm)*5,h=8+open*27,t=-sm*5;const d=`M${-w} ${t}C${-w*.5} ${-2+sm*3} ${w*.5} ${-2+sm*3} ${w} ${t}C${w*.95} ${h*.9} ${w*.4} ${h} 0 ${h}C${-w*.4} ${h} ${-w*.95} ${h*.9} ${-w} ${t}Z`;const p=new Path2D(d);
  c.fillStyle='#7a1a2c';c.fill(p);c.save();c.clip(p);el(c,0,h*1.02,w*.62,h*.42,'#ef6b78');c.fillStyle='#fff';c.fillRect(-w,-9,w*2,9+Math.min(7,h*.22));c.restore();c.lineWidth=6;c.strokeStyle=O;c.lineJoin='round';c.stroke(p)}
 c.restore()}

function shadesOn(c,x=0,y=8,s=1,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);fs(c,'M-86 -14L-62 -14M62 -14L86 -14M-10 -10C-4 -16 4 -16 10 -10',null,8);for(const q of[-1,1]){c.save();c.scale(q,1);fs(c,'M8 -20L68 -20C70 16 58 30 38 30C18 30 8 14 8 -20Z','#16141f',6);fs(c,'M20 -10L34 -10L22 12Z','rgba(255,255,255,.35)',0);c.restore()}c.restore()}
function bucket(c,x,y,s,rot){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);fs(c,'M-84 -128L84 -128L112 92C60 112 -60 112 -112 92Z','#9fb4c6',8);clip(c,'M-84 -128L84 -128L112 92C60 112 -60 112 -112 92Z',()=>{c.fillStyle='rgba(20,30,60,.18)';c.fillRect(34,-140,90,260);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(-72,-120,18,220)});fs(c,'M-108 62C-60 82 60 82 108 62M-90 -88C-50 -76 50 -76 90 -88',null,6);fs(c,'M-110 70C-140 170 140 170 110 70',null,7,'#56616f');c.restore()}

function head(c,k,o,T){const f=o.f||0,dx=f*21,sw=o.sway||0,e=o;
 if(o.back){c.save();hairBack(c,k,sw,f);fs(c,'M-88 20C-108 -80 -64 -122 0 -122C64 -122 108 -80 88 20C80 90 40 100 0 100C-40 100 -80 90 -88 20Z',k.hair);fs(c,'M-50 -84C-24 -104 24 -104 50 -84M-40 20C-34 50 -36 70 -40 84M36 14C34 50 38 66 40 84',null,5,k.hi);if(k.style=='braid'){for(let i=0;i<4;i++)el(c,0,70+i*30,20-i*2,20,k.hair,6)}c.restore();return}
 hairBack(c,k,sw,f);
 for(const s of[-1,1]){const w=1-s*f*.35;if(w>.75){el(c,s*82,14,13*w,20,k.skin,6)}}
 if(k.mark){c.strokeStyle=O;c.lineWidth=7;c.beginPath();c.arc(-88,42,8,0,TAU);c.stroke();c.strokeStyle='#cfd4de';c.lineWidth=3.5;c.stroke()}
 fs(c,FACE,k.skin);
 clip(c,FACE,()=>{c.fillStyle='rgba(190,70,60,.16)';c.beginPath();c.moveTo(90,-110);c.lineTo(58+f*10,-30);c.quadraticCurveTo(66+f*10,50,10,110);c.lineTo(100,110);c.fill();
  if(!(k.style=='nekro'))  {c.fillStyle='rgba(110,30,50,.16)';c.fillRect(-90,-110,180,72)}
  const bl=(e.blush??.35);c.globalAlpha=clamp(bl);el(c,-52+dx,46,19,11,'#f2808a');el(c,52+dx,46,19,11,'#f2808a');c.globalAlpha=1;
  if(k.freckles){c.fillStyle=shade(k.skin,.72);for(const [a,b] of[[-54,36],[-44,42],[-60,45],[46,36],[56,42],[44,46]]){c.beginPath();c.arc(a+dx,b,2.6,0,TAU);c.fill()}}});
 if(k.mark)fs(c,`M${-61+dx} 40l15 15M${-46+dx} 40l-15 15`,null,5.5,'#d62842');
 const wL=1-Math.max(0,-f)*.22,wR=1-Math.max(0,f)*.22;
 const ey=6;
 if(e.glow){const g=c.createRadialGradient(dx,ey,5,dx,ey,150);g.addColorStop(0,`rgba(255,80,170,${.38*e.glow})`);g.addColorStop(1,'rgba(255,80,170,0)');c.fillStyle=g;c.fillRect(-170,-150,340,320)}
 c.save();c.translate(-37+dx,ey);c.scale(wL,1);eye(c,k,0,0,-1,e,T);c.restore();c.save();c.translate(37+dx,ey);c.scale(wR,1);eye(c,k,0,0,1,e,T);c.restore();
 if(k.glasses){c.strokeStyle='#5a2c1a';c.lineWidth=5.5;for(const[s,w] of[[-1,wL],[1,wR]]){c.beginPath();c.ellipse(s*38+dx,ey+1,31*w,31,0,0,TAU);c.fillStyle='rgba(220,240,255,.13)';c.fill();c.stroke();c.save();c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=4;c.beginPath();c.ellipse(s*38+dx,ey+1,23*w,23,0,3.5,4.1);c.stroke();c.restore()}c.beginPath();c.moveTo(-8+dx,ey-2);c.quadraticCurveTo(dx,ey-9,8+dx,ey-2);c.stroke()}
 fs(c,`M${2+dx*1.35} 24L${(f<0?-5:9)+dx*1.35} 42L${dx*1.35} 43`,null,4.5);
 mouth(c,dx*1.15,64,o.open||0,o.smile??.6,k);
 hairFront(c,k,sw,f);
 const br=e.brow||[0,0];for(const s of[-1,1]){c.save();c.translate(s*37+dx,-38-br[1]*13);c.rotate(s*br[0]*.4);fs(c,'M-19 4C-8 -4 10 -4 19 2',null,k.lash||k.glasses?7:9.5,k.style=='nekro'?O:shade(k.hair,.7));c.restore()}
 if(o.shades!=null)shadesOn(c,dx*1.05,6+o.shades*1,1,(o.shadeRot||0));
 if(o.tear){el(c,-52+dx,34+o.tear*44,7,10,'#9fdcff',4,'#4b9fd0')}
 if(o.sweat){c.save();c.translate(86,-50+((T*60)%30));fs(c,'M0 -16C12 2 10 14 0 14C-10 14 -12 2 0 -16Z','#a6e0ff',4,'#3f8cbf');c.restore()}
 if(o.hood){fs(c,'M-112 104C-140 -60 -80 -150 0 -150C80 -150 140 -60 112 104C92 96 82 84 78 70C104 -50 60 -104 0 -104C-60 -104 -104 -50 -78 70C-82 84 -92 96 -112 104Z','#4b4668',8);fs(c,'M-96 -20C-96 -90 -50 -126 0 -126C50 -126 96 -90 96 -20',null,4,'#6a6490')}
 if(o.bucket!=null)bucket(c,0,o.bucket,1,o.bucketRot||0);}

function ik(sx,sy,hx,hy,a,b,dir){let dx=hx-sx,dy=hy-sy,d=Math.hypot(dx,dy)||1;const m=a+b-.5;if(d>m){hx=sx+dx/d*m;hy=sy+dy/d*m;d=m}const q=Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1)),g=Math.atan2(hy-sy,hx-sx)+q*dir;return[[sx,sy],[sx+Math.cos(g)*a,sy+Math.sin(g)*a],[hx,hy]]}
function arm(c,k,s,h,bend,W){const sx=s*(W-14),sy=-312;const pf=k.body=='puffer',w=pf?44:32;let pts=ik(sx,sy,h[0],h[1],76,74,1);{const p2=ik(sx,sy,h[0],h[1],76,74,-1);if(p2[1][0]*s>pts[1][0]*s)pts=p2}
 const [A,B,C]=pts,wr=[lerp(B[0],C[0],.8),lerp(B[1],C[1],.8)];
 line(c,[B,C],24+12,O);line(c,[B,C],24,k.skin);
 const short=k.body=='tee'||k.body=='overalls';if(short){line(c,[A,B],24+12,O);line(c,[A,B],24,k.skin)}
 const sl=short?[A,[lerp(A[0],B[0],.55),lerp(A[1],B[1],.55)]]:[A,B,wr];
 line(c,sl,w+13,O);line(c,sl,w,k.col);
 if(pf){c.save();for(const[p,q] of[[A,B],[B,wr]])for(const u of[.35,.8]){const x=lerp(p[0],q[0],u),y=lerp(p[1],q[1],u),n=Math.atan2(q[1]-p[1],q[0]-p[0])+Math.PI/2;line(c,[[x-Math.cos(n)*19,y-Math.sin(n)*19],[x+Math.cos(n)*19,y+Math.sin(n)*19]],4,O)}c.restore()}
 el(c,C[0],C[1],17,17,k.skin,6);const an=Math.atan2(C[1]-B[1],C[0]-B[0]);el(c,C[0]+Math.cos(an-1.2*s)*13,C[1]+Math.sin(an-1.2*s)*13,8,6,k.skin,4.5,O,an);el(c,C[0]+Math.cos(an-1.2*s)*8,C[1]+Math.sin(an-1.2*s)*8,7,7,k.skin)}
function leg(c,k,s,ft,W){const p=ik(s*27,-175,ft[0],ft[1]-22,78,76,ft[2]??-s);line(c,p,38+13,O);line(c,p,38,k.pants);
 c.save();c.translate(p[2][0],p[2][1]+10);c.rotate(ft[3]||0);const d=ft[4]??s;c.scale(d<0?-1:1,1);fs(c,'M-20 12C-24 -14 -8 -20 8 -14C30 -8 44 0 42 12Z',k.shoe,6);c.restore()}

function torso(c,k,W,T){
 if(k.body=='puffer'){const d='M-72 -334C-94 -320 -96 -270 -88 -236C-94 -214 -92 -180 -82 -160C-40 -146 40 -146 82 -160C92 -180 94 -214 88 -236C96 -270 94 -320 72 -334Z';fs(c,d,k.col);
  clip(c,d,()=>{for(let i=0;i<4;i++){const y=-300+i*42;for(const s of[-1,1]){c.save();c.scale(s,1);fs(c,`M8 ${y}C30 ${y-6} 62 ${y-4} 80 ${y+16}C62 ${y+8} 34 ${y+9} 8 ${y+10}Z`,'#ece5d5',0);fs(c,`M4 ${y+24}Q40 ${y+30} 96 ${y+22}`,null,5);fs(c,`M12 ${y+31}Q40 ${y+36} 90 ${y+29}`,null,3,'#3a354a');c.restore()}}
   c.fillStyle='rgba(0,0,10,.25)';c.fillRect(56,-340,60,200)});
  line(c,[[0,-330],[0,-152]],11,O);line(c,[[0,-330],[0,-152]],4,'#b9bfca');fs(c,d,null,7);
  fs(c,'M-62 -352C-74 -330 -66 -304 -50 -300C-20 -290 20 -290 50 -300C66 -304 74 -330 62 -352Z','#1d1a26',7);fs(c,'M-46 -318C-18 -308 18 -308 46 -318',null,4,'#3a354a');
  c.save();const chain='M-54 -306C-50 -268 -30 -240 -4 -228',c2='M54 -306C50 -268 30 -240 4 -228';for(const q of[chain,c2]){fs(c,q,null,14);fs(c,q,null,8.5,'#6f7484');c.setLineDash([7,4]);c.lineCap='butt';c.lineWidth=8.5;c.strokeStyle='#e6e9f0';c.stroke(P(q));c.setLineDash([])}
  c.translate(0,-236);c.rotate(Math.sin(T*2.2)*.05);c.scale(.125,.125);c.translate(-650,-630);const poly=(q,fl,lw)=>{c.beginPath();q.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();if(lw){c.lineWidth=lw;c.strokeStyle=O;c.lineJoin='round';c.stroke()}c.fillStyle=fl;c.fill()};
  poly([[650,630],[832,752],[806,1006],[701,1086],[580,1016],[500,797]],'#d62842',88);const N=[[568,690],[725,888],[703,728],[744,722],[784,1026],[617,820],[637,977],[598,985]];poly(N,'#f1f4f9',34);c.restore();return}
 const d='M-54 -330C-70 -322 -72 -290 -66 -250L-64 -160C-30 -148 30 -148 64 -160L66 -250C72 -290 70 -322 54 -330C30 -340 -30 -340 -54 -330Z';
 fs(c,'M-16 -356L16 -356L18 -326L-18 -326Z',shade(k.skin,.86),6);
 fs(c,d,k.body=='overalls'?k.col:k.col);
 clip(c,d,()=>{
  if(k.body=='stripes'){c.fillStyle=k.col2;for(let y=-318;y<-150;y+=34)c.fillRect(-90,y,180,15)}
  if(k.body=='cardigan'){fs(c,'M-22 -345L22 -345L30 -140L-30 -140Z',k.tee,6);fs(c,'M-6 -262C-20 -276 -14 -290 0 -284C14 -290 20 -276 6 -262L0 -256Z','#f08a5d',0);for(const y of[-250,-215,-180])el(c,40,y,4.5,4.5,'#fff2d8',3)}
  if(k.body=='overalls'){fs(c,'M-36 -262L36 -262L40 -205L80 -205L80 -140L-80 -140L-80 -205L-40 -205Z',k.pants,6);line(c,[[-34,-262],[-44,-336]],20,O);line(c,[[34,-262],[44,-336]],20,O);line(c,[[-34,-262],[-44,-336]],10,k.pants);line(c,[[34,-262],[44,-336]],10,k.pants);el(c,-34,-256,6,6,'#ffd35c',3);el(c,34,-256,6,6,'#ffd35c',3);fs(c,'M-18 -236H18V-206H-18Z',shade(k.pants,1.15),4)}
  if(k.body=='hoodie'){fs(c,'M-34 -205L34 -205L46 -165L-46 -165Z',shade(k.col,.88),5);line(c,[[-12,-320],[-14,-275]],5,'#fff');line(c,[[12,-320],[14,-280]],5,'#fff')}
  if(k.body=='sweater'){for(let x=-60;x<=60;x+=15)line(c,[[x,-164],[x,-150]],4,shade(k.col,.75));heart(c,0,-248,.72,'#fff',0)}
  if(k.body=='apron'){fs(c,'M-36 -300L36 -300L42 -240L74 -230L74 -130L-74 -130L-74 -230L-42 -240Z',k.apron,6);line(c,[[-34,-300],[-26,-340]],8,k.apron);line(c,[[34,-300],[26,-340]],8,k.apron);heart(c,0,-262,.6,'#e8566e',4);fs(c,'M-34 -214H34V-180C10 -170 -10 -170 -34 -180Z',shade(k.apron,.93),5)}
  if(k.fan)  {fs(c,'M-26 -292L26 -292L26 -240L-26 -240Z','#d62842',5);fs(c,'M-14 -250V-282L14 -250V-282',null,8,'#fff')}
  c.fillStyle='rgba(30,10,50,.16)';c.beginPath();c.moveTo(44,-345);c.quadraticCurveTo(26,-240,40,-140);c.lineTo(90,-140);c.lineTo(90,-345);c.fill()});
 fs(c,d,null,7);if(k.body=='hoodie')fs(c,'M-44 -334C-50 -310 -20 -300 0 -300C20 -300 50 -310 44 -334C24 -322 -24 -322 -44 -334Z',shade(k.col,.85),6)}

/* o: x,y,s,f(turn -1..1),look,eye,brow,smile,open,la/ra hand targets,armsUp(front),walk/run phase,lean,tilt,hop,noLegs,back,flip */
function person(c,name,o,T){const k=o.look2?{...LOOKS[name],...o.look2}:LOOKS[name];const s=o.s||1;c.save();
 const run=o.run!=null,walk=o.walk!=null,ph=run?o.run:walk?o.walk:0,dir=o.dir||1,seed=o.seed??name.length*3.7+name.charCodeAt(1);
 const hop=(o.hop||0)+(run?Math.abs(Math.sin(ph))*26:walk?Math.abs(Math.sin(ph))*9:0);
 if(!o.noShadow&&!o.noLegs)el(c,o.x,o.y+4,96*s*(1-hop/300),17*s,'rgba(15,8,40,.28)');
 c.translate(o.x,o.y);c.scale(s,s);
 let lf,rf;if(run){const A=78;lf=[-6+Math.sin(ph)*A*dir,-Math.max(0,Math.cos(ph))*62,-dir,Math.max(0,-Math.sin(ph))*.7*dir,dir];rf=[6-Math.sin(ph)*A*dir,-Math.max(0,-Math.cos(ph))*62,-dir,Math.max(0,Math.sin(ph))*.7*dir,dir]}
 else if(walk){const A=44;lf=[-8+Math.sin(ph)*A*dir,-Math.max(0,Math.cos(ph))*22,-dir,0,dir];rf=[8-Math.sin(ph)*A*dir,-Math.max(0,-Math.cos(ph))*22,-dir,0,dir]}
 else{lf=[-32,0];rf=[32,0]}
 const br=Math.sin(T*2.3+seed)*2.2;
 if(!o.noLegs){c.save();c.translate(0,-(run?hop*.6:0)-(o.hop||0));if(run||walk){leg(c,k,1,rf);leg(c,k,-1,lf)}else{leg(c,k,-1,o.lf||lf);leg(c,k,1,o.rf||rf)}c.restore()}
 c.translate(0,-hop+(o.sit||0));c.translate(0,-160);c.rotate((o.lean||0)+(run?.16*dir:walk?.03*dir:0));c.translate(0,160);
 const W=k.body=='puffer'?80:66;
 const sw=run||walk?Math.sin(ph)*(run?70:34)*dir:0;
 const la=o.la||(run?[-60-sw*.9,-245-Math.abs(sw)*.3]:[-W-14-sw,-192]),ra=o.ra||(run?[60+sw*.9,-245-Math.abs(sw)*.3]:[W+14+sw,-192]);
 const hd=()=>{c.save();c.translate(0,-352+br);c.rotate((o.tilt||0)+(o.open||0)*.02*Math.sin(T*7));c.translate(0,-92);head(c,k,{seed,sway:(run?Math.sin(ph*2)*.3:walk?Math.sin(ph)*.12:Math.sin(T*1.7+seed)*.05)+(o.wind||0),...o},T);c.restore()};
 if(o.behindL)arm(c,k,-1,la,o.lb,W);if(o.behindR)arm(c,k,1,ra,o.rb,W);
 if(k.style=='braid'&&!o.back){}
 c.save();c.translate(0,-160);c.scale(1,1-br*.002);c.translate(0,160);torso(c,k,W,T);c.restore();
 if(k.style=='braid'&&!o.back){for(let i=0;i<5;i++)el(c,52+Math.sin(T*2+i*.4)*2,-350+i*27,17-i*1.2,17,k.hair,5.5);el(c,52,-216,8,8,'#e8566e',4)}
 if(!o.behindL&&!o.frontL)arm(c,k,-1,la,o.lb,W);if(!o.behindR&&!o.frontR)arm(c,k,1,ra,o.rb,W);
 hd();if(o.frontL)arm(c,k,-1,la,o.lb,W);if(o.frontR)arm(c,k,1,ra,o.rb,W);
 if(o.after)o.after(c);
 c.restore()}
function star(c,o,T){c.save();c.translate(o.x,o.y);c.rotate(o.rot||Math.sin(T*1.6)*.07);c.scale(o.s,o.s);const g=c.createRadialGradient(0,0,20,0,0,260);const pk=o.pink||0;g.addColorStop(0,pk>.5?'rgba(255,120,190,.75)':'rgba(255,225,120,.7)');g.addColorStop(1,'rgba(255,200,120,0)');c.fillStyle=g;c.fillRect(-270,-270,540,540);
 const pth=new Path2D();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?66:124;pth[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}pth.closePath();c.lineJoin='round';c.strokeStyle=O;c.lineWidth=44;c.stroke(pth);const col=pk>.5?'#ff8fc4':'#ffd550';c.strokeStyle=col;c.lineWidth=28;c.stroke(pth);c.fillStyle=col;c.fill(pth);
 c.save();c.clip(pth);c.fillStyle='rgba(230,110,30,.25)';c.beginPath();c.moveTo(40,-140);c.quadraticCurveTo(30,20,-30,140);c.lineTo(160,140);c.lineTo(160,-140);c.fill();c.restore();
 const k={iris:'#5b3fa0',lash:1};for(const s of[-1,1]){if(o.wink&&s>0)fs(c,'M14 -8C24 -18 40 -18 50 -6',null,7);else{c.save();c.translate(s*31,-10);c.scale(.95,.95);eye(c,k,0,0,s,{eye:o.eye||'half',look:o.look||[0,.1],seed:3},T);c.restore()}}
 for(const s of[-1,1]){c.save();c.translate(s*32,-46-(s>0?(o.brow||0)*12:0));c.rotate(s*-.15);line(c,[[-13,0],[13,-2]],7,O);c.restore();el(c,s*56,16,12,7,'rgba(255,90,90,.45)')}
 mouth(c,0,26,o.open||0,.8,k);c.restore()}
module.exports={person,head,star,heart,bucket,shadesOn,LOOKS,GIRLS,O,TAU,P,fs,el,line,clip,clamp,lerp,seg,pop,rnd,shade,wavyBlob}
