// Фон обложки: Парквей-Гарденс (О-Блок) с земли на закате. Башни в 8 этажей, корпуса в 3 этажа, забор с воротами, деревья, машины, таблички улиц.
// Рисуется кодом в 1920x1080, ракурс и расстановка свои
const K=require('./core');const {el,rr,at,text,soft,fs,poly,line,rnd,lerp,al,dk,lt,grad}=K;const PR=require('./props');const O='#120d14';
const mix2=(p,q,u)=>[lerp(p[0],q[0],u),lerp(p[1],q[1],u)];
// стена в перспективе: кладка, окна двух видов, карниз
function face(g,Q,o){const[A,B,C,D]=Q,P=(u,v)=>mix2(mix2(A,B,u),mix2(D,C,u),v),quad=(u0,v0,u1,v1)=>[P(u0,v0),P(u1,v0),P(u1,v1),P(u0,v1)],ow=o.ow||6,s=o.seed||1;
 g.save();g.beginPath();Q.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));g.closePath();g.clip();poly(g,Q,o.col);
 const R=o.rows,N=o.bricks;for(let r=0;r<R;r++)for(let i=-1;i<=N;i++){const k=rnd(s+r*17.3+i*5.1),u=(i+(r%2?.5:0))/N;if(k<.42)continue;poly(g,quad(u,r/R,u+1/N,(r+1)/R),k>.8?al(lt(o.col,.35),.34):k>.62?al(dk(o.col,.4),.34):al('#c8502c',.2))}
 for(let r=1;r<R;r++)line(g,[P(0,r/R),P(1,r/R)],o.jw||1.6,al(dk(o.col,.55),.5));for(let r=0;r<R;r++)for(let i=0;i<=N;i++){const u=(i+(r%2?.5:0))/N;line(g,[P(u,r/R),P(u,(r+1)/R)],o.jw||1.6,al(dk(o.col,.55),.38))}
 if(o.shade)poly(g,Q,al('#2a0a2a',o.shade));
 const F=o.floors,top=.055,fh=(1-top-.03)/F,W=o.cols;for(let f=0;f<F;f++)W.forEach(([u,w,h],i)=>{const v=top+f*fh+fh*.2,H=fh*(h||.56),lit=rnd(s*3.1+f*7.7+i*13.3)<(o.lit??.34),q=quad(u,v,u+w,v+H),fr=quad(u-.012,v-fh*.045,u+w+.012,v+H+fh*.045);
  poly(g,fr,'#e6d2ac',ow*.75,O);poly(g,q,lit?'#ffd36a':'#33406a');
  if(lit){poly(g,quad(u,v,u+w,v+H*.35),'rgba(255,246,200,.6)');if(rnd(f*3+i+s)>.6)poly(g,quad(u,v,u+w*.3,v+H),'rgba(200,90,50,.75)')}else{poly(g,quad(u,v,u+w,v+H*.42),'rgba(150,180,240,.4)');if(w>.09)poly(g,[P(u+w*.15,v+H),P(u+w*.42,v),P(u+w*.6,v),P(u+w*.33,v+H)],'rgba(225,235,255,.35)')}
  if(w>.09)for(const m of w>.15?[.33,.67]:[.5])line(g,[P(u+w*m,v),P(u+w*m,v+H)],ow*.62,O);poly(g,q,null,ow*.62,O);
  if(rnd(f*5+i*3+s)>.84&&w>.09){poly(g,quad(u+w*.55,v+H*.62,u+w*.95,v+H*1.02),'#d8dce4',ow*.5,O)}});
 g.restore();poly(g,quad(-.012,-.012,1.012,.026),'#f0dcb4',ow*.9,O);poly(g,Q,null,ow*1.25,O)}
// башня: ребро в точке x, две грани, надстройка на крыше
function tower(g,x,y,h,wl,wr,o){const yl=y+h*(o.pl||.07),yr=y+h*(o.pr||.05),bl=y+h-h*.02,br=y+h-h*.015,b=y+h,k=h/8;
 rr(g,x-wl*.36,y-k*.62,wl*.36+wr*.34,k*.9,2,dk(o.col,.08),o.ow*1.1,O);rr(g,x-wl*.36-6,y-k*.7,wl*.36+wr*.34+12,k*.16,2,'#f0dcb4',o.ow*.9,O);line(g,[[x-wl*.1,y-k*.7],[x-wl*.1,y-k*1.35]],o.ow*.7,O);
 face(g,[[x-wl,yl],[x,y],[x,b],[x-wl,bl]],{...o,cols:o.cl});face(g,[[x,y],[x+wr,yr],[x+wr,br],[x,b]],{...o,seed:o.seed+9,cols:o.cr,bricks:Math.round(o.bricks*wr/wl),shade:o.sh??.3});
 if(o.haze)poly(g,[[x-wl-8,yl-8],[x,y-k*1.4],[x+wr+8,yr-8],[x+wr+8,b+4],[x-wl-8,b+4]],al(o.hc||'#c0405a',o.haze))}
// голое дерево
function tree(g,x,y,len,seed,w=22){let n=seed;const br=(x,y,a,l,w,d)=>{const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l,m=[(x+x2)/2+Math.sin(a)*l*.12*(rnd(n++)-.5)*2,(y+y2)/2];out.push([x,y,m[0],m[1],x2,y2,w]);if(d<=0)return;const c=d>3?2:2+(rnd(n++)>.5);for(let i=0;i<c;i++)br(x2,y2,a+(i-(c-1)/2)*(.62+rnd(n++)*.3)+(rnd(n++)-.5)*.3-(Math.cos(a)*.06),l*(.68+rnd(n++)*.16),w*.66,d-1)},out=[];br(x,y,-Math.PI/2+.05,len,w,6);
 g.lineCap='round';for(const p of[0,1])for(const[a,b,c,d,e,f,w]of out){g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(c,d,e,f);g.strokeStyle=p?'#6a4438':O;g.lineWidth=p?Math.max(1.2,w):w+5;if(!p&&w<3)continue;g.stroke()}}
