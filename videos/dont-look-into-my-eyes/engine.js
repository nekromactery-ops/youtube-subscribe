// Turns story.js shots plus the voice timeline into frames.
const r=require('./rig'),s=require('./sets'),live=require('./live'),fx=require('./fx');const {clamp,lerp,seg,pop,rnd,el,fs,line,heart,TAU,O}=r;
const E={ok:{eye:'open',smile:.45,brow:[0,0],look:[0,0],blush:.35},happy:{eye:'open',smile:1,brow:[0,.5],look:[0,0],blush:.5},joy:{eye:'happy',smile:1,brow:[0,.7],blush:.6},love:{eye:'hearts',smile:1,brow:[.3,1],blush:1},
 sad:{eye:'open',smile:-.5,brow:[.8,.1],look:[0,.55],blush:.2},scared:{eye:'wide',smile:-.8,brow:[.8,1.1],look:[0,0],blush:.1},angry:{eye:'open',smile:-.7,brow:[-.9,-.5],look:[0,0],blush:.4},smug:{eye:'half',smile:.9,brow:[-.1,.3],look:[0,0],blush:.4},
 meh:{eye:'half',smile:-.15,brow:[0,-.1],look:[0,0],blush:.2},shock:{eye:'wide',smile:-.2,brow:[.2,1.5],look:[0,0],blush:.3},shy:{eye:'open',smile:.35,brow:[.6,.4],look:[.5,.6],blush:1},calm:{eye:'closed',smile:.6,brow:[.1,.2],blush:.4},brave:{eye:'open',smile:.1,brow:[-.35,-.05],look:[0,0],blush:.5},warm:{eye:'open',smile:.7,brow:[.4,.3],look:[0,0],blush:.55}};
const G={hang:{la:[-82,-192],ra:[82,-192]},clasp:{la:[-12,-278],ra:[12,-278]},cheeks:{la:[-56,-366],ra:[56,-366],frontL:1,frontR:1},up:{la:[-125,-440],ra:[125,-440]},wave:{la:[-82,-192],ra:[140,-420]},pointR:{la:[-74,-205],ra:[196,-318]},pointL:{la:[-196,-318],ra:[74,-205]},
 hips:{la:[-72,-212],ra:[72,-212]},shrug:{la:[-150,-262],ra:[150,-262]},think:{la:[-20,-250],ra:[22,-352],frontR:1},cover:{la:[-37,-436],ra:[37,-436],frontL:1,frontR:1,eye:'none'},cover1:{la:[-82,-192],ra:[4,-432],frontR:1},hold:{la:[-30,-232],ra:[30,-232]},giveR:{la:[-82,-192],ra:[180,-280]},giveL:{la:[-180,-280],ra:[82,-192]},grab:{la:[-165,-350],ra:[165,-350]},reachR:{la:[60,-330],ra:[190,-350]},reachL:{la:[-190,-350],ra:[-60,-330]},talk:{la:[-100,-250],ra:[100,-250]},behead:{la:[-110,-430],ra:[110,-430]},heart1:{la:[-82,-192],ra:[8,-268]}};
const OFF={frontL:0,frontR:0};
const ex=p=>{const o={};if(p.e)Object.assign(o,E[p.e]);if(p.g)Object.assign(o,OFF,G[p.g]);return Object.assign(o,p)};
const mix=(a,b,k)=>typeof b=='number'&&typeof a=='number'?lerp(a,b,k):Array.isArray(b)&&Array.isArray(a)&&typeof b[0]=='number'?b.map((v,i)=>lerp(a[i]??v,v,k)):b;
function actor(sh,key,t){const base=sh.a[key];let cur={y:990,s:1.1,f:0,tilt:0,lean:0,hop:0,g:'hang',e:'ok',...G.hang,...E.ok,...ex(base)};let moving=0,speed=1;
 sh.beats.forEach((b,i)=>{const p=b.p.a&&(b.p.a[key]||(cur.crowd&&b.p.a.crowd));if(!p||t<b.t+(p.at||0))return;const q=ex(p),d=p.d||(.24),u=clamp((t-b.t-(p.at||0))/d);const mv=q.x!=null&&Math.abs(q.x-cur.x)>50&&!p.slide;const k=mv?u:u*u*(3-2*u);if(mv&&u<1){moving=Math.sign(q.x-cur.x);speed=Math.abs(q.x-cur.x)/d}
  const n={...cur};for(const w in q)if(!['at','d','slide'].includes(w))n[w]=mix(cur[w],q[w],k);cur=n});
 if(moving&&cur.run==null){if(speed>650)cur.run='m';else cur.walk=1;cur.dir=moving;if(cur.face==null)cur.f=moving*.65}
 return cur}
