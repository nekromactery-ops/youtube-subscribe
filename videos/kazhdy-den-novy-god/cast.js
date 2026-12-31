// Герои, эмоции и жесты
const S0='#fbd9bd';
const CAST={
 patrick:{skin:S0,hair:'#4b2f22',hi:'#a87452',iris:'#7a4a2c',style:'patrick',body:'hoodie',col:'#2f5fc4',pants:'#2c3148',shoe:'#ffffff',chain:1,eye:1.36,ex:38,ey:16,my:37,blush:1,mouth:.8,browW:15,bh:38},
 alina:{skin:'#fcdcc4',hair:'#b8502a',hi:'#ffb27a',iris:'#3f8a5c',style:'alina',body:'sweater',col:'#ffc648',col2:'#fff3d0',pants:'#4a6ab0',shoe:'#fff',fem:1,lash:1,eye:1.36,ex:38,ey:16,my:36,blush:1,mouth:.78,len:.96,freck:0,bh:38},
 mom:{skin:'#f9d6ba',hair:'#5e3524',hi:'#b87a55',iris:'#6a4028',style:'mom',body:'apron',col:'#e87a8c',col2:'#fff4e0',pants:'#5b4a72',shoe:'#c8506a',fem:1,lash:1,eye:1.14,acc:'earr',blush:.8,mouth:.95},
 dad:{skin:'#f6d3b6',hair:'#3a2a22',hi:'#7a5a48',style:'dad',body:'tee',col:'#f2f2ee',stripe:'#3f78c8',pants:'#4a5266',shoe:'#7a5a40',wide:1.22,belly:1.12,must:1,nose:9,len:1.04,brow:1.2,blush:.4,my:50},
 gran:{skin:'#fadcc6',hair:'#e4e0ec',hi:'#ffffff',style:'gran',body:'dress',col:'#8a68c8',dots:'#cdb6f0',legc:'#c9a58c',shoe:'#7a5a50',fem:1,glasses:'#b0506a',len:.88,wide:1.12,wr:1,eye:.95,browc:'#b8b0c4',kerch:'#f0c860',blush:1.1},
 teach:{skin:'#f5d2ba',hair:'#8f7fa6',hi:'#d8c8ec',style:'teach',body:'jacket',col:'#8c2f4e',col2:'#fff4e4',pants:'#4a2438',shoe:'#2a1a24',fem:1,lash:1,glasses:'#3a2230',acc:'earr',len:1.06,blush:.35,browc:'#5c4a70',wr:1,mouth:.9,nose:7},
 vitya:{skin:'#fcd8bc',hair:'#e8702c',hi:'#ffc07a',iris:'#3c7ab0',style:'vitya',body:'tee',col:'#3fb07a',col2:'#eafff2',logo:'♪',pants:'#4a5a7a',shoe:'#ff8f4a',eye:1.24,ex:38,ey:14,my:38,freck:1,blush:.75,mouth:.85,len:.96,bh:36},
 host:{skin:'#f6d2b4',hair:'#20222e',hi:'#6a7090',style:'slick',body:'suit',col:'#22a0a6',col2:'#fff',tie:'#ffcf3f',btn:'#fff',glit:1,pants:'#1a6a78',shoe:'#fff',len:1.05,brow:1.2,must:.62,my:47,blush:.6,nose:8},
 seller:{skin:'#eec39c',hair:'#2a1c16',hi:'#6a4a38',style:'curly',body:'coat',col:'#c8862e',col2:'#f4e4c0',tie:0,pants:'#4a3a30',shoe:'#3a2a20',wide:1.15,belly:1.15,must:.9,my:48,nose:10,blush:.5,brow:1.3},
 tax:{skin:'#ead8c8',hair:'#3a3c48',hi:'#7a7e90',style:'side',body:'suit',col:'#5a6072',col2:'#fff',tie:'#23252f',btn:'#23252f',pants:'#3f4454',shoe:'#1c1d26',glasses:'#23252f',acc:'tophat',len:1.16,blush:0,nose:9,mouth:.8},
 beard:{skin:'#f8d8bc',hair:'#6a4a34',hi:'#a87c58',style:'tuft',body:'sweater',col:'#b8573c',col2:'#f4e4c0',zig:'#ffd28a',pants:'#3c4a62',shoe:'#6a4a34',hairs3:1,my:34,glasses:0,len:1.02},
 artist:{skin:'#f6d6be',hair:'#e8e6ee',hi:'#fff',style:'bald',body:'coat',col:'#6a58a8',col2:'#ffe9c4',btn:'#ffd24d',pants:'#3a3454',shoe:'#2a2034',acc:'beret',must:.75,my:48,glasses:'#8a5a30',browc:'#c8c4d4',nose:8},
 man:{skin:'#f4cda8',hair:'#8a5a34',hi:'#c89464',style:'zig',body:'jacket',col:'#5f8f5a',col2:'#fff',tie:'#c8506a',pants:'#6a5a4a',shoe:'#3a2a20',wide:1.12,nose:9,must:0},
 girl:{skin:'#f9d6ba',hair:'#2a2440',hi:'#7a6ab0',style:'long',body:'cardigan',col:'#d85a9a',col2:'#fff',pants:'#3a3a55',shoe:'#fff',fem:1,lash:1,eye:1.15},
 oldman:{skin:'#f6d4ba',hair:'#d8d4de',hi:'#fff',style:'bald',body:'coat',col:'#6f7f5a',col2:'#e8dcc0',pants:'#5a5044',shoe:'#3a3028',must:1,my:50,mustc:'#e4e0ea',browc:'#c8c4d0',len:.94,wr:1,nose:10,glasses:'#6a5a4a'},
 kid1:{skin:'#fbd8bc',hair:'#2a3550',hi:'#7a8ab0',style:'cap',capc:'#d8434f',body:'hoodie',col:'#d8434f',pants:'#3a3a4c',shoe:'#fff',len:.94,eye:1.1},
 kid2:{skin:'#fad6bc',hair:'#4a2f8a',hi:'#a48ae0',style:'pig',body:'dress',col:'#5aa0d8',dots:'#cfe8fa',shoe:'#fff',fem:1,lash:1,eye:1.22,len:.92},
 kid3:{skin:'#c98f66',hair:'#241812',hi:'#6a4a38',style:'curly',body:'tee',col:'#f0a83c',stripe:'#fff2d8',pants:'#4a5a7a',shoe:'#e8574c',len:.94,eye:1.12},
 kid4:{skin:'#fcdcc4',hair:'#f0c04a',hi:'#fff0a8',style:'pony',body:'cardigan',col:'#7ac07a',col2:'#fff',pants:'#5a6ab0',shoe:'#fff',fem:1,lash:1,eye:1.22,len:.93},
 kid5:{skin:'#f4cda8',hair:'#7a4a2c',hi:'#c08a5c',style:'zig',body:'tee',col:'#8a68c8',col2:'#fff',logo:'7',pants:'#3a3a4c',shoe:'#fff',len:.95,eye:1.1},
 kid6:{skin:'#e8b890',hair:'#1c1a26',hi:'#5a5878',style:'side',body:'hoodie',col:'#3f9a9a',pants:'#3a3a4c',shoe:'#ffd24d',len:.95,eye:1.1,glasses:'#2a2a3a'}};
