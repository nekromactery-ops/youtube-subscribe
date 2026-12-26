// Character rig: every character is drawn from vectors, feet at (0,0), about 600 units tall.
const {Path2D}=require('@napi-rs/canvas');
const O='#0d0b14',TAU=Math.PI*2;
const cache=new Map();const P=d=>{let p=cache.get(d);if(!p){p=new Path2D(d);if(cache.size<4000)cache.set(d,p)}return p};
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,k)=>a+(b-a)*k;
const seg=(t,a,b)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k)};
const pop=(t,a,d=.45)=>{const k=clamp((t-a)/d);return k<=0?0:k>=1?1:1+Math.pow(2,-9*k)*Math.sin((k*10-.75)*TAU/3)*1};
const rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
function fs(c,d,fill,lw=7,st=O){const p=typeof d=='string'?P(d):d;if(fill){c.fillStyle=fill;c.fill(p)}if(lw){c.strokeStyle=st;c.lineWidth=lw;c.lineJoin=c.lineCap='round';c.stroke(p)}}
function el(c,x,y,rx,ry,fill,lw=0,st=O,r=0){c.beginPath();c.ellipse(x,y,Math.abs(rx),Math.abs(ry),r,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(lw){c.strokeStyle=st;c.lineWidth=lw;c.stroke()}}
function line(c,pts,w,col){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.lineWidth=w;c.strokeStyle=col;c.lineCap=c.lineJoin='round';c.stroke()}
function clip(c,d,fn){c.save();c.clip(typeof d=='string'?P(d):d);fn();c.restore()}
function heart(c,x,y,s,col='#e8304f',lw=6,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);fs(c,'M0 34C-46 4 -36 -34 -14 -32C-4 -31 0 -22 0 -18C0 -22 4 -31 14 -32C36 -34 46 4 0 34Z',col,lw?lw/s:0);c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(-16,-16,6,9,.6,0,TAU);c.fill();c.restore()}
function shade(h,k){if(h.length==4)h='#'+[...h.slice(1)].map(x=>x+x).join('');const n=parseInt(h.slice(1),16);return '#'+[16,8,0].map(b=>Math.round(clamp(((n>>b)&255)*k,0,255)).toString(16).padStart(2,'0')).join('')}

const LOOKS={
 nekro:{chestTape:1,skin:'#fde6d8',hair:'#17141f',hi:'#3a354a',cream:'#ece5d5',iris:'#8a4b22',style:'nekro',body:'puffer',col:'#24222e',pants:'#34313f',shoe:'#e9e6ee',mark:1},
 maya:{skin:'#f3c9a5',hair:'#7a4024',hi:'#a35f38',iris:'#3d7a4e',style:'wavy',body:'cardigan',col:'#3f9170',tee:'#fff2d8',pants:'#3e5486',shoe:'#e06a4f',glasses:1,freckles:1},
 mom:{skin:'#fbdcca',hair:'#1d1925',hi:'#403a52',cream:'#ece5d5',iris:'#8a4b22',style:'bun',body:'apron',col:'#a83a56',apron:'#f6e7c8',pants:'#4a4560',shoe:'#e9a5b4',lash:1,bags:1},
 chloe:{skin:'#fbdac4',hair:'#eab54a',hi:'#ffd985',iris:'#3a7fc0',style:'pony',body:'sweater',col:'#f07f5a',pants:'#4d6ca8',shoe:'#fff',lash:1},
 aisha:{skin:'#8e5a3c',hair:'#241612',hi:'#4a2f26',iris:'#4a2a16',style:'puffs',body:'hoodie',col:'#48b8a4',pants:'#2f3558',shoe:'#ffd25e',lash:1},
 jin:{skin:'#f8dcbd',hair:'#231f33',hi:'#4b4468',iris:'#4a3020',style:'bob',body:'sweater',col:'#a78be0',pants:'#2c2f52',shoe:'#e8566e',lash:1},
 priya:{skin:'#c08457',hair:'#2a1720',hi:'#5b3040',iris:'#5a3216',style:'braid',body:'overalls',col:'#ffd35c',pants:'#3f66a5',shoe:'#fff',lash:1},
 zoe:{skin:'#fde0cf',hair:'#d2502e',hi:'#f28255',iris:'#3c9a72',style:'buns',body:'stripes',col:'#f4f0ff',col2:'#5866c9',pants:'#39344f',shoe:'#59c2d8',freckles:1,lash:1},
 tom:{skin:'#eab994',hair:'#54361f',hi:'#7d5535',iris:'#54361f',style:'short',body:'hoodie',col:'#5b7fd0',pants:'#3a3a4c',shoe:'#eee'},
 gus:{skin:'#f2c19a',hair:'#8a4a24',hi:'#b56a38',iris:'#3a6a9a',style:'curly',body:'hawaii',col:'#2fa7a0',pants:'#c9a06a',shoe:'#e8566e',h:.86,w:1.34,hd:1.14,face:'round',glasses:'sq',freckles:1,nose:'button',belly:1,braces:1},
 brock:{skin:'#f0b992',hair:'#e6c25a',hi:'#fbe08a',iris:'#4a7a3a',style:'flat',body:'letter',col:'#b3262f',col2:'#f4ecd8',pants:'#2c3350',shoe:'#fff',h:1.2,w:1.42,hd:.93,face:'square',nose:'big',brw:13},
 ivy:{skin:'#7a4c33',hair:'#1c1418',hi:'#54344a',iris:'#2f9f86',style:'locs',body:'denim',col:'#4f74b8',tee:'#ffcf4a',pants:'#2a2438',shoe:'#fff',h:1.02,w:.93,face:'heart',nose:'button',lash:1,ear:'#ffcf4a'},
 pike:{skin:'#f6ddd0',hair:'#a9adbd',hi:'#e0e3ec',iris:'#5a6a8a',style:'gbun',body:'turtle',col:'#5a3f78',skirt:'#3a3148',pants:'#f0d4c4',shoe:'#2a2234',h:1.22,w:.8,hd:.92,face:'long',glasses:'cat',wrinkle:1,nose:'hook',lip:'#b0304a'},
 grubb:{skin:'#eda98a',hair:'#6a5040',hi:'#8a705c',iris:'#5a4a2a',style:'bald',body:'susp',col:'#e9e6dc',pants:'#5a5038',shoe:'#3a2a20',h:1,w:1.5,belly:1,face:'round',must:1,nose:'big',bags:1,brw:12},
 iris:{skin:'#c99672',hair:'#f2f0f7',hi:'#c3bedb',iris:'#7a4fc0',style:'wild',body:'robe',col:'#3c2a6a',col2:'#ffcf4a',pants:'#2a2040',skirt:'#3c2a6a',shoe:'#ffcf4a',h:.82,w:1.08,hd:1.12,face:'long',wrinkle:1,glasses:'mono',nose:'hook',ear:'#ffcf4a'},
 gold:{skin:'#e9bd9c',hair:'#3a2a22',hi:'#75594a',iris:'#3a4a6a',style:'slick',body:'suit',col:'#22304f',col2:'#d9b04a',pants:'#1b2540',shoe:'#14101c',h:1.15,w:1.1,hd:.95,face:'square',goatee:1,nose:'hook'},
 dana:{skin:'#a9704a',hair:'#4a2418',hi:'#8a4a30',iris:'#4a3018',style:'side',body:'blazer',col:'#e0a020',tee:'#fff',pants:'#2a2a3a',shoe:'#c03040',h:1.04,w:.95,face:'heart',lash:1,lip:'#c23a4a',ear:'#fff'},
 lily:{skin:'#f7c9a6',hair:'#e6c25a',hi:'#fbe08a',iris:'#4a7a3a',style:'tails',body:'dress',col:'#ff9cc6',pants:'#fff',shoe:'#e8566e',h:.62,w:.96,hd:1.38,face:'round',nose:'button',freckles:1,lash:1},
 mayor:{skin:'#8e5a3c',hair:'#d9d9e2',hi:'#ffffff',iris:'#3a2010',style:'afro',body:'suit',col:'#4a4f66',col2:'#c03040',sash:1,pants:'#3a3f55',shoe:'#17131f',h:1.06,w:1.34,belly:1,face:'round',must:1,nose:'big'},
 cop:{skin:'#f0c4a4',hair:'#4a3020',hi:'#6a4a38',iris:'#3a5a7a',style:'cap',capc:'#27365f',body:'police',col:'#3f5f9f',pants:'#27365f',shoe:'#14101c',h:1.12,w:1.15,hd:.94,face:'square',nose:'std',brw:11},
 leo:{skin:'#7b4c33',hair:'#1b1413',hi:'#3a2b28',iris:'#3a2010',style:'short',body:'tee',col:'#e9b03c',pants:'#40506e',shoe:'#eee'}};
