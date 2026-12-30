// Сцены + тайминги голоса → кадры. Время внутри реплики задаётся долей: 0 начало, 1 конец, 1.5 = полсекунды после конца
const K=require('./core');const {clamp,lerp,seg,lin,pop,eout,rnd,TAU,PI,el,rr,line,poly,at,text,soft,al,grad,rad,fs}=K;
const Z=require('./sets'),{person}=require('./toon'),{CAST,E,G}=require('./cast'),SC=require('./script'),PR=require('./props');const LT=require('./light');const O='#120d14';
const FACE={eye:'open',smile:.4,brow:[0,0],browS:0,look:[0,0],open:0,round:0,mw:1,wet:0,tear:0,sweat:0,anger:0,redface:0,grit:0,wavy:0,star:0,pale:0,gloom:0,blushx:0,eyeL:0,eyeR:0};
const YB=985,SZ=1.2;const ab=(b,f)=>f<=1?b.t+f*b.d:b.t+b.d+f-1;
const ex=p=>{const o={};if(p.e)Object.assign(o,FACE,E[p.e]);if(p.g)Object.assign(o,{li:null,ri:null,el:null},G[p.g]);return Object.assign(o,p)};
const num=v=>typeof v=='number',arr=v=>Array.isArray(v)&&num(v[0]);const mixv=(a,b,k)=>num(b)?(num(a)?lerp(a,b,k):b):arr(b)?(arr(a)?b.map((v,i)=>lerp(a[i]??v,v,k)):b):b;
const rest=(sd)=>[sd*74,-162];
function actor(sh,key,t){const base=sh.a[key];let cur={n:base.n||key,y:YB,s:SZ,f:1,lean:0,tilt:0,hop:0,sq:0,rot:0,...FACE,...G.hang,...ex({e:'ok',...base})};let mv=0,sp=0;
 sh.beats.forEach(b=>{let p=(b.p.a||{})[key];if(!p)return;for(const q0 of arr(p)||!Array.isArray(p)?[p]:p){const a=ab(b,q0.at||0);if(t<a)continue;const q=ex(q0),d=q0.d??.24,u=clamp((t-a)/d);const go=q.x!=null&&Math.abs(q.x-cur.x)>40&&!q0.slide;const k=go||q0.lin?u:q0.back?pop(u,0,1):u*u*(3-2*u);if(go&&u<1){mv=Math.sign(q.x-cur.x);sp=Math.abs(q.x-cur.x)/d}
  const n={...cur};for(const w in q)if(!['at','d','slide','lin','back','e','g'].includes(w)){if(w=='f')n.f=lerp(cur.f,q.f,clamp((t-a)/.16));else if((w=='la'||w=='ra')){const sd=w=='la'?1:-1,A=cur[w]||rest(sd),Bv=q[w]||rest(sd);n[w]=u>=1?q[w]:A.map((v,i)=>lerp(v,Bv[i],k))}else n[w]=mixv(cur[w],q[w],k)}if(q.g)n.g=q.g;cur=n}});
 if(mv){if(sp>620)cur.run=1;else cur.walk=1;if(!cur.keepf)cur.f=mv;cur.spd=sp}
 if(Math.abs(cur.f)<.25)cur.f=cur.f<0?-.25:.25;return cur}