CAST.sweat={...CAST.patrick,body:'sweater',col:'#e0687a',col2:'#ffe08a',zig:'#7ad0c0',third:1,chain:0,sleeve:'#e0687a'};
CAST.momd={...CAST.mom,body:'dress',col:'#4aa8b8',dots:'#d8f4f8',legc:'#fbe0cb',shoe:'#e87a8c',bags:1};
CAST.momk={...CAST.mom,bags:1};
CAST.pboy={...CAST.patrick,len:.74,body:'tee',col:'#5aa0e8',col2:'#fff',logo:'★',chain:0,pants:'#6a5a4a',shoe:'#e8574c'};
CAST.vboy={...CAST.vitya,len:.74};
CAST.vmom={...CAST.mom,hair:'#d8642a',hi:'#ffb27a',style:'long',body:'cardigan',col:'#5aa0a8',col2:'#fff',pants:'#4a4a62',shoe:'#e8e0d0'};
CAST.sonya={...CAST.kid2,body:'cardigan',col:'#ff8fc0',col2:'#fff',pants:'#5a4a8a',len:.98,eye:1.3,ex:38,ey:16,my:36,mouth:.82,hair:'#6a3fb0',hi:'#c0a0ff',blush:1,iris:'#7a4ac0',acc:'earr',earring:'#ff6f9a'};
CAST.katya={...CAST.kid4,body:'hoodie',col:'#3fb0a0',pants:'#4a4a6a',len:1,eye:1.3,ex:38,ey:16,my:36,mouth:.82,blush:.9,iris:'#3a8ac0'};
CAST.dasha={skin:'#edbf98',hair:'#2a1c2c',hi:'#8a5a80',iris:'#5a3420',style:'long',body:'sweater',col:'#d8434f',col2:'#ffd28a',zig:'#fff3e0',pants:'#3a4262',shoe:'#fff',fem:1,lash:1,len:.98,eye:1.3,ex:38,ey:16,my:36,mouth:.8,blush:.8,acc:'bow'};
CAST.maks={skin:'#f6cba8',hair:'#c4602c',hi:'#ffb27a',iris:'#3f8a5c',style:'zig',body:'tee',col:'#4f9a72',stripe:'#f4ecd4',pants:'#6a7488',shoe:'#b08a5a',len:1.04,eye:1.2,ex:38,ey:14,my:39,freck:1,mouth:.9,blush:.7};
CAST.cons={skin:'#f6d2b4',hair:'#3a2a30',hi:'#8a6a78',style:'slick',body:'jacket',col:'#2a8fd0',col2:'#fff',tie:'#ffcf3f',btn:'#fff',pants:'#2a3450',shoe:'#1c1d26',glasses:'#23252f',len:1.04,nose:8,blush:.5,mouth:.9};
// ---- этот ролик ----
const WN={body:'puffer',zip:'#dfe4ee',fur:'#fff'};
CAST.pw={...CAST.patrick,...WN,col:'#2f6ae0',scarf:'#ffcf3f',scarf2:'#fff6d8',chain:0,acc:['beanie'],capc:'#2f5fc4',capc2:'#fff4e0',shoe:'#c8743c'};
CAST.vw={...CAST.vitya,...WN,col:'#3fa06a',scarf:'#e8574c',scarf2:'#fff',acc:['beanie'],capc:'#e8702c',capc2:'#eafff2',shoe:'#5a4a40'};
CAST.pn={...CAST.patrick,acc:['santa']};CAST.pc={...CAST.patrick,acc:['cone']};
CAST.ps={...CAST.patrick,body:'tee',col:'#5ac0e8',col2:'#fff',logo:'P',chain:1,pants:'#f0a83c',shoe:'#5a9ad0'};
CAST.vn={...CAST.vitya,acc:['cone'],conec:'#e8574c'};
CAST.momn={...CAST.mom,body:'dress',col:'#c8325a',dots:'#ffb8c8',legc:'#fbe0cb',shoe:'#e8b84a',tinsel:['#ffd24d','#ffe9a0','#e8a030']};
CAST.moma={...CAST.mom,acc:['earr']};
CAST.momw={...CAST.mom,...WN,col:'#c8506a',scarf:'#fff',scarf2:'#ffb8c8',acc:['beanie'],capc:'#fff4e8',capc2:'#ff9ab0',shoe:'#6a4a40'};
CAST.dadn={...CAST.dad,body:'sweater',col:'#2f7a56',col2:'#fff',zig:'#ffcf3f',stripe:0,acc:['santa'],tinsel:0};
CAST.dadw={...CAST.dad,...WN,col:'#4a5a86',acc:['ushanka'],hatc:'#6a5040',shoe:'#3a3028'};
CAST.dads={...CAST.dad,body:'tee',col:'#fff2c8',stripe:'#e8785a',pants:'#5ab0a8',acc:['sung']};
CAST.moms={...CAST.mom,body:'dress',col:'#ffb03a',dots:'#fff2c0',legc:'#fbe0cb',shoe:'#e8574c',acc:['sung']};
CAST.grann={...CAST.gran,tinsel:['#7ad0ff','#cfeeff','#5a9ae0'],kerch:0};
CAST.granw={...CAST.gran,body:'coat',col:'#7a5a86',col2:'#f0e0f4',pants:'#5a4a5a',btn:'#f0c860',scarf:'#f0c860',scarf2:'#e8574c',acc:['ushanka'],hatc:'#9a8a9a'};
CAST.tolik={skin:'#f2c6a2',hair:'#8a6a4a',hi:'#c8a070',style:'zig',body:'tee',col:'#e8e4da',stripe:'#4a78b8',pants:'#4a5a4a',shoe:'#3a3028',wide:1.16,belly:1.18,nose:11,must:1.05,mustc:'#7a5a3a',my:50,len:1.02,blush:1.2,acc:['cone'],conec:'#ffcf3f',conec2:'#e0343f',mouth:1};
CAST.tolikw={...CAST.tolik,...WN,fur:'#c8b8a0',col:'#d8863a',stripe:0,acc:['ushanka'],hatc:'#5a4a3c'};
CAST.toliks={...CAST.tolik,col:'#8ad0c0',stripe:'#fff',pants:'#e8574c',acc:['sung']};
CAST.toliko={...CAST.tolik,body:'puffer',col:'#e88a2a',stripe:0,zip:'#fff2a0',patch:'#e8f060',acc:['ushanka'],hatc:'#5a4a3c'};
CAST.teachn={...CAST.teach,acc:['earr','cone'],conec:'#8c2f4e',conec2:'#ffcf3f'};
CAST.teachw={...CAST.teach,...WN,col:'#7a2f52',scarf:'#fff4e4',scarf2:'#c8506a',acc:['earr','ushanka'],hatc:'#5a4458'};
CAST.hostn={...CAST.host,tinsel:['#e0343f','#ff8a94','#ffd24d']};CAST.hostd={...CAST.host};
CAST.sci={...CAST.artist,acc:['cone'],conec:'#6a58a8',body:'suit',col:'#4a5a86',col2:'#fff',tie:'#e8574c',must:.8};
CAST.doc={...CAST.oldman,style:'bald',body:'coat',col:'#f4f8fa',col2:'#a8d8e8',btn:'#8ab0c0',pants:'#5a7a8c',shoe:'#fff',tinsel:['#5ab08a','#a8f0c0','#ffd24d'],glasses:'#3a4a5a',nose:9};
CAST.docw={...CAST.doc,...WN,col:'#f4f8fa',fur:'#a8d8e8',tinsel:0,scarf:'#5ab08a',scarf2:'#fff',acc:['ushanka'],hatc:'#8a94a0'};
CAST.kosm={skin:'#f6cfae',hair:'#4a3a30',hi:'#8a6a58',style:'side',body:'puffer',col:'#f0f2f6',zip:'#5a9ad0',patch:'#5a9ad0',pants:'#e8ecf2',shoe:'#d0d8e4',mouth:.95,blush:.5,nose:7};
CAST.kid={...CAST.kid2,...WN,len:.72,col:'#ff8fb0',scarf:'#8af0e0',scarf2:'#fff',acc:['beanie'],capc:'#ff6f9a',capc2:'#fff',pants:'#7a5aa8',shoe:'#8a5a4a',legc:0};
CAST.hotel={skin:'#c99468',hair:'#1c1a22',hi:'#5a5464',style:'slick',body:'suit',col:'#f8f4ea',col2:'#fff',tie:'#c8a040',btn:'#c8a040',pants:'#f0ead8',shoe:'#8a5a30',len:1.05,must:.6,my:47,nose:8,blush:.4,brow:1.2};
CAST.hotelw={...CAST.hotel,scarf:'#c8a040',scarf2:'#fff'};
CAST.ded={skin:'#f8cfb4',hair:'#f6f8ff',hi:'#fff',browc:'#f6f8ff',style:'bald',body:'dmoz',col:'#c02c3e',orn:'#ffd98a',pants:'#3a4a7a',shoe:'#fff',wide:1.28,len:1.1,nose:12,beardM:1,must:1.15,mustc:'#f6f8ff',my:48,blush:1.5,acc:['dmoz'],wr:1,eye:1.05,brow:1.7,mouth:.85};
CAST.dedh={...CAST.ded,body:'robe',col:'#6a8ac8',acc:[],hw:1};
CAST.deds={...CAST.ded,body:'tee',col:'#ff9a4a',stripe:'#ffe9a0',pants:'#e0343f',len:1,acc:['dmoz','sung']};
CAST.sneg={skin:'#fce0cc',hair:'#f0dca0',hi:'#fffbe0',iris:'#3a8ad0',style:'long',body:'dmoz',col:'#5ab8ec',orn:'#fff',pants:'#fff',shoe:'#fff',fem:1,lash:1,eye:1.25,len:.98,acc:['koko'],blush:1.2,my:38,mouth:.85};
CAST.p2={...CAST.patrick,acc:[]};
CAST.manw={...CAST.man,...WN,col:'#8a5a9a',acc:['beanie'],capc:'#5f8f5a'};CAST.girlw={...CAST.girl,...WN,col:'#d85a9a',scarf:'#8ad0ff',scarf2:'#fff',acc:[]};
CAST.beardw={...CAST.beard,...WN,col:'#a8523a',acc:['beanie'],capc:'#3c4a62',capc2:'#c8d4e8'};
CAST.kid3w={...CAST.kid3,...WN,col:'#f0a83c',acc:['beanie'],capc:'#5ab0a0',len:.86};CAST.elec={...CAST.beard,...WN,col:'#ffcf3f',fur:'#fff2c0',acc:['gogg'],patch:'#e0343f'};
CAST.chef={...CAST.beard,body:'coat',col:'#fff',col2:'#fff',btn:'#3a4256',hairs3:0,must:.9,my:48,tinsel:0};
CAST.mari={...CAST.girl,style:'long',body:'sweater',col:'#fff4e8',zig:'#3f78c8',col2:'#3f78c8',acc:['beret']};
CAST.sushi={...CAST.kid6,style:'side',body:'jacket',col:'#2a3a5a',col2:'#fff',btn:'#fff',glasses:0,len:1,acc:['santa']};
CAST.pilot={...CAST.man,body:'suit',col:'#23305a',tie:'#1c1d26',btn:'#ffd24d',acc:['santa']};
for(const k in CAST)CAST[k].id=k;
const E={ok:{smile:.5,brow:[.1,.1]},happy:{smile:.95,brow:[.1,.5],blushx:1},joy:{eye:'happy',smile:1,brow:[.1,.6],open:.5,blushx:1},laugh:{eye:'happy',smile:1,brow:[.15,.8],open:.85,blushx:1},smirk:{smile:.8,brow:[-.1,.2],browS:.6},sly:{eye:'half',smile:.7,brow:[-.35,.1],browS:.6},meh:{eye:'half',smile:-.1,brow:[0,-.1]},
 sad:{smile:-.6,brow:[.8,.2],look:[0,.5],wet:1},cry:{eye:'closed',smile:-.8,brow:[.95,.3],open:.2,tear:1},sob:{eye:'squeeze',smile:-.8,brow:[.95,.3],open:.6,tear:1},scared:{eye:'wide',smile:-.5,brow:[.7,.6],sweat:1,wavy:1},shock:{eye:'wide',smile:-.1,brow:[.2,.9],round:.8,open:.55},wow:{eye:'wide',smile:.9,brow:[.15,.9],open:.6},
 angry:{smile:-.7,brow:[-.95,-.35]},rage:{smile:-.5,brow:[-1.1,-.4],open:.7,anger:1,redface:.8},calm:{eye:'closed',smile:.55,brow:[.1,.2]},brave:{smile:.15,brow:[-.5,-.05]},warm:{smile:.7,brow:[.35,.3],blushx:1},think:{smile:-.1,brow:[-.05,.4],browS:.6,look:[.6,-.8]},grit:{grit:1,brow:[-.5,0],sweat:1},cringe:{grit:1,brow:[.6,.2],sweat:1},pain:{eye:'squeeze',grit:1,brow:[-.3,0]},sleep:{eye:'closed',smile:.1,brow:[.2,0],open:.25,round:.6},puff:{eye:'half',smile:-.2,brow:[.6,.1],open:.35,sweat:1,redface:.35},dizzy:{eye:'dizzy',smile:-.3,open:.3,round:.4,brow:[.4,.4]},
 shy:{smile:.45,brow:[.6,.3],look:[.6,.5],blushx:1},star:{smile:1,brow:[.2,.6],open:.45,star:1,blushx:1},money:{eye:'money',smile:1,brow:[.1,.7],open:.6},love:{eye:'heart',smile:.9,brow:[.3,.5],open:.3,blushx:1},nerv:{smile:.2,brow:[.6,.2],sweat:1,wavy:1},gloom:{smile:-.5,brow:[.6,-.1],gloom:1,pale:.45,look:[0,.6]},guilty:{smile:-.35,brow:[.85,.15],look:[-.3,.7]},stern:{smile:-.25,brow:[-.6,0]},tired:{eye:'half',smile:.15,brow:[.5,0]}};
