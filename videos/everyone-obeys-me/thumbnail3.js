// Thumbnail in the look of the video: node thumbnail3.js -> out/thumbnail_love.png (1920x1080)
const fsys=require('fs');const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');GlobalFonts.registerFromPath(__dirname+'/../../fonts/Archivo.ttf','Archivo');GlobalFonts.registerFromPath(__dirname+'/../../fonts/LuckiestGuy.ttf','Luckiest Guy');
const r=require('./rig'),s=require('./sets'),X=require('./props'),fx=require('./fx'),{glow,add}=require('./live'),{E,G}=require('./engine');require('./sets2');const {fs,el,line,heart,TAU,O}=r;
const cv=createCanvas(1920,1080),c=cv.getContext('2d'),ex=o=>({...G[o.g||'hang'],...E[o.e||'ok'],noShadow:1,...o});
// the mansion from the video, soft so the characters pop
c.save();c.translate(1130,560);c.scale(1.12,1.12);c.translate(-960,-540);s.draw(c,'gate');c.restore();fx.defocus(cv,c,.75);
c.save();c.globalCompositeOperation='multiply';let g=c.createLinearGradient(0,0,1920,900);g.addColorStop(0,'#dfe4ff');g.addColorStop(.5,'#fff0fa');g.addColorStop(1,'#ffd6e8');c.fillStyle=g;c.fillRect(0,0,1920,1080);c.restore();
c.save();c.globalAlpha=.22;c.translate(560,430);c.fillStyle='#fff';for(let i=0;i<28;i++){c.rotate(TAU/28);c.beginPath();c.moveTo(0,0);c.lineTo(2300,-80);c.lineTo(2300,80);c.fill()}c.restore();
add(c,()=>{glow(c,1400,620,800,'255,110,180',.25);glow(c,560,430,620,'255,200,90',.55)});
const layer=(lk,L)=>{const a=fx.begin(c.getTransform());for(const[n,o,T]of L)r.person(a,n,ex(o),T);fx.end(c,lk,1.5)};
const lv={eye:'hearts',lashes:1,brow:[.3,.5],smile:1,blush:1,f:-.95};
layer({d:[-1,-.7],rim:'#ffe3f2'},[['f14',{...lv,x:1425,y:1185,s:1.46,g:'cheeks',open:.5,tilt:-.05},2.2]]);
layer({d:[-1,-.7],rim:'#fff0d8'},[['ivy',{...lv,x:1125,y:1262,s:1.56,g:'cheeks',open:.55,tilt:-.06},.6],['chloe',{...lv,x:1742,y:1262,s:1.6,g:'clasp',open:.45,tilt:-.08},1.4]]);
layer({d:[1,-.7],rim:'#ffe3f2'},[['jin',{...lv,f:.95,x:150,y:1235,s:1.52,g:'cheeks',open:.45,tilt:.07},1.7]]);
// the billionaire on his knees with a case full of money
const R=X.R,bill=(x,y,k,a)=>X.at(c,x,y,k,a,()=>{R(c,-90,-45,180,90,'#8fdc8a',7,8,O);R(c,-74,-30,148,60,null,4,4,'#3f9a58');el(c,0,0,24,24,'#c9f5bd',4,'#3f9a58');X.txt(c,'$',0,13,38,'#1f6a3a')});
layer({d:[-1,-.7],rim:'#ffe9a8'},[['gold',{e:'obey',smile:1,open:.4,noLegs:1,sit:150,x:1450,y:1318,s:1.3,f:-.5,g:'giveL',tilt:-.05},.8]]);
X.at(c,1160,1010,1.08,-.05,()=>{R(c,-150,-150,300,150,'#6b3518',9,16,O);R(c,-132,-132,264,120,'#d6455e',5,10,O);for(let i=0;i<3;i++)for(let j=0;j<2;j++){R(c,-128+i*86+j*6,-74+j*30,84,40,'#6fcf74',6,5,O);R(c,-98+i*86+j*6,-74+j*30,22,40,'#fff4c8',4,0,O)}for(const[x,y]of[[-60,-92],[50,-96]]){fs(c,`M${x-52} ${y+22}L${x-36} ${y-20}H${x+36}L${x+52} ${y+22}Z`,'#ffcf3a',7);line(c,[[x-28,y-8],[x+22,y-8]],6,'#fff3b0')}R(c,-160,-14,320,104,'#a85c2c',9,16,O);R(c,-26,-20,52,34,'#ffcf4a',6,5,O);R(c,-44,34,88,22,'#6b3518',6,10,O)});
add(c,()=>glow(c,570,470,560,'255,205,110',.6));
layer({d:[1,-.6],rim:'#ffe0a0'},[['nekro',{x:575,y:1478,s:2.4,e:'smug',f:.3,power:1,rage:0,eye:'half',mt:'smirk',smile:1,brow:[-.5,.6],look:[.25,0],g:'hips',tilt:.03},.35]]);
// floating hearts
[[912,520,1.35,-.2],[905,700,.95,.15],[285,235,1.1,-.25],[62,330,.9,-.2],[1275,452,.95,.15],[1585,450,1.0,-.15],[1880,420,.95,.2],[70,860,.8,.2]].forEach(([x,y,k,a],i)=>heart(c,x,y,k*1.15,i%3?'#ff3d6e':'#ff86b4',9,a));
bill(960,905,.72,-.35);bill(1000,1030,.95,.25);bill(1700,1010,.85,-.25);bill(1860,900,.6,.5);
fx.finish(cv,c,{bl:.3,g:['rgba(255,225,200,.10)','rgba(120,20,120,.22)']});
add(c,()=>{glow(c,686,452,230,'255,200,60',.75);for(const[w,h]of[[190,7],[7,130]]){c.fillStyle='rgba(255,240,170,.8)';c.beginPath();c.moveTo(686-w,452);c.lineTo(686,452-h);c.lineTo(686+w,452);c.lineTo(686,452+h);c.fill()}});
const ar='M905 236C812 206 716 236 668 306L628 272L598 420L744 400L704 356C742 304 806 286 882 312Z';c.save();c.translate(174,18);c.scale(.84,.84);c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=16;c.shadowOffsetY=9;fs(c,ar,O,30);c.shadowColor='transparent';fs(c,ar,null,17,'#fff');g=c.createLinearGradient(600,230,880,420);g.addColorStop(0,'#ff2b3d');g.addColorStop(1,'#d40022');fs(c,ar,g,0);fs(c,'M876 252C806 232 734 258 690 318',null,10,'rgba(255,190,190,.9)');c.restore();
const word=(t,x,y,z,a,b,lw)=>{c.save();c.translate(x,y);c.rotate(-.025);c.font=`${z}px "Luckiest Guy"`;c.textAlign='left';c.lineJoin='round';c.strokeStyle=O;c.lineWidth=lw;c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=18;c.shadowOffsetY=10;c.strokeText(t,0,0);c.shadowColor='transparent';c.strokeText(t,0,9);const q=c.createLinearGradient(0,-z*.72,0,0);q.addColorStop(0,a);q.addColorStop(1,b);c.fillStyle=q;c.fillText(t,0,0);const w=c.measureText(t).width;c.restore();return w};
console.log(word('GIVE ME',965,178,166,'#ffffff','#e6e9ff',38),word('EVERYTHING!',962,338,150,'#fff23a','#ffb800',38));
const o=createCanvas(1920,1080),k=o.getContext('2d');k.filter='saturate(1.22) contrast(1.05)';k.drawImage(cv,0,0);fsys.mkdirSync(__dirname+'/out',{recursive:true});fsys.writeFileSync(__dirname+'/out/thumbnail_love.png',o.toBuffer('image/png'));
