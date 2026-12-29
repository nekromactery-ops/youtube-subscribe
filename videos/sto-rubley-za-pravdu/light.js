// Свет локаций: направление ключа, край, тень, тонировка, лучи, лампы, пыль. Рисуется на холсте 1/4 и складывается шейдером
const K=require('./core');const {clamp,lerp,rnd,TAU,PI,al}=K;
const D={d:[.55,-.83],key:1.15,rim:[.55,1,.95,.8],sh:[-20,16,.30],cool:[-.012,-.004,.028],warm:[.022,.010,-.016],exp:.985,con:.16,sat:1.10,bloom:.30,vig:.34,amb:1,dust:0,dustc:'#fff2c8'};
const day={rim:[.6,1,.95,.78],dust:26},night={d:[-.5,-.86],rim:[.85,.62,.78,1.25],sh:[18,16,.36],cool:[-.02,-.006,.05],warm:[.01,.01,.0],bloom:.6,exp:1.02,dust:16,dustc:'#a8c4ff',vig:.46};
const L={
class:{...day,rays:[[1600,90,980,900,150,420,'#ffe9b0',.34],[1790,90,1240,960,120,380,'#ffe9b0',.26]],glows:[[1725,300,520,'#fff0c0',.22]]},
corridor:{...day,d:[.4,-.9],rays:[[660,240,520,1010,150,420,'#fff0c4',.22],[2000,120,1420,1000,150,430,'#ffe9b0',.28]],glows:[[300,-60,420,'#fff4d8',.18],[960,-60,460,'#fff4d8',.18],[1620,-60,420,'#fff4d8',.18]]},
kitchen:{...day,d:[-.25,-.96],sh:[12,20,.3],rays:[[930,110,700,980,190,520,'#ffedb8',.32]],glows:[[930,220,460,'#fff0c4',.28],[1560,420,260,'#ffb070',.12]]},
kitchenn:{...night,d:[.2,-.98],sh:[-10,20,.36],glows:[[930,220,420,'#8ab0ff',.26],[1330,40,560,'#ffcf8a',.34]],rays:[[1330,-40,1330,900,120,620,'#ffcf8a',.2]]},
room:{...day,rays:[[1370,130,900,980,170,460,'#ffedb8',.32]],glows:[[1370,260,460,'#fff0c4',.26]]},
roomn:{...night,glows:[[1370,260,420,'#8ab0ff',.26],[300,330,420,'#ffcf8a',.26]]},
pcroom:{...night,d:[.7,-.7],rim:[1,.75,.7,1.35],glows:[[1330,560,620,'#6a8aff',.30],[1690,640,380,'#ff5ac8',.30],[960,-40,900,'#7a4aff',.20]]},
pcroomd:{...day,d:[-.6,-.8],sh:[20,16,.3],rays:[[330,130,760,980,170,470,'#ffedb8',.32]],glows:[[330,260,460,'#fff0c4',.26],[1330,560,360,'#8ab8ff',.14]]},
street:{...day,d:[.6,-.8],sh:[-26,18,.3],glows:[[1480,120,700,'#fff0b8',.26]],rays:[[1500,-200,900,1080,120,620,'#fff0c0',.14]],dust:18},
yard:{...day,d:[.6,-.8],sh:[-26,18,.3],glows:[[1560,60,760,'#ffd890',.32]],rays:[[1560,-200,860,1080,140,640,'#ffe0a0',.2]],dust:22,warm:[.035,.014,-.02]},
bench:{...day,d:[0,-1],rim:[1.1,1.25,.85,.55],sh:[0,24,.32],glows:[[960,540,900,'#ffd08a',.42]],rays:[[960,520,300,1100,60,300,'#ffd89a',.2],[960,520,1620,1100,60,300,'#ffd89a',.2]],dust:40,dustc:'#ffe2a0',warm:[.04,.012,-.02],bloom:.6},
shop:{...day,d:[-.4,-.9],sh:[16,18,.3],glows:[[420,-40,460,'#fff0c8',.24],[1260,-40,560,'#fff0c8',.24]]},
tech:{...D,d:[-.3,-.95],rim:[.8,.9,1,1.15],sh:[10,20,.28],glows:[[420,-60,480,'#e8f4ff',.26],[960,-60,480,'#e8f4ff',.26],[1500,-60,480,'#e8f4ff',.26],[960,420,620,'#8ad0ff',.12]],cool:[-.015,.0,.03],bloom:.5,dust:10,dustc:'#ffffff'},
cinema:{...night,d:[0,-1],rim:[1.1,.8,.95,1.3],sh:[0,26,.4],glows:[[960,230,1000,'#9ac4ff',.34]],rays:[[960,-120,960,900,60,900,'#b8d4ff',.16]],dust:34,dustc:'#cfe0ff',vig:.55},
rink:{...night,d:[-.5,-.86],rim:[.95,.9,1,1.25],glows:[[330,120,420,'#ffe0a0',.3],[960,60,460,'#ffe0a0',.26],[1590,120,420,'#ffe0a0',.3]],dust:0,bloom:.8},
cafe:{...day,d:[.5,-.86],glows:[[480,120,380,'#ffce80',.34],[960,120,380,'#ffce80',.34],[1440,120,380,'#ffce80',.34]],warm:[.04,.014,-.02],dust:18},
canteen:{...day,d:[-.5,-.86],sh:[18,16,.3],rays:[[330,110,760,980,160,460,'#ffedb8',.28]],glows:[[330,260,440,'#fff0c4',.24],[1400,-40,560,'#fff4d8',.2]]},
stage:{...night,d:[0,-1],rim:[1.15,1.2,1.05,.8],sh:[0,26,.4],glows:[[420,0,420,'#ffe9a8',.3],[960,0,480,'#ffe9a8',.34],[1500,0,420,'#ffe9a8',.3]],rays:[[420,-160,560,980,50,360,'#ffeab0',.24],[960,-160,960,980,60,420,'#ffeab0',.28],[1500,-160,1360,980,50,360,'#ffeab0',.24]],dust:44,dustc:'#ffeec0',bloom:.7},
hall:{...night,d:[0,-1],rim:[.9,1.1,1,.85],glows:[[960,1100,900,'#ffd890',.18]],dust:20},
dark:{...night,d:[0,-1],glows:[[960,300,800,'#8a9aff',.2]],dust:50,dustc:'#ffe9a8'},
rules:{d:[-.4,-.9],bloom:.3,vig:.24,key:1},gold:{d:[-.4,-.9],rim:[.7,1.1,1,.7],bloom:.35,vig:.26,key:1},phonebg:{...night,d:[0,-1],glows:[[960,540,900,'#8ab0ff',.2]]}};
L.classw=L.class;
const get=n=>({...D,...(L[n]||{})});
const hexc=(h,a)=>al(h,clamp(a));
function paint(c,s,q,xf){const T=q.T;c.globalCompositeOperation='lighter';c.save();xf(c,.8);
 for(const[x,y,r,col,a]of s.glows||[]){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,hexc(col,a*(1+.04*Math.sin(T*1.3+x))));g.addColorStop(.45,hexc(col,a*.42));g.addColorStop(1,hexc(col,0));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
 (s.rays||[]).forEach(([x0,y0,x1,y1,w0,w1,col,a],i)=>{const b=a*(.86+.14*Math.sin(T*.5+i*2));for(const[k,m]of[[1,.45],[.72,.35],[.42,.3]]){const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,hexc(col,b*m));g.addColorStop(.7,hexc(col,b*m*.5));g.addColorStop(1,hexc(col,0));c.fillStyle=g;c.beginPath();c.moveTo(x0-w0/2*k,y0);c.lineTo(x0+w0/2*k,y0);c.lineTo(x1+w1/2*k,y1);c.lineTo(x1-w1/2*k,y1);c.fill()}});c.restore();
 c.save();xf(c,1.12);for(let i=0;i<(s.dust||0);i++){const x=-100+((rnd(i)*2200+T*(6+rnd(i+9)*14))%2200),y=((rnd(i+31)*1200-T*(5+rnd(i+3)*12))%1200+1200)%1200-60+Math.sin(T*.7+i)*18,a=.28+.5*Math.max(0,Math.sin(T*(.5+rnd(i+5))+i*2)),r=5+rnd(i+77)*9;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,hexc(s.dustc,a));g.addColorStop(1,hexc(s.dustc,0));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}c.restore();c.globalCompositeOperation='source-over'}
const P=new Float32Array(32);
// параметры шейдера; порядок совпадает с enum в shader/fx.c
function params(s,o){const[dx,dy]=s.d,n=Math.hypot(dx,dy)||1,g=o.grade,m=g?K.hex(g[0]):[255,255,255];const z=o.zoom||1;P.set([dx/n,dy/n,s.key,s.rim[0],s.rim[1],s.rim[2],s.rim[3],s.sh[0]*z,s.sh[1]*z,s.sh[2],o.dof,s.bloom+(o.bloom||0),m[0]/255,m[1]/255,m[2]/255,g?g[1]*.8:0,s.sat*(1-(o.sat||0)),Math.max(s.vig,o.vig||0),.62,...s.warm,...s.cool,s.exp,s.con,s.amb]);return P}
module.exports={get,paint,params,L};
