// Превращает сцены и тайминги голоса в кадры
const K=require('./core');const {clamp,lerp,seg,lin,pop,eout,rnd,TAU,O,el,rr,line,poly,at,text,soft,al,grad,rad,fs}=K;const S=require('./sets'),fx=require('./fx'),{person}=require('./body'),{CAST,E}=require('./cast');
const FACE={eye:'open',smile:.4,brow:[0,0],browS:0,slant:0,look:[0,0],open:0,low:0,lid:1,round:0,wet:0,tear:0,sweat:0,anger:0,redface:0,glow:0,grit:0,eyeR:0,mw:1};
const DL=[158,-735],DR=[-158,-735];
const G={hang:{la:DL,ra:DR,lh:'relax',rh:'relax'},talk:{la:[270,-960],ra:[-40,-880],lh:'open',rh:'relax'},open:{la:[350,-1010],ra:[-330,-1010],lh:'open',rh:'open'},shrug:{la:[320,-1050],ra:[-330,-1050],lh:'open',rh:'open'},hips:{la:[176,-790],ra:[-176,-790],lh:'fist',rh:'fist'},point:{la:[430,-1190],ra:DR,lh:'point',rh:'relax'},pointup:{la:[250,-1520],ra:DR,lh:'point',rh:'relax'},up:{la:[260,-1560],ra:[-260,-1560],lh:'open',rh:'open'},fists:{la:[230,-1510],ra:[-230,-1510],lh:'fist',rh:'fist'},wave:{la:[320,-1470],ra:DR,lh:'open',rh:'relax'},
 kup:{la:[520,-1500],ra:[-520,-1500],lh:'open',rh:'open'},think:{la:[120,-1215],ra:[60,-930],lh:'fist',rh:'fist'},cheeks:{la:[205,-1215],ra:[-150,-1235],lh:'flat',rh:'flat'},palm:{la:[130,-1370],ra:DR,lh:'open',rh:'relax'},hold:{la:[210,-960],ra:[100,-950],lh:'fist',rh:'fist'},cross:{la:[-60,-960],ra:[130,-985],lh:'relax',rh:'fist'},thumb:{la:[270,-1080],ra:DR,lh:'thumb',rh:'relax'},give:{la:[400,-1050],ra:DR,lh:'flat',rh:'relax'},reach:{la:[450,-1190],ra:[330,-1180],lh:'open',rh:'open'},drink:{la:[150,-1150],ra:DR,lh:'fist',rh:'relax'},cup:{la:[230,-985],ra:DR,lh:'fist',rh:'relax'},chest:{la:[40,-1010],ra:DR,lh:'flat',rh:'relax'},behind:{la:[60,-1330],ra:DR,lh:'relax',rh:'relax'},carry:{la:[300,-930],ra:[250,-920],lh:'flat',rh:'flat'},pull:{la:[300,-1100],ra:[180,-1040],lh:'fist',rh:'fist'},wipe:{la:[140,-1310],ra:DR,lh:'fist',rh:'relax'}};
const ex=p=>{const o={};if(p.e)Object.assign(o,FACE,E[p.e]);if(p.g)Object.assign(o,G[p.g]);return Object.assign(o,p)};
const mixv=(a,b,k)=>typeof b=='number'?(typeof a=='number'?lerp(a,b,k):b):Array.isArray(b)&&typeof b[0]=='number'?(Array.isArray(a)?b.map((v,i)=>lerp(a[i]??v,v,k)):b):b;
const YB=985;
function actor(sh,key,t){const base=sh.a[key];const kd=CAST[base.n||key];let cur={n:key,y:YB,s:.46,f:-1,lean:0,tilt:0,hop:0,sq:0,rot:0,...FACE,...G.hang,...ex({e:'ok',...base})};if(base.n)cur.n=base.n;let mv=0,sp=0;
 sh.beats.forEach((b,i)=>{let p=(b.p.a||{})[key];if(!p)return;for(const q0 of Array.isArray(p)?p:[p]){const a=sh.R(sh.pb[i][0]+(q0.at||0));if(t<a)continue;const q=ex(q0),d=q0.d??.26,u=clamp((t-a)/d);const go=q.x!=null&&Math.abs(q.x-cur.x)>40&&!q0.slide;const k=go||q0.lin?u:q0.back?pop(u,0,1):u*u*(3-2*u);if(go&&u<1){mv=Math.sign(q.x-cur.x);sp=Math.abs(q.x-cur.x)/d}
  const n={...cur};for(const w in q)if(!['at','d','slide','lin','back','e','g'].includes(w))n[w]=w=='f'?lerp(cur.f,q.f,clamp((t-a)/.14)):mixv(cur[w],q[w],k);if(q.g)n.g=q.g;cur=n}});
 if(mv){if(sp>560)cur.run=1;else cur.walk=1;if(!cur.keepf)cur.f=mv;cur.spd=sp}
 if(Math.abs(cur.f)<.3)cur.f=cur.f<0?-.3:.3;return cur}