// ---- речь ----
const WHO={mothb:'mother',mothk:'mother',von8:'boy',silk:'father',silk2:'father'};
const VIS={'а':[1,0,1],'я':[.95,0,1],'о':[.8,.75,.95],'ё':[.8,.75,.95],'у':[.42,1,.85],'ю':[.42,1,.85],'э':[.7,0,1.05],'е':[.62,0,1.08],'и':[.4,0,1.12],'ы':[.45,0,1.1],'м':[.02,0,1],'б':[.02,0,1],'п':[.02,0,1],'ф':[.12,0,1],'в':[.12,0,1]};
function visAt(b,t){const u=t-b.t;const w=b.words&&b.words.find(w=>u>=w.a-.02&&u<w.b+.02);if(!w)return b.words?null:[.7,.2,1];const cs=w.w.toLowerCase().replace(/[^а-яё]/g,'');if(!cs)return null;const i=clamp(Math.floor((u-w.a)/Math.max(.04,w.b-w.a)*cs.length),0,cs.length-1);return VIS[cs[i]]||[.32,0,1.02]}
function speak(sh,who,t){for(const b of sh.beats){if(b.who==who&&b.env&&t>=b.t&&t<b.t+b.d){const g=x=>b.env[Math.floor(x*24)]||0,u=t-b.t,e=clamp((g(u)*.6+g(u+.04)*.4)*1.25,0,1);let o=0,r=0,w=0,n=0;for(const dt of[-.045,0,.045]){const v=visAt(b,t+dt);if(v){o+=v[0];r+=v[1];w+=v[2];n++}}if(!n)return{e,o:e*.6,r:0,w:1};return{e,o:o/n*(.35+.85*e),r:r/n,w:w/n}}}return null}
// ---- возраст в углу кадра и подпись места ----
function prep(shots){let a=null;for(const s of shots){s.age0=a;if(s.age===undefined)s.age=a;a=s.age}}
const yrs=n=>{const a=n%10,b=n%100;return a==1&&b!=11?'год':a>1&&a<5&&(b<12||b>14)?'года':'лет'};
function ageHud(c,sh,t,T,q){if(sh.age==null||sh.noage)return;let v=sh.age,k=0,al1=1;if(sh.agef){const r=sh.agef(q);if(r==null)return;v=r.v;k=r.k||0;al1=r.a??1}else if(sh.age0==null)al1=lin(t,.3,.8);else if(sh.age0!=v){const u=lin(t,.35,1.05);v=Math.round(lerp(sh.age0,v,u*u*(3-2*u)));k=u<1?.4:Math.exp(-(t-1.05)*5)}if(al1<=0)return;const s=v===0?'РОДИЛСЯ':String(v);
 c.save();c.globalAlpha=al1;c.font='900 62px Rubik';const w0=c.measureText(s).width;c.font='800 30px Rubik';const L=v===0?'ТЫ':'ТЕБЕ',R=v===0?'':yrs(v),w1=c.measureText(L).width,w2=R?c.measureText(R).width+14:0,w=w0+w1+w2+78;c.translate(1872-w/2,82);c.scale(1+k*.1,1+k*.1);rr(c,-w/2,-42,w,84,16,'rgba(18,13,20,.86)',5,'#ffcf3f');rr(c,-w/2+8,-34,8,68,4,'#c83a4a');text(c,L,-w/2+30,11,30,'#cfc6d8',{f:'Rubik',w:'800',a:'left'});text(c,s,-w/2+44+w1,22,62,'#fff',{f:'Rubik',w:'900',a:'left'});if(R)text(c,R,-w/2+44+w1+w0+12,20,30,'#cfc6d8',{f:'Rubik',w:'800',a:'left'});c.restore()}
