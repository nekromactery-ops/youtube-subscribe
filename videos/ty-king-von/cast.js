// Герои, эмоции и жесты. Все портреты условные, мультяшные
const D1='#8a5b3e',D2='#6e452f',D3='#a87350',D4='#5a3726';
const man={dark:1,hs:.82,eye:.98,ex:35,ey:8,my:40,lid:.2,nose2:13,blush:.0,mouth:.95,browW:19,bh:31,len:1.1,tor:206,iris:'#3a2218',brow:1.15,neck:84};
const kid={dark:1,eye:1.3,ex:38,ey:16,my:38,nose2:8,blush:.55,mouth:.85,iris:'#4a2c1e',bh:37};
const fem={dark:1,hs:.86,fem:1,lash:1,eye:1.1,ex:36,ey:10,my:38,nose2:9,blush:.6,mouth:.9,iris:'#3a2218',bh:33,len:1.04,acc:'earr'};
const V={skin:D1,hair:'#241a1c',hi:'#8a6a5c'};
const CAST={
 // Вон в разном возрасте
 von8:{...kid,...V,style:'fade',body:'tee',col:'#d8523c',stripe:'#f4e4c4',pants:'#3f5a8a',shoe:'#ffffff',len:.74},
 von11:{...kid,...V,style:'fade',body:'suit',col:'#2a2834',col2:'#e8e8f0',tie:'#15141c',btn:'#15141c',pants:'#2a2834',shoe:'#17161e',len:.82},
 von16:{...kid,...V,hs:.92,eye:1.12,lid:.1,style:'twists',body:'hoodie',col:'#4a5264',pants:'#2a2e3c',shoe:'#e8e4dc',len:.98,nose2:11,my:39,blush:.2},
 vond:{...kid,...V,hs:.92,eye:1.12,lid:.1,style:'twists',body:'uniform',col:'#c8b48a',pants:'#c8b48a',shoe:'#e87a3c',len:.98,nose2:11,my:39,blush:.1,sleeve:'#c8b48a'},
 von18:{...man,...V,hs:.88,eye:1.05,lid:.14,style:'dreads',dl:.62,body:'hoodie',col:'#a83a3a',pants:'#2a2e3c',shoe:'#e8e4dc',len:1.04,nose2:12},
 vonj:{...man,...V,style:'dreads',dl:.9,body:'uniform',col:'#d8a868',pants:'#d8a868',shoe:'#e87a3c',goat:.8,sleeve:'#d8a868',tip:0},
 vonsuit:{...man,...V,style:'dreads',dl:.95,body:'suit',col:'#3a4054',col2:'#f4f4f8',tie:'#5a2834',btn:'#20222e',pants:'#3a4054',shoe:'#17161e',goat:.8},
 von23:{...man,...V,style:'dreads',dl:1,body:'puffer',col:'#2c3040',pants:'#39425c',shoe:'#d8a060',goat:.9},
 vonst:{...man,...V,style:'dreads',dl:1.05,tip:'#a85e30',tl:.7,body:'hoodie',col:'#7a2430',pants:'#1f222e',shoe:'#ffffff',goat:.95,acc:'phones2'},
 von:{...man,...V,style:'dreads',dl:1.1,tip:'#b8703a',tl:.68,ring:1,body:'varsity',col:'#1f3f8a',col2:'#f4f0e6',trim:'#f4e4b8',logo:'О',sleeve:'#e8dcc0',pants:'#1f222e',shoe:'#ffffff',goat:1,chain:1},
 vonn:{...man,...V,style:'dreads',dl:1.1,tip:'#b8703a',tl:.68,ring:1,body:'puffer',col:'#4a4f66',patch:'#ffd24d',pants:'#23252f',shoe:'#ffffff',goat:1,chain:1},
 // семья
 mother:{...fem,skin:D3,hair:'#2a1c1c',hi:'#7a5040',style:'wrap',wrap:'#d88a2c',body:'cardigan',col:'#3f8a80',col2:'#f4e4c4',pants:'#4a4a6a',shoe:'#c86a4a',earring:'#ffcf3f'},
 mothb:{...fem,skin:D3,hair:'#2a1c1c',hi:'#7a5040',style:'wrap',wrap:'#d88a2c',body:'dress',col:'#cfe0ee',dots:'#8ab0d0',legc:D3,shoe:'#fff',earring:'#ffcf3f'},
 mothk:{...fem,skin:D3,hair:'#2a1c1c',hi:'#7a5040',style:'wrap',wrap:'#2a2834',body:'dress',col:'#2a2834',legc:'#3a3040',shoe:'#17161e',bags:1,earring:'#d8d8e0'},
 silk:{...man,skin:D2,hair:'#17121a',hi:'#5a4a50',style:'fade',body:'uniform',col:'#8a9ab0',pants:'#8a9ab0',sleeve:'#8a9ab0',shoe:'#e8e4dc',goat:1.05,len:1.14},
 silk2:{...man,skin:D2,hair:'#17121a',hi:'#5a4a50',style:'fade',body:'blazer',col:'#6a2a4a',col2:'#e8c890',pants:'#23202c',shoe:'#17161e',goat:1.05,len:1.14,chain:1},
 // друзья
 durk:{...man,skin:'#7c5038',hair:'#3a1c18',hi:'#a85a3c',style:'locslong',tip:'#8a3424',body:'hoodie',col:'#e8e2d6',pants:'#2a3450',shoe:'#c8402c',goat:1,len:1.13},
 booka:{...man,skin:D4,hair:'#17121a',hi:'#5a4a50',style:'fade',body:'puffer',col:'#3f6a4a',pants:'#23252f',shoe:'#e8c060',goat:1.1,acc:'beanie',capc:'#20222e',wide:1.1},
 troy:{...man,skin:D3,hair:'#1c1418',hi:'#6a5048',style:'twists',body:'hoodie',col:'#5a8ab8',pants:'#2a3450',shoe:'#fff',goat:.7,len:1.05},
 keefk:{...kid,skin:'#7a4c34',hair:'#1c1418',hi:'#7a5a50',style:'twists',body:'tee',col:'#e8b040',col2:'#fff',logo:'3',pants:'#4a4a5a',shoe:'#d8523c',len:.76},
 durkk:{...kid,skin:'#7c5038',hair:'#2a1818',hi:'#8a5a4a',style:'braids',body:'tee',col:'#4a9ad0',stripe:'#e8f0f8',pants:'#5a5a4a',shoe:'#fff',len:.8},
 odee:{...man,skin:D2,hair:'#17121a',hi:'#5a4a50',style:'braids',body:'tee',col:'#f0ece4',stripe:0,pants:'#3f5a8a',shoe:'#fff',goat:.6},
 // власть и суд
 guard:{...man,dark:0,skin:'#e8bfa0',hair:'#5a4a3c',hi:'#9a8068',style:'side',body:'police',col:'#5a6478',pants:'#33384a',shoe:'#16161e',must:1.0,nose2:0,nose:10,my:50,wide:1.18,belly:1.12,sleeve:'#5a6478',iris:'#4a5a6a',mouth:.8},
 cop:{...man,skin:D3,hair:'#1c1418',style:'fade',body:'police',col:'#2f3f6a',pants:'#222a44',shoe:'#16161e',sleeve:'#2f3f6a',acc:'pcap'},
 cop2:{...man,dark:0,skin:'#efc8a8',hair:'#8a6a48',hi:'#c8a478',style:'side',body:'police',col:'#2f3f6a',pants:'#222a44',shoe:'#16161e',sleeve:'#2f3f6a',acc:'pcap',nose2:0,nose:9,iris:'#4a7aa0'},
 judge:{...man,dark:0,skin:'#f0ccb0',hair:'#d8d4dc',hi:'#fff',style:'bald',body:'robe',col:'#22202c',pants:'#22202c',shoe:'#16161e',glasses:'#3a3040',nose2:0,nose:10,wr:1,browc:'#b8b4c0',lid:0,iris:'#5a6a7a',sleeve:'#22202c'},
 lawyer:{...fem,dark:0,skin:'#f4d0b4',hair:'#6a3a28',hi:'#c88a60',style:'wave',body:'blazer',col:'#4a5a7a',col2:'#fff',pants:'#3a465e',shoe:'#23202c',glasses:'#3a2a30',nose2:0},
 prosec:{...man,dark:0,skin:'#e8c0a0',hair:'#3a3038',hi:'#7a6a70',style:'slick',body:'suit',col:'#54506a',col2:'#fff',tie:'#a83a4a',pants:'#454258',shoe:'#17161e',nose2:0,nose:9,iris:'#5a4a3a'},
 witness:{...man,skin:D4,hair:'#17121a',hi:'#4a3a40',style:'fade',body:'uniform',col:'#d8a868',pants:'#d8a868',sleeve:'#d8a868',shoe:'#e87a3c',goat:1.05,len:1.06},
 prod:{...man,skin:D3,hair:'#1c1418',style:'fade',body:'tee',col:'#2a2834',col2:'#ffd24d',logo:'♪',pants:'#3a465e',shoe:'#fff',glasses:'#c8a040',acc:'cap2',capc:'#3f3a5a',belly:1.1,wide:1.1,goat:1.1},
 // двор
 f1:{...man,skin:D4,hair:'#17121a',hi:'#5a4a50',style:'dreads',dl:.7,body:'tee',col:'#f0ece4',col2:'#a83a3a',logo:'64',pants:'#3a465e',shoe:'#d8523c',goat:.7},
 f2:{...man,skin:D3,hair:'#231718',hi:'#7a5a50',style:'braids',body:'hoodie',col:'#d8902c',pants:'#2a2e3c',shoe:'#fff',len:1.06},
 f3:{...man,skin:D2,hair:'#17121a',hi:'#5a4a50',style:'fade',body:'varsity',col:'#2f6a4a',col2:'#f4f0e6',sleeve:'#e8dcc0',logo:'S',pants:'#23252f',shoe:'#fff',goat:1.05,wide:1.12,belly:1.08},
 f4:{...man,skin:D1,hair:'#17121a',hi:'#5a4a50',style:'twists',body:'puffer',col:'#8a3a3a',pants:'#2f3a5a',shoe:'#e8e4dc',goat:.6,len:1.08},
 f5:{...man,skin:'#9a6a4a',hair:'#2a1a18',hi:'#8a5a4a',style:'afro',body:'tee',col:'#5a4a8a',col2:'#ffd24d',logo:'★',pants:'#4a5a7a',shoe:'#fff',len:1.05},
 g1:{...fem,skin:D3,hair:'#2a1a18',hi:'#9a6450',style:'afro',body:'dress',col:'#d8603c',dots:'#ffd8a0',legc:D3,shoe:'#fff',earring:'#ffcf3f'},
 g2:{...fem,skin:D2,hair:'#1c1418',hi:'#7a5a60',style:'long',body:'cardigan',col:'#8a5ab0',col2:'#f4e4f4',pants:'#3a3a55',shoe:'#fff'},
 g3:{...fem,skin:'#b88058',hair:'#3a2018',hi:'#b87a50',style:'wave',body:'hoodie',col:'#4aa0a0',pants:'#4a5a7a',shoe:'#ffb8c8'},
 old1:{...man,skin:D2,hair:'#c8c4c8',hi:'#fff',style:'fade',body:'cardigan',col:'#7a6a4a',col2:'#e8dcc0',pants:'#4a4440',shoe:'#3a2a20',glasses:'#c8a040',must:.9,mustc:'#d8d4d8',browc:'#c8c4c8',wr:1,len:1,lid:.1},
 gma:{...fem,skin:D3,hair:'#d8d4dc',hi:'#fff',style:'gran',body:'dress',col:'#6a5a9a',dots:'#c8b8e8',legc:'#8a6048',shoe:'#5a4438',glasses:'#c8a040',browc:'#c8c4cc',wr:1,len:.94,wide:1.1,lash:0},
 k1:{...kid,skin:D2,hair:'#17121a',style:'fade',body:'hoodie',col:'#3f9a7a',pants:'#3a3a4c',shoe:'#ffd24d',len:.7},
 k2:{...kid,fem:1,lash:1,skin:D3,hair:'#231718',hi:'#8a5a50',style:'pig',band:'#ff6f9a',body:'dress',col:'#ffb040',dots:'#fff3d0',legc:D3,shoe:'#fff',len:.68},
 k3:{...kid,skin:D1,hair:'#17121a',style:'afro',body:'tee',col:'#8a6ad0',stripe:'#e8e0f8',pants:'#4a5a7a',shoe:'#fff',len:.72},
 last:{...kid,skin:D2,hair:'#17121a',hi:'#5a4a50',style:'twists',body:'hoodie',col:'#e8a03c',pants:'#3f5a8a',shoe:'#fff',len:.8},
 // другая компания (без портретов: силуэты)
 op1:{...man,skin:D2,hair:'#17121a',style:'dreads',dl:.6,body:'hoodie',col:'#3a3a44',hood:1,pants:'#23252f',shoe:'#c8c8d0'},
 op2:{...man,skin:D1,hair:'#17121a',style:'fade',body:'puffer',col:'#5a5a64',pants:'#23252f',shoe:'#c8c8d0'},
 op3:{...man,skin:D4,hair:'#17121a',style:'twists',body:'tee',col:'#8a8a94',pants:'#2a2e3c',shoe:'#c8c8d0'}
};
for(const[a,b]of[['f1','f1k'],['f2','f2k'],['f3','f3k'],['f4','f4k'],['f5','f5k'],['durk','durkb'],['booka','bookab']])CAST[b]={...CAST[a],body:'suit',col:'#2a2834',col2:'#e8e8f0',tie:'#15141c',btn:'#15141c',pants:'#2a2834',shoe:'#17161e',chain:0,sleeve:0,logo:0,acc:0,belly:0};
for(const[a,b]of[['g1','g1k'],['g2','g2k'],['g3','g3k'],['gma','gmak']])CAST[b]={...CAST[a],body:'dress',col:'#2a2834',dots:0,legc:'#3a3040',shoe:'#17161e',acc:'veil'};
CAST.vonn2={...CAST.vonn,body:'hoodie',col:'#4a4f66'};
for(const k in CAST){CAST[k].id=k;CAST[k].hi=CAST[k].hi||'#5a4a50'}
const E={ok:{smile:.5,brow:[.1,.1]},happy:{smile:.95,brow:[.1,.5],blushx:1},joy:{eye:'happy',smile:1,brow:[.1,.6],open:.5,blushx:1},laugh:{eye:'happy',smile:1,brow:[.15,.8],open:.85,blushx:1},smirk:{smile:.8,brow:[-.1,.2],browS:.6},sly:{eye:'half',smile:.7,brow:[-.35,.1],browS:.6},meh:{eye:'half',smile:-.1,brow:[0,-.1]},
 sad:{smile:-.6,brow:[.8,.2],look:[0,.5],wet:1},cry:{eye:'closed',smile:-.8,brow:[.95,.3],open:.2,tear:1},sob:{eye:'squeeze',smile:-.8,brow:[.95,.3],open:.6,tear:1},scared:{eye:'wide',smile:-.5,brow:[.7,.6],sweat:1,wavy:1},shock:{eye:'wide',smile:-.1,brow:[.2,.9],round:.8,open:.55},wow:{eye:'wide',smile:.9,brow:[.15,.9],open:.6},
 angry:{smile:-.7,brow:[-.95,-.35]},rage:{smile:-.5,brow:[-1.1,-.4],open:.7,anger:1,redface:.8},calm:{eye:'closed',smile:.55,brow:[.1,.2]},brave:{smile:.15,brow:[-.5,-.05]},warm:{smile:.7,brow:[.35,.3],blushx:1},think:{smile:-.1,brow:[-.05,.4],browS:.6,look:[.6,-.8]},grit:{grit:1,brow:[-.5,0],sweat:1},cringe:{grit:1,brow:[.6,.2],sweat:1},pain:{eye:'squeeze',grit:1,brow:[-.3,0]},dizzy:{eye:'dizzy',smile:-.3,open:.3,round:.4,brow:[.4,.4]},
 shy:{smile:.45,brow:[.6,.3],look:[.6,.5],blushx:1},star:{smile:1,brow:[.2,.6],open:.45,star:1,blushx:1},money:{eye:'money',smile:1,brow:[.1,.7],open:.6},love:{eye:'heart',smile:.9,brow:[.3,.5],open:.3,blushx:1},nerv:{smile:.2,brow:[.6,.2],sweat:1,wavy:1},gloom:{smile:-.5,brow:[.6,-.1],gloom:1,pale:.45,look:[0,.6]},guilty:{smile:-.35,brow:[.85,.15],look:[-.3,.7]},stern:{smile:-.25,brow:[-.6,0]},tired:{eye:'half',smile:.15,brow:[.5,0]}};
