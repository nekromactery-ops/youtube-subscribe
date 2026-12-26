// YouTube thumbnail: node thumbnail.js  -> out/thumbnail.png (1920x1080)
const fsys=require('fs');const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');GlobalFonts.registerFromPath(__dirname+'/../../fonts/Archivo.ttf','Archivo');GlobalFonts.registerFromPath(__dirname+'/../../fonts/Bangers.ttf','Bangers');
const r=require('./rig'),X=require('./props'),fx=require('./fx'),{glow,add}=require('./live'),{E,G}=require('./engine');const {rnd,TAU}=r;
const cv=createCanvas(1920,1080),c=cv.getContext('2d'),ex=o=>({...G[o.g||'hang'],...E[o.e||'ok'],noShadow:1,...o});
let g=c.createLinearGradient(0,0,0,1080);g.addColorStop(0,'#2a0f5a');g.addColorStop(.6,'#a01f5c');g.addColorStop(1,'#ff6a3c');c.fillStyle=g;c.fillRect(0,0,1920,1080);
c.save();c.globalAlpha=.32;c.fillStyle='#ffb03c';c.translate(1420,430);for(let i=0;i<22;i++){c.rotate(TAU/22);c.beginPath();c.moveTo(0,0);c.lineTo(2200,-150);c.lineTo(2200,150);c.fill()}c.restore();
add(c,()=>{glow(c,1420,430,900,'255,120,50',.75);glow(c,300,1000,700,'255,60,120',.4)});
const layer=(lk,L)=>{const a=fx.begin(c.getTransform());for(const[n,o,T]of L)r.person(a,n,ex(o),T);fx.end(c,lk,2.1)};
const ob={e:'obey',noLegs:1,sit:150,kneel:1,f:.5,look:[.4,-.4]};
layer({d:[1,-.5],rim:'#ffb060'},[['pike',{...ob,x:760,y:925,s:1.05},1],['f13',{...ob,x:215,y:930,s:1.1},2],['grubb',{...ob,x:490,y:950,s:1.12},.4]]);
layer({d:[1,-.5],rim:'#ffd070'},[['gus',{...ob,x:930,y:1085,s:1.3},1.7],['gold',{...ob,x:110,y:1100,s:1.35},.8],['brock',{...ob,x:530,y:1120,s:1.45,open:.4},1.1]]);
layer({d:[-1,-.6],rim:'#ffd070'},[['nekro',{x:1425,y:1500,s:2.3,e:'smug',f:-.15,power:1,rage:.15,eye:'open',brow:[-.5,.5],smile:1,look:[0,0],g:'hips',kingcrown:0},.35]]);
fx.finish(cv,c,{bl:.3,g:['rgba(255,220,180,.10)','rgba(70,10,90,.25)']});
g=c.createRadialGradient(420,240,60,420,240,900);g.addColorStop(0,'rgba(20,5,45,.7)');g.addColorStop(1,'rgba(20,5,45,0)');c.fillStyle=g;c.fillRect(0,0,1920,1080);
const word=(t,x,y,z,fill,lw)=>{c.save();c.translate(x,y);c.transform(1,-.03,0,1,0,0);c.font=`${z}px Bangers`;c.textAlign='left';c.lineJoin='round';c.strokeStyle='#0d0b14';c.lineWidth=lw;c.strokeText(t,0,9);c.strokeText(t,0,0);const q=c.createLinearGradient(0,-z*.75,0,0);q.addColorStop(0,fill[0]);q.addColorStop(1,fill[1]);c.fillStyle=q;c.fillText(t,0,0);c.restore()};
word('EVERYONE',56,232,236,['#ffffff','#e9e4ff'],46);word('OBEYS ME!',56,462,250,['#fff04a','#ffb400'],50);
fsys.mkdirSync(__dirname+'/out',{recursive:true});fsys.writeFileSync(__dirname+'/out/thumbnail.png',cv.toBuffer('image/png'));