// Background people: every one differs in build, face, hair and clothes
const FOLK=[
 {skin:'#fbdac4',hair:'#d2502e',hi:'#f28255',style:'mohawk',body:'tee',col:'#2c2a3c',h:1.08,w:.9,face:'long',nose:'hook'},
 {skin:'#5f3b29',hair:'#17100f',hi:'#3a2b28',style:'afro',body:'hoodie',col:'#ffb23e',h:1.02,w:1,face:'heart',ear:'#ffcf4a',lash:1},
 {skin:'#f3cfae',hair:'#2f6fb0',hi:'#5f9fe0',style:'beanie',capc:'#7ecb5f',body:'stripes',col:'#fff',col2:'#e8566e',h:.9,w:1.1,hd:1.08,face:'round',glasses:'sq',nose:'button'},
 {skin:'#d9a37a',hair:'#5a4fa0',hi:'#8a7fd0',style:'hijab',body:'dress',col:'#4a9f8a',h:1,w:.98,face:'heart',lash:1,nose:'button'},
 {skin:'#f7d9c4',hair:'#c9c9d6',hi:'#fff',style:'bald',body:'blazer',col:'#7a5a40',tee:'#fff',h:1.02,w:1.25,belly:1,face:'round',beard:'#d9d9e2',glasses:1,wrinkle:1,nose:'big'},
 {skin:'#a8704c',hair:'#241612',hi:'#5a3a30',style:'slick',body:'letter',col:'#2f7a4a',col2:'#f4ecd8',h:1.18,w:1.1,hd:.94,face:'square',nose:'std',goatee:1},
 {skin:'#fde0cf',hair:'#f2d9a0',hi:'#fff4cf',style:'long',capc:'#e8566e',body:'overalls',col:'#ff9cc6',pants:'#7a5ab8',h:.98,w:.9,face:'std',lash:1,freckles:1},
 {skin:'#e8b088',hair:'#3a2418',hi:'#6a4430',style:'side',body:'apron',col:'#e07a3a',apron:'#fff',h:1.05,w:1.3,belly:1,face:'square',must:1,nose:'big'},
 {skin:'#c08457',hair:'#2a1720',hi:'#5b3040',style:'braid',body:'denim',col:'#c94f7c',tee:'#fff',h:.95,w:1.12,face:'round',lash:1,nose:'button'},
 {skin:'#f8dcbd',hair:'#231f33',hi:'#4b4468',style:'pixie',body:'turtle',col:'#ffcf4a',h:.94,w:.85,face:'heart',lash:1,glasses:'cat',nose:'button'},
 {skin:'#8e5a3c',hair:'#241612',hi:'#4a2f26',style:'locs',body:'hawaii',col:'#e8566e',h:1.12,w:1.02,face:'long',nose:'big'},
 {skin:'#f0c4a4',hair:'#7a7f95',hi:'#b9bdd0',style:'gbun',body:'robe',col:'#8f5fae',col2:'#fff',h:.86,w:1.2,face:'round',wrinkle:1,glasses:1,skirt:'#8f5fae'},
 {skin:'#eab994',hair:'#e07a2a',hi:'#ffb060',style:'curly',body:'tee',col:'#5b9fe0',h:.84,w:.92,hd:1.12,face:'std',freckles:1,nose:'button'},
 {skin:'#6e4430',hair:'#1b1413',hi:'#3a2b28',style:'flat',body:'police',col:'#e9b03c',h:1.14,w:1.22,hd:.93,face:'square',nose:'big'},
 {skin:'#fbd3b8',hair:'#8a2f5a',hi:'#c05a8a',style:'buns',body:'blazer',col:'#2f9fae',tee:'#ffe9a8',h:.98,w:1.05,face:'heart',lash:1,lip:'#c23a5a'}];
FOLK.forEach((k,i)=>LOOKS['f'+i]={iris:['#8a4b22','#3a7fc0','#3c9a72','#4a3020'][i%4],pants:['#2f3558','#4a4560','#3f66a5','#5a4038','#2a2a3a'][i%5],shoe:['#fff','#e8566e','#ffd25e','#2a2234'][i%4],...k});
const GIRLS=['chloe','aisha','jin','priya','zoe'];

function wavyBlob(c,cx,cy,r,n,col,lw=7){c.beginPath();for(let i=0;i<=n;i++){const a=i/n*TAU,a0=(i-.5)/n*TAU;if(!i)c.moveTo(cx+r*Math.cos(a),cy+r*Math.sin(a));else c.quadraticCurveTo(cx+r*1.28*Math.cos(a0),cy+r*1.28*Math.sin(a0),cx+r*Math.cos(a),cy+r*Math.sin(a))}c.closePath();c.fillStyle=col;c.fill();c.strokeStyle=O;c.lineWidth=lw;c.stroke()}

const R0=(c,x,y,w,h,f)=>{c.beginPath();c.roundRect(x,y,w,h,10);c.fillStyle=f;c.fill();c.lineWidth=6;c.strokeStyle=O;c.stroke()};
function hairBack(c,k,sw,f){const h=k.hair;
 switch(k.style){
 case'nekro':fs(c,'M-92 -30C-108 40 -98 78 -84 92C-60 70 60 70 84 92C98 78 108 40 92 -30Z',h);break;
 case'wavy':c.save();c.transform(1,0,sw*.25,1,0,0);fs(c,'M-92 -30C-122 20 -100 50 -116 88C-126 120 -108 150 -78 146C-40 156 40 156 78 146C108 150 126 120 116 88C100 50 122 20 92 -30Z',h);fs(c,'M-96 60C-88 90 -100 110 -92 130M94 60C86 90 100 110 92 130',null,5,k.hi);c.restore();break;
 case'bob':fs(c,'M-96 -30C-112 40 -108 84 -98 96C-60 104 60 104 98 96C108 84 112 40 96 -30Z',h);break;
 case'pony':c.save();c.translate(f>=0?-66:66,-66);c.rotate((f>=0?1:-1)*(.25+sw*1.1));if(f<0)c.scale(-1,1);fs(c,'M10 -14C-60 -50 -110 -6 -96 60C-90 100 -100 120 -118 134C-70 140 -40 110 -36 60C-34 30 -10 20 14 18Z',h);fs(c,'M-70 -6C-80 30 -66 70 -78 104',null,5,k.hi);el(c,0,0,16,20,'#e8566e',6);c.restore();break;
 case'puffs':wavyBlob(c,-84,-84+sw*8,46,9,h);wavyBlob(c,84,-84-sw*8,46,9,h);break;
 case'buns':for(const s of[-1,1]){el(c,s*64,-104,34,32,h,7);fs(c,s<0?'M-78 -112C-70 -124 -54 -122 -50 -108':'M50 -112C58 -124 74 -122 78 -108',null,5,k.hi)}break;
 case'braid':break;
 case'curly':wavyBlob(c,0,-34,98,13,h);break;
 case'afro':wavyBlob(c,0,-40,116,17,h);break;
 case'wild':c.save();c.rotate(sw*.3);{c.beginPath();const n=17;for(let i=0;i<=n;i++){const a=i/n*TAU+.2,a0=(i-.5)/n*TAU+.2,r1=104,r2=148+22*rnd(i);if(!i)c.moveTo(r1*Math.cos(a),-20+r1*Math.sin(a));else c.quadraticCurveTo(r2*Math.cos(a0),-20+r2*Math.sin(a0),r1*Math.cos(a),-20+r1*Math.sin(a))}c.closePath();c.fillStyle=h;c.fill();c.lineWidth=7;c.strokeStyle=O;c.stroke()}c.restore();break;
 case'locs':for(let i=0;i<9;i++){const x=-88+i*22,l=118+((i*37)%30),b=sw*60+(x*.12);line(c,[[x*.9,-40],[x,60],[x+b*.5,l]],25,O);line(c,[[x*.9,-40],[x,60],[x+b*.5,l]],14,h);el(c,x+b*.45,l-16,9,7,i%2?'#ffcf4a':'#e8566e',3.5)}break;
 case'long':c.save();c.transform(1,0,sw*.25,1,0,0);fs(c,'M-92 -30C-112 40 -108 120 -104 176C-60 190 60 190 104 176C108 120 112 40 92 -30Z',h);fs(c,'M-86 50C-84 90 -84 130 -86 160M86 50C84 90 84 130 86 160',null,5,k.hi);c.restore();break;
 case'tails':for(const s of[-1,1]){c.save();c.translate(s*84,-30);c.rotate(s*(-.35)+sw*1.4);fs(c,`M0 -14C${s*60} -30 ${s*76} 40 ${s*40} 104C${s*30} 70 ${s*4} 50 0 14Z`,h);el(c,s*4,0,13,17,'#e8566e',6);c.restore()}break;
 case'gbun':el(c,0,-134,42,34,h,7);fs(c,'M-26 -140C-10 -156 14 -156 26 -140M-18 -122C-6 -132 8 -132 18 -122',null,4.5,k.hi);line(c,[[-52,-150],[50,-122]],11,O);line(c,[[-52,-150],[50,-122]],5,'#e8566e');break;
 case'hijab':fs(c,'M-98 -30C-116 60 -108 130 -92 168C-50 190 50 190 92 168C108 130 116 60 98 -30C96 -140 -96 -140 -98 -30Z',h);break;
 case'bun':el(c,14+sw*6,-128,46,38,h,7);fs(c,'M-14 -136C0 -154 34 -152 44 -134M-4 -118C10 -128 30 -126 40 -114',null,5,k.hi);fs(c,'M-92 -30C-104 30 -96 60 -88 70L88 70C96 60 104 30 92 -30Z',h);break;
 }}
