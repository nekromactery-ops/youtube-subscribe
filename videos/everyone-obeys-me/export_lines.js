// Writes build/story.json for voice.py and checks every line's cutaways and camera targets exist
const S=require('./story3'),I=require('./inserts');const w=x=>x.replace(/\*/g,'');let bad=0;
for(const s of S)for(const[a,,p={}]of s.beats)for(const k of(p.k||'').split(' ').filter(Boolean)){const q=k.split('~')[0];if(q.startsWith('i:')){if(!I[q.slice(2).split('#')[0]]){bad++;console.log(s.id,'no cutaway',q)}}else if(q[0]!='@'&&!['W','w','w-'].includes(q))for(const n of q.split(/[&|]/)){const m=n.replace(/[+!<_*]+$/,'');if(!s.a[m]){bad++;console.log(s.id,'no actor',q)}}}
if(bad)process.exit(1);
require('fs').writeFileSync('build/story.json',JSON.stringify(S.map(s=>({id:s.id,m:s.m,head:s.head,tail:s.tail,beats:s.beats.map(([a,x,p={}])=>({who:a,text:typeof x=='string'?w(x):x,em:x,sp:p.sp,gap:p.gap,sfx:p.sfx}))}))));
const L=S.flatMap(s=>s.beats).filter(b=>b[0]!='_');console.log(S.length,'shots',L.length,'lines',L.reduce((a,b)=>a+b[1].split(' ').length,0),'words','silent',S.flatMap(s=>s.beats).filter(b=>b[0]=='_').reduce((a,b)=>a+b[1],0).toFixed(0)+'s');