const TINT={night:['multiply','#b9bbf4'],sunset:['multiply','#ffd9c4'],sad:['saturation','rgba(120,120,130,.62)'],gray:['saturation','rgba(120,120,130,.85)'],warm:['multiply','#fff0dc'],pink:['multiply','#ffd3ea']};
function lineAt(sh,t){for(const b of sh.beats)if(b.env&&t>=b.t&&t<b.t+b.d)return b}
function env(sh,who,t){for(const b of sh.beats)if(b.env&&b.who==who&&t>=b.t&&t<b.t+b.d){const i=(t-b.t)*24,j=Math.floor(i);const g=n=>b.env[n]||0;return clamp((g(j)*.6+g(j+1)*.4)*1.15,0,1)}return 0}
function vis(c,W,H,s1){}
function scene(c,sh,t,T){const q={t,T,D:sh.d,n:i=>sh.beats[i]?t-sh.beats[i].t:-99,end:t-sh.d,act:k=>actor(sh,k,t),sh};
 let cam=[...(sh.cam||[960,540,1])];sh.beats.forEach(b=>{if(b.p.cam&&t>=b.t+(b.p.camAt||0)){const k=b.p.cut?1:seg(t,b.t+(b.p.camAt||0),b.t+(b.p.camAt||0)+(b.p.camd||.7));cam=cam.map((v,i)=>lerp(v,b.p.cam[i],k))}});
 const z0=sh.push??.035;cam[2]*=1+z0*t/Math.max(3,sh.d);let sx=0,sy=0;if(sh.shake){const a=typeof sh.shake=='function'?sh.shake(q):sh.shake;sx=Math.sin(T*47)*a;sy=Math.cos(T*59)*a}
 const amb=sh.amb||(typeof sh.set=='string'?sh.set:null),lk=fx.look(amb),soft=clamp((cam[2]-1.42)/.55);
 c.save();c.translate(960+sx,540+sy);c.rotate(sh.roll?(typeof sh.roll=='function'?sh.roll(q):sh.roll):Math.sin(T*.5)*.002);c.scale(cam[2],cam[2]);c.translate(-cam[0],-cam[1]);
 if(sh.scroll){const w=1610,v=(T*sh.scroll)%w;for(const o of[-w,0,w,2*w]){c.save();c.beginPath();c.rect(-300-v+o,-170,w+2,1420);c.clip();c.translate(-v+o,0);s.draw(c,sh.set);c.restore()}}else if(typeof sh.set=='string')s.draw(c,sh.set);else if(sh.set)sh.set(c,q);
 amb&&live.back[amb]&&live.back[amb](c,q);if(amb&&soft>0&&!sh.scroll)fx.defocus(c.canvas,c,soft);sh.back&&sh.back(c,q);const m=c.getTransform(),people=[];
 const keys=Object.keys(sh.a||{}).map((k,i)=>[k,actor(sh,k,t),i]).sort((a,b)=>(a[1].z??a[1].y)-(b[1].z??b[1].y)||a[2]-b[2]);
 for(const[k,o,i]of keys){if(o.hide||o.x<-900||o.x>2900)continue;const v=o.v||(o.n=='nekro'?'N':o.n);let e=Math.max(env(sh,v,t),o.crowd&&!o.mute?env(sh,'crowd',t):0);const sd=o.seed??i*1.7+1;const p={...o,seed:sd};
  p.open=Math.max(e>0?.1+e*.85:0,o.open||0);if(e>0){p.tilt=(o.tilt||0)+Math.sin(T*6+sd)*.035*(.4+e);p.brow=[p.brow[0],p.brow[1]+e*.35]}
  if(p.glow&&(p.eye=='closed'||p.eye=='happy'))p.glow*=.35;p.tilt=(p.tilt||0)+Math.sin(T*1.1+sd*2)*.014;
  if(o.walk!=null&&o.walk!==false)p.walk=T*10+sd;else delete p.walk;if(o.run!=null&&o.run!==false)p.run=T*15+sd*2;else delete p.run;
  if((p.walk!=null||p.run!=null)&&o.g=='hang'){delete p.la;delete p.ra}
  if(o.g=='wave')p.ra=[o.ra[0]+Math.sin(T*13)*26,o.ra[1]];if(o.g=='talk'){p.la=[o.la[0],o.la[1]-e*34-Math.sin(T*5)*8];p.ra=[o.ra[0],o.ra[1]-e*26+Math.sin(T*4.3)*9]}
  if(o.g=='up'){p.la=[o.la[0]+Math.sin(T*11+sd)*14,o.la[1]];p.ra=[o.ra[0]+Math.sin(T*11+sd+1)*14,o.ra[1]]}
  if(o.jump)p.hop=(o.hop||0)+Math.abs(Math.sin(T*(o.jv||7)+sd*1.3))*o.jump;if(o.sway2){p.lean=(o.lean||0)+Math.sin(T*3+sd)*.05*o.sway2}
  if(o.shiver)p.x+=Math.sin(T*50)*o.shiver;
  if(o.dance){const u=T*TAU*1.0;p.hop=Math.abs(Math.sin(u))*22;p.lean=Math.sin(u)*.09;p.tilt=-Math.sin(u)*.12;p.la=[-120+Math.sin(u)*40,-330-Math.cos(u)*90];p.ra=[120+Math.sin(u)*40,-330+Math.cos(u)*90];p.lf=[-34-Math.max(0,Math.sin(u))*20,-Math.max(0,Math.sin(u))*30];p.rf=[34+Math.max(0,-Math.sin(u))*20,-Math.max(0,-Math.sin(u))*30]}
  people.push([o,p])}
 const near=people.length>5?people.filter(([o])=>!o.crowd).slice(-5):people;fx.ground(c,m,lk,near.filter(([o,p])=>!p.noLegs&&!p.sit&&p.y<1070).map(([o,p])=>[p.y,g=>r.person(g,o.n,{...p,noShadow:1,glow:0},T)]));
 const ac=fx.begin(m);for(const[o,p]of people)r.person(ac,o.n,p,T);if(people.length)fx.end(c,lk,Math.min(1.5,cam[2]/1.3));
 amb&&live.front[amb]&&live.front[amb](c,q);sh.front&&sh.front(c,q);c.restore();
 const tn=sh.tint&&(typeof sh.tint=='function'?sh.tint(q):sh.tint);if(tn&&TINT[tn]){c.save();c.globalCompositeOperation=TINT[tn][0];c.fillStyle=TINT[tn][1];c.fillRect(0,0,1920,1080);c.restore()}
 amb&&live.screen[amb]&&cam[2]<1.75&&live.screen[amb](c,q);const hit=Math.hypot(sx,sy);fx.finish(c.canvas,c,lk,{split:sh.shake?clamp((hit-6)/6)*6:0});
 sh.post&&(c.save(),c.translate(960+sx,540+sy),c.scale(cam[2],cam[2]),c.translate(-cam[0],-cam[1]),sh.post(c,q),c.restore());
 const g=c.createRadialGradient(960,520,620,960,540,1240);g.addColorStop(0,'rgba(20,5,50,0)');g.addColorStop(1,'rgba(20,5,50,.34)');c.fillStyle=g;c.fillRect(0,0,1920,1080);
 sh.hud&&sh.hud(c,q)}
