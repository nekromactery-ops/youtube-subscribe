// node render.js video <часть> <частей> (FROM=кадр SHIFT=номер: перерисовать только конец) | sheet <id,id…> <out> [кадров на реплику] | time | frame <сек> <out>
const {createCanvas}=require('./core'),{ImageData}=require('@napi-rs/canvas');const fs=require('fs'),{spawn}=require('child_process'),{once}=require('events');
const {frame,prep}=require('./engine'),STAGE=require('./stage'),TL=JSON.parse(fs.readFileSync(__dirname+'/build/timeline.json'));
const shots=TL.shots.map(t=>{const s=STAGE[t.id];if(!s){if(process.env.DRAFT)return null;throw Error('нет режиссуры: '+t.id)}return{...s,id:t.id,t:t.t,d:t.d,beats:t.beats.map((b,j)=>({...b,p:(s.b||{})[j]||{}}))}}).filter(Boolean);
prep(shots);const FPS=TL.fps,total=Math.round(TL.dur*FPS);const FX=require('./build/fx.node');
const cvs={b:createCanvas(1920,1080),f:createCanvas(1920,1080),o:createCanvas(1920,1080),l:createCanvas(480,270)},Lr=Object.fromEntries(Object.entries(cvs).map(([k,v])=>[k,v.getContext('2d')]));
// один готовый кадр: rgba (для просмотра) или yuv420p bt709 (для видео)
function shoot(T,yuv,out){const P=frame(Lr,shots,T);out=out||Buffer.allocUnsafe(yuv?1920*1080*1.5:1920*1080*4);FX.frame(cvs.b.data(),cvs.f.data(),cvs.o.data(),cvs.l.data(),P,out,yuv?1:0);return out}
const cv=createCanvas(1920,1080),c=cv.getContext('2d');const still=T=>{const o=shoot(T,0);c.putImageData(new ImageData(new Uint8ClampedArray(o.buffer,o.byteOffset,o.length),1920,1080),0,0);return cv};
module.exports={shots,TL,shoot,still,frame};
if(require.main===module)(async()=>{const m=process.argv[2];
 if(m=='video'){const[k,n]=[+process.argv[3],+process.argv[4]];const F0=+(process.env.FROM||0),a=F0+Math.round((total-F0)*k/n),b=F0+Math.round((total-F0)*(k+1)/n),ix=k+(+process.env.SHIFT||0);const f0=`${__dirname}/build/part_${ix}.mp4`;
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','rawvideo','-pix_fmt','yuv420p','-s','1920x1080','-r',FPS,'-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-i','-','-c:v','libx264','-preset','veryfast','-tune','animation','-threads','1','-crf',process.env.CRF||'19','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-g','48',f0],{stdio:['pipe','inherit','inherit']});
  for(let f=a;f<b;f++){if(!ff.stdin.write(shoot(f/FPS,1)))await once(ff.stdin,'drain');if((f-a)%48==0)fs.writeFileSync(`${__dirname}/build/prog_${ix}`,`${f-a}/${b-a}`)}
  ff.stdin.end();await once(ff,'close');fs.writeFileSync(`${__dirname}/build/prog_${ix}`,'done')}
 else if(m=='sheet'){const ids=process.argv[3].split(','),out=process.argv[4],N=+(process.argv[5]||1);const L=[];for(const s of shots.filter(s=>ids.includes(s.id)))s.beats.forEach((q,i)=>{for(let j=0;j<N;j++)L.push([s,s.t+q.t+(q.d+(q.env?.35:0))*(N==1?.8:(j+.6)/N),i])});
  const w=640,h=360,cols=3,o=createCanvas(w*cols,h*Math.ceil(L.length/cols)),x=o.getContext('2d');L.forEach(([s,T,b],i)=>{try{still(Math.min(T,s.t+s.d-.01))}catch(e){console.log(s.id,b,e.stack.split('\n').slice(0,4).join('\n'))}x.drawImage(cv,(i%cols)*w,Math.floor(i/cols)*h,w-3,h-3);x.fillStyle='#ff0';x.strokeStyle='#000';x.lineWidth=5;x.font='800 20px Rubik';x.textAlign='left';const y=Math.floor(i/cols)*h+22;x.strokeText(s.id+'/'+b,(i%cols)*w+6,y);x.fillText(s.id+'/'+b,(i%cols)*w+6,y)});fs.writeFileSync(out,o.toBuffer('image/jpeg',86));console.log(L.length)}
 else if(m=='frame'){still(+process.argv[3]);fs.writeFileSync(process.argv[4],cv.toBuffer('image/jpeg',92))}
 else if(m=='time'){const t=Date.now();for(let i=0;i<40;i++)shoot((i+.5)*TL.dur/40,1);console.log((Date.now()-t)/40,'мс/кадр')}})();