// кисти: x вперёд по взгляду, y от пола; плечо на высоте -334
const DL=null;const G={hang:{la:null,ra:null,lh:'fist',rh:'fist'},talk:{la:[128,-262],ra:null,lh:'open',rh:'fist'},open:{la:[160,-286],ra:[-160,-286],lh:'open',rh:'open'},shrug:{la:[150,-312],ra:[-150,-312],lh:'open',rh:'open',el:[1,1]},hips:{la:[62,-196],ra:[-62,-196],lh:'fist',rh:'fist',el:[1,1]},point:{la:[214,-356],ra:null,lh:'point',rh:'fist'},pointup:{la:[116,-486],ra:null,lh:'point',rh:'fist'},up:{la:[132,-500],ra:[-132,-500],lh:'open',rh:'open'},fists:{la:[124,-474],ra:[-124,-474],lh:'fist',rh:'fist'},wave:{la:[150,-468],ra:null,lh:'open',rh:'fist'},
 think:{la:[34,-368],ra:null,lh:'point',rh:'fist'},cheeks:{la:[92,-398],ra:[-92,-398],lh:'flat',rh:'flat'},mouthc:{la:[24,-352],ra:[-24,-348],lh:'flat',rh:'flat'},palm:{la:[24,-432],ra:null,lh:'flat',rh:'fist'},hold:{la:[72,-250],ra:[-34,-250],lh:'fist',rh:'fist'},cross:{la:[-34,-246],ra:[36,-262],lh:'fist',rh:'fist'},thumb:{la:[146,-316],ra:null,lh:'thumb',rh:'fist'},give:{la:[186,-280],ra:null,lh:'flat',rh:'fist'},reach:{la:[200,-370],ra:[150,-372],lh:'open',rh:'open'},phone:{la:[88,-412],ra:null,lh:'fist',rh:'fist'},heart:{la:[22,-286],ra:null,lh:'flat',rh:'fist'},behind:{la:[30,-196],ra:[-30,-196],lh:'fist',rh:'fist'},scratchh:{la:[84,-486],ra:null,lh:'fist',rh:'fist'},guitar:{la:[134,-268],ra:[14,-224],lh:'fist',rh:'fist'},desk:{la:[70,-196],ra:[-60,-196],lh:'fist',rh:'fist'},catch:{la:[120,-330],ra:[-60,-330],lh:'open',rh:'open'},mic:{la:[66,-316],ra:null,lh:'fist',rh:'fist'},wash:{la:[60,-240],ra:[20,-232],lh:'fist',rh:'fist'},hug:{la:[96,-292],ra:[70,-262],lh:'flat',rh:'flat'}};
