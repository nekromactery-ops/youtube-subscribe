// Персонажи: круглая голова, глаза-овалы, толстый контур, руки и ноги-«колбаски»
// Координаты: ступни в (0,0), вверх минус, радиус головы около 100, рост взрослого около 550
const K=require('./core');const {clamp,lerp,rnd,TAU,PI,mix,dk,lt,al,fs,el,rr,line,poly,clip,at,soft,text,grad,rad,P}=K;
const O='#120d14',OL=5.2;
const HAIR=require('./hair');
// два звена: плечо → локоть → кисть
function ik(ax,ay,bx,by,l1,l2,side){let dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)||1;const m=(l1+l2)*.995;if(d>m){bx=ax+dx/d*m;by=ay+dy/d*m;dx=bx-ax;dy=by-ay;d=m}const a=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),t=Math.atan2(dy,dx)+a*side;return[ax+Math.cos(t)*l1,ay+Math.sin(t)*l1,bx,by]}
function tube(c,p,w,col){c.lineCap=c.lineJoin='round';const path=()=>{c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(lerp(p[0],p[2],.62),lerp(p[1],p[3],.62));c.quadraticCurveTo(p[2],p[3],lerp(p[4],p[2],.62),lerp(p[5],p[3],.62));c.lineTo(p[4],p[5])};path();c.strokeStyle=O;c.lineWidth=w+OL*2;c.stroke();path();c.strokeStyle=col;c.lineWidth=w;c.stroke();
 c.save();c.translate(-w*.2,-w*.06);path();c.strokeStyle=al(lt(col,.5),.38);c.lineWidth=w*.17;c.stroke();c.restore()}
function hand(c,x,y,a,kind,skin,r=21){c.save();c.translate(x,y);c.rotate(a);const W=OL*.85;
 if(kind=='open'||kind=='flat'){const F=kind=='open'?[[-.95,1.02],[-.38,1.2],[.12,1.22],[.6,1.08]]:[[-.45,1.1],[-.15,1.2],[.15,1.2],[.45,1.08]];
  for(const pass of[0,1]){for(const[q,l]of F)line(c,[[Math.sin(q)*r*.4,-Math.cos(q)*r*.4],[Math.sin(q)*r*l*1.25,-Math.cos(q)*r*l*1.25]],pass?r*.5:r*.5+W*2,pass?skin:O);line(c,[[r*.3,r*.1],[r*1.12,-r*.12]],pass?r*.5:r*.5+W*2,pass?skin:O);el(c,0,0,r*.86,r*.84,pass?skin:O,pass?0:W*2)}}
 else if(kind=='point'){for(const pass of[0,1]){line(c,[[0,-r*.3],[r*.1,-r*1.65]],pass?r*.52:r*.52+W*2,pass?skin:O);el(c,0,0,r,r*.95,pass?skin:O,pass?0:W*2)}line(c,[[-r*.2,-r*.35],[-r*.25,r*.2]],W*.55,O);line(c,[[r*.35,-r*.3],[r*.3,r*.2]],W*.55,O)}
 else if(kind=='thumb'){for(const pass of[0,1]){line(c,[[0,-r*.2],[-r*.1,-r*1.35]],pass?r*.62:r*.62+W*2,pass?skin:O);el(c,0,r*.1,r*1.05,r*.9,pass?skin:O,pass?0:W*2)}for(const q of[-.15,.3])line(c,[[r*.15,r*q],[r*.85,r*q]],W*.55,O)}
 else{el(c,0,0,r,r*.96,skin,W*2);el(c,0,0,r,r*.96,skin);el(c,r*.72,-r*.35,r*.34,r*.42,skin,W*1.1,O,.5);el(c,r*.5,-r*.2,r*.4,r*.4,skin);for(const q of[-.32,.08])line(c,[[r*q,-r*.72],[r*q*1.15,-r*.12]],W*.5,O)}
 c.restore()}