function hairFront(c,k,sw,f){const h=k.hair;c.save();c.translate(f*7,0);
 switch(k.style){
 case'nekro':for(const s of[-1,1]){c.save();c.scale(s,1);
   fs(c,'M0 -82C44 -76 78 -28 76 60C92 40 98 -10 84 -52C66 -92 20 -98 0 -92Z',k.cream,5);fs(c,'M14 -74C52 -58 78 -20 78 26',null,4,'#b9ae97');
   c.save();c.transform(1,0,-sw*.12*s,1,0,0);fs(c,'M-3 -108C26 -128 84 -122 104 -66C114 -30 112 24 100 88C92 84 88 66 86 50C92 0 74 -52 0 -84Z',h);fs(c,'M30 -106C64 -104 88 -78 94 -40M44 -90C70 -82 84 -58 90 -20',null,5,k.hi);c.restore();c.restore()}break;
 case'wavy':fs(c,'M-92 34C-112 -60 -70 -122 6 -120C82 -120 112 -58 94 40C82 6 78 -18 60 -44C20 -30 -20 -40 -34 -62C-46 -36 -78 -16 -92 34Z',h);fs(c,'M-70 -56C-50 -96 -10 -106 20 -102M44 -96C70 -84 82 -60 86 -36',null,5,k.hi);
   c.save();c.translate(66,-54);c.rotate(.4);fs(c,'M0 -20L6 -6L20 -5L9 5L13 19L0 11L-13 19L-9 5L-20 -5L-6 -6Z','#ffd35c',5);c.restore();break;
 case'bob':fs(c,'M-94 60C-116 -60 -80 -122 0 -122C80 -122 116 -60 94 60C84 40 80 10 78 -18C40 -30 -40 -30 -78 -18C-80 10 -84 40 -94 60Z',h);fs(c,'M-60 -82C-30 -100 20 -102 54 -86M-28 -28V-60M22 -28V-56',null,5,k.hi);break;
 case'pony':fs(c,'M-90 20C-108 -70 -66 -122 0 -122C66 -122 108 -70 90 20C82 -20 66 -46 40 -62C10 -36 -50 -30 -74 -36C-84 -20 -88 0 -90 20Z',h);fs(c,'M-56 -80C-30 -104 20 -104 50 -88',null,5,k.hi);break;
 case'puffs':fs(c,'M-90 10C-104 -76 -60 -118 0 -118C60 -118 104 -76 90 10C80 -34 46 -58 0 -58C-46 -58 -80 -34 -90 10Z',h);fs(c,'M0 -116V-60M-50 -84C-40 -94 -28 -98 -18 -100',null,5,k.hi);break;
 case'buns':fs(c,'M-90 24C-108 -70 -66 -120 0 -120C66 -120 108 -70 90 24C84 -10 74 -30 62 -42L46 -22L26 -46L4 -22L-20 -46L-42 -22L-62 -42C-74 -30 -84 -10 -90 24Z',h);fs(c,'M-50 -86C-24 -104 24 -104 50 -86',null,5,k.hi);break;
 case'braid':fs(c,'M-92 40C-110 -70 -66 -120 0 -120C66 -120 110 -70 92 40C88 -10 60 -60 0 -84C-60 -60 -88 -10 -92 40Z',h);fs(c,'M-44 -88C-64 -72 -76 -50 -82 -20M44 -88C64 -72 76 -50 82 -20',null,5,k.hi);break;
 case'bun':fs(c,'M-92 40C-112 -64 -70 -122 0 -122C70 -122 112 -64 92 40C86 -8 66 -40 34 -66C0 -34 -56 -34 -76 -16C-86 0 -88 20 -92 40Z',h);fs(c,'M34 -66C60 -96 40 -116 10 -121C24 -100 20 -84 6 -58Z',k.cream,5);break;
 case'flat':fs(c,'M-86 -2L-93 -92L-86 -142C-40 -152 40 -152 86 -142L93 -92L86 -2C82 -30 74 -46 62 -54H-62C-74 -46 -82 -30 -86 -2Z',h);fs(c,'M-60 -130V-104M-30 -134V-108M0 -136V-110M30 -134V-108M60 -130V-104',null,5,k.hi);break;
 case'curly':{const q=[[-80,-34,30],[-70,-76,34],[-36,-104,36],[6,-112,36],[46,-100,36],[76,-66,33],[84,-28,28],[-44,-66,28],[-6,-74,30],[34,-68,28]];for(const[x,y,z]of q)el(c,x,y,z+4,z+4,O);for(const[x,y,z]of q)el(c,x,y,z,z,h);for(const[x,y,z]of q){c.beginPath();c.arc(x,y,z*.55,3.4,5.6);c.lineWidth=5;c.strokeStyle=k.hi;c.stroke()}}break;
 case'afro':fs(c,'M-86 6C-104 -70 -60 -104 0 -104C60 -104 104 -70 86 6C76 -34 44 -56 0 -56C-44 -56 -76 -34 -86 6Z',h,0);fs(c,'M-86 6C-76 -34 -44 -56 0 -56C44 -56 76 -34 86 6',null,6);fs(c,'M-70 -110C-50 -130 -20 -138 0 -138M-96 -70C-94 -84 -88 -94 -82 -100',null,5,k.hi);break;
 case'wild':fs(c,'M-90 14C-112 -70 -76 -116 -30 -108C-20 -134 30 -134 40 -106C86 -112 110 -60 90 14C84 -20 70 -40 50 -44C44 -66 14 -74 0 -58C-14 -76 -44 -66 -50 -44C-72 -40 -84 -20 -90 14Z',h);fs(c,'M-60 -84C-46 -96 -34 -98 -22 -96M10 -112C24 -112 34 -104 40 -94M66 -78C76 -66 82 -54 84 -40',null,5,k.hi);break;
 case'locs':fs(c,'M-90 6C-104 -76 -60 -120 0 -120C60 -120 104 -76 90 6C80 -40 46 -66 0 -70C-46 -66 -80 -40 -90 6Z',h);fs(c,'M-60 -58C-56 -80 -44 -98 -30 -108M-26 -68C-22 -88 -14 -102 -6 -112M26 -68C24 -88 20 -102 14 -112M60 -58C58 -78 48 -96 38 -106',null,5,k.hi);for(const s of[-1,1]){line(c,[[s*78,-28],[s*90,30],[s*88,74]],23,O);line(c,[[s*78,-28],[s*90,30],[s*88,74]],13,h);el(c,s*88,62,9,7,'#ffcf4a',3.5)}fs(c,'M-92 -34C-70 -92 70 -92 92 -34L88 -52C66 -112 -66 -112 -88 -52Z','#e8566e',5);break;
 case'long':fs(c,'M-92 60C-112 -60 -76 -122 0 -122C76 -122 112 -60 92 60C86 0 76 -40 20 -76C-10 -40 -60 -30 -78 -10C-86 10 -90 30 -92 60Z',h);fs(c,'M-92 -46C-76 -104 76 -104 92 -46L95 -64C78 -128 -78 -128 -95 -64Z',k.capc||'#5866c9',5);break;
 case'tails':fs(c,'M-90 12C-106 -74 -62 -120 0 -120C62 -120 106 -74 90 12C82 -26 60 -40 44 -38L26 -56L8 -36L-14 -56L-32 -36C-60 -42 -82 -26 -90 12Z',h);fs(c,'M0 -118V-70M-50 -90C-40 -98 -28 -102 -18 -104',null,5,k.hi);break;
 case'gbun':fs(c,'M-86 8C-104 -80 -60 -118 0 -118C60 -118 104 -80 86 8C82 -36 54 -74 0 -80C-54 -74 -82 -36 -86 8Z',h);fs(c,'M-60 -62C-46 -84 -24 -98 0 -104M60 -62C50 -80 34 -94 16 -101',null,5,k.hi);break;
 case'bald':for(const s of[-1,1])fs(c,`M${s*80} -26C${s*104} -30 ${s*104} 30 ${s*80} 34Z`,h);fs(c,'M-60 -70C-30 -104 40 -106 66 -62M-52 -60C-20 -92 40 -92 70 -50',null,6,h);fs(c,'M-44 -58C-34 -72 -22 -78 -10 -80',null,7,'rgba(255,255,255,.7)');break;
 case'slick':fs(c,'M-86 0C-102 -84 -52 -128 10 -126C76 -124 102 -80 86 0C82 -30 74 -52 60 -64C20 -86 -30 -82 -62 -58C-74 -46 -82 -28 -86 0Z',h);fs(c,'M-56 -66C-40 -98 0 -110 40 -108M-30 -74C-10 -94 20 -100 56 -92M4 -80C24 -88 48 -86 66 -74',null,5,k.hi);break;
 case'side':fs(c,'M-90 44C-110 -60 -72 -124 10 -122C84 -120 108 -60 92 44C88 10 84 -10 78 -26C40 -34 -6 -50 -30 -84C-40 -44 -74 -30 -80 -8C-86 10 -88 26 -90 44Z',h);fs(c,'M-24 -100C10 -72 50 -58 82 -50M10 -108C36 -96 62 -84 84 -74',null,5,k.hi);break;
 case'pixie':fs(c,'M-88 26C-108 -70 -66 -124 6 -122C74 -122 108 -70 88 20L74 -14L64 -36C20 -30 -30 -44 -52 -20L-70 -10Z',h);fs(c,'M-54 -64C-20 -96 30 -98 62 -74',null,5,k.hi);break;
 case'mohawk':fs(c,'M-30 -78L-50 -140L-24 -124L-20 -176L6 -134L30 -178L32 -124L60 -142L34 -78C14 -88 -10 -88 -30 -78Z',h);fs(c,'M-8 -100L-10 -140M14 -100L20 -144',null,5,k.hi);for(const s of[-1,1])fs(c,`M${s*82} 4C${s*92} -40 ${s*80} -70 ${s*58} -84`,null,5,'rgba(20,10,30,.3)');break;
 case'cap':fs(c,'M-86 14C-92 -20 -86 -40 -80 -46H80C86 -40 92 -20 86 14L76 -20H-76Z',h);fs(c,'M-100 -44C-116 -120 -70 -150 0 -150C70 -150 116 -120 100 -44C50 -60 -50 -60 -100 -44Z',k.capc);fs(c,'M-98 -46C-50 -62 50 -62 98 -46C70 -18 -70 -18 -98 -46Z','#14182c',6);fs(c,'M0 -124L10 -106L30 -104L15 -90L19 -70L0 -80L-19 -70L-15 -90L-30 -104L-10 -106Z','#ffd34d',4);break;
 case'beanie':fs(c,'M-88 30C-96 -10 -90 -30 -84 -40H84C90 -30 96 -10 88 30L70 -10L50 -30L20 -14L-10 -32L-40 -12L-68 -20Z',h);fs(c,'M-94 -40C-106 -110 -60 -150 0 -150C60 -150 106 -110 94 -40Z',k.capc);R0(c,-100,-62,200,34,shade(k.capc,.8));el(c,0,-156,20,18,'#fff',6);break;
 case'hijab':c.beginPath();c.moveTo(-98,-30);c.bezierCurveTo(-98,-150,98,-150,98,-30);c.bezierCurveTo(104,60,70,140,0,136);c.bezierCurveTo(-70,140,-104,60,-98,-30);c.closePath();c.moveTo(-70,-20);c.bezierCurveTo(-76,44,-46,92,0,96);c.bezierCurveTo(46,92,76,44,70,-20);c.bezierCurveTo(64,-84,-64,-84,-70,-20);c.closePath();c.fillStyle=h;c.fill('evenodd');c.strokeStyle=O;c.lineWidth=6;c.stroke();fs(c,'M-80 60C-50 120 40 130 84 96M-88 20C-90 0 -88 -40 -76 -64',null,4.5,k.hi);break;
 case'short':fs(c,'M-88 6C-108 -80 -60 -132 6 -124C70 -132 108 -78 88 6C82 -20 76 -36 62 -48C30 -34 0 -60 -24 -46C-44 -56 -70 -44 -76 -30Z',h);fs(c,'M-50 -88C-20 -108 24 -106 52 -88',null,5,k.hi);break;}
 c.restore()}

