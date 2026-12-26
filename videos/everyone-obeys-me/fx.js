// Screen effects ("shaders") done with canvas compositing on small off-screen buffers.
const {createCanvas}=require('@napi-rs/canvas');const mk=(w,h)=>{const k=createCanvas(w,h);return[k,k.getContext('2d')]};
const W=1920,H=1080,[act,A]=mk(W,H),[half,B]=mk(960,540),[rim,M]=mk(960,540),[sm,Q]=mk(480,270),[sm2,Q2]=mk(480,270),[full,F]=mk(W,H);
// Per-location light: d = where the light comes from, rim colour, grade (top-left, bottom-right), floor: mirror | shadow, bloom amount
const LOOK={hall:{d:[-.5,-1],rim:'#fff2c8',g:['rgba(255,226,180,.30)','rgba(70,40,170,.34)'],mir:.24,bl:.21},hallart:{d:[.7,-1],rim:'#ffe9a8',g:['rgba(190,255,215,.22)','rgba(255,130,70,.26)'],mir:.17,bl:.21},hallsci:{d:[-.4,-1],rim:'#dff2ff',g:['rgba(160,215,255,.30)','rgba(70,60,190,.34)'],mir:.28,bl:.23},
 kitchen:{d:[.2,-1],rim:'#fff0b0',g:['rgba(255,225,140,.34)','rgba(230,90,80,.22)'],mir:.11,bl:.25},bedroom:{d:[.8,-.8],rim:'#b9c8ff',g:['rgba(80,90,220,.26)','rgba(130,50,170,.30)'],mir:.08,bl:.46},bath:{d:[-.6,-.8],rim:'#fffbe0',g:['rgba(160,240,240,.26)','rgba(60,90,200,.36)'],bl:.14},
 class:{d:[1,-.8],rim:'#fff6c4',g:['rgba(120,200,190,.24)','rgba(255,190,90,.28)'],mir:.10,bl:.21},lab:{d:[1,-.8],rim:'#f0fff0',g:['rgba(140,235,225,.26)','rgba(60,90,180,.28)'],mir:.18,bl:.25},caf:{d:[.5,-1],rim:'#fff0b8',g:['rgba(255,215,150,.28)','rgba(230,80,90,.24)'],mir:.14,bl:.23},caf2:{d:[1,-.8],rim:'#fff0b8',g:['rgba(255,225,150,.28)','rgba(40,120,130,.30)'],mir:.14,bl:.23},
 lawn:{d:[1,-.7],rim:'#ffe6a0',g:['rgba(50,60,190,.28)','rgba(20,90,110,.30)'],sh:[-.7,.32,.24],bl:.55},yard:{d:[-1,-.35],rim:'#ffd08a',g:['rgba(255,150,90,.30)','rgba(110,40,160,.36)'],sh:[1.25,.42,.30],bl:.42},yardday:{d:[-1,-.8],rim:'#fffbd0',g:['rgba(255,245,170,.30)','rgba(40,120,190,.24)'],sh:[.62,.30,.24],bl:.21},
 street:{d:[1,-.8],rim:'#fffbd0',g:['rgba(150,220,255,.22)','rgba(255,150,120,.26)'],sh:[-.6,.28,.24],bl:.20},
 stage:{d:[0,-1],rim:'#ffe9b8',g:['rgba(255,150,200,.24)','rgba(60,40,160,.34)'],mir:.16,bl:.45},lib:{d:[1,-1],rim:'#ffdf9a',g:['rgba(255,200,110,.32)','rgba(90,30,70,.34)'],bl:.38},living:{d:[0,1],rim:'#a9bcff',g:['rgba(255,140,110,.26)','rgba(70,60,200,.32)'],bl:.46},sky:{d:[-.5,-1],rim:'#ffc9ee',g:['rgba(90,110,255,.26)','rgba(230,80,190,.28)'],bl:.55},bus:{d:[0,-1],rim:'#fff6c4',g:['rgba(255,235,150,.26)','rgba(60,90,180,.26)'],bl:.21}};