function cover(c,k,kind){if(k<=0)return;/* k:0 open .. 1 covered */
 if(kind=='fade'){c.fillStyle=`rgba(8,6,20,${k})`;c.fillRect(0,0,1920,1080);return}
 if(kind=='white'){c.fillStyle=`rgba(255,245,252,${k})`;c.fillRect(0,0,1920,1080);return}
 if(kind=='heart'){const R=(1-k);c.save();c.fillStyle='#d62842';c.beginPath();c.rect(0,0,1920,1080);const z=R*62;if(z>.05){const p=(x,y)=>[960+x*z,540+y*z];c.moveTo(...p(0,34));c.bezierCurveTo(...p(46,4),...p(36,-34),...p(14,-32));c.bezierCurveTo(...p(4,-31),...p(0,-22),...p(0,-18));c.bezierCurveTo(...p(0,-22),...p(-4,-31),...p(-14,-32));c.bezierCurveTo(...p(-36,-34),...p(-46,4),...p(0,34))}c.closePath();c.fill('evenodd');c.restore();return}
 if(kind=='iris'){c.fillStyle='#0d0b14';c.beginPath();c.rect(0,0,1920,1080);c.arc(960,540,Math.max(0,(1-k)*1140),0,TAU,true);c.fill('evenodd');return}}