// ---------- лицо ----------
function eye(c,x,y,k,p,s,T,blink){const cute=k.eye||1,rx=12.5*cute,ry=17.5*cute;let t=s<0?(p.eyeL||p.eye):(p.eyeR||p.eye);if(blink&&['open','half','wide'].includes(t))t='closed2';const L=k.lash;
 const lash=(Y,up=1)=>{if(!L)return;for(const[a,b,d]of[[.75,-.55,9],[1.02,-.15,8]])line(c,[[x+s*rx*a,Y+ry*b*up],[x+s*(rx*a+d),Y+ry*b*up-d*.75]],3.4,O)};
 if(t=='happy'){c.beginPath();c.moveTo(x-rx*1.25,y+6);c.quadraticCurveTo(x,y-ry*1.25,x+rx*1.25,y+6);c.strokeStyle=O;c.lineWidth=6.4;c.lineCap='round';c.stroke();if(L)line(c,[[x+s*rx*1.25,y+6],[x+s*(rx*1.25+9),y]],4,O);return}
 if(t=='closed'||t=='closed2'){const h=t=='closed'?11:4;c.beginPath();c.moveTo(x-rx*1.2,y+2);c.quadraticCurveTo(x,y+2+h,x+rx*1.2,y+2);c.strokeStyle=O;c.lineWidth=5.8;c.lineCap='round';c.stroke();if(L)for(const q of[.55,1.1])line(c,[[x+s*rx*q,y+h*.6-q*2],[x+s*(rx*q+6),y+h*.6+6-q*3]],3.2,O);return}
 if(t=='squeeze'){c.lineWidth=6;c.strokeStyle=O;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(x+s*rx*1.1,y-11);c.lineTo(x-s*rx*.9,y+1);c.lineTo(x+s*rx*1.1,y+12);c.stroke();return}
 if(t=='dizzy'){c.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU*2.3+T*6*s,r=i/40*17;c[i?'lineTo':'moveTo'](x+Math.cos(a)*r,y+Math.sin(a)*r)}c.strokeStyle=O;c.lineWidth=4.6;c.lineCap='round';c.stroke();return}
 if(t=='money'){el(c,x,y,20,21,'#ffe15a',4.6);text(c,'₽',x+.5,y+11,31,'#2c7a34',{f:'Rubik',w:'900'});return}
 if(t=='heart'){at(c,x,y+2,0,1.05+Math.sin(T*9)*.1,()=>fs(c,'M0 18C-26 -2 -18 -22 0 -9C18 -22 26 -2 0 18Z','#ff3f62',4.4));return}
 const lx=p.look[0]*6.5,ly=p.look[1]*6;
 if(t=='wide'){el(c,x,y,21*cute**.5,24*cute**.5,'#fff',5);el(c,x+lx*1.2,y+ly*1.2,8.5,10.5,O);el(c,x+lx*1.2-2.6,y+ly*1.2-3.6,2.9,3.4,'#fff');lash(y,1.15);return}
 const X=x+lx,Y=y+ly;c.save();if(t=='half'){c.beginPath();c.rect(x-40,y-ry*.12,80,60);c.clip()}
 el(c,X,Y,rx,ry,O);clip(c,(()=>{const q=new K.Path2D();q.ellipse(X,Y,rx-1.5,ry-1.5,0,0,TAU);return q})(),()=>{const ic=k.iris||'#6a4a34';el(c,X,Y+ry*.5,rx*1.02,ry*.86,dk(ic,.25));el(c,X,Y+ry*.66,rx*.9,ry*.62,lt(ic,.12));for(let i=-4;i<=4;i++)line(c,[[X+i*rx*.09,Y+ry*.2],[X+i*rx*.2,Y+ry*.92]],1.5,al(lt(ic,.55),.5));el(c,X,Y+ry*.08,rx*.5,ry*.42,O);soft(c,X,Y+ry*.98,rx*.8,ry*.34,lt(ic,.75),.75);soft(c,X,Y-ry*.95,rx*1.1,ry*.4,'#0a0610',.8)});
 el(c,X-rx*.24,Y-ry*.42,rx*.46,ry*.36,'#fff');el(c,X+rx*.36,Y+ry*.36,rx*.22,ry*.17,'rgba(255,255,255,.9)');el(c,X-rx*.46,Y+ry*.12,rx*.09,ry*.07,'rgba(255,255,255,.8)');if(p.star)for(const[a,b,r]of[[-.24,-.42,1]])at(c,X+rx*a,Y+ry*b,T*1.5,r,()=>poly(c,[0,1,2,3,4,5,6,7].map(i=>{const g=i%2?rx*.22:rx*.75;return[Math.cos(i*PI/4)*g,Math.sin(i*PI/4)*g]}),'#fff'));
 if(p.wet){el(c,X,Y+ry*.66,rx*.8,ry*.28,'rgba(190,235,255,.85)')}c.restore();
 if(t=='half')line(c,[[x-rx*1.35,y-ry*.12],[x+rx*1.35,y-ry*.12]],5.6,O);else lash(Y)}
function mouth(c,x,y,p,k){let o=clamp(p.open),r=clamp(p.round),w=(k.fem?25:28)*(k.mouth||1)*(p.mw||1)*(1-.42*r),s=p.smile;c.lineCap=c.lineJoin='round';
 if(p.grit){rr(c,x-w,y-9,w*2,20,9,'#fff',5);for(const q of[-.5,0,.5])line(c,[[x+w*q,y-7],[x+w*q,y+9]],2.6,O);line(c,[[x-w+3,y+1],[x+w-3,y+1]],2.6,O);return}
 if(p.wavy&&o<.1){c.beginPath();for(let i=0;i<=24;i++){const q=i/24;c[i?'lineTo':'moveTo'](x-w+q*w*2,y+Math.sin(q*TAU*2.2)*5)}c.strokeStyle=O;c.lineWidth=5;c.stroke();return}
 if(o<.09){const m=w*(.55+.45*Math.abs(s));c.beginPath();c.moveTo(x-m,y-s*4);c.quadraticCurveTo(x,y+s*15,x+m,y-s*4);c.strokeStyle=O;c.lineWidth=5.2;c.stroke();if(s>.75)for(const q of[-1,1])line(c,[[x+q*m-q*2,y-s*4-4],[x+q*m+q*2,y-s*4+2]],3.6,O);return}
 const h=7+o*36,R=r>.45;const d=new K.Path2D();if(R)d.ellipse(x,y+3,w*.72,h*.62,0,0,TAU);else if(s<-.25){d.moveTo(x-w,y+h*.55);d.quadraticCurveTo(x-w*.9,y-h*.55,x,y-h*.55);d.quadraticCurveTo(x+w*.9,y-h*.55,x+w,y+h*.55);d.quadraticCurveTo(x,y+h*.3,x-w,y+h*.55);d.closePath()}else{d.moveTo(x-w,y-5-s*2);d.quadraticCurveTo(x,y-1+s*3,x+w,y-5-s*2);d.bezierCurveTo(x+w*.98,y+h*.75,x+w*.5,y+h,x,y+h);d.bezierCurveTo(x-w*.5,y+h,x-w*.98,y+h*.75,x-w,y-5-s*2);d.closePath()}
 c.fillStyle='#5a1226';c.fill(d);c.save();c.clip(d);const ty=s<-.25&&!R?y+h*.62:y+h*(R?.62:.98);el(c,x,ty,w*.62,h*.42,'#f4849c');if(!R&&o>.3&&s>-.25)rr(c,x-w,y-12,w*2,14+s*2,4,'#fff');c.restore();c.strokeStyle=O;c.lineWidth=5;c.stroke(d)}