// кисти: x вперёд по взгляду, y от пола; плечо на высоте -334
const DL=null;const G={toast:{la:[150,-420],ra:null,lh:'fist',rh:'fist'},belly:{la:[60,-250],ra:[-60,-250],lh:'flat',rh:'flat'},shov:{la:[96,-210],ra:[-4,-262],lh:'fist',rh:'fist'},crank:{la:[150,-330],ra:[110,-300],lh:'fist',rh:'fist'},eat:{la:[70,-372],ra:null,lh:'fist',rh:'fist'},tableh:{la:[96,-226],ra:[-96,-226],lh:'fist',rh:'fist'},hang:{la:null,ra:null,lh:'fist',rh:'fist'},talk:{la:[128,-262],ra:null,lh:'open',rh:'fist'},open:{la:[160,-286],ra:[-160,-286],lh:'open',rh:'open'},shrug:{la:[150,-312],ra:[-150,-312],lh:'open',rh:'open',el:[1,1]},hips:{la:[62,-196],ra:[-62,-196],lh:'fist',rh:'fist',el:[1,1]},point:{la:[214,-356],ra:null,lh:'point',rh:'fist'},pointup:{la:[116,-486],ra:null,lh:'point',rh:'fist'},up:{la:[132,-500],ra:[-132,-500],lh:'open',rh:'open'},fists:{la:[124,-474],ra:[-124,-474],lh:'fist',rh:'fist'},wave:{la:[150,-468],ra:null,lh:'open',rh:'fist'},
 think:{la:[34,-368],ra:null,lh:'point',rh:'fist'},cheeks:{la:[92,-398],ra:[-92,-398],lh:'flat',rh:'flat'},mouthc:{la:[24,-352],ra:[-24,-348],lh:'flat',rh:'flat'},palm:{la:[24,-432],ra:null,lh:'flat',rh:'fist'},hold:{la:[72,-250],ra:[-34,-250],lh:'fist',rh:'fist'},cross:{la:[-34,-246],ra:[36,-262],lh:'fist',rh:'fist'},thumb:{la:[146,-316],ra:null,lh:'thumb',rh:'fist'},give:{la:[186,-280],ra:null,lh:'flat',rh:'fist'},reach:{la:[200,-370],ra:[150,-372],lh:'open',rh:'open'},phone:{la:[88,-412],ra:null,lh:'fist',rh:'fist'},heart:{la:[22,-286],ra:null,lh:'flat',rh:'fist'},behind:{la:[30,-196],ra:[-30,-196],lh:'fist',rh:'fist'},scratchh:{la:[84,-486],ra:null,lh:'fist',rh:'fist'},guitar:{la:[134,-268],ra:[14,-224],lh:'fist',rh:'fist'},desk:{la:[70,-196],ra:[-60,-196],lh:'fist',rh:'fist'},catch:{la:[120,-330],ra:[-60,-330],lh:'open',rh:'open'},mic:{la:[66,-316],ra:null,lh:'fist',rh:'fist'},wash:{la:[60,-240],ra:[20,-232],lh:'fist',rh:'fist'},hug:{la:[96,-292],ra:[70,-262],lh:'flat',rh:'flat'}};
module.exports={CAST,E,G};
