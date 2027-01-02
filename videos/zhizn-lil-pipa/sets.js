// Локации: слои с параллаксом (d — глубина), запекаются один раз вместе со светом; живые детали рисуются каждый кадр
const K=require('./core');const {el,rr,line,poly,text,at,grad,rad,soft,al,dk,lt,mix,rnd,TAU,PI,clamp,lerp,fs,clip}=K;
const {ImageData}=require('@napi-rs/canvas');const LT=require('./light');let FX=null;try{FX=require('./build/fx.node')}catch(e){console.error('нет шейдеров: запустите shader/build.sh')}
const O='#120d14',X0=-420,Y0=-240,W=2760,H=1560,FL=800;const C=require('./city'),SM=require('./smoke');
const S={};
require('./sets_out')(S);require('./sets_in')(S);require('./sets_fx')(S);require('./sets_lp')(S);require('./sets_lp2')(S);
const live=new Map();
function get(n){let s=live.get(n);if(s){live.delete(n);live.set(n,s);return s}if(!S[n])throw Error('нет локации '+n);s=S[n]();s.img=[];s.name=n;live.set(n,s);if(live.size>4)live.delete(live.keys().next().value);return s}
function img(s,i){if(s.img[i])return s.img[i];const L=s.layers[i],[x,y,w,h]=L.box||[X0,Y0,W,H],k=L.k||1;const v=K.createCanvas(Math.round(w*k),Math.round(h*k)),g=v.getContext('2d');g.scale(k,k);g.translate(-x,-y);L.paint(g);
 // запекаем объём, цветной контур и фактуру; возвращаем пиксели на холст
 if(FX&&L.bake!==0){const w=v.width,h=v.height,d=v.data(),lt=LT.get(s.name).d;FX.bake(d,w,h,lt[0],lt[1],L.bev??1.05,L.tx??1,L.ln??.62);for(let p=0;p<d.length;p+=4){const a=d[p+3];if(a&&a<255){d[p]=Math.min(255,d[p]*255/a);d[p+1]=Math.min(255,d[p+1]*255/a);d[p+2]=Math.min(255,d[p+2]*255/a)}}g.setTransform(1,0,0,1,0,0);g.putImageData(new ImageData(new Uint8ClampedArray(d.buffer,d.byteOffset,d.length),w,h),0,0)}return s.img[i]=v}
// камера: дальние слои двигаются и растут медленнее ближних
function xf(c,cam,d){const z=1+(cam[2]-1)*Math.min(1.35,.4+.6*d);c.translate(960,540);c.scale(z,z);c.translate(-960-(cam[0]-960)*d,-540-(cam[1]-540)*(.25+.75*d))}
function one(c,s,i,cam,q){const L=s.layers[i];c.save();xf(c,cam,L.d);if(L.paint){const b=L.box||[X0,Y0,W,H];c.drawImage(img(s,i),b[0],b[1],b[2],b[3])}if(L.live)L.live(c,q);c.restore()}
// фон; слои с fg:1 рисуются поверх героев (передний план)
// sh.gi={d,fn}: рисунок между слоями (чудовище за домами, молнии в небе); можно список
function draw(c,n,cam,q){const s=get(n),G=q.sh&&q.sh.gi?[].concat(q.sh.gi).slice().sort((a,b)=>a.d-b.d):[];let g=0;const put=d=>{while(g<G.length&&G[g].d<=d){const o=G[g++];c.save();xf(c,cam,o.d);o.fn(c,q);c.restore()}};s.layers.forEach((L,i)=>{if(!L.fg){put(L.d-.001);one(c,s,i,cam,q)}});put(9);return s}
function front(c,n,cam,q){const s=get(n);s.layers.forEach((L,i)=>{if(L.fg)one(c,s,i,cam,q)})}
module.exports={draw,front,get,xf,S,FL,O,X0,Y0,W,H};