const FACES={std:'M-80 -24C-86 44 -56 92 0 102C56 92 86 44 80 -24C80 -100 -80 -100 -80 -24Z',round:'M-88 -20C-98 54 -62 98 0 102C62 98 98 54 88 -20C86 -102 -86 -102 -88 -20Z',square:'M-82 -24C-86 30 -86 66 -68 88C-44 108 44 108 68 88C86 66 86 30 82 -24C82 -100 -82 -100 -82 -24Z',long:'M-74 -24C-82 50 -50 118 0 126C50 118 82 50 74 -24C76 -104 -76 -104 -74 -24Z',heart:'M-83 -24C-90 34 -38 98 0 108C38 98 90 34 83 -24C82 -102 -82 -102 -83 -24Z'};
// The Eye: a crown burns in the iris. m: 0 gold (in control) .. 1 red (out of control)
const mixc=(a,b,k)=>{const f=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),p=f(a),q=f(b);return '#'+p.map((v,i)=>Math.round(lerp(v,q[i],k)).toString(16).padStart(2,'0')).join('')};
function crown(c,x,y,s,col,lw=0,st=O){c.save();c.translate(x,y);c.scale(s,s);fs(c,'M-15 11L-19 -9L-9 -1L0 -15L9 -1L19 -9L15 11Z',col,lw,st);c.restore()}
function eyeIris(c,x,y,r,T,m,dull){const a=mixc('#ffb400','#ff1f3d',m),b=mixc('#7a3a00','#4a0010',m);el(c,x,y,r+4,r+5,b);c.save();c.translate(x,y);c.rotate(T*(dull?.6:2.2));for(let i=0;i<8;i++){c.rotate(TAU/8);fs(c,`M-3 ${-r*.55}L0 ${-r-3}L3 ${-r*.55}Z`,a,0)}c.restore();c.strokeStyle=a;c.lineWidth=2.6;c.beginPath();c.arc(x,y,r*.98,0,TAU);c.stroke();el(c,x,y,r*.62,r*.62,'#1a0508');crown(c,x,y+.5,r/(dull?34:27),dull?a:'#fff6cf');if(!dull)el(c,x-r*.42,y-r*.5,r*.2,r*.26,'#fff')}
function eye(c,k,x,y,side,e,T){let kind=e.eye||'open';if(kind=='none'||(e.patch&&side>0))return;const pw=side>0?(e.power||0):(e.power2||0);if(pw>.3&&['closed','happy','half'].includes(kind))kind='open';const lk=e.look||[0,0];c.save();c.translate(x,y);
 let b=1;if(!['closed','happy','hearts'].includes(kind)){const s=e.seed||1,p=(T*.31+s*.37)%1;b=p<.03?Math.abs(p-.015)/.015:1}
 if(kind=='closed'){fs(c,'M-20 4C-10 14 10 14 20 4',null,7)}
 else if(kind=='happy'){fs(c,'M-20 8C-12 -10 12 -10 20 8',null,7)}
 else if(kind=='hearts'){const z=.8+.09*Math.sin(T*9);heart(c,0,2,z,'#ee2b52',5);if(e.lashes)fs(c,side<0?'M-26 -18L-37 -25M-19 -27L-26 -38':'M26 -18L37 -25M19 -27L26 -38',null,5.5)}
 else{const R=kind=='wide'?1.16:1,q=(kind=='half'?.62:1)*b;c.scale(1,Math.max(.08,q));const ep=new Path2D();ep.ellipse(0,0,20*R,25*R,0,0,TAU);
  c.fillStyle='#fff';c.fill(ep);c.save();c.clip(ep);const ix=lk[0]*8,iy=lk[1]*9,r=kind=='wide'?11:15.5;
  if(pw>.05){eyeIris(c,ix*.4,iy*.4,14+3*pw,T,e.rage||0)}
  else if(e.obey){eyeIris(c,ix*.3,iy*.3,13,T,e.rage||0,1)}
  else if(e.glow){el(c,ix,iy,r+3,r+4,'#ff3f8e');c.strokeStyle='#ffd1ea';c.lineWidth=3;c.beginPath();for(let i=0;i<34;i++){const a=i*.42-T*5,rr=i*.46;c.lineTo(ix+Math.cos(a)*rr,iy+Math.sin(a)*rr)}c.stroke();el(c,ix-5,iy-7,4.5,5.5,'#fff')}
  else{el(c,ix,iy,r,r+2,k.iris,4,'#1a0f0a');el(c,ix,iy+1,r*.5,r*.55,'#120b0a');el(c,ix-5,iy-7,5.5,6.5,'#fff');el(c,ix+6,iy+7,2.6,2.8,'rgba(255,255,255,.8)')}
  c.restore();
  c.strokeStyle=O;c.lineCap='round';c.lineWidth=7.5;c.beginPath();c.ellipse(0,0,20*R,25*R,0,Math.PI*1.06,Math.PI*1.94);c.stroke();c.lineWidth=2.6;c.beginPath();c.ellipse(0,0,20*R,25*R,0,0,TAU);c.stroke();
  if(k.lash)fs(c,side<0?'M-18 -13L-28 -20M-12 -20L-19 -29':'M18 -13L28 -20M12 -20L19 -29',null,5)}
 c.restore()}
