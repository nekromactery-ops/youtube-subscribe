// Сборка локаций: слои с параллаксом, кэш и размытие по глубине
const K=require('./core');const {A,X0,W,Y0,H}=require('./sets_a');let B={};try{B=require('./sets_b').B}catch(e){if(e.code!='MODULE_NOT_FOUND')throw e}
const DEF={...A,...B};const live=new Map();const KQ=1.15;
function get(n){let s=live.get(n);if(s){live.delete(n);live.set(n,s);return s}s=DEF[n]();s.name=n;s.img=[];live.set(n,s);if(live.size>3)live.delete(live.keys().next().value);return s}
function layerImg(s,i){if(s.img[i])return s.img[i];const L=s.layers[i];const v=K.createCanvas(Math.round(W*KQ),Math.round(H*KQ)),g=v.getContext('2d');g.scale(KQ,KQ);g.translate(-X0,-Y0);L.paint(g);let r=v;if(L.blur){r=K.createCanvas(v.width,v.height);const h=r.getContext('2d');h.filter=`blur(${L.blur*KQ}px)`;h.drawImage(v,0,0);h.filter='none'}s.img[i]=r;return r}
function xf(c,cam,d){const z=1+(cam[2]-1)*Math.min(1.25,.35+.65*d);c.translate(960,540);c.scale(z,z);c.translate(-960-(cam[0]-960)*d,-540-(cam[1]-540)*(.25+.75*d))}
function draw(c,n,cam,q,part){const s=get(n);s.layers.forEach((L,i)=>{if(!!L.front!=(part=='front'))return;c.save();if(q.base)c.setTransform(...q.base);xf(c,cam,L.d);if(L.paint)c.drawImage(layerImg(s,i),X0,Y0,W,H);if(L.live)L.live(c,q);c.restore()});return s}
module.exports={draw,get,xf,DEF};
