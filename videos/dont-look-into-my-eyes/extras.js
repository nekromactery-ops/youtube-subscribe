// Writes the .srt subtitles and the YouTube thumbnail
const fs=require('fs');const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');GlobalFonts.registerFromPath(__dirname+'/../../fonts/Archivo.ttf','Archivo');
const {chunks}=require('./engine'),TL=JSON.parse(fs.readFileSync(__dirname+'/build/timeline.json'));let n=0,out='';const f=t=>{const m=Math.round(t*1000),p=(x,l=2)=>String(x).padStart(l,'0');return`${p(Math.floor(m/36e5))}:${p(Math.floor(m/6e4)%60)}:${p(Math.floor(m/1e3)%60)},${p(m%1000,3)}`};
for(const s of TL.shots)for(const b of s.beats)if(b.env)for(const c of chunks(b))out+=`${++n}\n${f(s.t+c.t)} --> ${f(s.t+c.t+c.d)}\n${c.words.join(' ').replace(/\*/g,'')}\n\n`;
fs.mkdirSync(__dirname+'/out',{recursive:true});fs.writeFileSync(__dirname+'/out/subtitles_en.srt',out);
const r=require('./rig'),X=require('./props'),crowd=require('./crowd');const cv=createCanvas(1280,720),c=cv.getContext('2d');c.scale(2/3,2/3);
X.rays(c,.4,'#ff5fa2','#ff7fb6',18);X.dots(c,'rgba(120,0,70,.14)');
const g=crowd(7,{x0:-20,x1:1000,y:1180,s:1.25,pose:{e:'love',g:'reachR'}});const E=require('./engine');
const ex=o=>({...E.G[o.g||'hang'],...E.E[o.e||'ok'],...o});Object.values(g).sort((a,b)=>a.y-b.y).forEach(o=>r.person(c,o.n,{...ex(o),f:.6,open:.5,noShadow:1},1.3));
X.hearts(c,2.2,420,760,16,1100,760,.5,1);
r.person(c,'nekro',{...ex({e:'scared',g:'grab'}),x:1430,y:1640,s:2.35,f:-.15,glow:1,sweat:1,open:.45,noShadow:1},.35);
X.at(c,610,185,1,-.04,()=>X.txt(c,"DON'T LOOK",0,0,152,'#fff','center',r.O,44));X.at(c,610,362,1,-.04,()=>X.txt(c,'AT ME!',0,0,190,'#ffd34d','center',r.O,46));
fs.writeFileSync(__dirname+'/out/thumbnail.png',cv.toBuffer('image/png'));console.log(n,'captions');