function mouth(c,x,y,open,sm,k,vw=.5,mt){c.save();c.translate(x,y);
 if(mt=='grit'&&open<.3){R0(c,-24,-8,48,20,'#fff');line(c,[[-22,2],[22,2]],3.5,O);for(const q of[-12,0,12])line(c,[[q,-6],[q,10]],3.5,O);c.restore();return}
 if(open<.1&&mt=='smirk'){fs(c,'M-18 4C-6 10 10 8 24 -8',null,6.5);c.restore();return}
 if(open<.1&&mt=='wavy'){fs(c,'M-24 2q6 -9 12 0t12 0t12 0t12 0',null,6);c.restore();return}
 if(open<.1&&mt=='o'){el(c,0,4,8,10,'#7a1a2c',5.5);c.restore();return}
 if(open<.1&&k.lip)fs(c,'M-18 0C-8 -7 -3 -4 0 -2C3 -4 8 -7 18 0C8 10 -8 10 -18 0Z',k.lip,0);
 c.scale(open<.1?1:lerp(.66,1.2,vw),open<.1?1:lerp(1.12,.9,vw));
 if(open<.1){const q=sm*13;fs(c,`M-22 ${-q*.55}C-10 ${q*.85} 10 ${q*.85} 22 ${-q*.55}`,null,6.5)}
 else{const w=19+open*5+Math.max(0,sm)*5,h=8+open*27,t=-sm*5;const d=`M${-w} ${t}C${-w*.5} ${-2+sm*3} ${w*.5} ${-2+sm*3} ${w} ${t}C${w*.95} ${h*.9} ${w*.4} ${h} 0 ${h}C${-w*.4} ${h} ${-w*.95} ${h*.9} ${-w} ${t}Z`;const p=new Path2D(d);
  c.fillStyle='#7a1a2c';c.fill(p);c.save();c.clip(p);el(c,0,h*1.02,w*.62,h*.42,'#ef6b78');c.fillStyle='#fff';c.fillRect(-w,-9,w*2,9+Math.min(7,h*.22));if(k.braces)line(c,[[-w,1],[w,1]],3,'#8f97b5');c.restore();c.lineWidth=6;c.strokeStyle=O;c.lineJoin='round';if(k.lip){c.lineWidth=13;c.strokeStyle=O;c.stroke(p);c.lineWidth=7;c.strokeStyle=k.lip}c.stroke(p)}
 c.restore()}

function shadesOn(c,x=0,y=8,s=1,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);fs(c,'M-86 -14L-62 -14M62 -14L86 -14M-10 -10C-4 -16 4 -16 10 -10',null,8);for(const q of[-1,1]){c.save();c.scale(q,1);fs(c,'M8 -20L68 -20C70 16 58 30 38 30C18 30 8 14 8 -20Z','#16141f',6);fs(c,'M20 -10L34 -10L22 12Z','rgba(255,255,255,.35)',0);c.restore()}c.restore()}
function bucket(c,x,y,s,rot){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);fs(c,'M-84 -128L84 -128L112 92C60 112 -60 112 -112 92Z','#9fb4c6',8);clip(c,'M-84 -128L84 -128L112 92C60 112 -60 112 -112 92Z',()=>{c.fillStyle='rgba(20,30,60,.18)';c.fillRect(34,-140,90,260);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(-72,-120,18,220)});fs(c,'M-108 62C-60 82 60 82 108 62M-90 -88C-50 -76 50 -76 90 -88',null,6);fs(c,'M-110 70C-140 170 140 170 110 70',null,7,'#56616f');c.restore()}

function head(c,k,o,T){const FACE=FACES[k.face||'std'];const f=o.f||0,dx=f*21,sw=o.sway||0,e=o;
 if(o.back){c.save();hairBack(c,k,sw,f);fs(c,'M-88 20C-108 -80 -64 -122 0 -122C64 -122 108 -80 88 20C80 90 40 100 0 100C-40 100 -80 90 -88 20Z',k.hair);fs(c,'M-50 -84C-24 -104 24 -104 50 -84M-40 20C-34 50 -36 70 -40 84M36 14C34 50 38 66 40 84',null,5,k.hi);if(k.style=='braid'){for(let i=0;i<4;i++)el(c,0,70+i*30,20-i*2,20,k.hair,6)}c.restore();return}
 hairBack(c,k,sw,f);
 for(const s of[-1,1]){const w=1-s*f*.35;if(w>.75){el(c,s*82,14,13*w,20,k.skin,6)}}
 if(k.ear)for(const s of[-1,1])if(1-s*f*.35>.75)el(c,s*85,46,9,9,k.ear,4);
 if(k.mark){c.strokeStyle=O;c.lineWidth=7;c.beginPath();c.arc(-88,42,8,0,TAU);c.stroke();c.strokeStyle='#cfd4de';c.lineWidth=3.5;c.stroke()}
 fs(c,FACE,k.skin);
 clip(c,FACE,()=>{c.fillStyle='rgba(190,70,60,.16)';c.beginPath();c.moveTo(90,-110);c.lineTo(58+f*10,-30);c.quadraticCurveTo(66+f*10,50,10,110);c.lineTo(100,110);c.fill();
  if(!(k.style=='nekro'))  {c.fillStyle='rgba(110,30,50,.16)';c.fillRect(-90,-110,180,72)}
  const bl=(e.blush??.35);c.globalAlpha=clamp(bl);el(c,-52+dx,46,19,11,'#f2808a');el(c,52+dx,46,19,11,'#f2808a');c.globalAlpha=1;
  if(k.freckles){c.fillStyle=shade(k.skin,.72);for(const [a,b] of[[-54,36],[-44,42],[-60,45],[46,36],[56,42],[44,46]]){c.beginPath();c.arc(a+dx,b,2.6,0,TAU);c.fill()}}});
 if(k.wrinkle)fs(c,`M${-66+dx} 30l-10 6M${-64+dx} 38l-8 8M${66+dx} 30l10 6M${64+dx} 38l8 8M${-34+dx} 60C${-42+dx} 72 ${-40+dx} 82 ${-34+dx} 88M${34+dx} 60C${42+dx} 72 ${40+dx} 82 ${34+dx} 88M${-24+dx} -62H${24+dx}`,null,3.5,shade(k.skin,.68));
 if(k.bags)for(const s of[-1,1])fs(c,`M${s*37+dx-15} 36C${s*37+dx-6} 43 ${s*37+dx+6} 43 ${s*37+dx+15} 36`,null,4,shade(k.skin,.7));
 if(k.beard){fs(c,`M-82 10C-86 60 -60 128 0 136C60 128 86 60 82 10C70 50 50 46 ${dx} 48C-50 46 -70 50 -82 10Z`,k.beard,6)}
 if(k.goatee)fs(c,`M${-26+dx} 60C${-34+dx} 96 ${-16+dx} 118 ${dx} 118C${16+dx} 118 ${34+dx} 96 ${26+dx} 60C${10+dx} 50 ${-10+dx} 50 ${-26+dx} 60Z`,k.hair,5);
 if(k.mark)fs(c,`M${-61+dx} 40l15 15M${-46+dx} 40l-15 15`,null,5.5,'#d62842');
 const wL=1-Math.max(0,-f)*.22,wR=1-Math.max(0,f)*.22;
 const ey=6;
 if(e.glow){const g=c.createRadialGradient(dx,ey,5,dx,ey,150);g.addColorStop(0,`rgba(255,80,170,${.38*e.glow})`);g.addColorStop(1,'rgba(255,80,170,0)');c.fillStyle=g;c.fillRect(-170,-150,340,320)}
 c.save();c.translate(-37+dx,ey);c.scale(wL,1);eye(c,k,0,0,-1,e,T);c.restore();c.save();c.translate(37+dx,ey);c.scale(wR,1);eye(c,k,0,0,1,e,T);c.restore();
 if(e.power>.05){const m=e.rage||0,x=37+dx,g=c.createRadialGradient(x,ey,4,x,ey,190);const q=m>.5?'255,40,60':'255,190,40';g.addColorStop(0,`rgba(${q},${.75*e.power})`);g.addColorStop(.35,`rgba(${q},${.24*e.power})`);g.addColorStop(1,`rgba(${q},0)`);c.save();c.globalCompositeOperation='screen';c.fillStyle=g;c.fillRect(x-200,ey-200,400,400);c.restore();c.save();c.translate(x,ey);c.rotate(T*.7);for(let i=0;i<6;i++){c.rotate(TAU/6);c.globalAlpha=e.power*.75;fs(c,`M-3 -36L0 ${-62-14*Math.sin(T*13+i*2)}L3 -36Z`,m>.5?'#ff3b52':'#ffd34d',0)}c.restore()}
 if(o.tears)for(const s of[-1,1])for(let i=0;i<3;i++){const p=(T*1.1+i/3+(s>0?.17:0))%1;c.globalAlpha=Math.min(1,(1-p)*3);el(c,s*40+dx+s*p*7,32+p*66,6,9,'#9fdcff',3.5,'#4b9fd0')}c.globalAlpha=1;
 if(k.glasses=='sq'){for(const[s,w]of[[-1,wL],[1,wR]]){c.beginPath();c.roundRect(s*38+dx-30*w,ey-26,60*w,52,12);c.fillStyle='rgba(220,240,255,.16)';c.fill();c.strokeStyle='#17131f';c.lineWidth=8;c.stroke();fs(c,`M${s*38+dx-14} ${ey-14}l-8 16`,null,4,'rgba(255,255,255,.8)')}line(c,[[-8+dx,ey-4],[8+dx,ey-4]],7,'#17131f')}
 else if(k.glasses=='cat'){for(const[s,w]of[[-1,wL],[1,wR]]){c.save();c.translate(s*38+dx,ey);c.scale(s*w,1);fs(c,'M-28 -14C-10 -24 20 -28 42 -34C40 0 30 26 4 28C-18 28 -28 10 -28 -14Z','rgba(255,240,250,.16)',7,'#c0304a');c.restore()}line(c,[[-10+dx,ey-6],[10+dx,ey-6]],6,'#c0304a')}
 else if(k.glasses=='mono'){const x=-37+dx;el(c,x,ey,43,43,'rgba(190,230,255,.20)',13,O);el(c,x,ey,43,43,null,7,'#ffcf4a');for(let i=0;i<8;i++){const a=i/8*TAU+T*.5;el(c,x+Math.cos(a)*46,ey+Math.sin(a)*46,5,5,'#ffcf4a',3)}fs(c,`M${x-20} ${ey-22}q-10 12 -8 26`,null,5,'rgba(255,255,255,.85)');fs(c,`M${x-44} ${ey+10}C${x-66} 60 ${x-50} 100 ${x-38} 130`,null,4,'#ffcf4a')}
 else if(k.glasses){c.strokeStyle='#5a2c1a';c.lineWidth=5.5;for(const[s,w] of[[-1,wL],[1,wR]]){c.beginPath();c.ellipse(s*38+dx,ey+1,31*w,31,0,0,TAU);c.fillStyle='rgba(220,240,255,.13)';c.fill();c.stroke();c.save();c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=4;c.beginPath();c.ellipse(s*38+dx,ey+1,23*w,23,0,3.5,4.1);c.stroke();c.restore()}c.beginPath();c.moveTo(-8+dx,ey-2);c.quadraticCurveTo(dx,ey-9,8+dx,ey-2);c.stroke()}
 {const nx=dx*1.35,nd=shade(k.skin,.86);if(k.nose=='big'){el(c,nx,38,17,14,nd,5);el(c,nx-5,33,5,4,'rgba(255,255,255,.45)')}else if(k.nose=='button')fs(c,`M${nx-8} 36C${nx-4} 44 ${nx+4} 44 ${nx+8} 36`,null,4.5);else if(k.nose=='hook')fs(c,`M${nx+(f<0?-2:2)} 12C${nx+(f<0?-18:18)} 26 ${nx+(f<0?-18:18)} 42 ${nx} 45`,nd,4.5);else fs(c,`M${2+nx} 24L${(f<0?-5:9)+nx} 42L${nx} 43`,null,4.5)}
 mouth(c,dx*1.15,(k.nose=='big'||k.must?70:64)+(k.face=='long'?8:0),o.open||0,o.smile??.6,k,o.vw??.5,o.mt);
 if(k.must)fs(c,`M${dx*1.3} 50C${-12+dx*1.3} 40 ${-40+dx*1.3} 48 ${-46+dx*1.3} 66C${-30+dx*1.3} 62 ${-14+dx*1.3} 66 ${dx*1.3} 58C${14+dx*1.3} 66 ${30+dx*1.3} 62 ${46+dx*1.3} 66C${40+dx*1.3} 48 ${12+dx*1.3} 40 ${dx*1.3} 50Z`,k.style=='afro'?k.hair:shade(k.hair,.8),5);
 hairFront(c,k,sw,f);
 const br=e.brow||[0,0];for(const s of[-1,1]){c.save();c.translate(s*37+dx,-38-br[1]*13);c.rotate(s*br[0]*.4);fs(c,'M-19 4C-8 -4 10 -4 19 2',null,k.brw||(k.lash||k.glasses?7:9.5),k.style=='nekro'?O:shade(k.hair,.7));c.restore()}
 if(o.noodle){const nd='M60 20C84 26 50 44 66 58C80 70 56 80 66 '+(96+Math.sin(T*5)*4);c.lineCap='round';fs(c,nd,null,17);fs(c,nd,null,8,'#ffe07a')}
 if(o.patch){line(c,[[-84,-40],[84,14]],13,O);line(c,[[-84,-40],[84,14]],7,'#f4f0f7');fs(c,`M${8+dx} -20H${66+dx}V26C${50+dx} 40 ${24+dx} 40 ${8+dx} 26Z`,'#f8f5fb',6);fs(c,`M${26+dx} 4H${48+dx}M${37+dx} -7V15`,null,6,'#e8566e')}
 if(o.blind){fs(c,'M-86 -22C-40 -34 40 -34 86 -22V26C40 38 -40 38 -86 26Z','#e8566e',6);fs(c,'M-70 0C-30 -8 30 -8 70 0',null,4,'#a83248');c.save();c.translate(86,2);c.rotate(.2+Math.sin(T*3)*.12);fs(c,'M0 -8C30 -20 60 -10 84 -22L78 6C50 10 30 4 0 10Z','#e8566e',6);c.restore();if(o.power>.05){c.save();c.globalCompositeOperation='screen';const g=c.createRadialGradient(37+dx,4,2,37+dx,4,60);g.addColorStop(0,'rgba(255,220,150,.95)');g.addColorStop(1,'rgba(255,40,40,0)');c.fillStyle=g;c.fillRect(-60,-80,200,170);c.restore();crown(c,37+dx,4,1.1,'#fff3c0')}}
 if(o.kingcrown){c.save();c.translate(dx*.6,-118);c.rotate(.06);fs(c,'M-62 26L-74 -44L-36 -10L0 -62L36 -10L74 -44L62 26Z','#ffcf3a',7);for(const[x,q]of[[-34,'#e8304f'],[0,'#59c2d8'],[34,'#7ecb5f']])el(c,x,10,8,9,q,4);for(const[x,y]of[[-74,-46],[0,-64],[74,-46]])el(c,x,y,8,8,'#fff3b0',4);c.restore()}
 if(o.shades!=null)shadesOn(c,dx*1.05,6+o.shades*1,1,(o.shadeRot||0));
 if(o.tear){el(c,-52+dx,34+o.tear*44,7,10,'#9fdcff',4,'#4b9fd0')}
 if(o.sweat){c.save();c.translate(86,-50+((T*60)%30));fs(c,'M0 -16C12 2 10 14 0 14C-10 14 -12 2 0 -16Z','#a6e0ff',4,'#3f8cbf');c.restore()}
 if(o.hood){fs(c,'M-112 104C-140 -60 -80 -150 0 -150C80 -150 140 -60 112 104C92 96 82 84 78 70C104 -50 60 -104 0 -104C-60 -104 -104 -50 -78 70C-82 84 -92 96 -112 104Z','#4b4668',8);fs(c,'M-96 -20C-96 -90 -50 -126 0 -126C50 -126 96 -90 96 -20',null,4,'#6a6490')}
 if(o.bucket!=null)bucket(c,0,o.bucket,1,o.bucketRot||0);}

