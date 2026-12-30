// Помощники режиссуры
const K=require('./core'),{person}=require('./toon'),{CAST,E,G}=require('./cast'),{FACE}=require('./engine'),PR=require('./props');const {clamp,lerp,seg,lin,pop,eout,rnd,TAU,PI,el,rr,line,poly,at,text,soft,al,dk,lt,grad,fs}=K;const O='#120d14';
// статичный человек в любом слое
const P=(c,id,o,T)=>person(c,{...CAST[id],...(o.k||{})},{...FACE,...G.hang,...E[o.e||'ok'],...G[o.g||'hang'],f:1,s:1,seed:id.length*3.1+(o.x||0)*.01,...o},T);
// несколько героев строкой: A(['f1',300,{e:'grin'}],…)
const A=(...L)=>Object.fromEntries(L.map(([n,x,o={}],i)=>[o.key||n+(L.findIndex(q=>q[0]==n)==i?'':'_'+i),{n,x,...o}]));
// мигалки
const cops=(q,k=1,o={})=>(l=>{const p=Math.floor(q.T*3.2)%2,u=(q.T*3.2)%1,a=k*(.55*Math.exp(-u*2.2)+.12);for(const[x,col,on]of[[o.x1??200,'#ff2a3a',p],[o.x2??1720,'#2a5aff',1-p]]){const g=l.createRadialGradient(x,o.y??500,0,x,o.y??500,1300);g.addColorStop(0,al(col,on?a:a*.12));g.addColorStop(1,al(col,0));l.fillStyle=g;l.fillRect(-500,-400,2900,1900)}})(o.l);
const glow=(l,x,y,r,col,a)=>{const g=l.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,al(col,a));g.addColorStop(1,al(col,0));l.fillStyle=g;l.fillRect(x-r,y-r,r*2,r*2)};
const dim=(c,a,col='#05040c')=>{if(a>0){c.fillStyle=al(col,clamp(a));c.fillRect(-500,-400,2900,1900)}};
// пар от дыхания
const breath=(c,x,y,T,f=1,i=0)=>{const u=((T+i*1.3)*.42)%1;if(u<.75)soft(c,x+f*(20+u*90),y-u*24,18+u*52,12+u*30,'#dfe6ff',.42*(1-u/.75))};
// надпись-плашка
const tag=(c,x,y,s,k,o={})=>{if(k<=0)return;at(c,x,y,o.r||0,k,()=>{c.font=`${o.w||900} ${o.sz||54}px ${o.f||'Rubik'}`;const w=c.measureText(s).width+(o.sz||54)*.95,h=(o.sz||54)*1.55;soft(c,8,14,w*.6,h*.8,'#000',.35);rr(c,-w/2,-h/2,w,h,o.rad??10,o.col||'#ffcf3f',6,O);text(c,s,0,(o.sz||54)*.36,o.sz||54,o.tc||O,{f:o.f||'Rubik',w:o.w||900})})};
const big=(c,s,x,y,sz,k,col='#fff',o={})=>{if(k<=0)return;at(c,x,y,o.r||0,k,()=>text(c,s,0,0,sz,col,{f:'Rubik',w:'900',sw:sz*.17,st:O,a:o.a||'center'}))};
// луч/стрелка с подписью к герою
const label=(c,s,x,y,tx,ty,k,col='#ffcf3f')=>{if(k<=0)return;line(c,[[x,y+20],[lerp(x,tx,k),lerp(y+20,ty,k)]],11,O);line(c,[[x,y+20],[lerp(x,tx,k),lerp(y+20,ty,k)]],5,col);el(c,lerp(x,tx,k),lerp(y+20,ty,k),9,9,col,4);tag(c,x,y,s,Math.min(1,k*1.2),{sz:42,col})};
const say=(c,x,y,s,k,o={})=>{if(k<=0)return;at(c,x,y,o.r||0,k,()=>{c.font=`700 ${o.sz||44}px Balsamiq`;const L=s.split('\n'),w=Math.max(...L.map(t=>c.measureText(t).width))+64,h=L.length*(o.sz||44)*1.16+44,tx=o.tx??-40;fs(c,`M${tx*.4-22} ${h/2-10}L${tx} ${h/2+46}L${tx*.4+26} ${h/2-10}Z`,'#fff',9);rr(c,-w/2,-h/2,w,h,34,'#fff',7,O);fs(c,`M${tx*.4-20} ${h/2-12}L${tx} ${h/2+38}L${tx*.4+24} ${h/2-12}Z`,'#fff');L.forEach((t,i)=>text(c,t,0,-h/2+22+(o.sz||44)*(.84+i*1.16),o.sz||44,O,{f:'Balsamiq'}))})};
const it={phone:c=>PR.smallphone(c),phoneg:c=>PR.smallphone(c,'#d8b0ff'),mic:c=>PR.mic(c),ball:c=>at(c,0,-34,0,.92,()=>PR.ball(c)),bundle:c=>PR.bundle(c,0,-6,-.2,.62),book:c=>PR.book(c,0,-20,.9),sheet:c=>PR.sheet(c,0,-20,.62,.05),sheets:c=>{for(let i=0;i<4;i++)PR.sheet(c,i*5-8,-30-i*3,.68,-.12+i*.07,9,i+3)},fan:c=>{for(let i=-2;i<=2;i++)at(c,0,0,i*.3,.6,()=>{c.translate(0,-62);c.rotate(PI/2);PR.bill(c)})},cup:c=>{fs(c,'M-17 -50L17 -50L13 4L-13 4Z','#c83a3a',4.4);rr(c,-19,-56,38,11,4,'#f4f4f8',3.6,O)},flower:c=>PR.lily(c,0,8,.9),candle:(c,T)=>PR.candle(c,0,10,44,T),bagp:c=>at(c,0,20,0,.42,()=>PR.bag(c,1,0)),pen:c=>at(c,4,-14,.6,1,()=>{rr(c,-5,-34,10,52,3,'#3a6ac8',3.4,O);poly(c,[[-5,18],[5,18],[0,30]],'#f4e4c0',3)}),gavel:c=>at(c,4,-30,.5,1,()=>{rr(c,-6,-30,12,84,4,'#8a5632',4,O);rr(c,-38,-58,76,34,6,'#a86a3c',5,O);rr(c,-32,-58,8,34,2,'#c8a040',3,O);rr(c,24,-58,8,34,2,'#c8a040',3,O)}),handset:c=>at(c,0,-10,.25,1,()=>{fs(c,'M-14 -52C-34 -40 -34 30 -14 44L6 40L2 22L-6 18L-6 -26L4 -30L8 -48Z','#22242e',5)})};
// запечённый слой-толпа для клипа
module.exports={P,A,cops,glow,dim,breath,tag,big,label,say,it,PR,O};
