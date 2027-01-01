// Свет локаций: направление ключа, край, тень, тонировка, лучи, лампы, пыль. Рисуется на холсте 1/4 и складывается шейдером
const K=require('./core');const {clamp,lerp,rnd,TAU,PI,al}=K;
const D={fog:null,wet:null,sha:null,d:[.55,-.83],key:1.15,rim:[.55,1,.95,.8],sh:[-20,16,.30],cool:[-.012,-.004,.028],warm:[.022,.010,-.016],exp:.985,con:.16,sat:1.10,bloom:.30,vig:.34,amb:1,dust:0,dustc:'#fff2c8'};
// пресеты времени суток. fog [сила, цвет, горизонт], wet [сила, лужи, рябь], sha лучи [сила, x, y, глубина, порог]
const T0={
day:{d:[.6,-.8],rim:[.7,1,.95,.8],sh:[-26,18,.32],glows:[[1500,40,900,'#fff0b8',.26]],rays:[[1500,-200,860,1080,140,640,'#fff0c0',.10]],dust:18,bloom:.42,sha:[.5,1500,40,.25,.86],fog:[.10,'#e8f2f6',800]},
eve:{d:[.5,-.5],rim:[1.35,.95,.6,.75],sh:[-36,22,.36],glows:[[1420,520,1000,'#ffb070',.36]],rays:[[1420,480,300,1100,80,420,'#ffc080',.14]],warm:[.05,.014,-.02],cool:[-.01,-.006,.035],bloom:.6,dust:30,dustc:'#ffe0a0',vig:.44,sha:[1.0,1420,520,.25,.74],fog:[.26,'#e89a7a',800],stk:.10},
rain:{d:[-.2,-.98],rim:[.55,.8,.9,1.05],sh:[6,18,.26],glows:[[960,-100,1200,'#a8bcd8',.12]],cool:[-.02,-.004,.035],warm:[0,.004,.006],sat:.92,dust:0,bloom:.5,vig:.48,con:.2,wet:[.85,.62,1],fog:[.34,'#8c9cb4',800],stk:.12},
night:{d:[-.5,-.86],rim:[1,.66,.8,1.3],sh:[18,16,.38],cool:[-.02,-.006,.055],warm:[.02,.012,-.006],bloom:.75,exp:1.04,dust:12,dustc:'#a8c4ff',vig:.52,con:.2,fog:[.22,'#39477e',800],stk:.30,sha:[.5,1480,20,.25,.8]},
storm:{d:[-.4,-.9],rim:[1.1,.6,.78,1.15],sh:[14,18,.4],cool:[-.022,-.004,.05],warm:[.01,.01,.004],sat:.95,bloom:.8,exp:1.06,dust:0,vig:.58,con:.24,wet:[1,.72,1.3],fog:[.42,'#33456c',800],stk:.34},
aut:{d:[-.4,-.9],rim:[.5,1,.92,.82],sh:[12,20,.26],glows:[[700,-60,1100,'#fff4e0',.14]],warm:[.022,.008,-.014],cool:[-.006,0,.016],sat:.96,dust:0,bloom:.38,vig:.42,fog:[.34,'#c9ccd0',800]},
win:{d:[-.4,-.9],rim:[.8,1,1.15,.9],sh:[16,18,.24],cool:[-.02,0,.04],warm:[.012,.006,0],dust:0,glows:[[1480,60,800,'#fff4d8',.18]],bloom:.45,fog:[.24,'#e6eef8',800]},
dawn:{d:[0,-1],rim:[1.35,1.15,.8,.62],sh:[0,24,.3],glows:[[960,560,1100,'#ffc890',.40]],rays:[[960,560,260,1100,60,380,'#ffe0a8',.15],[960,560,1660,1100,60,380,'#ffe0a8',.15]],warm:[.045,.018,-.012],bloom:.62,dust:36,dustc:'#ffeec0',vig:.36,sha:[1.1,960,560,.25,.74],fog:[.24,'#ffd0b0',800],stk:.10},
spring:{d:[.6,-.8],rim:[.75,1,.95,.85],sh:[-26,18,.28],glows:[[1500,40,900,'#fff4c8',.3]],rays:[[1500,-200,860,1080,140,640,'#fff4d0',.12]],dust:34,dustc:'#ffffff',bloom:.5,sha:[.6,1500,40,.25,.86],fog:[.08,'#f0f4ec',800]}};
const IN={d:[-.3,-.95],rim:[.75,1,.95,.82],sh:[16,18,.32],dust:22,bloom:.4,vig:.42},INN={d:[.4,-.92],rim:[1,.66,.8,1.3],sh:[-16,18,.38],cool:[-.02,-.006,.05],warm:[.022,.01,-.006],bloom:.65,exp:1.03,dust:16,dustc:'#a8c4ff',vig:.54,con:.2,stk:.16};
const DK={d:[0,-1],rim:[1,.8,.95,1.3],sh:[0,24,.36],bloom:.7,vig:.5,dust:30,dustc:'#cfd8ff',stk:.2};
const L={};for(const p of['yard','dist','gar','blvd'])for(const t in T0)L[p+'_'+t]=T0[t];
Object.assign(L,{void:{...DK,glows:[[960,420,900,'#5a62b0',.16]]},room_day:{...IN,d:[-.5,-.86],rays:[[1370,130,820,980,190,520,'#ffedb8',.30]],glows:[[1370,260,460,'#fff0c4',.24]],sha:[.5,1370,240,.8,.86]}});
const get=n=>({...D,...(L[n]||{})});
const hexc=(h,a)=>al(h,clamp(a));
function paint(c,s,q,xf){const T=q.T;c.globalCompositeOperation='lighter';c.save();xf(c,.8);
 for(const[x,y,r,col,a]of s.glows||[]){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,hexc(col,a*(1+.04*Math.sin(T*1.3+x))));g.addColorStop(.45,hexc(col,a*.42));g.addColorStop(1,hexc(col,0));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
 (s.rays||[]).forEach(([x0,y0,x1,y1,w0,w1,col,a],i)=>{const b=a*(.86+.14*Math.sin(T*.5+i*2));for(const[k,m]of[[1,.45],[.72,.35],[.42,.3]]){const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,hexc(col,b*m));g.addColorStop(.7,hexc(col,b*m*.5));g.addColorStop(1,hexc(col,0));c.fillStyle=g;c.beginPath();c.moveTo(x0-w0/2*k,y0);c.lineTo(x0+w0/2*k,y0);c.lineTo(x1+w1/2*k,y1);c.lineTo(x1-w1/2*k,y1);c.fill()}});c.restore();
 c.save();xf(c,1.12);for(let i=0;i<(s.dust||0);i++){const x=-100+((rnd(i)*2200+T*(6+rnd(i+9)*14))%2200),y=((rnd(i+31)*1200-T*(5+rnd(i+3)*12))%1200+1200)%1200-60+Math.sin(T*.7+i)*18,a=.28+.5*Math.max(0,Math.sin(T*(.5+rnd(i+5))+i*2)),r=5+rnd(i+77)*9;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,hexc(s.dustc,a));g.addColorStop(1,hexc(s.dustc,0));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}c.restore();c.globalCompositeOperation='source-over'}