Object.assign(E,{cool:{smile:.25,brow:[-.12,.05]},calmf:{smile:.05,brow:[.05,0]},hard:{smile:-.3,brow:[-.45,-.1]},numb:{smile:-.25,brow:[.35,0],look:[0,.4]},soft:{smile:.45,brow:[.3,.2]},grin:{smile:.9,brow:[.05,.35]},hum:{eye:'closed',smile:.2,brow:[.15,.2]},down:{smile:-.4,brow:[.6,.1],look:[0,.8]},read:{smile:.05,brow:[.1,.1],look:[.1,.9]},far:{smile:0,brow:[.3,.15],look:[.6,-.4]}});
Object.assign(G,{pockets:{la:[52,-186],ra:[-52,-186],lh:'fist',rh:'fist'},cuffs:{la:[14,-196],ra:[-14,-196],lh:'fist',rh:'fist'},wallf:{la:[96,-430],ra:[-96,-430],lh:'flat',rh:'flat'},bars:{la:[70,-300],ra:[-70,-300],lh:'fist',rh:'fist'},book:{la:[60,-262],ra:[-40,-262],lh:'fist',rh:'fist'},money:{la:[150,-330],ra:[-120,-250],lh:'fist',rh:'fist'},arm1:{la:[176,-330],ra:null,lh:'flat',rh:'fist'},clap:{la:[30,-300],ra:[-26,-300],lh:'flat',rh:'flat'},low5:{la:[170,-250],ra:null,lh:'flat',rh:'fist'},rap:{la:[70,-330],ra:[-150,-330],lh:'fist',rh:'open'},rap2:{la:[70,-330],ra:[-170,-430],lh:'fist',rh:'open'}});

module.exports={CAST,E,G};