function ik(sx,sy,hx,hy,a,b,dir){let dx=hx-sx,dy=hy-sy,d=Math.hypot(dx,dy)||1;const m=a+b-.5;if(d>m){hx=sx+dx/d*m;hy=sy+dy/d*m;d=m}const q=Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1)),g=Math.atan2(hy-sy,hx-sx)+q*dir;return[[sx,sy],[sx+Math.cos(g)*a,sy+Math.sin(g)*a],[hx,hy]]}
function arm(c,k,s,h,bend,W){const sx=s*(W-14),sy=-312;const pf=k.body=='puffer',w=pf?44:32;let pts=ik(sx,sy,h[0],h[1],76,74,1);{const p2=ik(sx,sy,h[0],h[1],76,74,-1);if(p2[1][0]*s>pts[1][0]*s)pts=p2}
 const [A,B,C]=pts,wr=[lerp(B[0],C[0],.8),lerp(B[1],C[1],.8)];
 line(c,[B,C],24+12,O);line(c,[B,C],24,k.skin);
 const short=['tee','overalls','hawaii','dress'].includes(k.body);if(short){line(c,[A,B],24+12,O);line(c,[A,B],24,k.skin)}
 const sl=short?[A,[lerp(A[0],B[0],.55),lerp(A[1],B[1],.55)]]:[A,B,wr];
 line(c,sl,w+13,O);line(c,sl,w,k.body=='letter'?k.col2:k.col);
 if(pf){c.save();for(const[p,q] of[[A,B],[B,wr]])for(const u of[.35,.8]){const x=lerp(p[0],q[0],u),y=lerp(p[1],q[1],u),n=Math.atan2(q[1]-p[1],q[0]-p[0])+Math.PI/2;line(c,[[x-Math.cos(n)*19,y-Math.sin(n)*19],[x+Math.cos(n)*19,y+Math.sin(n)*19]],4,O)}c.restore()}
 el(c,C[0],C[1],17,17,k.skin,6);const an=Math.atan2(C[1]-B[1],C[0]-B[0]);el(c,C[0]+Math.cos(an-1.2*s)*13,C[1]+Math.sin(an-1.2*s)*13,8,6,k.skin,4.5,O,an);el(c,C[0]+Math.cos(an-1.2*s)*8,C[1]+Math.sin(an-1.2*s)*8,7,7,k.skin)}
function leg(c,k,s,ft,W){const p=ik(s*27*Math.min(k.w||1,1.25),-175,ft[0],ft[1]-22,78,76,ft[2]??-s);const lw=38*(k.belly?1.15:k.skirt||k.body=='dress'?.6:1);line(c,p,lw+13,O);line(c,p,lw,k.pants);
 c.save();c.translate(p[2][0],p[2][1]+10);c.rotate(ft[3]||0);const d=ft[4]??s;c.scale(d<0?-1:1,1);fs(c,'M-20 12C-24 -14 -8 -20 8 -14C30 -8 44 0 42 12Z',k.shoe,6);c.restore()}