function stamp(c,sh,t){for(const p of sh.stamp?(Array.isArray(sh.stamp[0])?sh.stamp:[sh.stamp]):[]){const[a,b,at0=.3,d=3.6]=p,u=t-at0;if(u<0||u>d)continue;const k=eout(u/.45),o=Math.min(1,(d-u)/.4),n=Math.floor(clamp((u-.25)/.7)*b.length);c.save();c.globalAlpha=o;c.translate(64-(1-k)*80,56);rr(c,0,0,9,118*k,4,'#ffcf3f',3.4,O);text(c,a,30,64,84,'#fff',{f:'Rubik',w:'900',a:'left',sw:13,st:O});text(c,b.slice(0,n),32,112,36,'#ffdf8a',{f:'Rubik',w:'700',a:'left',sw:10,st:O});c.restore()}}
// ---- кадр сцены ----
// Lr: слои {b фон, f герои, o надписи, l свет}
function scene(Lr,sh,t,T){const c=Lr.f;const q={t,T,D:sh.d,sh,n:i=>sh.beats[i]?t-sh.beats[i].t:-99,m:(i,f)=>sh.beats[i]?t-ab(sh.beats[i],f):-99,u:i=>sh.beats[i]?clamp((t-sh.beats[i].t)/sh.beats[i].d):0,end:t-sh.d,act:k=>actor(sh,k,t)};
 let cam=[...(sh.cam||[960,540,1])];sh.beats.forEach(b=>{for(const m of(b.p.cams||(b.p.cam?[b.p]:[]))){const a=ab(b,m.camAt||0);if(t>=a){const k=m.cut?1:seg(t,a,a+(m.camd||.6));cam=cam.map((v,i)=>lerp(v,m.cam[i],k))}}});if(sh.camf)cam=sh.camf(q,cam);
 cam[2]*=1+(sh.push??.035)*t/Math.max(3,sh.d);cam[0]+=Math.sin(T*.42)*7;cam[1]+=Math.cos(T*.35)*4;const a=(typeof sh.shake=='function'?sh.shake(q):sh.shake)||0,sx=a?Math.sin(T*47)*a:0,sy=a?Math.cos(T*59)*a*.8:0;
 const rl=(typeof sh.roll=='function'?sh.roll(q):sh.roll)||0,pre=g=>{g.save();g.translate(960+sx,540+sy);g.rotate(rl);g.translate(-960,-540)};
 const SN=sh.setf?sh.setf(q):sh.set;pre(Lr.b);const st=Z.draw(Lr.b,SN,cam,q);Lr.b.restore();const ls=LT.get(SN);if(sh.lit)Object.assign(ls,typeof sh.lit=='function'?sh.lit(q):sh.lit);
 {const l=Lr.l;l.save();l.scale(.25,.25);pre(l);LT.paint(l,ls,q,(g,d)=>Z.xf(g,cam,d));if(st.light||sh.light){l.globalCompositeOperation='lighter';l.save();Z.xf(l,cam,1);st.light&&st.light(l,q);sh.light&&sh.light(l,q);l.restore();l.globalCompositeOperation='source-over'}l.restore();l.restore()}
 pre(c);pre(Lr.o);Z.xf(Lr.o,cam,1);c.save();Z.xf(c,cam,1);sh.back&&sh.back(c,q);
 const keys=Object.keys(sh.a||{}).map((k,i)=>[k,actor(sh,k,t),i]).filter(k=>!k[1].hide).sort((a,b)=>(a[1].z??a[1].y)-(b[1].z??b[1].y)||a[2]-b[2]);let done=0;const mid=()=>{if(sh.mid&&!done){done=1;sh.mid(c,q)}};
 for(const[k,o,i]of keys){if((o.z??o.y)>(sh.midz??1e9))mid();const who=o.v||WHO[o.n]||o.n,sd=o.seed??i*1.7+1.3;const sp=o.mute?null:speak(sh,who,t)||(o.crowd?speak(sh,'all',t):null);const p={...o,seed:sd};
  if(sp){p.open=Math.max(sp.o,o.open*.4);p.round=Math.max(sp.r,o.round||0);p.mw=(o.mw||1)*sp.w;p.grit=0;p.wavy=0;if(p.smile<0)p.smile*=.35;p.tilt+=Math.sin(T*5.3+sd)*.03*(.4+sp.e);p.brow=[p.brow[0],p.brow[1]+sp.e*.4];p.hsq=(o.hsq||0)+sp.e*.022;p.hop=(p.hop||0)+sp.e*5;if(!o.still&&p.la&&o.g!='phone'){p.la=[p.la[0]+Math.sin(T*6.1+sd)*8,p.la[1]-sp.e*12+Math.sin(T*4.7)*5]}}
  p.tilt+=Math.sin(T*1.1+sd*2)*.012;p.yaw=(o.yaw||0)+Math.sin(T*.7+sd)*1.6;p.look=[p.look[0]+(rnd(Math.floor(T*.7+sd))-.5)*.22,p.look[1]+(rnd(Math.floor(T*.7+sd)+50)-.5)*.14];
  if(o.run)p.run=T*(o.rv||13)+sd;else delete p.run;if(o.walk&&!o.run)p.walk=T*(o.wv||8.5)+sd;else delete p.walk;
  if(o.g=='wave'&&p.la)p.la=[p.la[0]+Math.sin(T*12)*22,p.la[1]];if((o.g=='up'||o.g=='fists')&&p.la&&p.ra){p.la=[p.la[0]+Math.sin(T*10+sd)*10,p.la[1]+Math.sin(T*13+sd)*9];p.ra=[p.ra[0]+Math.sin(T*10+sd+1)*10,p.ra[1]+Math.cos(T*13+sd)*9]}
  if(o.jump){const j=Math.abs(Math.sin(T*(o.jv||6.5)+sd));p.hop=(p.hop||0)+j*o.jump;p.sq=(p.sq||0)+(j<.2?.06*(1-j*5):-.02)}if(o.shiver)p.x+=Math.sin(T*52)*o.shiver;if(o.laughing){p.sq=(p.sq||0)+Math.sin(T*17+sd)*.018;p.hsq=Math.sin(T*17+sd)*.03}if(o.live)Object.assign(p,o.live(q,p)||{});person(c,{...CAST[o.n],...(o.k||{})},p,T)}
 mid();sh.front&&sh.front(c,q);sh.top&&sh.top(c,q);c.restore();c.restore();sh.word&&sh.word(Lr.o,q);Lr.o.restore();
 const s=sh.sat==null?0:typeof sh.sat=='function'?sh.sat(q):sh.sat;
 ageHud(Lr.o,sh,t,T,q);stamp(Lr.o,sh,t);sh.hud&&sh.hud(Lr.o,q);
 return LT.params(ls,{grade:sh.grade||st.grade,sat:s,vig:sh.vig,zoom:cam[2],dof:sh.dof??clamp((cam[2]-1.12)*9,0,5.5),bloom:sh.bloom})}
// ---- переходы ----
function cover(c,k,kind){if(k<=0)return;if(kind=='fade'){c.fillStyle=`rgba(14,10,24,${k})`;c.fillRect(0,0,1920,1080)}else if(kind=='white'){c.fillStyle=`rgba(255,252,245,${k})`;c.fillRect(0,0,1920,1080)}
 else if(kind=='iris'){c.fillStyle='#120d14';c.beginPath();c.rect(0,0,1920,1080);c.arc(960,500,Math.max(0,(1-k)*1140),0,TAU,true);c.fill('evenodd');if(k<1){c.beginPath();c.arc(960,500,(1-k)*1140,0,TAU);c.strokeStyle='#ffd24d';c.lineWidth=16;c.stroke()}}}