// ---- речь ----
const WHO={patrick:'p',keeper:'p',gown:'p',pteen:'pt',pboy:'boy',vitya:'kid',general:'agent'};
const VIS={'а':[1,0,1],'я':[.95,0,1],'о':[.8,.75,.9],'ё':[.8,.75,.9],'у':[.42,1,.8],'ю':[.42,1,.8],'э':[.7,0,1.05],'е':[.62,0,1.08],'и':[.4,0,1.14],'ы':[.45,0,1.1],'м':[.02,0,1],'б':[.02,0,1],'п':[.02,0,1],'ф':[.12,0,1],'в':[.12,0,1]};
function visAt(b,t){const u=t-b.t;let w=b.words&&b.words.find(w=>u>=w.a-.02&&u<w.b+.02);if(!w)return null;const cs=w.w.toLowerCase().replace(/[^а-яё]/g,'');if(!cs)return null;const i=clamp(Math.floor((u-w.a)/Math.max(.04,w.b-w.a)*cs.length),0,cs.length-1);return VIS[cs[i]]||[.32,0,1.02]}
function speak(sh,who,t){for(const b of sh.beats){if(b.who==who&&b.env&&t>=b.t&&t<b.t+b.d){const g=x=>{const v=b.env[Math.floor(x*24)]||0;return v};const u=t-b.t,e=clamp((g(u)*.6+g(u+.04)*.4)*1.25,0,1);let o=0,r=0,w=0,n=0;for(const dt of[-.045,0,.045]){const v=visAt(b,t+dt);if(v){o+=v[0];r+=v[1];w+=v[2];n++}}if(!n)return{e,o:e*.6,r:0,w:1};return{e,o:o/n*(.35+.85*e),r:r/n,w:w/n}}}return null}
function scene(cv,c,sh,t,T){const pt=sh.L(t);const q={t:pt,T,D:sh.pd,sh,n:i=>sh.beats[i]?pt-sh.pb[i][0]:-99,u:i=>sh.beats[i]?clamp((t-sh.beats[i].t)/sh.beats[i].d):0,bd:i=>sh.pb[i]?.[1]||0,end:t-sh.d,act:k=>actor(sh,k,t)};
 if(sh.custom){sh.custom(c,q);if(sh.hud)sh.hud(c,q);return}
 let cam=[...(sh.cam||[960,540,1])];sh.beats.forEach((b,i)=>{for(const m of(b.p.cams||(b.p.cam?[b.p]:[]))){const a=sh.R(sh.pb[i][0]+(m.camAt||0));if(t>=a){const k=m.cut?1:seg(t,a,a+(m.camd||.7));cam=cam.map((v,i)=>lerp(v,m.cam[i],k))}}});if(sh.camf)cam=sh.camf(q,cam);
 cam[2]*=1+(sh.push??.045)*t/Math.max(3,sh.d);cam[0]+=Math.sin(T*.42)*11+(sh.pan||0)*(t/sh.d-.5);cam[1]+=Math.cos(T*.35)*5;
 let sx=0,sy=0;const a=(typeof sh.shake=='function'?sh.shake(q):sh.shake)||0;if(a){sx=Math.sin(T*47)*a;sy=Math.cos(T*59)*a*.8}
 c.save();c.translate(960+sx,540+sy);c.rotate(((typeof sh.roll=='function'?sh.roll(q):sh.roll)||0)+Math.sin(T*.5)*.0018);c.translate(-960,-540);
 const st=S.draw(c,sh.set,cam,q,'back');const lk=fx.look(sh.amb||st.amb);
 const dof=clamp((cam[2]-1.45)/.7);if(dof>.05)fx.blurAll(cv,c,1.5+dof*7);
 c.save();S.xf(c,cam,1);sh.back&&sh.back(c,q);const m=c.getTransform();
 const keys=Object.keys(sh.a||{}).map((k,i)=>[k,actor(sh,k,t),i]).filter(k=>!k[1].hide).sort((a,b)=>(a[1].z??a[1].y)-(b[1].z??b[1].y)||a[2]-b[2]);
 if(keys.length||sh.mid){const ac=fx.begin(m);let fy=0;let done=0;const mid=()=>{if(sh.mid&&!done){done=1;sh.mid(ac,q)}};
  for(const[k,o,i]of keys){if((o.z??o.y)>(sh.midz??1e9))mid();const who=o.v||WHO[o.n]||o.n,sd=o.seed??i*1.7+1.3;const sp=speak(sh,who,t)||(o.crowd?speak(sh,'all',t):null);const p={...o,seed:sd};
   if(sp&&!o.mute){p.open=Math.max(sp.o,o.open*.4);p.round=Math.max(sp.r,o.round||0);p.mw=(o.mw||1)*sp.w;p.grit=0;p.tilt+=Math.sin(T*5.3+sd)*.035*(.4+sp.e);p.brow=[p.brow[0],p.brow[1]+sp.e*.45];p.hsq=(o.hsq||0)+sp.e*.02;if(!o.still&&o.g!='hang'){p.la=[p.la[0]+Math.sin(T*6.1+sd)*14,p.la[1]-sp.e*26+Math.sin(T*4.7)*10]}}
   p.tilt+=Math.sin(T*1.1+sd*2)*.012;p.yaw=(o.yaw||0)+Math.sin(T*.7+sd)*1.6;p.look=[p.look[0]+(rnd(Math.floor(T*.7+sd))-.5)*.24,p.look[1]+(rnd(Math.floor(T*.7+sd)+50)-.5)*.14];
   const still=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<6;if(still(p.la,DL)&&!p.li)delete p.la;if(still(p.ra,DR)&&!p.ri)delete p.ra;
   if(o.run)p.run=T*(o.rv||12.5)+sd;else delete p.run;if(o.walk&&!o.run)p.walk=T*(o.wv||8)+sd;else delete p.walk;if(p.run!=null||p.walk!=null){if(o.g=='hang'){delete p.la;delete p.ra}}
   if(o.g=='wave'&&p.la)p.la=[p.la[0]+Math.sin(T*12)*46,p.la[1]];if((o.g=='up'||o.g=='kup'||o.g=='fists')&&p.la&&p.ra){p.la=[p.la[0]+Math.sin(T*10+sd)*24,p.la[1]+Math.sin(T*13+sd)*18];p.ra=[p.ra[0]+Math.sin(T*10+sd+1)*24,p.ra[1]+Math.cos(T*13+sd)*18]}
   if(o.jump){const j=Math.abs(Math.sin(T*(o.jv||6.5)+sd));p.hop=(p.hop||0)+j*o.jump;p.sq=(p.sq||0)+(j<.2?.06*(1-j*5):-.02)}if(o.shiver)p.x+=Math.sin(T*52)*o.shiver;if(o.laughing){p.sq=(p.sq||0)+Math.sin(T*17)*.018;p.hsq=Math.sin(T*17)*.03}if(o.live)Object.assign(p,o.live(q,p)||{});
   person(ac,o.n,p,T);fy=Math.max(fy,p.noLegs||p.nomir?0:o.y);}
  mid();const f=m.b*960+m.d*fy+m.f;fx.end(c,lk,Math.min(1.5,cam[2]),fy&&!sh.nomir?f:null)}
 sh.front&&sh.front(c,q);c.restore();S.draw(c,sh.set,cam,q,'front');c.restore();
 const hit=Math.hypot(sx,sy);fx.finish(cv,c,lk,{split:clamp((hit-7)/7)*6,bloom:sh.bloom});
 if(sh.post){c.save();c.translate(sx,sy);S.xf(c,cam,1);sh.post(c,q);c.restore()}
 if(sh.sat!=null){const s=typeof sh.sat=='function'?sh.sat(q):sh.sat;if(s>0){c.save();c.globalCompositeOperation='saturation';c.fillStyle=`rgba(120,120,130,${s})`;c.fillRect(0,0,1920,1080);c.restore()}}
 const v=typeof sh.vision=='function'?sh.vision(q):sh.vision?1:0;if(v>0){fx.vision(cv,c,T,v);hudTimer(c,q,sh.timer?sh.timer(q):30-t*1.7,v)}
 const g=c.createRadialGradient(960,520,640,960,540,1260);g.addColorStop(0,'rgba(20,5,50,0)');g.addColorStop(1,'rgba(20,5,50,.36)');c.fillStyle=g;c.fillRect(0,0,1920,1080);
 sh.hud&&sh.hud(c,q)}