function brow(c,x,y,s,a,h,k,side){// a: наклон (минус злые), h: подъём
 const w=k.browW||17,col=k.browc||dk(k.hair,.25);c.save();c.translate(x,y-h*13);c.rotate(side*a*.42);c.beginPath();c.moveTo(-w,3);c.quadraticCurveTo(0,-7-(k.brow||0)*2,w,3);c.strokeStyle=col;c.lineWidth=(k.fem?4.6:6.4)*(k.brow||1);c.lineCap='round';c.stroke();c.restore()}
function face(c,k,p,T,seed,fx){const ey=k.ey??10,ex=k.ex??37,t=T*.31+seed*3.7,bl=(t%1)<.035||((t+.13)%3.1)<.05*.31*3;const sh=1-Math.abs(fx)/260;
 // румянец штрихами
 const b=(k.blush??.75)*(p.blushx?1.45:1)*(p.pale?0:1);if(b>0)for(const s of[-1,1]){const X=fx+s*(ex+27)*sh,Y=ey+31;el(c,X,Y,18,11,`rgba(255,120,140,${Math.min(.75,.42*b)})`);for(const q of[-7,1,9])line(c,[[X+q+2,Y-6],[X+q-3,Y+6]],2.8,`rgba(226,66,104,${Math.min(1,.75*b)})`)}
 if(!k.nose){el(c,fx+3,ey+22,5.4,3.6,'rgba(214,120,96,.5)');el(c,fx+1.6,ey+20.6,2,1.3,'rgba(255,255,255,.8)')}if(b>0)for(const s of[-1,1])el(c,fx+s*(ex+27)*sh-6,ey+25,3.4,2.2,'rgba(255,255,255,.55)');
 if(k.freck)for(const s of[-1,1])for(const[a,d]of[[-9,2],[0,8],[9,1]])el(c,fx+s*(ex+22)+a,ey+27+d-6,2.6,2.6,'#c97a4e');
 if(k.bags)for(const s of[-1,1]){c.beginPath();c.moveTo(fx+s*ex-14,ey+23);c.quadraticCurveTo(fx+s*ex,ey+32,fx+s*ex+14,ey+23);c.strokeStyle='rgba(130,80,90,.55)';c.lineWidth=3.4;c.stroke()}
 if(k.wr){for(const s of[-1,1])line(c,[[fx+s*(ex+30),ey+4],[fx+s*(ex+42),ey-2]],3,'rgba(120,70,60,.6)')}
 for(const s of[-1,1])eye(c,fx+s*ex*sh,ey,k,p,s,T,bl);
 if(k.nose){c.beginPath();c.arc(fx+5,ey+21,k.nose,-.6,2.2);c.strokeStyle='rgba(90,40,40,.75)';c.lineWidth=4;c.stroke()}
 if(k.glasses){for(const s of[-1,1]){el(c,fx+s*ex*sh,ey,27,27,'rgba(210,240,255,.28)',5.4,k.glasses);line(c,[[fx+s*ex*sh-13,ey-9],[fx+s*ex*sh-5,ey-16]],3.4,'rgba(255,255,255,.85)')}line(c,[[fx-ex*sh+27,ey-2],[fx+ex*sh-27,ey-2]],5,k.glasses)}
 if(k.lip)c.globalAlpha=1;mouth(c,fx,ey+(k.my??41),p,k);
 if(k.must){const m=k.must;fs(c,`M${fx} ${ey+27}C${fx+14} ${ey+18} ${fx+34*m} ${ey+24} ${fx+44*m} ${ey+44}C${fx+30*m} ${ey+38} ${fx+12} ${ey+42} ${fx} ${ey+35}C${fx-12} ${ey+42} ${fx-30*m} ${ey+38} ${fx-44*m} ${ey+44}C${fx-34*m} ${ey+24} ${fx-14} ${ey+18} ${fx} ${ey+27}Z`,k.mustc||k.hair,4)}
 if(k.hairs3)for(const[a,q]of[[-9,-.35],[1,.05],[10,.42]])line(c,[[fx+a,ey+66],[fx+a+q*22+Math.sin(T*3+a)*2,ey+88]],3.4,'#3a2a20');
 const by=ey-(k.bh??33)+(p.eye=='wide'?-6:0);for(const s of[-1,1])brow(c,fx+s*(ex+1)*sh,by,s,p.brow[0]+(s>0?0:0),p.brow[1]+(s>0?(p.browS||0):0),k,s);
 if(p.tear){for(const s of[-1,1]){const X=fx+s*(ex+4)*sh;fs(c,`M${X-6} ${ey+10}C${X-9} ${ey+40} ${X-8} ${ey+58} ${X-9} ${ey+72}Q${X} ${ey+82} ${X+9} ${ey+72}C${X+8} ${ey+50} ${X+8} ${ey+30} ${X+6} ${ey+10}Z`,'rgba(120,205,255,.88)',3,'#3a8fd0');const y=((T*1.4+(s>0?.5:0))%1)*60;el(c,X,ey+14+y,3,6,'#fff')}}
 if(p.wet&&!p.tear)el(c,fx+(ex+9),ey+18+((T*.6)%1)*3,5,7,'#8fd8ff',2.6,'#3a8fd0')}