const P=new Float32Array(64);
// параметры шейдера; порядок совпадает с enum в shader/fx.c
function params(s,o){const[dx,dy]=s.d,n=Math.hypot(dx,dy)||1,g=o.grade,m=g?K.hex(g[0]):[255,255,255];const z=o.zoom||1;P.set([dx/n,dy/n,s.key,s.rim[0],s.rim[1],s.rim[2],s.rim[3],s.sh[0]*z,s.sh[1]*z,s.sh[2],o.dof,s.bloom+(o.bloom||0),m[0]/255,m[1]/255,m[2]/255,g?g[1]*.8:0,s.sat*(1-(o.sat||0)),Math.max(s.vig,o.vig||0),.62,...s.warm,...s.cool,s.exp,s.con,s.amb]);
 const cam=o.cam||[960,540,1],Z=cam[2],yy=w=>540+Z*(w-cam[1]),f=s.fog,w=s.wet,h=s.sha,fc=f?K.hex(f[1]):[0,0,0];P.set([f?f[0]*(o.fog??1):0,fc[0]/255,fc[1]/255,fc[2]/255,f?yy(f[2]):0,o.T||0,w?w[0]*(o.wet??1):0,yy(o.wyb??806),yy(o.wyf??1003),Z,cam[0],cam[1],w?w[1]:0],28);
 let sx=0,sy=0;if(h){const d=h[3],z2=1+(Z-1)*Math.min(1.2,.4+.6*d);sx=960+z2*(h[1]-960-(cam[0]-960)*d);sy=540+z2*(h[2]-540-(cam[1]-540)*(.25+.75*d))}P.set([h?h[0]*(o.sha??1):0,sx,sy,h?h[4]:1,o.dis||0,o.cab??.1,o.grn??.02,(s.stk||0),w?w[2]:0],41);return P}
module.exports={get,paint,params,L,T0,IN,INN,DK};
