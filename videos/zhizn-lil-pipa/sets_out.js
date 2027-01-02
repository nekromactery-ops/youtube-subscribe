// Улица: двор, район с высоты, гаражи и пустырь, бульвар
const K=require('./core');const {el,rr,line,poly,text,at,grad,soft,al,dk,lt,mix,rnd,TAU,PI,clamp,lerp,fs,clip}=K;const C=require('./city'),D=require('./smoke');const {Q,B,sky,clouds,far,steam,khru,tree,bush,ground,lamp,wires,bin,shed,garage,play,rocket,car,rain,splash,snowf,leaves,birds,pigeon,X0,Y0,W,H,FL,O}=C;
// погода по времени суток: дальний слой рисуется в фоне, ближний добавляет движок
const wx=(t,T,c,far)=>{const q=Q[t];if(q.wet)rain(c,T,{n:far?150:90,len:far?34:78,k:far?.7:1,lw:far?.7:1,s:far?50:0});else if(q.snow)snowf(c,T,far?60:40,{r:far?3:6});else if(q.lv)leaves(c,T,far?6:10)};
const lamps=(L)=>(l,z)=>{for(const[x,y,w,col]of L){const g=l.createLinearGradient(0,y,0,FL+170);g.addColorStop(0,al(col||'#ffd890',.50));g.addColorStop(.6,al(col||'#ffc880',.14));g.addColorStop(1,al(col||'#ffc880',0));l.fillStyle=g;l.beginPath();l.moveTo(x-20,y);l.lineTo(x+20,y);l.lineTo(x+w,FL+170);l.lineTo(x-w,FL+170);l.fill();const r=l.createRadialGradient(x,y,0,x,y,150);r.addColorStop(0,al(col||'#ffe2a0',.9));r.addColorStop(1,al(col||'#ffc880',0));l.fillStyle=r;l.fillRect(x-150,y-150,300,300)}};
module.exports=S=>{
// ---- двор: скамейка под навесом справа, подъезд слева ----
const yard=t=>{const q=Q[t],N=t=='night'||t=='storm',on=q.on>.3&&!q.sun;return{wxt:t,light:on?lamps([[1086,300,300],[1400,520,330]]):null,layers:[
 {d:.14,bev:0,tx:.2,paint(c){sky(c,q)},live(c,z){clouds('y1'+t,q,-150,330,6,{v:6,s:3,op:.8})(c,z);clouds('y2'+t,q,90,360,7,{v:11,s:8})(c,z)}},
 {d:.34,paint(c){far(c,q,{h:210,y:FL-60})},live(c,z){steam(c,z.T,350,FL-500,q.cl[2]);steam(c,z.T+4,440,FL-540,q.cl[2]);if(!q.wet&&!N)birds(c,z.T,40,5,N?'#1a2040':'#3a4260')}},
 {d:.56,paint(c){khru(c,-470,5,84,8,q.b[1],q,{seed:3.3,dr:[2,6]});khru(c,1560,5,84,10,q.b[3],q,{seed:9.1,dr:[2,7]});for(const[x,s]of[[330,.9],[520,1.05],[1480,.95]])tree(c,x,FL+4,s,q,'a'+t+x,{s:x%7+1,birch:x==520})}},
 {d:.78,paint(c){khru(c,-120,5,132,9,q.b[0],q,{seed:5.2,dr:[2,7],no:'12'});bush(c,20,FL+8,.9,q,'1'+t);bush(c,520,FL+8,1.1,q,'2'+t);bush(c,700,FL+6,.8,q,'3'+t);tree(c,1300,FL+10,1.25,q,'b'+t,{s:4});tree(c,2080,FL+10,1.3,q,'c'+t,{s:6,birch:1});tree(c,-330,FL+10,1.2,q,'d'+t,{s:9})},live(c,z){if(q.wet||q.snow||q.lv)wx(t,z.T,c,1)}},
 {d:1,paint(c){ground(c,q);play(c,770,FL+56,.62,{},0);rocket(c,560,FL+54,.62);lamp(c,1000,FL+44,on,560,1);bin(c,1150,FL+72,.9);shed(c,1530,FL+96,q,1.0)}}]}};
for(const t in Q)S['yard_'+t]=()=>yard(t);
// ---- район с высоты: ряды домов до горизонта ----
const dist=t=>{const q=Q[t],N=t=='night'||t=='storm';return{wxt:t,layers:[
 {d:.08,bev:0,tx:.2,paint(c){sky(c,q,{low:-120})},live(c,z){clouds('d1'+t,q,-220,380,6,{v:5,s:13,op:.85})(c,z);clouds('d2'+t,q,20,330,8,{v:9,s:18})(c,z)}},
 {d:.18,paint(c){far(c,q,{h:190,y:620,n:24,s:5,pipes:[[300,360],[380,400],[1750,380]]})},live(c,z){steam(c,z.T,300,262,q.cl[2],.9);steam(c,z.T+3,380,222,q.cl[2],.9);steam(c,z.T+6,1750,242,q.cl[2],.9)}},
 {d:.3,paint(c){c.fillStyle=mix(q.gr,q.far,.45);c.fillRect(X0,600,W,700);for(const[x,n,s,k]of[[-460,11,2.1,0],[40,9,3.1,2],[470,11,4.2,1],[960,10,5.5,3],[1420,11,6.3,0],[1900,11,7.7,2]])khru(c,x,5,42,n,mix(q.b[k],q.far,.34),q,{seed:s,y:648,dr:[2,7]});for(let i=0;i<16;i++)bush(c,X0+i*180+rnd(i)*60,662,.42,q,'f'+t+i%3)}},
 {d:.46,paint(c){c.fillStyle=mix(q.gr,q.far,.2);c.fillRect(X0,705,W,700);for(const[x,n,s,k]of[[-400,9,12.1,1],[250,8,13.7,3],[900,9,14.2,0],[1580,9,15.9,2]])khru(c,x,5,62,n,mix(q.b[k],q.far,.14),q,{seed:s,y:762,dr:[2,6]});for(const x of[130,800,1490,2200])tree(c,x,772,.72,q,'e'+t+x,{s:x%9,birch:x==800});for(let i=0;i<12;i++)bush(c,X0+i*240+rnd(i)*80,776,.66,q,'g'+t+i%3)}},
 {d:.7,paint(c){c.fillStyle=grad(c,0,880,0,1320,q.gr,q.gr2);c.fillRect(X0,886,W,500);fs(c,`M${X0} 960C300 920 900 940 1300 1000C1700 1060 2100 1040 ${X0+W} 1000L${X0+W} 1090C2000 1130 1600 1150 1200 1090C800 1040 300 1020 ${X0} 1060Z`,q.road,5);khru(c,-300,5,104,8,q.b[2],q,{seed:21.4,y:900,dr:[2,6],no:'10'});khru(c,820,5,104,9,q.b[0],q,{seed:22.8,y:900,dr:[3,7],no:'12'});khru(c,2020,5,104,6,q.b[1],q,{seed:24.1,y:900,dr:[2],no:'14'});for(const[x,s]of[[640,1.1],[760,.9],[1900,1.1]])tree(c,x,912,s,q,'h'+t+x,{s:x%5+2,birch:x==760});for(let i=0;i<9;i++)bush(c,X0+60+i*320,926,.95,q,'i'+t+i%3);car(c,420,1040,.42,'#c8483a',{on:q.on>.3});car(c,1560,1100,.46,'#4a7ab0',{on:q.on>.3,f:-1});play(c,620,1010,.3,{},0)},live(c,z){if(q.wet||q.snow||q.lv)wx(t,z.T,c,1);if(!q.wet&&!N)birds(c,z.T,120,6,'#3a4260')}}]}};
for(const t in Q)S['dist_'+t]=()=>dist(t);
// ---- гаражи и пустырь ----
const gar=t=>{const q=Q[t],N=t=='night'||t=='storm';return{wxt:t,light:N?lamps([[262,250,330,'#ffcf80']]):null,layers:[
 {d:.12,bev:0,tx:.2,paint(c){sky(c,q)},live(c,z){clouds('g1'+t,q,-170,360,6,{v:7,s:23,op:.85})(c,z);clouds('g2'+t,q,70,340,7,{v:13,s:28})(c,z)}},
 {d:.3,paint(c){far(c,q,{h:170,y:FL-90,s:9,pipes:[[1500,420]]});for(const[x,n,s,k]of[[-380,10,31.1,0],[330,10,32.4,1],[1050,9,33.6,2],[1700,11,34.9,3]])khru(c,x,5,62,n,mix(q.b[k],q.far,.2),q,{seed:s,y:FL-70,dr:[2,7]})},live(c,z){steam(c,z.T,1500,FL-510,q.cl[2])}},
 {d:.62,paint(c){c.fillStyle=q.gr2;c.fillRect(X0,FL-76,W,300);for(let i=0;i<13;i++)bush(c,X0+i*220+rnd(i)*60,FL-58,.9,q,'j'+t+i%3);for(const[x,s]of[[-200,1.1],[1260,1.2],[1420,.95],[2140,1.2]])tree(c,x,FL-50,s,q,'k'+t+x,{s:x%6+3,birch:x==1420})},live(c,z){if(q.wet||q.snow||q.lv)wx(t,z.T,c,1)}},
 {d:.84,paint(c){const G=['#5f7a6a','#7a5a48','#58707e','#8a6a4a','#6a6a70','#4f6a5a'];for(let i=0;i<5;i++)garage(c,-440+i*232,FL+24,226,290,N?dk(G[i],.5):q.wet?dk(G[i],.22):G[i],i,q);B(c,760,FL-150,16,180,'#5f6670',4);for(let i=0;i<9;i++){B(c,776+i*0,0,0,0,null,0)}
  // бетонный забор с ромбами
  for(let i=0;i<8;i++){const x=1000+i*178;B(c,x,FL-170,172,196,mix(N?'#3a4054':q.wet?'#7a808a':'#a8a89e','#000',rnd(i)*.1),5);for(let a=0;a<3;a++)for(let b=0;b<3;b++)poly(c,[[x+30+a*56,FL-160+b*58],[x+56+a*56,FL-134+b*58],[x+30+a*56,FL-108+b*58],[x+4+a*56,FL-134+b*58]],al('#fff',.10),2.6,al(O,.4))}text(c,'НЕ ВХОДИТЬ',1560,FL-58,44,al('#c8483a',.8),{f:'Rubik',w:'900'})}},
 {d:1,paint(c){const M=q.snow?'#dfe6f0':N?'#2a2630':q.wet?'#5f5348':'#8a7458';c.fillStyle=grad(c,0,FL,0,1320,mix(M,q.gr2,.35),dk(M,.35));c.fillRect(X0,FL,W,620);line(c,[[X0,FL+3],[X0+W,FL+3]],5,O);for(let i=0;i<90;i++)soft(c,X0+rnd(i)*W,FL+30+rnd(i+30)*460,60+rnd(i)*160,9+rnd(i+3)*18,i%3?'#1a1210':q.gr,.16);
   // колея и грязь
   for(const o of[0,150])fs(c,`M${X0} ${FL+92+o}C300 ${FL+60+o} 900 ${FL+120+o} 1400 ${FL+84+o}C1800 ${FL+60+o} 2100 ${FL+100+o} ${X0+W} ${FL+80+o}L${X0+W} ${FL+118+o}C2100 ${FL+140+o} 1800 ${FL+100+o} 1400 ${FL+124+o}C900 ${FL+164+o} 300 ${FL+104+o} ${X0} ${FL+134+o}Z`,dk(M,.34),3.4,al(O,.6));for(let i=0;i<60;i++){const x=X0+i*46;line(c,[[x,FL+104+Math.sin(i*.5)*14],[x+14,FL+122+Math.sin(i*.5)*14]],4,al(O,.3))}
   for(let i=0;i<70;i++){const x=X0+rnd(i+90)*W,y=FL+14+rnd(i+95)*440,s=.5+(y-FL)/420;fs(c,`M${x-12*s} ${y}C${x-10*s} ${y-12*s} ${x+8*s} ${y-13*s} ${x+13*s} ${y}Z`,mix(M,i%2?'#000':'#fff',.18),2.6)}
   if(!q.snow)for(let i=0;i<46;i++){const x=X0+rnd(i+140)*W,y=FL+10+rnd(i+150)*60;for(let k=-2;k<=2;k++)line(c,[[x,y],[x+k*9+(rnd(i+k)-.5)*8,y-26-rnd(i*3+k)*24]],3.4,al(rnd(i)>.5?q.gr:q.gr2,.95))}
   // мусор: шина, бутылка, доски
   at(c,420,FL+96,0,1,()=>{el(c,0,-26,74,30,'#22222a',6);el(c,0,-34,40,13,dk(M,.4),5);for(let i=0;i<12;i++)line(c,[[-66+i*12,-20+Math.abs(i-5.5)*-1.6],[-64+i*12,-4+Math.abs(i-5.5)*-1.8]],3,al('#fff',.16))});at(c,1900,FL+110,-.1,1,()=>{for(let i=0;i<4;i++)B(c,-110+i*12,-16-i*14,210,16,['#8a6a48','#9a7850','#7a5a3c','#a08058'][i],4,2)});lamp(c,180,FL+34,N,620,1);
   // дерево с корнями: главное место сцены
   tree(c,1330,FL+74,1.9,q,'big'+t,{s:5});for(const[a,b]of[[-90,26],[-50,34],[60,32],[104,22]])fs(c,`M1330 ${FL+46}C${1330+a*.5} ${FL+50} ${1330+a*.8} ${FL+62} ${1330+a} ${FL+56+b}C${1330+a*.7} ${FL+80} ${1330+a*.3} ${FL+78} 1330 ${FL+76}Z`,q.moon||q.wet?'#33283a':'#5a4232',4)}}]}};
for(const t in Q)S['gar_'+t]=()=>gar(t);
};
module.exports.wx=wx;