function headExtras(c,k,p,T){if(p.sweat){const y=((T*.9)%1);at(c,-84,-34+y*16,-.15,1.1*(1-.2*y),()=>{fs(c,'M0 -24C10 -8 14 -2 14 7A14 14 0 0 1 -14 7C-14 -2 -10 -8 0 -24Z','#7fd0ff',4);el(c,-4,6,3.4,5.5,'#e8f8ff')})}
 if(p.anger)at(c,78,-74,0,1+.12*Math.sin(T*14),()=>{for(let i=0;i<4;i++)at(c,0,0,i*PI/2,1,()=>{c.beginPath();c.arc(17,17,12,PI,PI*1.5);c.strokeStyle='#e0283c';c.lineWidth=7;c.lineCap='round';c.stroke()})});
 if(p.gloom)for(const x of[-66,-48,-30,-12])line(c,[[x,-86+Math.abs(x)*.12],[x,-44]],4,'rgba(70,80,140,.55)')}
function head(c,k,p,T,seed,X,Y,af){c.save();c.translate(X,Y+92);c.rotate(p.tilt||0);const q=p.hsq||0;c.scale(1-q,1+q);c.translate(0,-92);const hx=103*(k.hw||1),hy=98,fx=af*(k.turn??15)+(p.yaw||0)*.6;
 const H=HAIR[k.style]||{};const hs={hair:k.hair,hi:k.hi,k,T,seed,sway:(p.sway||0)+Math.sin(T*1.7+seed)*2.2};
 H.back&&H.back(c,hs);
 const skin=p.redface?mix(k.skin,'#ff6a5a',.45*p.redface):p.pale?mix(k.skin,'#cfe6f2',.5):k.skin;
 el(c,0,0,hx,hy,O,OL*2);el(c,0,0,hx,hy,skin);clip(c,(()=>{const d=new K.Path2D();d.ellipse(0,0,hx,hy,0,0,TAU);return d})(),()=>{c.fillStyle=al(mix(skin,'#d9855f',.5),.34);c.beginPath();c.ellipse(0,0,hx+3,hy+3,0,0,TAU);c.ellipse(-13,-13,hx,hy,0,0,TAU,true);c.fill('evenodd');soft(c,-34,-46,60,46,'#fff6ea',.2);soft(c,0,62,70,30,mix(skin,'#ff9a80',.6),.22);H.shade!==0&&H.front&&soft(c,0,-60,100,34,mix(skin,'#b0603c',.6),.28)});
 face(c,k,p,T,seed,fx);H.front&&at(c,fx*.35,0,0,1,()=>H.front(c,hs));headExtras(c,k,p,T);
 if(k.acc&&HAIR.acc[k.acc])HAIR.acc[k.acc](c,hs,fx);c.restore()}
