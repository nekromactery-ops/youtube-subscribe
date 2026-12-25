const {GIRLS,rnd,LOOKS}=require('./rig');
const HC=['#eab54a','#241612','#d2502e','#2a1720','#7a4024','#231f33','#f2d9a0','#5a2f58','#8a5a2f'],CC=['#f07f5a','#48b8a4','#a78be0','#ffd35c','#5b9fe0','#ff8fb4','#8fcf6a','#e8566e','#f4ecff'],SK=['#fbdac4','#8e5a3c','#f8dcbd','#c08457','#fde0cf','#6e4430'];
// A crowd of classmates with varied hair, skin and clothes
module.exports=(n,o={})=>{const out={};for(let i=0;i<n;i++){const j=i+(o.off||0),nm=GIRLS[j%5],v=j>=5||o.vary;const l=v?{hair:HC[(j*4+1)%9],col:CC[(j*5+2)%9],skin:SK[(j*7+3)%6],fan:0}:{};if(v){l.hi='#ffffff44'}if(o.fan){l.fan=1;l.body='tee';l.col=v||1?CC[(j*2+1)%9]:l.col}
 const k=o.x1!=null?(n==1?.5:i/(n-1)):0;out[(o.p||'c')+i]={n:nm,crowd:true,x:(o.x0||0)+k*((o.x1||0)-(o.x0||0))+(rnd(j)-.5)*(o.jx??30),y:(o.y||990)+((i%2)?-(o.dy??46):0),s:(o.s||1.05)*(.94+rnd(j+4)*.1),seed:j*2.1,look2:l,v:v?'none':undefined,...o.pose}}return out};