// кованый забор
function fence(g,x0,y0,h0,x1,y1,h1,n){for(const[v,w]of[[.14,1],[.86,1]])for(const p of[0,1])line(g,[[x0,y0-h0*(1-v)],[x1,y1-h1*(1-v)]],p?4:9,p?'#3a3444':O);for(let i=0;i<=n;i++){const u=i/n,x=lerp(x0,x1,u),y=lerp(y0,y1,u),h=lerp(h0,h1,u),big=i%6==0,w=big?11:5.5;line(g,[[x,y],[x,y-h*(big?1.12:1)]],w+3,O);line(g,[[x-w*.2,y],[x-w*.2,y-h*(big?1.1:.98)]],w*.4,'#5a5268');if(big)el(g,x,y-h*1.13,8,8,'#2a2632',4)}}
function draw(g){
 g.fillStyle=grad(g,0,0,0,700,'#5a1c4e','#ff9a4a');g.fillRect(0,0,1920,1080);soft(g,1405,470,760,520,'#ffc060',.75);soft(g,1405,470,260,220,'#fff0b0',.8);
 for(const[x,y,w,h,a]of[[1040,60,420,34,.4],[1640,120,380,30,.45],[300,90,420,34,.35],[1420,210,320,22,.5],[80,220,260,24,.4]]){soft(g,x,y,w,h,'#ff7a5a',a);soft(g,x-40,y+14,w*.7,h*.6,'#ffc890',a*.7)}
 const L=[[.05,.2],[.32,.07,.36],[.47,.2],[.75,.18]],R=[[.08,.24],[.42,.09,.36],[.62,.28]];
 // дальние башни, потом главные
 tower(g,270,150,560,250,190,{col:'#bc6a40',floors:8,rows:58,bricks:22,jw:1.2,ow:4.5,seed:21,cl:L,cr:R,haze:.16,lit:.3});
 tower(g,1660,176,500,170,230,{col:'#c47244',floors:8,rows:56,bricks:16,jw:1.2,ow:4.5,seed:33,cl:R,cr:L,sh:.12,haze:.12,lit:.36});
 tower(g,1190,96,590,290,170,{col:'#d07c48',floors:8,rows:62,bricks:26,jw:1.4,ow:5.5,seed:5,cl:L,cr:R,sh:.34,lit:.36});
 // земля, проезд, газон, машины
 g.fillStyle='#4a4152';g.fillRect(0,640,1920,440);line(g,[[0,640],[1920,640]],7,O);poly(g,[[1330,640],[1500,640],[1760,1090],[760,1090]],'#5c5266',6,O);for(let i=0;i<5;i++)poly(g,[[1408-i*24,664+i*88],[1424-i*24,664+i*88],[1432-i*30,712+i*92],[1404-i*30,712+i*92]],'#ffd86a');
 poly(g,[[880,640],[1330,640],[1120,800],[800,860]],'#5a6a3a',6,O);poly(g,[[1500,640],[1930,640],[1930,900],[1640,880]],'#5a6a3a',6,O);
 for(const[x,y,s,col,f]of[[1035,668,.42,'#8a2a34',1],[1540,664,.4,'#2a3a5a',-1]])PR.car(g,x,y,s,{col,f,T:0});
 tree(g,1452,650,104,7,17);tree(g,905,655,92,41,15);
 // ближние корпуса в три этажа по краям
 const LW=[[.1,.3],[.56,.13,.4],[.78,.17]];
 face(g,[[1722,330],[1960,262],[1960,900],[1722,842]],{col:'#c0623a',floors:3,rows:34,bricks:9,jw:2.2,ow:7,seed:61,cols:[[.1,.42],[.66,.3]],lit:.6});face(g,[[1640,372],[1722,330],[1722,842],[1640,800]],{col:'#c0623a',floors:3,rows:34,bricks:4,jw:2,ow:6,seed:71,cols:[[.28,.44,.4]],shade:.34,lit:.5});
 face(g,[[-60,300],[214,362],[214,884],[-60,950]],{col:'#c0623a',floors:3,rows:34,bricks:10,jw:2.2,ow:7,seed:81,cols:LW.slice(0,2).concat([[.76,.17]]),lit:.5});face(g,[[214,362],[318,404],[318,846],[214,884]],{col:'#c0623a',floors:3,rows:34,bricks:5,jw:2,ow:6,seed:91,cols:[[.28,.44,.4]],shade:.38,lit:.4});
 fence(g,-20,1010,210,420,880,150,26);fence(g,1560,800,120,1960,960,190,24);
 // столб с табличками улиц
 line(g,[[962,760],[962,392]],19,O);line(g,[[962,760],[962,392]],10,'#8a8a98');el(g,962,386,10,10,'#c8c8d4',5);
 const plate=(s,x,y,a,w)=>at(g,x,y,a,1,()=>{rr(g,-w/2,-27,w,54,8,'#1f7a4a',7,O);text(g,s,0,13,36,'#ffffff',{f:'Rubik',w:'900',sw:7,st:'#0c3a22'})});plate('S KING DR',1010,432,-.03,236);plate('E 64TH ST',1000,494,.02,226)}
module.exports={draw};
