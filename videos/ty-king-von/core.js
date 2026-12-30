// Общие инструменты рисования
const {createCanvas,Path2D,GlobalFonts}=require('@napi-rs/canvas');
for(const[f,n]of[['Archivo','Archivo'],['balsamiqsans_BalsamiqSans-Bold','Balsamiq'],['neucha_Neucha','Neucha'],['rubik_Rubik','Rubik'],['russoone_RussoOne-Regular','Russo'],['unbounded_Unbounded','Unbounded']])GlobalFonts.registerFromPath(`${__dirname}/fonts/${f}.ttf`,n);
const TAU=Math.PI*2,PI=Math.PI,O='#17121d';
const pc=new Map();const P=d=>{if(typeof d!='string')return d;let p=pc.get(d);if(!p){p=new Path2D(d);if(pc.size<6000)pc.set(d,p)}return p};
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,k)=>a+(b-a)*k;
const seg=(t,a,b)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k)},lin=(t,a,b)=>clamp((t-a)/(b-a));
const pop=(t,a=0,d=.45)=>{const k=clamp((t-a)/d);return k<=0?0:k>=1?1:1+Math.pow(2,-9*k)*Math.sin((k*10-.75)*TAU/3)};
const eout=k=>1-Math.pow(1-clamp(k),3),ein=k=>Math.pow(clamp(k),3);
const rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const rng=s=>()=>{s=(s*16807+11)%2147483647;return s/2147483647};
const hex=h=>{if(h.length==4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];const n=parseInt(h.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255]};
const mix=(a,b,k)=>{const A=hex(a),B=hex(b);return'#'+A.map((v,i)=>Math.round(lerp(v,B[i],k)).toString(16).padStart(2,'0')).join('')};
const dk=(h,k)=>mix(h,'#1a0f2e',k),lt=(h,k)=>mix(h,'#fff6e0',k),al=(h,a)=>{const[r,g,b]=hex(h);return`rgba(${r},${g},${b},${a})`};
const grad=(c,x0,y0,x1,y1,...s)=>{const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach((q,i)=>g.addColorStop(i/(s.length-1),q));return g};
const rad=(c,x,y,r,...s)=>{const g=c.createRadialGradient(x,y,0,x,y,r);s.forEach((q,i)=>g.addColorStop(i/(s.length-1),q));return g};
function fs(c,d,fill,lw=0,st=O){const p=P(d);if(fill){c.fillStyle=fill;c.fill(p)}if(lw){c.strokeStyle=st;c.lineWidth=lw;c.lineJoin=c.lineCap='round';c.stroke(p)}}
function el(c,x,y,rx,ry,fill,lw=0,st=O,r=0){c.beginPath();c.ellipse(x,y,Math.abs(rx),Math.abs(ry),r,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(lw){c.strokeStyle=st;c.lineWidth=lw;c.stroke()}}
function rr(c,x,y,w,h,r,fill,lw=0,st=O){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(lw){c.strokeStyle=st;c.lineWidth=lw;c.lineJoin='round';c.stroke()}}
function line(c,pts,w,col){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.lineWidth=w;c.strokeStyle=col;c.lineCap=c.lineJoin='round';c.stroke()}
function poly(c,pts,fill,lw=0,st=O){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(lw){c.strokeStyle=st;c.lineWidth=lw;c.lineJoin='round';c.stroke()}}
function clip(c,d,fn){c.save();c.clip(P(d));fn();c.restore()}
function at(c,x,y,r,s,fn){c.save();c.translate(x,y);if(r)c.rotate(r);if(s!=null&&s!==1)Array.isArray(s)?c.scale(s[0],s[1]):c.scale(s,s);fn(c);c.restore()}
function blur(c,px,fn){c.save();c.filter=`blur(${px}px)`;fn();c.filter='none';c.restore()}
function text(c,s,x,y,size,fill,o={}){c.save();c.font=`${o.w||''} ${size}px ${o.f||'Russo'}`;c.textAlign=o.a||'center';c.textBaseline=o.b||'alphabetic';c.lineJoin='round';if(o.sw){c.strokeStyle=o.st||O;c.lineWidth=o.sw;c.strokeText(s,x,y)}c.fillStyle=fill;c.fillText(s,x,y);c.restore()}
// мягкий мазок
function soft(c,x,y,rx,ry,col,a=1,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(rx,ry);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,al(col,a));g.addColorStop(.5,al(col,a*.55));g.addColorStop(1,al(col,0));c.fillStyle=g;c.beginPath();c.arc(0,0,1,0,TAU);c.fill();c.restore()}
// один раз нарисовать, потом использовать как картинку
const cc=new Map();function cached(key,x,y,w,h,k,fn){let q=cc.get(key);if(!q){const v=createCanvas(Math.ceil(w*k),Math.ceil(h*k)),g=v.getContext('2d');g.scale(k,k);g.translate(-x,-y);fn(g);q={v,x,y,w,h,k};cc.set(key,q)}return q}
const put=(c,q)=>c.drawImage(q.v,q.x,q.y,q.w,q.h);
module.exports={createCanvas,Path2D,TAU,PI,O,P,clamp,lerp,seg,lin,pop,eout,ein,rnd,rng,mix,dk,lt,al,grad,rad,fs,el,rr,line,poly,clip,at,blur,text,soft,cached,put,hex};