function hudTimer(c,q,s,k=1){s=Math.max(0,s);const T=q.T;c.save();c.globalAlpha=k;c.translate(1650,120);const g=al('#0a1440',.62);rr(c,-206,-62,440,124,26,g,4,'#8af0ff');at(c,-140,0,0,1,()=>{el(c,0,0,42,42,al('#0a1440',.8),6,'#8af0ff');c.beginPath();c.moveTo(0,0);c.arc(0,0,34,-TAU/4,-TAU/4+TAU*(s/30));c.closePath();c.fillStyle=s<8?'#ff5d7e':'#5dffe0';c.fill();line(c,[[0,0],[Math.cos(-TAU/4+TAU*(s/30))*34,Math.sin(-TAU/4+TAU*(s/30))*34]],4,'#fff')});text(c,'00:'+String(Math.ceil(s)).padStart(2,'0'),70,14,78,s<8?'#ff9ab0':'#ffffff',{b:'middle',f:'Russo'});text(c,'БУДУЩЕЕ',74,-38,19,'#8af0ff',{b:'middle'});c.restore();if(Math.sin(T*9)>0)el(c,1440+0,64,0,0,'#fff')}
// ---- переходы ----
function cover(cv,c,k,kind,T){if(k<=0)return;if(kind=='fade'){c.fillStyle=`rgba(8,6,20,${k})`;c.fillRect(0,0,1920,1080)}else if(kind=='white'){c.fillStyle=`rgba(255,252,245,${k})`;c.fillRect(0,0,1920,1080)}
 else if(kind=='flash'){fx.glitch(cv,c,T,k);c.save();c.globalCompositeOperation='screen';c.fillStyle=rad(c,960,540,1200,`rgba(255,255,255,${k})`,`rgba(110,235,255,${k*.95})`,`rgba(90,80,255,${k*.7})`);c.fillRect(0,0,1920,1080);c.restore()}
 else if(kind=='rewind'){fx.glitch(cv,c,T,k);c.fillStyle=`rgba(230,240,255,${k*k*.8})`;c.fillRect(0,0,1920,1080);if(k>.15)text(c,'◀◀',960,600,240,`rgba(255,255,255,${k})`,{f:'Rubik',sw:18,st:`rgba(20,30,90,${k})`})}
 else if(kind=='iris'){c.fillStyle='#100b18';c.beginPath();c.rect(0,0,1920,1080);c.arc(960,540,Math.max(0,(1-k)*1140),0,TAU,true);c.fill('evenodd')}
 else if(kind=='clock'){c.fillStyle='#171032';c.beginPath();c.moveTo(960,540);c.arc(960,540,1200,-TAU/4,-TAU/4+TAU*k);c.closePath();c.fill();for(const a of[-TAU/4,-TAU/4+TAU*k])line(c,[[960,540],[960+Math.cos(a)*1200,540+Math.sin(a)*1200]],14,'#ffd24d');el(c,960,540,26,26,'#ffd24d',8,'#171032')}}
