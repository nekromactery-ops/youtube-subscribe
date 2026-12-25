// YouTube thumbnail: node thumbnail.js  -> out/thumbnail_love.png (1920x1080)
const fsys=require('fs');const {createCanvas,GlobalFonts,loadImage}=require('@napi-rs/canvas');GlobalFonts.registerFromPath(__dirname+'/../../fonts/Archivo.ttf','Archivo');GlobalFonts.registerFromPath(__dirname+'/../../fonts/Bangers.ttf','Bangers');
const r=require('./rig'),s=require('./sets'),X=require('./props'),fx=require('./fx'),{glow,add}=require('./live'),{E,G}=require('./engine');const {fs,el,line,heart,rnd,TAU,O}=r;
const cv=createCanvas(1920,1080),c=cv.getContext('2d');
const ex=o=>({...G[o.g||'hang'],...E[o.e||'ok'],noShadow:1,...o});
// school corridor, soft and darker so the characters pop
c.save();c.translate(960,540);c.scale(1.35,1.35);c.translate(-900,-520);s.draw(c,'hall');c.restore();fx.defocus(cv,c,1);fx.defocus(cv,c,.8);
c.save();c.globalCompositeOperation='multiply';let g=c.createLinearGradient(0,0,1920,1080);g.addColorStop(0,'#6a4fd0');g.addColorStop(.55,'#c070d8');g.addColorStop(1,'#ff8fc0');c.fillStyle=g;c.fillRect(0,0,1920,1080);c.restore();
add(c,()=>{glow(c,1480,560,900,'255,90,180',.75);glow(c,300,900,700,'255,120,120',.35)});
const layer=(lk,list)=>{const a=fx.begin(c.getTransform());for(const[n,o,T]of list)r.person(a,n,ex(o),T);fx.end(c,lk,2.1)};
// back row, then front row of girls
layer({d:[1,-.5],rim:'#ff9ad6'},[['jin',{x:545,y:1440,s:1.55,e:'love',f:.5,open:.3,tilt:.04},1],['aisha',{x:1035,y:1500,s:1.55,e:'love',f:.5,g:'cheeks',tilt:-.05},2.2]]);
layer({d:[1,-.5],rim:'#ffb0e0'},[['zoe',{x:800,y:1650,s:1.82,e:'love',f:.5,g:'cheeks',open:.55,tilt:-.05},1.4],['chloe',{x:290,y:1630,s:1.85,e:'love',f:.5,g:'clasp',open:.75,tilt:.05},.6]]);
// Nekro
add(c,()=>glow(c,1500,560,620,'255,150,210',.6));
layer({d:[-1,-.6],rim:'#ffc4ea'},[['nekro',{x:1530,y:1465,s:2.13,e:'smug',f:-.3,glow:1,eye:'open',brow:[-.35,.35],smile:1,look:[0,0],g:'hips',tilt:-.04},.35]]);
// love light from his eyes
const eye=[[1430,540],[1590,537]];add(c,()=>{for(const[x,y]of eye){glow(c,x,y,170,'255,70,170',.4)}});
[[1195,560,1.6,-.2],[1245,760,1.0,.2],[70,640,1.15,-.25],[1862,470,1.25,.25],[1880,690,.85,-.2]].forEach(([x,y,k,a],i)=>X.at(c,x,y,1,a,()=>heart(c,0,0,k,i%3?'#ff3d6e':'#ff7ab0',9)));
fx.finish(cv,c,{bl:.3,g:['rgba(255,210,240,.12)','rgba(120,20,120,.28)']});
g=c.createLinearGradient(0,0,0,560);g.addColorStop(0,'rgba(25,8,60,.62)');g.addColorStop(1,'rgba(25,8,60,0)');c.fillStyle=g;c.fillRect(0,0,1920,560);
// text on top of everything
const word=(t,x,y,z,fill,lw)=>{c.save();c.translate(x,y);c.transform(1,-.022,0,1,0,0);c.font=`${z}px Bangers`;c.textAlign='left';c.textBaseline='alphabetic';c.lineJoin='round';c.strokeStyle='#0d0b14';c.lineWidth=lw;c.strokeText(t,0,9);c.strokeText(t,0,0);const q=c.createLinearGradient(0,-z*.75,0,0);q.addColorStop(0,fill[0]);q.addColorStop(1,fill[1]);c.fillStyle=q;c.fillText(t,0,0);const w=c.measureText(t).width;c.restore();return w};
const W=['#ffffff','#e9e4ff'],Yl=['#fff04a','#ffc400'],P=['#ff9ad0','#ff4f9e'];
word('EVERY GIRL WHO LOOKS',66,178,162,W,38);
const w1=word('INTO ',66,322,162,W,38);word('MY EYES',66+w1,322-w1*.022,162,P,38);
word('FALLS IN LOVE!',66,522,236,Yl,50);
// screaming emoji (Microsoft Fluent Emoji, MIT) with a dark sticker outline
(async()=>{const im=await loadImage(fsys.readFileSync(__dirname+'/assets/scream_fluent.png')),z=262,k=createCanvas(z,z),q=k.getContext('2d');q.drawImage(im,0,0,z,z);const sil=createCanvas(z,z),w=sil.getContext('2d');w.drawImage(k,0,0);w.globalCompositeOperation='source-in';w.fillStyle='#0d0b14';w.fillRect(0,0,z,z);
c.save();c.translate(1740,142);c.rotate(.1);for(let i=0;i<40;i++){const a=i/40*TAU;c.drawImage(sil,-z/2+Math.cos(a)*11,-z/2+Math.sin(a)*11+2)}c.drawImage(k,-z/2,-z/2);c.restore();
fsys.mkdirSync(__dirname+'/out',{recursive:true});fsys.writeFileSync(__dirname+'/out/thumbnail_love.png',cv.toBuffer('image/png'));})();