function wipe(c,p){const x=lerp(-2200,4120,p);for(const[o,w,col]of[[-190,2600,'#d62842'],[0,2300,'#17141f'],[90,2060,'#0d0b14']]){const a=x-w/2+o;c.fillStyle=col;c.beginPath();c.moveTo(a+260,-10);c.lineTo(a+w+260,-10);c.lineTo(a+w-120,1090);c.lineTo(a-120,1090);c.fill()}}
const COL={n:'#ffffff',N:'#ffffff',maya:'#a5f2c0',mom:'#ffc3d2',star:'#ffe37a',leo:'#ffcf8a',crowd:'#ff9cc6',chloe:'#ffc09a',aisha:'#9df0e2',jin:'#d8c6ff',zoe:'#ffb3a3',priya:'#ffe39a',teach:'#c6d8ff'};
function chunks(b){const ws=b.text.split(' '),out=[];let cur=[],len=0;const w=x=>x.replace(/\*/g,'').length+1.5+(/[.!?]$/.test(x)?6:/[,]$/.test(x)?3:0);
 ws.forEach((x,i)=>{cur.push(x);len+=x.length+1;const left=ws.length-i-1;if(left&&((/[.!?]["*]*$/.test(x))||(/,\*?$/.test(x)&&len>13)||(len>27&&left>1))){out.push(cur);cur=[];len=0}});if(cur.length)out.push(cur);
 const tot=out.flat().reduce((a,x)=>a+w(x),0);let t=b.t;return out.map(g=>{const d=g.reduce((a,x)=>a+w(x),0)/tot*b.d;const o={t,d,words:g};t+=d;return o})}
function subs(c,sh,t){for(let i=0;i<sh.beats.length;i++){const b=sh.beats[i];if(!b.env)continue;const nx=sh.beats.slice(i+1).find(x=>x.env);const lim=nx?nx.t:sh.d;if(t<b.t-.02||t>Math.min(b.t+b.d+.35,lim))continue;const cs=b.ch||(b.ch=chunks(b));let g=cs[0];for(const x of cs)if(t>=x.t-.02)g=x;
  c.font='800 70px Archivo';c.textAlign='left';c.textBaseline='alphabetic';c.lineJoin='round';const W=g.words.map(w=>c.measureText(w.replace(/\*/g,'')).width),sp=18,tw=W.reduce((a,x)=>a+x,0)+sp*(W.length-1);const k=.86+.14*pop(t,g.t-.02,.3);c.save();c.translate(960,985);const m=Math.min(1,1700/tw);c.scale(k*m,k*m);let x=-tw/2;const y=0;
  g.words.forEach((w,j)=>{c.lineWidth=19;c.strokeStyle='#0d0b14';c.strokeText(w.replace(/\*/g,''),x,y+3);x+=W[j]+sp});x=-tw/2;g.words.forEach((w,j)=>{c.fillStyle=/\*/.test(w)?'#ffd34d':COL[b.who]||'#fff';c.fillText(w.replace(/\*/g,''),x,y);x+=W[j]+sp});c.restore();return}}
function frame(c,shots,T,opt={}){let i=shots.findIndex(x=>T<x.t+x.d);if(i<0)i=shots.length-1;const sh=shots[i],t=T-sh.t,nx=shots[i+1];c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle='#0d0b14';c.fillRect(0,0,1920,1080);scene(c,sh,t,T);
 if(sh.tr&&sh.tr!='wipe')cover(c,1-seg(t,0,.45),sh.tr);if(nx&&nx.tr&&nx.tr!='wipe')cover(c,seg(t,sh.d-.35,sh.d-.02),nx.tr);
 if(sh.tr=='wipe'&&t<.3)wipe(c,.5+t/.6);if(nx&&nx.tr=='wipe'&&t>sh.d-.3)wipe(c,(t-sh.d+.3)/.6);
 if(!sh.nosub)subs(c,sh,t)}
module.exports={frame,chunks,env,E,G}
