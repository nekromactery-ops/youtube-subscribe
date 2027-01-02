// Сцена только для обложки: кладбище на закате и разрез земли с открытым гробом. gy — уровень травы
const K=require('./core');const {el,rr,line,poly,text,at,grad,soft,al,dk,lt,mix,rnd,lerp,fs}=K;const C=require('./city'),LT=require('./light'),U=require('./us'),PR=require('./props');
const {sky,clouds,X0,Y0,W,O}=C,{B}=U;
const Q={...C.Q.eve,sky:['#1d1644','#4a2a78','#b04f8e','#ff9a7a'],cl:['#3a2466','#6a3f8c','#c8689a','#ffb0a0'],sun:null};
// крест и плита вдали
const cross=(c,x,y,s,col)=>at(c,x,y,(rnd(x)-.5)*.12,s,()=>{B(c,-13,-130,26,134,col,5,4);B(c,-46,-98,92,24,col,5,4)});
const slabs=(c,x,y,s,col)=>at(c,x,y,(rnd(x+3)-.5)*.1,s,()=>{fs(c,'M-44 4L-44 -62C-44 -116 44 -116 44 -62L44 4Z',col,5);line(c,[[-20,-58],[20,-58]],5,al(O,.4));line(c,[[-14,-38],[14,-38]],5,al(O,.4))});
const birch=(c,x,y,h,col)=>{for(let i=0;i<7;i++){const a=-1.2+i*.4;line(c,[[x,y-h*(.35+i*.07)],[x+Math.sin(a)*h*.42,y-h*(.62+i*.06)],[x+Math.sin(a)*h*.55,y-h*(.8+rnd(i+x)*.16)]],9-i*.7,col)}fs(c,`M${x-17} ${y+6}L${x-9} ${y-h}L${x+9} ${y-h}L${x+17} ${y+6}Z`,col,0)};
// главное надгробие с птенцом, именем и датами
const stone=(c,x,y,s)=>at(c,x,y,0,s,()=>{soft(c,0,0,230,40,'#000',.5);B(c,-176,-34,352,44,'#6c6790',7,8);fs(c,'M-146 -30L-146 -300C-146 -440 146 -440 146 -300L146 -30Z','#9a94c0',8);fs(c,'M-118 -48L-118 -296C-118 -404 118 -404 118 -296L118 -48Z','#857fae',4);
 at(c,0,-292,0,1,()=>{fs(c,'M0 40C-64 2 -56 -56 -22 -54C-8 -53 0 -40 0 -34C0 -40 8 -53 22 -54C56 -56 64 2 0 40Z','#ff6aa8',6);line(c,[[4,-34],[-10,-14],[10,0],[-2,26]],6,O)});
 text(c,'ЛИЛ ПИП',0,-170,49,'#fff',{f:'Rubik',w:'900',sw:11,st:O});text(c,'1996–2017',0,-106,42,'#ffe0b0',{f:'Rubik',w:'800',sw:9,st:O});line(c,[[92,-380],[70,-330],[88,-300]],4,al(O,.55));line(c,[[-128,-120],[-100,-96],[-112,-64]],4,al(O,.55))});
// гроб в разрезе: дерево снаружи, стёганый атлас внутри, подушка слева
const coffin=(c,x,y,w,h)=>{soft(c,x+w/2,y+h/2,w*.62,h*.8,'#120818',.75);const k=h*.24,P=(d)=>`M${x+k+d} ${y+d}L${x+w-k*.5-d} ${y+d*1.2}L${x+w-d} ${y+h*.24+d*.4}L${x+w-d} ${y+h*.76-d*.4}L${x+w-k*.5-d} ${y+h-d*1.2}L${x+k+d} ${y+h-d}L${x+d} ${y+h*.72-d*.4}L${x+d} ${y+h*.28+d*.4}Z`;
 fs(c,P(0),'#8a4f34',10);fs(c,P(16),'#a8663f',5);fs(c,P(38),'#b8588c',8);fs(c,P(56),'#d878a8',0.01);
 c.save();c.beginPath();c.rect(x+62,y+56,w-124,h-112);c.clip();for(let i=-6;i<26;i++){line(c,[[x+i*70,y],[x+i*70+h,y+h]],4,al('#9a4478',.5));line(c,[[x+i*70+h,y],[x+i*70,y+h]],4,al('#9a4478',.5))}c.restore();
 fs(c,`M${x+74} ${y+90}C${x+150} ${y+60} ${x+330} ${y+60} ${x+400} ${y+86}C${x+424} ${y+150} ${x+424} ${y+h-150} ${x+400} ${y+h-86}C${x+330} ${y+h-60} ${x+150} ${y+h-60} ${x+74} ${y+h-90}C${x+56} ${y+150} ${x+56} ${y+h-150} ${x+74} ${y+90}Z`,'#e8dcf4',7);
 for(const[a,b]of[[.14,.05],[.5,.045],[.86,.05],[.14,.95],[.5,.955],[.86,.95]])el(c,x+w*a,y+h*b,9,9,'#ffd24d',4)};
