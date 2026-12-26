// node render.js video <part> <parts>    renders one slice to build/part_N.mp4
// node render.js sheet <from> <to> <out> contact sheet: one frame from every camera cut of those shots
// node render.js still <sec> <out>       one full-size frame          node render.js stats   cutting pace
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');const fs=require('fs'),{spawn}=require('child_process'),{once}=require('events');GlobalFonts.registerFromPath(__dirname+'/../../fonts/Archivo.ttf','Archivo');
const {frame,cuts}=require('./engine'),story=require('./story3'),TL=JSON.parse(fs.readFileSync(__dirname+'/build/timeline.json'));
const shots=story.map((s,i)=>{const t=TL.shots[i];if(!t||t.id!=s.id)throw Error('timeline out of date at '+s.id);return{...s,t:t.t,d:t.d,beats:t.beats.map((b,j)=>({...b,p:s.beats[j][2]||{}}))}});
const FPS=TL.fps,total=Math.round(TL.dur*FPS),cv=createCanvas(1920,1080),c=cv.getContext('2d');module.exports={shots};
if(require.main===module)(async()=>{const m=process.argv[2];
 if(m=='video'){const[k,n]=[+process.argv[3],+process.argv[4]],a=Math.round(total*k/n),b=Math.round(total*(k+1)/n);
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','1920x1080','-r',FPS,'-i','-','-c:v','libx264','-preset','veryfast','-threads','1','-crf','20','-maxrate','7M','-bufsize','14M','-pix_fmt','yuv420p','-g','48',`${__dirname}/build/part_${k}.mp4`],{stdio:['pipe','inherit','inherit']});
  for(let f=a;f<b;f++){frame(c,shots,f/FPS);if(!ff.stdin.write(Buffer.from(cv.data())))await once(ff.stdin,'drain');if((f-a)%240==0)fs.writeFileSync(`${__dirname}/build/prog_${k}`,`${f-a}/${b-a}`)}
  ff.stdin.end();await once(ff,'close');fs.writeFileSync(`${__dirname}/build/prog_${k}`,'done')}
 else if(m=='sheet'){const[a,b,out]=[+process.argv[3],+process.argv[4],process.argv[5]],L=[];for(const s of shots.slice(a,b))for(const u of cuts(s))L.push([s,s.t+u.t0+(u.t1-u.t0)*.7,u]);
  const w=384,h=216,cols=5,o=createCanvas(w*cols,h*Math.ceil(L.length/cols)),x=o.getContext('2d');L.forEach(([s,T,u],i)=>{frame(c,shots,T);x.drawImage(cv,(i%cols)*w,Math.floor(i/cols)*h,w-3,h-3);x.fillStyle='#ff0';x.font='800 15px Archivo';x.textAlign='left';x.fillText(s.id+' '+u.k,(i%cols)*w+5,Math.floor(i/cols)*h+16)});fs.writeFileSync(out,o.toBuffer('image/jpeg',86));console.log(L.length,'cuts')}
 else if(m=='still'){frame(c,shots,+process.argv[3]);fs.writeFileSync(process.argv[4],cv.toBuffer('image/png'))}
 else if(m=='stats'){const D=shots.flatMap(s=>cuts(s).map(u=>u.t1-u.t0)).sort((a,b)=>a-b);console.log(D.length,'cuts, mean',(TL.dur/D.length).toFixed(2),'s, median',D[D.length>>1].toFixed(2),'s, longest',D.slice(-6).map(x=>x.toFixed(1)).join(' '));const t=Date.now();for(let i=0;i<40;i++)frame(c,shots,i*TL.dur/40);console.log((Date.now()-t)/40,'ms/frame')}})();