function wipe(c,p){const x=lerp(-1900,3820,p);for(const[o,w,col]of[[-260,2600,'#ffcf3f'],[-150,2500,'#a82a3a'],[0,2400,'#1c1826']]){const a=x-w/2+o;poly(c,[[a+240,-10],[a+w+240,-10],[a+w-110,1090],[a-110,1090]],col,9,O)}at(c,x,540,-.08,2.6,()=>PR.crown(c,0,0,1))}
// ---- субтитры ----
const COL={n:'#ffffff',mother:'#ffc8a0',boy:'#a8d8ff',father:'#c8c0ff',guard:'#c8d4e0',judge:'#f0dca0',friend:'#a8f0b8',friend2:'#9ae0ea',all:'#ffe37a'};
function chunks(b){const W=b.words&&b.words.length?b.words:b.text.split(' ').map((w,i,a)=>({w,a:i/a.length*b.d,b:(i+1)/a.length*b.d}));const out=[];let cur=[],len=0;W.forEach((x,i)=>{cur.push(x);len+=x.w.length+1;const left=W.length-i-1;if(left&&((/[.!?…]["»]*$/.test(x.w)&&len>9)||(/[,:;—]$/.test(x.w)&&len>17)||(len>27&&left>1))){out.push(cur);cur=[];len=0}});if(cur.length)out.push(cur);return out}
function subs(c,sh,t){for(let i=0;i<sh.beats.length;i++){const b=sh.beats[i];if(!b.env)continue;const nx=sh.beats.slice(i+1).find(x=>x.env);if(t<b.t-.02||t>Math.min(b.t+b.d+.3,nx?nx.t:sh.d))continue;const cs=b.ch||(b.ch=chunks(b)),u=t-b.t;let g=cs[0];for(const x of cs)if(u>=x[0].a-.03)g=x;
  c.font='800 62px Rubik';c.textAlign='left';c.textBaseline='alphabetic';c.lineJoin='round';const sz=g.map(w=>c.measureText(w.w).width),sp=25,tw=sz.reduce((a,x)=>a+x,0)+sp*(g.length-1),m=Math.min(1,1660/tw),k=.9+.1*pop(u,g[0].a-.03,.28);c.save();c.translate(960,1022);c.scale(k*m,k*m);let x=-tw/2;const col=COL[b.who]||'#fff';
  g.forEach((w,j)=>{c.lineWidth=18;c.strokeStyle='#140e22';c.strokeText(w.w,x,0);x+=sz[j]+sp});x=-tw/2;g.forEach((w,j)=>{const on=u>=w.a-.02&&u<(g[j+1]?g[j+1].a-.02:w.b+.2);c.save();c.translate(x+sz[j]/2,0);if(on){const z=1+Math.min(.07,12/sz[j]);c.scale(z,z);c.lineWidth=18;c.strokeStyle='#140e22';c.strokeText(w.w,-sz[j]/2,0)}c.fillStyle=on?'#ffd934':col;c.fillText(w.w,-sz[j]/2,0);c.restore();x+=sz[j]+sp});c.restore();return}}
const IN={fade:.5,white:.6,iris:.45},OU={fade:.4,white:.2,iris:.45};
function frame(Lr,shots,T){let i=shots.findIndex(x=>T<x.t+x.d);if(i<0)i=shots.length-1;const sh=shots[i],t=T-sh.t,nx=shots[i+1],c=Lr.o;
 for(const k in Lr){const g=Lr[k];g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';if(k=='b'||k=='l'){g.fillStyle=k=='b'?O:'#000';g.fillRect(0,0,1920,1080)}else g.clearRect(0,0,1920,1080)}
 const P=scene(Lr,sh,t,T);c.setTransform(1,0,0,1,0,0);if(sh.tr&&sh.tr!='wipe')cover(c,1-lin(t,0,IN[sh.tr]),sh.tr);if(nx&&nx.tr&&nx.tr!='wipe')cover(c,lin(t,sh.d-OU[nx.tr],sh.d-.02),nx.tr);if(sh.tr=='wipe'&&t<.34)wipe(c,.5+t/.68);if(nx&&nx.tr=='wipe'&&t>sh.d-.34)wipe(c,(t-sh.d+.34)/.68);
 if(!nx&&sh.d-t<.8)cover(c,1-(sh.d-t)/.8,'fade');if(!sh.nosub)subs(c,sh,t);return P}
module.exports={frame,actor,prep,chunks,YB,SZ,ab,FACE};