const grave=()=>{const gy=600;return{light:(l,z)=>{const g=(x,y,r,col,k)=>soft(l,x,y,r,r,col,k);g(760,840,760,'#ffb0c8',.16)},layers:[
 {d:.1,bev:0,tx:.2,paint(c){sky(c,Q,{low:-190});for(let i=0;i<90;i++)el(c,X0+rnd(i)*W,Y0+rnd(i+50)*480,1.2+rnd(i+9)*2,1.2+rnd(i+9)*2,al('#fff',.25+.5*rnd(i+3)));soft(c,1560,560,760,380,'#ffc08a',.55)},live(c,z){clouds('gr',Q,120,330,5,{v:5,s:41,op:.75,x:500})(c,z)}},
 {d:.9,paint(c){U.hills(c,gy+30,'#4a2c64',150,2.7);for(const[x,h]of[[1390,430],[1870,520],[40,360],[830,300]])birch(c,x,gy+10,h,'#2c1a44');for(const[x,s,t]of[[96,.9,0],[230,.8,1],[560,.72,0],[700,.86,1],[905,.8,0],[1375,.84,1],[1850,1,0]])(t?slabs:cross)(c,x,gy+4,s,'#4b3a72');for(let i=0;i<26;i++){const x=X0+i*110;line(c,[[x,gy+4],[x,gy-58]],7,'#2a1a40')}line(c,[[X0,gy-44],[X0+W,gy-44]],6,'#2a1a40')}},
 {d:1,paint(c){c.fillStyle=grad(c,0,gy,0,1180,'#7a4a38','#54302e','#33202c');c.fillRect(X0,gy,W,900);
  for(const[y,a,col]of[[700,18,'#8a5740'],[830,24,'#5f3a34'],[985,20,'#472a30']]){const p=[];for(let i=0;i<=30;i++)p.push([X0+i*W/30,y+Math.sin(i*1.3+y)*a]);line(c,p,26,al(col,.55))}
  for(let i=0;i<95;i++){const x=X0+rnd(i)*W,y=gy+70+rnd(i+60)*420,r=6+rnd(i+20)*16;el(c,x,y,r*1.3,r,mix('#9a7a70','#6a4c50',rnd(i+4)),3.5)}
  for(let i=0;i<14;i++){const x=X0+60+i*200+rnd(i)*80;let p=[[x,gy+30]];for(let j=0;j<4;j++)p.push([p[j][0]+(rnd(i*5+j)-.5)*60,p[j][1]+26+rnd(i+j)*22]);line(c,p,7,'#3a2228')}
  coffin(c,64,652,1260,404);
  fs(c,`M${X0} ${gy+52}`+Array.from({length:60},(_,i)=>{const x=X0+i*W/59;return`L${x-12} ${gy+34+rnd(i)*12}L${x+8} ${gy+62+rnd(i+7)*22}`}).join('')+`L${X0+W} ${gy-4}L${X0} ${gy-4}Z`,'#4f7a4a',7);c.fillStyle='#6a9a58';c.fillRect(X0,gy-2,W,20);
  for(let i=0;i<150;i++){const x=X0+rnd(i+11)*W;line(c,[[x,gy+4],[x+(rnd(i)-.5)*16,gy-14-rnd(i+5)*18]],4,rnd(i+8)>.5?'#7ab060':'#3f6a40')}
  stone(c,1278,gy+10,.98);
  for(const[x,s,a]of[[1086,1.0,-.2],[1452,1.0,.2]])at(c,x,gy+12,a,s,()=>PR.flowers(c,1,0))}}]}};
module.exports=S=>{S.grave=grave;LT.L.grave={...LT.T0.eve,glows:[],rays:[],bloom:.45,exp:1.02,vig:.3,fog:null}};