// ---------- одежда ----------
const seedOf=k=>(k.id||'').length;
function torso(c,k,p,hip,sh,W,T,flip){const b=k.body,w1=(k.fem?47:54)*W,w2=(k.fem?60:66)*W*(k.belly||1),y0=sh-16,y1=hip+16;let d=`M${-w1} ${sh+8}C${-w1+2} ${y0} ${-w1*.6} ${y0-2} ${-w1*.4} ${y0-2}L${w1*.4} ${y0-2}C${w1*.6} ${y0-2} ${w1-2} ${y0} ${w1} ${sh+8}C${w1+5} ${lerp(sh,hip,.5)} ${w2} ${y1-30} ${w2} ${y1-8}Q${w2} ${y1} ${w2-10} ${y1}L${-w2+10} ${y1}Q${-w2} ${y1} ${-w2} ${y1-8}C${-w2} ${y1-30} ${-w1-5} ${lerp(sh,hip,.5)} ${-w1} ${sh+8}Z`;
 if(b=='dress'){const e=hip+62;d=`M${-w1} ${sh+8}C${-w1+2} ${y0} ${-w1*.6} ${y0-2} ${-w1*.4} ${y0-2}L${w1*.4} ${y0-2}C${w1*.6} ${y0-2} ${w1-2} ${y0} ${w1} ${sh+8}C${w1} ${sh+80} ${w1+4} ${sh+110} ${w2+30} ${e}Q0 ${e+18} ${-w2-30} ${e}C${-w1-4} ${sh+110} ${-w1} ${sh+80} ${-w1} ${sh+8}Z`}
 fs(c,d,k.col,OL*2);fs(c,d,k.col);const m=(sh+hip)/2;
 clip(c,d,()=>{soft(c,4,y0+6,w1*1.15,46,'#120818',.42);for(let i=0;i<7;i++)line(c,[[w2*.98-i*2.4,m-52+i*17],[w2*.98-i*2.4-17,m-36+i*17]],2.6,al(O,.17));for(const s of[-1,1]){c.beginPath();c.moveTo(s*w1*.96,sh+44);c.quadraticCurveTo(s*w1*.7,sh+52,s*w1*.5,sh+44);c.moveTo(s*w2*.96,m+28);c.quadraticCurveTo(s*w2*.72,m+40,s*w2*.5,m+34);c.strokeStyle=al(O,.3);c.lineWidth=3;c.lineCap='round';c.stroke()}
  c.fillStyle=al(dk(k.col,.5),.3);c.beginPath();c.moveTo(w1*.45,y0-10);c.quadraticCurveTo(w1*.55,m,w2*.35,y1+80);c.lineTo(w2+60,y1+80);c.lineTo(w2+40,y0-10);c.fill();line(c,[[-w1*.72,sh+26],[-w2*.8,y1-34]],6,al(lt(k.col,.6),.35));
  if(b=='hoodie'){fs(c,`M${-w2*.52} ${y1-14}L${-w2*.42} ${y1-56}Q0 ${y1-62} ${w2*.42} ${y1-56}L${w2*.52} ${y1-14}Z`,dk(k.col,.16),4);const pf=p.pocket||0;if(pf>0)fs(c,`M${-w2*.52} ${y1-14}C${-w2*.62} ${y1-60-pf*10} ${-w2*.2} ${y1-66-pf*22} 0 ${y1-64-pf*24}C${w2*.2} ${y1-66-pf*22} ${w2*.62} ${y1-60-pf*10} ${w2*.52} ${y1-14}Z`,dk(k.col,.12),4);c.setLineDash([6,5]);fs(c,`M${-w2*.46} ${y1-18}L${-w2*.37} ${y1-51}Q0 ${y1-56-pf*20} ${w2*.37} ${y1-51}L${w2*.46} ${y1-18}`,null,2,al(lt(k.col,.7),.75));c.setLineDash([]);for(let i=-9;i<=9;i++)line(c,[[i*w2*.105,y1-8],[i*w2*.105,y1-1]],2,al(O,.3));line(c,[[-w2,y1-9],[w2,y1-9]],4,al(O,.8));c.setLineDash([6,5]);line(c,[[-w1*.62,sh+30],[-w2*.8,y1-14]],1.8,al(lt(k.col,.7),.4));c.setLineDash([])}
  if(b=='tee'&&k.stripe)for(let y=sh+26;y<y1;y+=34)c.fillStyle=k.stripe,c.fillRect(-90,y,180,15);
  if(b=='tee'&&k.logo){c.save();if(flip<0)c.scale(-1,1);text(c,k.logo,0,m+16,52,k.col2||'#fff',{f:'Rubik',w:'900'});c.restore()}
  if(b=='jacket'||b=='suit'||b=='coat'){fs(c,`M-20 ${y0-4}L0 ${sh+88}L20 ${y0-4}Z`,k.col2||'#fff',4);if(k.tie)fs(c,`M-8 ${sh-6}L8 ${sh-6}L5 ${sh+8}L11 ${sh+58}L0 ${sh+74}L-11 ${sh+58}L-5 ${sh+8}Z`,k.tie,3.4);for(const s of[-1,1])fs(c,`M${s*20} ${y0-6}L${s*38} ${sh+22}L${s*24} ${sh+34}L0 ${sh+90}`,lt(k.col,.12),4);line(c,[[0,sh+88],[0,y1]],4,O);for(const q of[108,132])el(c,-9,sh+q,4.4,4.4,k.btn||'#ffd24d',2.4);if(k.glit)for(let i=0;i<26;i++){const g=.5+.5*Math.sin(T*5+i*2.3);el(c,(rnd(i)-.5)*w2*2,sh+rnd(i+40)*(hip-sh),2.6+2*g,2.6+2*g,`rgba(255,255,255,${.25+.7*g})`)}}
  if(b=='cardigan'){fs(c,`M-24 ${y0-4}L0 ${sh+70}L24 ${y0-4}Z`,k.col2||'#fff',4);line(c,[[0,sh+70],[0,y1+10]],4,O);for(const q of[88,112,136])el(c,0,sh+q,5,5,'#fff',2.6)}
  if(b=='apron'){rr(c,-w1*.62,sh+34,w1*1.24,200,14,k.col2||'#fff4e0',4);line(c,[[-w1*.55,sh+36],[-w1*.4,y0]],5,O);line(c,[[w1*.55,sh+36],[w1*.4,y0]],5,O);at(c,0,sh+76,0,1,()=>fs(c,'M0 15C-22 -3 -15 -18 0 -8C15 -18 22 -3 0 15Z','#ff6f86',3.4))}
  if(b=='sweater'){for(const y of[y1-22,y1-13])line(c,[[-w2,y],[w2,y]],3,al(O,.45));if(k.zig){c.beginPath();for(let i=0;i<=12;i++)c[i?'lineTo':'moveTo'](-72+i*12,sh+52+(i%2?12:-8));c.strokeStyle=k.zig;c.lineWidth=9;c.stroke();c.beginPath();for(let i=0;i<=12;i++)c[i?'lineTo':'moveTo'](-72+i*12,sh+88+(i%2?-8:12));c.strokeStyle=k.col2;c.lineWidth=9;c.stroke()}}
  if(b=='dress'&&k.dots)for(let i=0;i<34;i++)el(c,((i*47)%200)-100,sh+34+Math.floor(i/5)*28+((i%2)*10),5.4,5.4,k.dots);
  if(b=='shawl'){}
 });
 if(b=='hoodie'){fs(c,`M${-w1*.86} ${sh-2}C${-w1*.8} ${sh-30} ${-30} ${sh-34} 0 ${sh-34}C30 ${sh-34} ${w1*.8} ${sh-30} ${w1*.86} ${sh-2}C${w1*.6} ${sh+24} 22 ${sh+30} 0 ${sh+30}C-22 ${sh+30} ${-w1*.6} ${sh+24} ${-w1*.86} ${sh-2}Z`,dk(k.col,.14),OL);for(const s of[-1,1]){const x=s*17;line(c,[[x,sh+24],[x+Math.sin(T*2+s)*1.5,sh+72]],6.5,O);line(c,[[x,sh+24],[x+Math.sin(T*2+s)*1.5,sh+72]],3.6,'#fff');rr(c,x-4.5+Math.sin(T*2+s)*1.5,sh+68,9,15,3,'#fff',2.6)}}
 if(b=='sweater')fs(c,`M-32 ${sh-14}Q0 ${sh+8} 32 ${sh-14}L34 ${sh+4}Q0 ${sh+26} -34 ${sh+4}Z`,dk(k.col,.12),4);
 if(b=='tee')fs(c,`M-26 ${y0-3}Q0 ${sh+16} 26 ${y0-3}Z`,k.skin,4);
 if(k.chain){const s=Math.sin(T*2.4)*1.6;c.beginPath();c.moveTo(-34,sh+2);c.quadraticCurveTo(-24,sh+48,s,sh+54);c.quadraticCurveTo(24,sh+48,34,sh+2);c.strokeStyle=O;c.lineWidth=10;c.stroke();c.strokeStyle='#ffc93a';c.lineWidth=5.6;c.setLineDash([7,3.4]);c.lineCap='butt';c.stroke();c.setLineDash([]);c.lineCap='round';c.save();c.translate(s,sh+76);if(flip<0)c.scale(-1,1);text(c,'P',0,19,50,'#ffd24d',{f:'Rubik',w:'900',sw:9,st:O});text(c,'P',-1.5,18,48,'#fff0a8',{f:'Rubik',w:'900'});text(c,'P',0,19,48,'#ffcf3f',{f:'Rubik',w:'900'});const gl=Math.max(0,Math.sin(T*1.7+seedOf(k))*3-2);if(gl>0)at(c,13,-14,T,gl,()=>poly(c,[0,1,2,3,4,5,6,7].map(i=>{const g=i%2?3.4:17;return[Math.cos(i*PI/4)*g,Math.sin(i*PI/4)*g]}),'#fff'));c.restore()}
 if(k.kerch){fs(c,`M${-w1*.7} ${sh-14}Q0 ${sh+10} ${w1*.7} ${sh-14}L8 ${sh+52}L-8 ${sh+52}Z`,k.kerch,4)}}