function torso(c,k,W,T,o={}){
 if(k.body=='puffer'){const d='M-72 -334C-94 -320 -96 -270 -88 -236C-94 -214 -92 -180 -82 -160C-40 -146 40 -146 82 -160C92 -180 94 -214 88 -236C96 -270 94 -320 72 -334Z';fs(c,d,k.col);
  clip(c,d,()=>{for(let i=0;i<4;i++){const y=-300+i*42;for(const s of[-1,1]){c.save();c.scale(s,1);fs(c,`M8 ${y}C30 ${y-6} 62 ${y-4} 80 ${y+16}C62 ${y+8} 34 ${y+9} 8 ${y+10}Z`,'#ece5d5',0);fs(c,`M4 ${y+24}Q40 ${y+30} 96 ${y+22}`,null,5);fs(c,`M12 ${y+31}Q40 ${y+36} 90 ${y+29}`,null,3,'#3a354a');c.restore()}}
   c.fillStyle='rgba(0,0,10,.25)';c.fillRect(56,-340,60,200)});
  line(c,[[0,-330],[0,-152]],11,O);line(c,[[0,-330],[0,-152]],4,'#b9bfca');fs(c,d,null,7);
  fs(c,'M-62 -352C-74 -330 -66 -304 -50 -300C-20 -290 20 -290 50 -300C66 -304 74 -330 62 -352Z','#1d1a26',7);fs(c,'M-46 -318C-18 -308 18 -308 46 -318',null,4,'#3a354a');
  c.save();const chain='M-54 -306C-50 -268 -30 -240 -4 -228',c2='M54 -306C50 -268 30 -240 4 -228';for(const q of[chain,c2]){fs(c,q,null,14);fs(c,q,null,8.5,'#6f7484');c.setLineDash([7,4]);c.lineCap='butt';c.lineWidth=8.5;c.strokeStyle='#e6e9f0';c.stroke(P(q));c.setLineDash([])}
  c.translate(0,-236);c.rotate(Math.sin(T*2.2)*.05);c.scale(.125,.125);c.translate(-650,-630);const poly=(q,fl,lw)=>{c.beginPath();q.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();if(lw){c.lineWidth=lw;c.strokeStyle=O;c.lineJoin='round';c.stroke()}c.fillStyle=fl;c.fill()};
  poly([[650,630],[832,752],[806,1006],[701,1086],[580,1016],[500,797]],'#d62842',88);const N=[[568,690],[725,888],[703,728],[744,722],[784,1026],[617,820],[637,977],[598,985]];poly(N,'#f1f4f9',34);c.restore();if(o.tape){for(const[x,y,a]of[[-50,-196,.3],[52,-286,-.5]]){c.save();c.translate(x,y);c.rotate(a);R0(c,-24,-11,48,22,'#c9ced8');fs(c,'M-14 -6l4 12M0 -6l4 12M12 -6l4 12',null,2.5,'#8f97a8');c.restore()}}return}
 const d=k.belly?'M-52 -330C-74 -320 -82 -280 -88 -232C-94 -184 -82 -156 -62 -152C-30 -142 30 -142 62 -152C82 -156 94 -184 88 -232C82 -280 74 -320 52 -330C30 -340 -30 -340 -52 -330Z':k.skirt||k.body=='dress'?'M-54 -330C-70 -322 -72 -290 -62 -250L-88 -112C-40 -98 40 -98 88 -112L62 -250C72 -290 70 -322 54 -330C30 -340 -30 -340 -54 -330Z':'M-54 -330C-70 -322 -72 -290 -66 -250L-64 -160C-30 -148 30 -148 64 -160L66 -250C72 -290 70 -322 54 -330C30 -340 -30 -340 -54 -330Z';
 fs(c,'M-16 -356L16 -356L18 -326L-18 -326Z',shade(k.skin,.86),6);
 fs(c,d,k.body=='overalls'?k.col:k.col);
 clip(c,d,()=>{
 if(k.skirt)fs(c,'M-80 -218H80L110 -90H-110Z',k.skirt,6);
  if(k.body=='hawaii'){for(const[x,y,q]of[[-46,-296,'#ffcf4a'],[-20,-240,'#ff8fb4'],[-62,-196,'#ff8fb4'],[34,-300,'#ff8fb4'],[54,-242,'#ffcf4a'],[22,-186,'#ffcf4a'],[-34,-168,'#ffcf4a'],[70,-186,'#ff8fb4']]){for(let i=0;i<5;i++)el(c,x+Math.cos(i*1.257)*8,y+Math.sin(i*1.257)*8,6.5,6.5,q);el(c,x,y,4,4,'#fff')}fs(c,'M-26 -340L0 -286L26 -340',k.skin,6);line(c,[[0,-286],[0,-140]],4,O);for(const y of[-262,-226,-190])el(c,0,y,4.5,4.5,'#fff',2.5)}
  if(k.body=='letter'){fs(c,'M-18 -345H18L22 -140H-22Z','#fff',5);for(const y of[-270,-235,-200])el(c,28,y,5,5,'#ffd34d',3);c.font='900 44px Archivo';c.textAlign='center';c.lineWidth=8;c.strokeStyle=O;c.strokeText('B',-44,-244);c.fillStyle=k.col2;c.fillText('B',-44,-244);R0(c,-90,-172,180,30,k.col2)}
  if(k.body=='denim'){fs(c,'M-24 -345H24L32 -140H-32Z',k.tee,5);fs(c,'M-60 -270H-34M34 -270H60',null,5,shade(k.col,.7));for(const y of[-280,-240,-200])el(c,40,y,4,4,'#ffcf4a',2.5);el(c,-50,-240,13,13,'#ff5f8f',4);fs(c,'M-55 -243q5 8 10 0',null,3)}
  if(k.body=='turtle'){fs(c,'M-40 -345H40L34 -308H-34Z',shade(k.col,.86),6);line(c,[[-22,-300],[0,-262],[22,-300]],4,'#ffd34d');el(c,0,-256,8,10,'#e8f0ff',4)}
  if(k.body=='susp'){for(const s of[-1,1]){line(c,[[s*36,-345],[s*44,-160]],17,O);line(c,[[s*36,-345],[s*44,-160]],9,'#c0304a')}line(c,[[0,-330],[0,-150]],3,'#b9b4a4');fs(c,'M-100 -186H100V-130H-100Z',k.pants,6);R0(c,-14,-184,28,22,'#d9b04a');fs(c,'M20 -230q10 14 24 6','rgba(150,110,60,.5)',0)}
  if(k.body=='robe'){fs(c,'M-26 -345L0 -240L26 -345Z','#fff',5);fs(c,'M-28 -345L4 -236V-90M28 -345L-2 -236',null,16,O);fs(c,'M-28 -345L4 -236V-90M28 -345L-2 -236',null,8,k.col2);for(const[x,y]of[[-50,-250],[46,-270],[-40,-190],[52,-200],[-60,-140],[34,-140]])fs(c,`M${x} ${y-9}l3 6l6 3l-6 3l-3 6l-3 -6l-6 -3l6 -3Z`,k.col2,0)}
  if(k.body=='suit'){fs(c,'M-26 -345L0 -250L26 -345Z','#fff',5);fs(c,'M-7 -326H7L11 -262L0 -248L-11 -262Z',k.col2,4);fs(c,'M-30 -345L-44 -290L-24 -284L0 -236M30 -345L44 -290L24 -284L0 -236V-140',null,5);el(c,10,-214,5,5,k.col2,3);fs(c,'M34 -268H58V-258H34Z','#fff',3);if(k.sash){line(c,[[-64,-330],[70,-160]],38,O);line(c,[[-64,-330],[70,-160]],28,'#ffd34d');c.save();c.translate(4,-246);c.rotate(.9);c.font='900 22px Archivo';c.textAlign='center';c.fillStyle='#7a1a2c';c.fillText('MAYOR',0,8);c.restore()}}
  if(k.body=='blazer'){fs(c,'M-24 -345L0 -230L24 -345Z',k.tee,5);fs(c,'M-28 -345L-42 -286L0 -222M28 -345L42 -286L0 -222V-140',null,5);el(c,9,-200,5,5,'#fff',3)}
  if(k.body=='dress'){fs(c,'M-70 -232H70V-216H-70Z','#fff',4);fs(c,'M-22 -340C-20 -310 20 -310 22 -340Z','#fff',5);for(let i=0;i<9;i++)el(c,-60+i*16,-180+(i%2)*34,5,5,'#fff')}
  if(k.body=='police'){fs(c,'M-20 -345L0 -312L20 -345',null,6);line(c,[[0,-312],[0,-150]],10,O);line(c,[[0,-312],[0,-150]],5,'#1b2540');fs(c,'M-44 -290L-32 -284L-32 -266C-34 -256 -40 -252 -44 -250C-48 -252 -54 -256 -56 -266V-284Z','#ffd34d',4);R0(c,-90,-176,180,22,'#17131f')}
  if(k.body=='stripes'){c.fillStyle=k.col2;for(let y=-318;y<-150;y+=34)c.fillRect(-90,y,180,15)}
  if(k.body=='cardigan'){fs(c,'M-22 -345L22 -345L30 -140L-30 -140Z',k.tee,6);fs(c,'M-6 -262C-20 -276 -14 -290 0 -284C14 -290 20 -276 6 -262L0 -256Z','#f08a5d',0);for(const y of[-250,-215,-180])el(c,40,y,4.5,4.5,'#fff2d8',3)}
  if(k.body=='overalls'){fs(c,'M-36 -262L36 -262L40 -205L80 -205L80 -140L-80 -140L-80 -205L-40 -205Z',k.pants,6);line(c,[[-34,-262],[-44,-336]],20,O);line(c,[[34,-262],[44,-336]],20,O);line(c,[[-34,-262],[-44,-336]],10,k.pants);line(c,[[34,-262],[44,-336]],10,k.pants);el(c,-34,-256,6,6,'#ffd35c',3);el(c,34,-256,6,6,'#ffd35c',3);fs(c,'M-18 -236H18V-206H-18Z',shade(k.pants,1.15),4)}
  if(k.body=='hoodie'){fs(c,'M-34 -205L34 -205L46 -165L-46 -165Z',shade(k.col,.88),5);line(c,[[-12,-320],[-14,-275]],5,'#fff');line(c,[[12,-320],[14,-280]],5,'#fff')}
  if(k.body=='sweater'){for(let x=-60;x<=60;x+=15)line(c,[[x,-164],[x,-150]],4,shade(k.col,.75));heart(c,0,-248,.72,'#fff',0)}
  if(k.body=='apron'){fs(c,'M-36 -300L36 -300L42 -240L74 -230L74 -130L-74 -130L-74 -230L-42 -240Z',k.apron,6);line(c,[[-34,-300],[-26,-340]],8,k.apron);line(c,[[34,-300],[26,-340]],8,k.apron);heart(c,0,-262,.6,'#e8566e',4);fs(c,'M-34 -214H34V-180C10 -170 -10 -170 -34 -180Z',shade(k.apron,.93),5)}
  if(k.fan)  {fs(c,'M-26 -292L26 -292L26 -240L-26 -240Z','#d62842',5);fs(c,'M-14 -250V-282L14 -250V-282',null,8,'#fff')}
  c.fillStyle='rgba(30,10,50,.16)';c.beginPath();c.moveTo(44,-345);c.quadraticCurveTo(26,-240,40,-140);c.lineTo(90,-140);c.lineTo(90,-345);c.fill()});
 fs(c,d,null,7);if(k.body=='hoodie')fs(c,'M-44 -334C-50 -310 -20 -300 0 -300C20 -300 50 -310 44 -334C24 -322 -24 -322 -44 -334Z',shade(k.col,.85),6)}

