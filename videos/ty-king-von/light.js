// Свет локаций: направление ключа, край, тень, тонировка, лучи, лампы, пыль. Рисуется на холсте 1/4 и складывается шейдером
const K=require('./core');const {clamp,lerp,rnd,TAU,PI,al}=K;
const D={d:[.55,-.83],key:1.15,rim:[.55,1,.95,.8],sh:[-20,16,.30],cool:[-.012,-.004,.028],warm:[.022,.010,-.016],exp:.985,con:.16,sat:1.10,bloom:.30,vig:.34,amb:1,dust:0,dustc:'#fff2c8'};
const day={rim:[.6,1,.95,.78],dust:26},night={d:[-.5,-.86],rim:[.85,.62,.78,1.25],sh:[18,16,.36],cool:[-.02,-.006,.05],warm:[.01,.01,.0],bloom:.6,exp:1.02,dust:16,dustc:'#a8c4ff',vig:.46};
const yday={...day,d:[.6,-.8],sh:[-26,18,.32],glows:[[1500,60,760,'#fff0b0',.26]],rays:[[1500,-200,860,1080,120,620,'#fff0c0',.14]],dust:16,con:.2};
const dusk={...night,d:[.62,-.78],rim:[1.05,.75,.45,1.2],sh:[-26,16,.36],glows:[[1420,560,900,'#ffa060',.4]],rays:[[1500,300,500,1080,80,520,'#ffb070',.16]],warm:[.05,.012,-.03],cool:[-.01,-.012,.035],dust:26,dustc:'#ffd0a0',bloom:.55,con:.22};
const L={
yard:yday,yarde:dusk,
yardn:{...night,d:[.2,-.98],rim:[1,.8,.55,1.2],glows:[[1150,250,300,'#ffd890',.5],[-250,250,300,'#ffd890',.4]],con:.24,vig:.55},
yards:{...day,d:[-.4,-.9],rim:[.85,.95,1.1,.8],sh:[14,18,.24],cool:[-.02,-.004,.04],warm:[0,0,0],sat:.92,dust:0,con:.18,glows:[[960,60,900,'#e8f0ff',.18]]},
yardv:{...D,d:[-.4,-.9],rim:[.85,.9,1,.7],sh:[14,18,.26],cool:[-.015,-.004,.03],warm:[0,0,0],sat:.72,vig:.5,con:.2,glows:[[960,40,900,'#d8dcec',.16]]},
park:{...night,d:[-.3,-.95],rim:[1.1,.55,.9,1.35],sh:[20,16,.42],warm:[.02,-.006,.012],con:.26,vig:.6,dust:20},
flat:{...day,d:[-.35,-.94],sh:[16,18,.3],rays:[[600,170,900,1020,180,480,'#ffedb8',.32]],glows:[[600,340,480,'#fff0c4',.26]]},
flatn:{...night,d:[.3,-.95],glows:[[600,340,420,'#8aa8ff',.24],[1800,300,460,'#ffcf8a',.24],[960,-60,620,'#ffb870',.22]],vig:.52},
cell:{...D,d:[-.1,-1],rim:[.9,1,1,.8],sh:[14,22,.34],cool:[-.02,0,.03],warm:[.02,.012,0],sat:.9,dust:36,dustc:'#fff4d0',vig:.5,con:.2,glows:[[960,170,360,'#fff4d0',.3]]},
celln:{...night,d:[-.1,-1],rim:[.55,.72,1.15,1.15],glows:[[960,170,420,'#8ab0ff',.34]],rays:[[960,130,1180,1000,230,520,'#a8c0ff',.2]],sat:.95,vig:.6,con:.22},
jail:{...D,d:[0,-1],rim:[.8,.95,1.05,.9],sh:[0,24,.4],cool:[-.02,.002,.03],warm:[0,.01,0],sat:.85,vig:.55,con:.22,glows:[[420,-40,420,'#e8f4ff',.24],[1500,-40,420,'#e8f4ff',.24]],dust:14},
gate:{...day,d:[.3,-.95],rim:[1,.95,.95,.9],sh:[-14,18,.26],cool:[-.015,-.002,.035],warm:[.01,.004,0],sat:.92,dust:0,glows:[[1400,200,800,'#fff0dc',.2],[1050,30,240,'#ffd98a',.24]]},
court:{...day,d:[-.5,-.86],sh:[18,18,.32],rays:[[260,110,620,980,170,460,'#ffedc0',.3],[1660,110,1300,980,170,460,'#ffedc0',.26]],glows:[[260,340,420,'#fff0c4',.24],[1660,340,420,'#fff0c4',.24]],con:.2,sat:1},
studio:{...night,d:[0,-1],rim:[1.1,.6,.85,1.25],glows:[[960,-60,700,'#ff9a6a',.22]],dust:26,dustc:'#ffc8a0',vig:.55,con:.22},
stage:{...night,d:[0,-1],rim:[1.2,.95,1.05,1.3],sh:[0,26,.42],dust:50,dustc:'#ffe0b0',bloom:.75,vig:.55,con:.24},
atl:{...dusk,glows:[[1300,560,900,'#ffb070',.34]]},
road:{...night,d:[.2,-.98],rim:[.9,.7,.9,1.1],dust:0,con:.24,vig:.58},
porch:{...night,d:[.1,-1],glows:[[960,560,520,'#ffcf80',.3]],con:.24,vig:.6},
gold:{...yday,sat:1,glows:[[1300,40,760,'#fff4d0',.2]]},
memo:{...night,d:[0,1],rim:[1.1,.75,.45,1.1],sh:[0,-14,.3],glows:[[960,840,820,'#ffa050',.42]],warm:[.045,.012,-.025],dust:40,dustc:'#ffc080',vig:.6,con:.22},
mural:{...yday,rays:[]},void:{...night,d:[0,-1],rim:[.8,.85,1.1,1.4],vig:.6,dust:40,dustc:'#c8d4ff'},black:{...night,dust:0,vig:0},
g1:{d:[-.4,-.9],rim:[1,.9,.8,.9],bloom:.35,vig:.4,dust:20},g2:{d:[-.4,-.9],rim:[.8,.95,1.1,1],bloom:.35,vig:.4,dust:20},g3:{d:[-.4,-.9],rim:[1.1,.8,.7,1],bloom:.35,vig:.42,dust:20},
map:{d:[-.4,-.9],bloom:.2,vig:.36,key:1,sat:1}};
L.flatc=L.flatn;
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
