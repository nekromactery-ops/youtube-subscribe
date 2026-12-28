// node render.js video <часть> <частей> | sheet <id,id…> <out> [кадров на действие] | time | frame <сек> <out>
const {createCanvas}=require('./core');const fs=require('fs'),{spawn}=require('child_process'),{once}=require('events');
const {frame}=require('./engine'),STAGE=require('./stage'),TL=JSON.parse(fs.readFileSync(__dirname+'/build/timeline.json'));
// plan.json: длительности, под которые ставились сцены. Действия растягиваются под настоящую речь.
const PLAN=JSON.parse(fs.readFileSync(__dirname+'/plan.json'));
const warp=(A,B)=>x=>{if(x<=0)return x;for(let i=1;i<A.length;i++)if(x<A[i])return B[i-1]+(B[i]-B[i-1])*(x-A[i-1])/(A[i]-A[i-1]);return B[B.length-1]+x-A[A.length-1]};
const shots=TL.shots.map(t=>{const s=STAGE[t.id];if(!s)throw Error('нет режиссуры: '+t.id);const o={...s,id:t.id,t:t.t,d:t.d};o.beats=t.beats.map((b,j)=>({...b,p:(s.b||{})[j]||{}}));const P=PLAN[t.id],a=[0],b=[0];o.pb=P.b;o.pd=P.d;P.b.forEach(([x,d],i)=>{a.push(x,x+d);b.push(t.beats[i].t,t.beats[i].t+t.beats[i].d)});o.R=warp(a,b);o.L=warp(b,a);return o});
const FPS=TL.fps,total=Math.round(TL.dur*FPS);const cv=createCanvas(1920,1080),c=cv.getContext('2d');
module.exports={shots,TL,cv,c,frame};
if(require.main===module)(async()=>{const m=process.argv[2];
 if(m=='video'){const[k,n]=[+process.argv[3],+process.argv[4]];const a=Math.round(total*k/n),b=Math.round(total*(k+1)/n);const f0=`${__dirname}/build/part_${k}.mp4`;
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','1920x1080','-r',FPS,'-i','-','-c:v','libx264','-preset','veryfast','-tune','animation','-threads','1','-crf','19','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709','-g','48',f0],{stdio:['pipe','inherit','inherit']});
  for(let f=a;f<b;f++){frame(cv,c,shots,f/FPS);if(!ff.stdin.write(Buffer.from(cv.data())))await once(ff.stdin,'drain');if((f-a)%48==0)fs.writeFileSync(`${__dirname}/build/prog_${k}`,`${f-a}/${b-a}`)}
  ff.stdin.end();await once(ff,'close');fs.writeFileSync(`${__dirname}/build/prog_${k}`,'done')}
 else if(m=='sheet'){const ids=process.argv[3].split(','),out=process.argv[4],N=+(process.argv[5]||1);const L=[];for(const s of shots.filter(s=>ids.includes(s.id)))s.beats.forEach((q,i)=>{for(let j=0;j<N;j++)L.push([s,s.t+q.t+q.d*(N==1?.7:(j+.6)/N),i])});
  const w=640,h=360,cols=3,o=createCanvas(w*cols,h*Math.ceil(L.length/cols)),x=o.getContext('2d');L.forEach(([s,T,b],i)=>{try{frame(cv,c,shots,T)}catch(e){console.log(s.id,b,e.stack.split('\n').slice(0,4).join('\n'))}x.drawImage(cv,(i%cols)*w,Math.floor(i/cols)*h,w-3,h-3);x.fillStyle='#ff0';x.strokeStyle='#000';x.lineWidth=5;x.font='800 22px Rubik';x.textAlign='left';const y=Math.floor(i/cols)*h+24;x.strokeText(s.id+'/'+b,(i%cols)*w+6,y);x.fillText(s.id+'/'+b,(i%cols)*w+6,y)});fs.writeFileSync(out,o.toBuffer('image/jpeg',86));console.log(L.length)}
 else if(m=='frame'){frame(cv,c,shots,+process.argv[3]);fs.writeFileSync(process.argv[4],cv.toBuffer('image/jpeg',92))}
 else if(m=='time'){const t=Date.now();for(let i=0;i<60;i++)frame(cv,c,shots,(i+.5)*TL.dur/60);console.log((Date.now()-t)/60,'мс/кадр')}})();