function shoe(c,x,y,a,col,dir=1){c.save();c.translate(x,y);c.rotate(a);c.scale(dir,1);fs(c,'M-24 0C-27 -20 -20 -34 -6 -34C6 -34 12 -24 24 -20C38 -15 42 -8 40 0Z',col,OL*2);fs(c,'M-24 0C-27 -20 -20 -34 -6 -34C6 -34 12 -24 24 -20C38 -15 42 -8 40 0Z',col);fs(c,'M-25 -7L40 -7L40 0L-24 0Z','#fff',3.4);for(const[a,b]of[[-1,-28],[6,-23],[13,-19]])line(c,[[a-3,b],[a+5,b+7]],3,col=='#ffffff'||col=='#fff'?'#c8506a':'#fff');fs(c,'M26 -19C34 -16 40 -12 40 -7L22 -7Z',al('#ffffff',.55),2.4);line(c,[[-18,-3.5],[36,-3.5]],2,al(O,.35));line(c,[[-19,-28],[-20,-14]],3,al(O,.35));c.restore()}
// ---------- целиком ----------
function person(c,k,p,T){const L=k.len||1,W=k.wide||1,seed=p.seed||1,s=p.s||1,f=p.f<0?-1:1,af=Math.min(1,Math.abs(p.f));const leg=150*L*(p.leg||1),tor=(k.tor||200)*Math.pow(L,.7);
 const run=p.run!=null,walk=p.walk!=null,ph=run?p.run:walk?p.walk:0;let bob=run?-Math.abs(Math.sin(ph))*20:walk?-Math.abs(Math.sin(ph))*7:0;const br=Math.sin(T*2.1+seed)*1.8;
 let hip=-leg+(p.sit||0),sh=hip-tor+br*.5;c.save();c.translate(p.x,p.y);
 if(!p.noShadow){const g=clamp(1+(p.hop?-p.hop/400:0),.4,1);soft(c,10*s,4*s,118*s*W*g,20*s*g,'#1a1020',.42)}
 c.translate(0,-(p.hop||0)*s+bob*s);c.scale(s*f,s);if(p.rot){c.translate(0,-250);c.rotate(p.rot*f);c.translate(0,250)}const q=p.sq||0;c.scale(1+q*.8,1-q);
 // ноги
 if(!p.noLegs){for(const sd of[-1,1]){const hx=sd*25*W;let tx=hx+sd*4,ty=0,a=0;if(run){const u=ph+(sd>0?0:PI);tx=hx+Math.cos(u)*62;ty=-Math.max(0,Math.sin(u))*62;a=-Math.max(0,Math.sin(u))*.7}else if(walk){const u=ph+(sd>0?0:PI);tx=hx+Math.cos(u)*32;ty=-Math.max(0,Math.sin(u))*22;a=-Math.max(0,Math.sin(u))*.25}const g=sd>0?p.lf:p.rf;if(g){tx=g[0];ty=g[1];a=g[2]||0}
   const J=ik(hx,hip+4,tx,ty-24,(leg-27)*.501,(leg-27)*.501,-1);if(k.body=='dress'){tube(c,[J[0]*0+hx,hip+4,J[0],J[1],J[2],J[3]],24,k.legc||k.skin)}else tube(c,[hx,hip+4,J[0],J[1],J[2],J[3]],42*Math.sqrt(W),k.pants);if(k.body!='dress'){const w=21*Math.sqrt(W),A=Math.atan2(J[3]-J[1],J[2]-J[0]);c.save();c.globalAlpha=.9;line(c,[[hx+sd*w*.55,hip+22],[J[0]+sd*w*.55,J[1]],[lerp(J[0],J[2],.8)+sd*w*.55,lerp(J[1],J[3],.8)]],2,al(lt(k.pants,.55),.45));for(const q of[-5,5])line(c,[[J[0]-w*.6,J[1]+q],[J[0]+w*.1,J[1]+q*1.6]],2.6,al(O,.4));c.restore();at(c,J[2]-Math.cos(A)*6,J[3]-Math.sin(A)*6,A,1,()=>rr(c,-8,-w-2,13,w*2+4,4,lt(k.pants,.14),4,O))}shoe(c,tx-4,ty,a,k.shoe)}}
 c.translate(0,hip);c.rotate((p.lean||0)+(run?.16:walk?.03:0));c.translate(0,-hip);
 const sx=(k.fem?47:54)*W,aw=(k.fem?31:36)*Math.sqrt(W),al1=88*Math.pow(L,.6)*(k.arm||1);const sw=k.sleeve||k.col;
 const armPos=(sd)=>{let t=sd>0?p.la:p.ra;if(!t){const sg=run?Math.sin(ph+(sd>0?PI:0))*62:walk?Math.sin(ph+(sd>0?PI:0))*30:Math.sin(T*1.3+seed+sd)*2;t=[sd*(sx+(k.belly?20:12))+sg*(run||walk?1:1),sh+168*Math.pow(L,.6)-(run?56:0)-Math.abs(sg)*.3]}else t=[t[0],t[1]*1+(-350-sh)*-1];return t};
 const arm=(sd,ly)=>{const t=armPos(sd),up=t[1]<sh;const X=sd*(sx-9),Y=sh+16;const out=t[1]-Y>Math.abs(t[0]-X);const J=ik(X,Y,t[0],t[1],al1,al1,out||(p.el&&p.el[sd>0?0:1])?-sd:sd);
  if(k.body=='tee'&&!k.sleeve){tube(c,[X,Y,J[0],J[1],J[2],J[3]],aw*.72,k.skin);tube(c,[X,Y,lerp(X,J[0],.3),lerp(Y,J[1],.3),lerp(X,J[0],.62),lerp(Y,J[1],.62)],aw,k.col)}else tube(c,[X,Y,J[0],J[1],J[2],J[3]],aw,sw);
  const a0=Math.atan2(J[3]-J[1],J[2]-J[0]);if(k.body!='tee'||k.sleeve){at(c,J[2]-Math.cos(a0)*8,J[3]-Math.sin(a0)*8,a0,1,()=>{const cw=aw*.5+3;rr(c,-9,-cw,16,cw*2,5,dk(sw,k.body=='hoodie'||k.body=='sweater'?.2:.1),4.2,O);if(k.body=='hoodie'||k.body=='sweater')for(let i=-2;i<=2;i++)line(c,[[-6,i*cw*.36],[4,i*cw*.36]],2,al(O,.35))});
   const m=(u,v,w)=>[lerp(lerp(X,J[0],u),J[0],0)+(J[2]-J[0])*v,lerp(Y,J[1],u)+(J[3]-J[1])*v];const n0=[-(J[3]-J[1]),J[2]-J[0]],nl=Math.hypot(...n0)||1;for(const[u,v,q]of[[1,.10,.42],[1,.22,.34],[.86,0,.36]]){const p0=m(u,v),nx=n0[0]/nl*aw*q,ny=n0[1]/nl*aw*q;line(c,[[p0[0]+nx*.15,p0[1]+ny*.15],[p0[0]+nx,p0[1]+ny]],2.8,al(O,.42))}}
  const a=Math.atan2(J[3]-J[1],J[2]-J[0])+PI/2,kd=(sd>0?p.lh:p.rh)||'fist';c.save();if(sd<0){c.translate(J[2],J[3]);c.scale(-1,1);c.translate(-J[2],-J[3])}hand(c,J[2]+(sd<0?-1:1)*Math.sin(a)*10,J[3]-Math.cos(a)*10,(sd<0?-a:a)+(sd>0?p.lr||0:p.rr||0),kd,k.skin);c.restore();
  const it=sd>0?p.li:p.ri;if(it){c.save();c.translate(J[2]+Math.sin(a)*12,J[3]-Math.cos(a)*12);if(f<0&&p.noflip!==0)c.scale(-1,1);it(c,T);c.restore()}return J};
 const high=sd=>{const t=sd>0?p.la:p.ra;return t&&t[1]<-385&&Math.abs(t[0])<150};
 if(k.body=='hoodie'||k.hoodback)fs(c,`M${-sx*.95} ${sh+6}C${-sx*1.2} ${sh-46} ${sx*1.2} ${sh-46} ${sx*.95} ${sh+6}Z`,dk(k.col,.3),OL*1.6);
 // шея
 rr(c,-15,sh-34,30,40,8,dk(k.skin,.12),OL);
 torso(c,k,p,hip,sh,W,T,f);
 if(k.third){tube(c,[0,sh+70,30,sh+110,64,sh+120+Math.sin(T*3)*6],30,sw);line(c,[[52,sh+106],[70,sh+132]],5,al(O,.6))}
 if(p.held)p.held(c,sh,hip,f);
 for(const sd of[-1,1])if(!high(sd))arm(sd);
 head(c,k,p,T,seed,(p.lean||0)*18,sh-(k.neck??84),af);
 for(const sd of[-1,1])if(high(sd))arm(sd);
 c.restore();
 if(p.top)at(c,p.x,p.y+(sh-200)*s,0,s,()=>p.top(c,T))}