/* o: x,y,s,f(turn -1..1),look,eye,brow,smile,open,la/ra hand targets,armsUp(front),walk/run phase,lean,tilt,hop,noLegs,back,flip */
function person(c,name,o,T){const k=o.look2?{...LOOKS[name],...o.look2}:LOOKS[name];const s=o.s||1;c.save();
 const run=o.run!=null,walk=o.walk!=null,ph=run?o.run:walk?o.walk:0,dir=o.dir||1,seed=o.seed??name.length*3.7+name.charCodeAt(1);
 const hop=(o.hop||0)+(run?Math.abs(Math.sin(ph))*26:walk?Math.abs(Math.sin(ph))*9:0);
 if(!o.noShadow&&(!o.noLegs||o.kneel))el(c,o.x,o.y+4,96*s*(1-hop/300),17*s,'rgba(15,8,40,.28)');
 const kh=k.h||1,kw=k.w||1;c.translate(o.x,o.y);c.scale(s*kh,s*kh);
 let lf,rf;if(run){const A=78;lf=[-6+Math.sin(ph)*A*dir,-Math.max(0,Math.cos(ph))*62,-dir,Math.max(0,-Math.sin(ph))*.7*dir,dir];rf=[6-Math.sin(ph)*A*dir,-Math.max(0,-Math.cos(ph))*62,-dir,Math.max(0,Math.sin(ph))*.7*dir,dir]}
 else if(walk){const A=44;lf=[-8+Math.sin(ph)*A*dir,-Math.max(0,Math.cos(ph))*22,-dir,0,dir];rf=[8-Math.sin(ph)*A*dir,-Math.max(0,-Math.cos(ph))*22,-dir,0,dir]}
 else{lf=[-32*Math.min(kw,1.25),0];rf=[32*Math.min(kw,1.25),0]}
 const br=Math.sin(T*2.3+seed)*2.2;
 if(!o.noLegs){c.save();c.translate(0,-(run?hop*.6:0)-(o.hop||0));if(run||walk){leg(c,k,1,rf);leg(c,k,-1,lf)}else{leg(c,k,-1,o.lf||lf);leg(c,k,1,o.rf||rf)}c.restore()}
 c.translate(0,-hop+(o.sit||0));c.translate(0,-160);c.rotate((o.lean||0)+(run?.16*dir:walk?.03*dir:0));c.translate(0,160);
 const W=(k.body=='puffer'?80:66)*kw;
 const sw=run||walk?Math.sin(ph)*(run?70:34)*dir:0;
 const la=o.la||(run?[-60-sw*.9,-245-Math.abs(sw)*.3]:[-W-14-sw,-192]),ra=o.ra||(run?[60+sw*.9,-245-Math.abs(sw)*.3]:[W+14+sw,-192]);
 const hd=()=>{c.save();c.translate(0,-352+br);c.rotate((o.tilt||0)+(o.open||0)*.02*Math.sin(T*7));c.scale((k.hd||1),(k.hd||1));c.translate(0,-92);head(c,k,{seed,sway:(run?Math.sin(ph*2)*.3:walk?Math.sin(ph)*.12:Math.sin(T*1.7+seed)*.05)+(o.wind||0),...o},T);c.restore()};
 if(o.behindL)arm(c,k,-1,la,o.lb,W);if(o.behindR)arm(c,k,1,ra,o.rb,W);
 if(k.style=='braid'&&!o.back){}
 c.save();c.translate(0,-160);c.scale(kw,1-br*.002);c.translate(0,160);torso(c,k,W,T,o);c.restore();
 if(o.kneel){for(const s of[-1,1]){el(c,s*40*kw,-150,42*kw,27,k.skirt||(k.body=='dress'?k.col:k.pants),6.5);fs(c,`M${s*40*kw-16} -158q14 -8 30 0`,null,4,'rgba(255,255,255,.25)')}}
 if(k.style=='braid'&&!o.back){for(let i=0;i<5;i++)el(c,52+Math.sin(T*2+i*.4)*2,-350+i*27,17-i*1.2,17,k.hair,5.5);el(c,52,-216,8,8,'#e8566e',4)}
 if(!o.behindL&&!o.frontL)arm(c,k,-1,la,o.lb,W);if(!o.behindR&&!o.frontR)arm(c,k,1,ra,o.rb,W);
 hd();if(o.frontL)arm(c,k,-1,la,o.lb,W);if(o.frontR)arm(c,k,1,ra,o.rb,W);
 if(o.after)o.after(c);
 c.restore()}
function star(c,o,T){c.save();c.translate(o.x,o.y);c.rotate(o.rot||Math.sin(T*1.6)*.07);c.scale(o.s,o.s);const g=c.createRadialGradient(0,0,20,0,0,260);const pk=o.pink||0;g.addColorStop(0,pk>.5?'rgba(255,120,190,.75)':'rgba(255,225,120,.7)');g.addColorStop(1,'rgba(255,200,120,0)');c.fillStyle=g;c.fillRect(-270,-270,540,540);
 const pth=new Path2D();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?66:124;pth[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}pth.closePath();c.lineJoin='round';c.strokeStyle=O;c.lineWidth=44;c.stroke(pth);const col=pk>.5?'#ff8fc4':'#ffd550';c.strokeStyle=col;c.lineWidth=28;c.stroke(pth);c.fillStyle=col;c.fill(pth);
 c.save();c.clip(pth);c.fillStyle='rgba(230,110,30,.25)';c.beginPath();c.moveTo(40,-140);c.quadraticCurveTo(30,20,-30,140);c.lineTo(160,140);c.lineTo(160,-140);c.fill();c.restore();
 const k={iris:'#5b3fa0',lash:1};for(const s of[-1,1]){if(o.wink&&s>0)fs(c,'M14 -8C24 -18 40 -18 50 -6',null,7);else{c.save();c.translate(s*31,-10);c.scale(.95,.95);eye(c,k,0,0,s,{eye:o.eye||'half',look:o.look||[0,.1],seed:3},T);c.restore()}}
 for(const s of[-1,1]){c.save();c.translate(s*32,-46-(s>0?(o.brow||0)*12:0));c.rotate(s*-.15);line(c,[[-13,0],[13,-2]],7,O);c.restore();el(c,s*56,16,12,7,'rgba(255,90,90,.45)')}
 mouth(c,0,26,o.open||0,.8,k);c.restore()}
module.exports={crown,eyeIris,mixc,FOLK,FACES,eye,mouth,person,head,star,heart,bucket,shadesOn,LOOKS,GIRLS,O,TAU,P,fs,el,line,clip,clamp,lerp,seg,pop,rnd,shade,wavyBlob}
