const {rnd}=require('./rig');
// A crowd where neighbours never look alike. o.yg: teenagers only (school scenes). o.gap [a,b]: leave this stretch free for the hero
const ALL=[...Array(15).keys()],YOUNG=[0,1,2,3,6,8,9,10,12,13,14];
module.exports=(n,o={})=>{const out={},P=o.yg?YOUNG:ALL,x0=o.x0||0,x1=o.x1||0,[ga,gb]=o.gap||[x1,x1],W=ga-x0+x1-gb;for(let i=0;i<n;i++){const j=i*4+(o.off||0),u=(n==1?.5:i/(n-1))*W,x=u<=ga-x0?x0+u:gb+u-(ga-x0);
 out[(o.p||'c')+i]={n:'f'+P[j%P.length],crowd:true,x:x+(rnd(j)-.5)*(o.jx??24),y:(o.y||980)+((i%2)?-(o.dy??50):0),s:(o.s||1.02)*(.96+rnd(j+4)*.08),seed:j*2.1+1,...o.pose}}return out};