// ---------- кот ----------
function cat(c,p,T){const s=p.s||1,f=p.f<0?-1:1,col='#f29a3c',d='#d97a22';c.save();c.translate(p.x,p.y);if(!p.noShadow)soft(c,0,4*s,120*s,18*s,'#1a1020',.4);c.scale(s*f,s);const br=Math.sin(T*2.4)*2,fat=p.fat||1;
 c.save();c.translate(-70*fat,-40);c.rotate(Math.sin(T*2.2)*.22);for(const[w,q]of[[30+OL*2,O],[30,col]]){c.beginPath();c.moveTo(0,20);c.bezierCurveTo(-60,20,-70,-50,-40,-84);c.strokeStyle=q;c.lineWidth=w;c.lineCap='round';c.stroke()}c.restore();
 el(c,0,-68-br*.5,88*fat,74+br,O,OL*2);el(c,0,-68-br*.5,88*fat,74+br,col);el(c,10,-50,50*fat,50,'#ffe2b4');for(const q of[-1,0,1])line(c,[[-74*fat+Math.abs(q)*6,-74+q*24],[-46*fat,-70+q*22]],9,d);
 for(const x of[-34,36]){el(c,x*fat,-6,26,15,O,OL*2);el(c,x*fat,-6,26,15,'#fff4e0');for(const q of[-7,3])line(c,[[x*fat+q,-10],[x*fat+q,0]],3,O)}
 c.translate(18,-160+br);c.rotate((p.tilt||0)+Math.sin(T*1.3)*.02);for(const q of[-1,1]){fs(c,`M${q*30} -46L${q*66} -92L${q*74} -22Z`,col,OL*2);fs(c,`M${q*30} -46L${q*66} -92L${q*74} -22Z`,col);fs(c,`M${q*44} -48L${q*62} -74L${q*66} -36Z`,'#ffb0a8')}
 el(c,0,0,80,66,O,OL*2);el(c,0,0,80,66,col);for(const x of[-18,0,18])line(c,[[x,-62],[x*.8,-40]],8,d);el(c,8,24,40,26,'#fff4e0');
 const e=p.e||'open',bl=((T*.27)%1)<.04;for(const q of[-1,1]){const X=8+q*34;if(e=='happy'||bl){c.beginPath();c.moveTo(X-14,-2);c.quadraticCurveTo(X,e=='happy'?-20:6,X+14,-2);c.strokeStyle=O;c.lineWidth=5.6;c.stroke()}else if(e=='bored'){el(c,X,-4,16,16,'#d9f07a',4.4);el(c,X+(p.lx||0)*5,-2,6,11,O);c.save();c.beginPath();c.rect(X-22,-26,44,20);c.clip();el(c,X,-4,16,16,col,4.4);c.restore();line(c,[[X-17,-6],[X+17,-6]],5,O)}else{const g=e=='wide'?19:16;el(c,X,-4,g,g,'#d9f07a',4.4);el(c,X+(p.lx||0)*5,-4+(p.ly||0)*5,e=='wide'?11:6.5,12,O);el(c,X-3+(p.lx||0)*5,-9,3.4,3.4,'#fff')}}
 fs(c,'M0 12L16 12L8 21Z','#ff8a94',3.6);const o=p.open||0;c.beginPath();c.moveTo(-10,28);c.quadraticCurveTo(0,36,8,24);c.quadraticCurveTo(16,36,26,28);c.strokeStyle=O;c.lineWidth=4;c.stroke();if(o>.05)el(c,8,34+o*6,9,4+o*12,'#7a1c30',3.6);for(const q of[-1,1])for(const a of[-.14,.12])line(c,[[8+q*44,20],[8+q*92,20+a*110]],2.8,O);
 if(p.crown)at(c,0,-66,-.12,1,()=>fs(c,'M-34 6L-40 -34L-18 -14L0 -44L18 -14L40 -34L34 6Z','#ffcf3f',5));c.restore()}
module.exports={person,cat,head,hand,ik,tube,shoe,O,OL};