function wipe(c,p){const x=lerp(-2300,4220,p);for(const[o,w,col]of[[-200,2700,'#ffd24d'],[-90,2500,'#e0343f'],[40,2240,'#24407c'],[120,2080,'#141030']]){const a=x-w/2+o;poly(c,[[a+260,-10],[a+w+260,-10],[a+w-120,1090],[a-120,1090]],col)}}
// ---- субтитры ----
const COL={n:'#ffffff',p:'#9fd0ff',pt:'#9fd0ff',boy:'#9fd0ff',alina:'#ffb088',mom:'#ffb3c0',gran:'#d9b8ff',doc:'#a8f0e0',teach:'#f0b0dc',sem:'#d8dee6',tolik:'#ffc48a',agent:'#ff9a9a',coach:'#ffa8a0',comm:'#ffe37a',kid:'#ffb0a0',sci:'#b8fff0',owner:'#e0b0ff',kiosk:'#b8f0c8',all:'#ffe37a'};
function chunks(b){const W=b.words&&b.words.length?b.words:b.text.split(' ').map((w,i,a)=>({w,a:i/a.length*b.d,b:(i+1)/a.length*b.d}));const out=[];let cur=[],len=0;W.forEach((x,i)=>{cur.push(x);len+=x.w.length+1;const left=W.length-i-1;if(left&&((/[.!?…]["»]*$/.test(x.w)&&len>9)||(/[,:;]$/.test(x.w)&&len>17)||(len>27&&left>1))){out.push(cur);cur=[];len=0}});if(cur.length)out.push(cur);return out}
function subs(c,sh,t){for(let i=0;i<sh.beats.length;i++){const b=sh.beats[i];if(!b.env)continue;const nx=sh.beats.slice(i+1).find(x=>x.env);if(t<b.t-.02||t>Math.min(b.t+b.d+.3,nx?nx.t:sh.d))continue;const cs=b.ch||(b.ch=chunks(b)),u=t-b.t;let g=cs[0];for(const x of cs)if(u>=x[0].a-.03)g=x;
  c.font='800 66px Rubik';c.textAlign='left';c.textBaseline='alphabetic';c.lineJoin='round';const sz=g.map(w=>c.measureText(w.w).width),sp=27,tw=sz.reduce((a,x)=>a+x,0)+sp*(g.length-1),m=Math.min(1,1660/tw),k=.88+.12*pop(u,g[0].a-.03,.28);c.save();c.translate(960,1006);c.scale(k*m,k*m);let x=-tw/2;const col=COL[b.who]||'#fff';
  c.shadowColor='rgba(10,5,30,.6)';c.shadowBlur=16;c.shadowOffsetY=5;g.forEach((w,j)=>{c.lineWidth=17;c.strokeStyle='#140e22';c.strokeText(w.w,x,0);x+=sz[j]+sp});c.shadowColor='transparent';x=-tw/2;g.forEach((w,j)=>{const on=u>=w.a-.02&&u<(g[j+1]?g[j+1].a-.02:w.b+.2);c.save();c.translate(x+sz[j]/2,0);if(on){const z=1+Math.min(.07,12/sz[j]);c.scale(z,z)}if(on){c.lineWidth=17;c.strokeStyle='#140e22';c.strokeText(w.w,-sz[j]/2,0)}c.fillStyle=on?'#ffd934':col;c.fillText(w.w,-sz[j]/2,0);c.restore();x+=sz[j]+sp});c.restore();return}}
function frame(cv,c,shots,T){let i=shots.findIndex(x=>T<x.t+x.d);if(i<0)i=shots.length-1;const sh=shots[i],t=T-sh.t,nx=shots[i+1];c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.filter='none';c.fillStyle='#0d0b14';c.fillRect(0,0,1920,1080);scene(cv,c,sh,t,T);
 c.setTransform(1,0,0,1,0,0);const IN={flash:.4,rewind:.34,fade:.5,white:.7,iris:.5,clock:.4},OU={flash:.16,rewind:.22,fade:.4,white:.2,iris:.45,clock:.4};
 if(sh.tr&&sh.tr!='wipe')cover(cv,c,1-lin(t,0,sh.trd||IN[sh.tr]),sh.tr,T);if(nx&&nx.tr&&nx.tr!='wipe')cover(cv,c,lin(t,sh.d-OU[nx.tr],sh.d-.02),nx.tr,T);if(sh.tr=='wipe'&&t<.32)wipe(c,.5+t/.64);if(nx&&nx.tr=='wipe'&&t>sh.d-.32)wipe(c,(t-sh.d+.32)/.64);
 if(!sh.nosub)subs(c,sh,t)}
module.exports={frame,actor,E,G,hudTimer,chunks,YB};
