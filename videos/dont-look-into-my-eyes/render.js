// node render.js video <part> <parts>   renders one slice to build/part_N.mp4
// node render.js sheet <from> <to> <out> contact sheet of shots (frames at each beat)
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');const fs=require('fs'),{spawn}=require('child_process'),{once}=require('events');
GlobalFonts.registerFromPath(__dirname+'/../../fonts/Archivo.ttf','Archivo');
const {frame}=require('./engine'),story=require('./story2'),TL=JSON.parse(fs.readFileSync(__dirname+'/build/timeline.json'));
const shots=story.map((s,i)=>{const t=TL.shots[i];if(t.id!=s.id)throw Error('timeline out of date at '+s.id);return{...s,t:t.t,d:t.d,beats:t.beats.map((b,j)=>({...b,p:s.beats[j][2]||{}}))}});
const FPS=TL.fps,total=Math.round(TL.dur*FPS);const cv=createCanvas(1920,1080),c=cv.getContext('2d');
module.exports={shots};
(async()=>{const m=process.argv[2];
 if(m=='video'){const[k,n]=[+process.argv[3],+process.argv[4]];const a=Math.round(total*k/n),b=Math.round(total*(k+1)/n);
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','1920x1080','-r',FPS,'-i','-','-c:v','libx264','-preset','veryfast','-threads','1','-crf','18.5','-pix_fmt','yuv420p','-g','48',`${__dirname}/build/part_${k}.mp4`],{stdio:['pipe','inherit','inherit']});
  for(let f=a;f<b;f++){frame(c,shots,f/FPS);if(!ff.stdin.write(Buffer.from(cv.data())))await once(ff.stdin,'drain');if((f-a)%480==0)fs.writeFileSync(`${__dirname}/build/prog_${k}`,`${f-a}/${b-a}`)}
  ff.stdin.end();await once(ff,'close');fs.writeFileSync(`${__dirname}/build/prog_${k}`,'done')}
 else if(m=='sheet'){const[a,b,out]=[+process.argv[3],+process.argv[4],process.argv[5]];const L=[];for(const s of shots.slice(a,b))s.beats.forEach((q,i)=>{L.push([s,s.t+q.t+Math.min(q.d*.75,q.d-.05)])});
  const w=480,h=270,cols=4,o=createCanvas(w*cols,h*Math.ceil(L.length/cols)),x=o.getContext('2d');L.forEach(([s,T],i)=>{frame(c,shots,T);x.drawImage(cv,(i%cols)*w,Math.floor(i/cols)*h,w-3,h-3);x.fillStyle='#ff0';x.font='800 20px Archivo';x.textAlign='left';x.fillText(s.id,(i%cols)*w+6,Math.floor(i/cols)*h+22)});fs.writeFileSync(out,o.toBuffer('image/jpeg',88));console.log(L.length)}
 else if(m=='time'){const t=Date.now();for(let i=0;i<40;i++)frame(c,shots,i*TL.dur/40);console.log((Date.now()-t)/40,'ms/frame')}})();
