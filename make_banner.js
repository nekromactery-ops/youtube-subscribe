const {chromium}=require('playwright');const fs=require('fs');
fs.mkdirSync(__dirname+'/build',{recursive:true});
const S=.53,CX=742,OY=916-1095*S,OX=CX-650*S;
const P=[132*1.12,.0];const step=150,y0=20; // puffer rows
let bg='';
for(let i=-1;i<11;i++){const y=y0+i*step;
 // seam + highlight
 for(const d of [-1,1]){
  const L=1880;const x=k=>CX+d*k;
  bg+=`<path d="M${x(34)} ${y} Q${x(L*.45)} ${y+16} ${x(L)} ${y-26}" stroke="#0b0a10" stroke-width="9" fill="none" stroke-linecap="round"/>
  <path d="M${x(60)} ${y+17} Q${x(L*.45)} ${y+33} ${x(L)} ${y-9}" stroke="#3a354a" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  // rib
  const t=y+62,b=y+104,w=1690;
  bg+=`<path d="M${x(38)} ${t+4} C${x(420)} ${t-22} ${x(w*.74)} ${t-26} ${x(w)} ${b+26} C${x(w*.8)} ${b-8} ${x(w*.5)} ${b-6} ${x(38)} ${b}Z" fill="#ece5d5"/>`;
 }}
const chain=`M640 655 C430 560 275 330 235 40 C205 -180 190 -440 180 -760`;
const strand=`<path d="${chain}" stroke="#0b0a10" stroke-width="84"/><path d="${chain}" stroke="#6f7484" stroke-width="58"/><path d="${chain}" stroke="#e6e9f0" stroke-width="58" stroke-dasharray="42 21" stroke-dashoffset="-14"/>`;
const N='568,690 725,888 703,728 744,722 784,1026 617,820 637,977 598,985';
const gem='650,630 832,752 806,1006 701,1086 580,1016 500,797';
const neck=`<g transform="translate(${OX} ${OY}) scale(${S})">
 <g fill="none">${strand}<g transform="translate(1300 0) scale(-1 1)">${strand}</g></g>
 <polygon points="${gem}" fill="#d62842" stroke="#0b0a10" stroke-width="30" stroke-linejoin="round"/>
 <polygon points="${N}" fill="#0b0a10" stroke="#0b0a10" stroke-width="26" stroke-linejoin="miter" stroke-miterlimit="3"/>
 <polygon points="${N}" fill="#f1f4f9"/></g>`;
// faceted red plate, cut like the pendant
const plate='1012,640 1965,604 2034,700 1998,816 1082,846 992,752';
const html=`<style>@font-face{font-family:A;src:url(file://${__dirname}/fonts/Archivo.ttf);font-weight:100 900;font-stretch:62% 125%}body{margin:0}svg{display:block}</style>
<svg xmlns="http://www.w3.org/2000/svg" width="2560" height="1440"><rect width="2560" height="1440" fill="#24222e"/>${bg}
<rect x="${CX-14}" width="28" height="1440" fill="#0b0a10"/><rect x="${CX-5}" width="10" height="1440" fill="#b9bfca"/>
${neck}
<polygon points="${plate}" fill="#d62842" stroke="#0b0a10" stroke-width="18" stroke-linejoin="round"/>
<g transform="translate(1518 789) rotate(-2)"><text id="t" text-anchor="middle" textLength="880" lengthAdjust="spacingAndGlyphs" style="font:900 158px A;font-stretch:92%;letter-spacing:11px;paint-order:stroke" fill="#f1f4f9" stroke="#0b0a10" stroke-width="20" stroke-linejoin="miter" stroke-miterlimit="3">SUBSCRIBE</text></g></svg>`;
fs.writeFileSync(__dirname+'/build/banner.html',html);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:2560,height:1440}});
await p.goto('file://'+__dirname+'/build/banner.html');await p.evaluate(()=>document.fonts.ready);
await p.screenshot({path:__dirname+'/youtube_banner.png'});
await p.screenshot({path:__dirname+'/build/desktop.png',clip:{x:0,y:508,width:2560,height:423}});
await p.screenshot({path:__dirname+'/build/mobile.png',clip:{x:507,y:508,width:1546,height:423}});
await b.close()})()