const DEF={d:[-.5,-1],rim:'#ffffff',g:null,bl:.22};
const look=n=>LOOK[n]||DEF;
const xf=(c,m,k=1)=>c.setTransform(m.a*k,m.b*k,m.c*k,m.d*k,m.e*k,m.f*k);
// Floor reflection or cast shadow: list of [y, draw(ctx)] at their feet line
function ground(c,m,lk,list){if(!(lk.mir||lk.sh)||!list.length)return;B.setTransform(1,0,0,1,0,0);B.globalCompositeOperation='source-over';B.clearRect(0,0,960,540);
 for(const[y,fn]of list){xf(B,m,.5);B.translate(0,y);if(lk.mir)B.transform(1,0,0,-.62,0,0);else B.transform(1,0,-lk.sh[0],-lk.sh[1],0,0);B.translate(0,-y);fn(B)}
 B.setTransform(1,0,0,1,0,0);if(lk.sh){B.globalCompositeOperation='source-in';B.fillStyle='#1c0b3a';B.fillRect(0,0,960,540)}
 Q.clearRect(0,0,480,270);Q.filter=`blur(${lk.mir?1.6:1.2}px)`;Q.drawImage(half,0,0,480,270);Q.filter='none';
 c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=lk.mir||lk.sh[2];c.drawImage(sm,0,0,W,H);c.restore()}
// Depth of field: everything behind the actors goes soft as the camera closes in (k 0..1)
function defocus(cv,c,k){B.setTransform(1,0,0,1,0,0);B.globalCompositeOperation='copy';B.filter=`blur(${(.6+k*3.4).toFixed(2)}px)`;B.drawImage(cv,0,0,960,540);B.filter='none';B.globalCompositeOperation='source-over';c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=Math.min(1,k*2.2);c.drawImage(half,8,5,944,530,0,0,W,H);c.restore()}
// Actor layer: soft form shadow on the far side, coloured light edge on the near side
function begin(m){A.setTransform(1,0,0,1,0,0);A.globalAlpha=1;A.globalCompositeOperation='source-over';A.clearRect(0,0,W,H);xf(A,m);return A}
function end(c,lk,z){A.setTransform(1,0,0,1,0,0);const n=Math.hypot(...lk.d),dx=lk.d[0]/n,dy=lk.d[1]/n;const edge=(o,blur,col,op,al)=>{M.globalCompositeOperation='source-over';M.clearRect(0,0,960,540);M.drawImage(act,0,0,960,540);M.globalCompositeOperation='destination-out';if(blur)M.filter=`blur(${blur}px)`;M.drawImage(act,-dx*o,-dy*o,960,540);M.filter='none';M.globalCompositeOperation='source-in';M.fillStyle=col;M.fillRect(0,0,960,540);A.globalCompositeOperation='source-atop';A.globalAlpha=al;A.drawImage(rim,0,0,W,H);A.globalAlpha=1;A.globalCompositeOperation='source-over'};
 edge(-13*z,7*z,'#3a1470',0,.42);edge(3.1*z,.6,lk.rim,0,.92);
 c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(act,0,0);c.restore()}
// Glow around bright areas, colour grade, optional RGB split on impacts
function finish(cv,c,lk,o={}){c.save();c.setTransform(1,0,0,1,0,0);
 Q.globalCompositeOperation='source-over';Q.globalAlpha=1;Q.drawImage(cv,0,0,480,270);Q.globalCompositeOperation='multiply';Q2.globalCompositeOperation='source-over';Q2.drawImage(sm,0,0);Q.drawImage(sm2,0,0);Q2.drawImage(sm,0,0);Q.drawImage(sm2,0,0);Q.globalCompositeOperation='source-over';
 Q2.filter='blur(11px)';Q2.drawImage(sm,0,0);Q2.filter='blur(3px)';Q2.globalAlpha=.4;Q2.drawImage(sm,0,0);Q2.globalAlpha=1;Q2.filter='none';
 c.globalCompositeOperation='screen';c.globalAlpha=lk.bl;c.drawImage(sm2,0,0,W,H);c.globalAlpha=1;
 if(lk.g){const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,lk.g[0]);g.addColorStop(1,lk.g[1]);c.globalCompositeOperation='soft-light';c.fillStyle=g;c.fillRect(0,0,W,H)}
 if(o.split>.5){const d=o.split;F.globalCompositeOperation='source-over';for(const[col,x]of[['#ff0000',-d],['#00ffff',d]]){F.globalCompositeOperation='copy';F.drawImage(cv,0,0);F.globalCompositeOperation='multiply';F.fillStyle=col;F.fillRect(0,0,W,H);if(x<0){Q3.globalCompositeOperation='copy';Q3.drawImage(full,0,0);Q3.globalCompositeOperation='source-over';Q3.drawImage(full,x,0)}else{c.globalCompositeOperation='copy';c.drawImage(full,0,0);c.globalCompositeOperation='source-over';c.drawImage(full,x,0);c.globalCompositeOperation='lighter';c.drawImage(f3,0,0)}}}
 c.restore()}
const [f3,Q3]=mk(W,H);
module.exports={LOOK,look,defocus,ground,begin,end,finish};
