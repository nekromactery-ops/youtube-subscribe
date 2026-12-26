// Writes the English .srt subtitles: node extras.js
const fs=require('fs'),{chunks}=require('./engine'),TL=JSON.parse(fs.readFileSync(__dirname+'/build/timeline.json'));let n=0,out='';
const f=t=>{const m=Math.round(t*1000),p=(x,l=2)=>String(x).padStart(l,'0');return`${p(Math.floor(m/36e5))}:${p(Math.floor(m/6e4)%60)}:${p(Math.floor(m/1e3)%60)},${p(m%1000,3)}`};
const L=[];for(const s of TL.shots)for(const b of s.beats)if(b.env)for(const c of chunks(b))L.push([s.t+c.t,s.t+c.t+c.d,c.words.map(w=>w[0]).join(' ').replace(/\*/g,'')]);
L.forEach((x,i)=>{const z=i+1<L.length?Math.min(x[1],L[i+1][0]):x[1];out+=`${++n}\n${f(x[0])} --> ${f(z)}\n${x[2]}\n\n`});
fs.mkdirSync(__dirname+'/out',{recursive:true});fs.writeFileSync(__dirname+'/out/subtitles_en.srt',out);console.log(n,'captions');
