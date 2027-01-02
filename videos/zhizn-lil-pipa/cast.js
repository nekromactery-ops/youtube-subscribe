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
const P0={...CAST.patrick};
// Патрик: обычный, уставший, с капюшоном под дождём, в клинике, на работе, маленький пират
CAST.pt={...P0,bags:1,skin:'#f0d6c4',col:'#3f5a94',blush:.3,hi:'#8a6048'};
CAST.px={...P0,bags:1,skin:'#e4d2cc',col:'#46587c',blush:0,hi:'#6e5048',pants:'#2a2c3a'};
CAST.pr={...P0,acc:['drip']};CAST.prh={...P0,hood:1,bags:1,skin:'#e8d4c8',col:'#3a5488',blush:0};
CAST.pxh={...CAST.px,hood:1,acc:['drip']};CAST.pc={...P0,body:'tee',col:'#dfeee6',col2:'#5ab08a',stripe:'#a8d4c4',pants:'#7a9a8e',shoe:'#8ac0b0',chain:0,bags:1,skin:'#f0dace',blush:.5};
CAST.pcw={...CAST.pc,bags:0,skin:S0,blush:1};CAST.pw={...P0,body:'overall',col:'#f0a83c',col2:'#5ab0e0',sleeve:'#5ab0e0',pants:'#f0a83c',shoe:'#3a4a5a',chain:0};
CAST.ps={...P0,body:'suit',col:'#3a4a6a',col2:'#fff',tie:'#5a8ad0',btn:'#dfe4ee',pants:'#2f3c58',shoe:'#1c1d26',chain:0};
CAST.pp={...P0,len:.72,body:'tee',col:'#fff',stripe:'#e8574c',chain:0,pants:'#3a5a8a',shoe:'#6a4a34',acc:['pirh']};
CAST.katya={...CAST.kid4,body:'hoodie',col:'#ff9a5a',pants:'#4a5a8a',len:.98,eye:1.34,ex:38,ey:16,my:36,mouth:.82,blush:1,iris:'#3a8ac0'};
CAST.katr={...CAST.katya,body:'coat',col:'#f4c84a',col2:'#fff',btn:'#e8574c',acc:['drip'],pants:'#3a4a6a',shoe:'#e8574c'};
CAST.kats={...CAST.katya,body:'cardigan',col:'#7ac0e8',col2:'#fff'};
CAST.ser={skin:'#f0cba6',hair:'#3a2c28',hi:'#6a5048',style:'plain',body:'track',col:'#23305a',col2:'#f4f6fa',pants:'#23305a',shoe:'#ffffff',acc:['stub','fcap'],capc:'#5a5f6e',len:1.05,nose:8,brow:1.2,mouth:1,blush:.2,my:42,chain0:1};
CAST.kab={skin:'#f2c4a0',hair:'#b0643a',hi:'#8a6048',style:'plain',body:'track',col:'#1f1f2a',col2:'#e8574c',pants:'#1f1f2a',shoe:'#fff',wide:1.34,belly:1.3,len:1.04,hw:1.1,nose:10,brow:1.1,blush:.9,mouth:.9,my:46,acc:['buzz','stub']};
CAST.toh={skin:'#f4d0b0',hair:'#a8743c',hi:'#d8a868',style:'cap',capc:'#c83a44',body:'hoodie',col:'#6a5a8a',pants:'#4a5a78',shoe:'#8ad06a',wide:.9,len:1.0,eye:1.1,nose:7,freck:1,bags:1,mouth:.9,blush:.4};
CAST.tohj={...CAST.toh,style:'plain',body:'track',col:'#3a4250',col2:'#8a94a8',pants:'#3a4250',shoe:'#2a2a34'};
CAST.cop={skin:'#f2cba8',hair:'#2a2428',hi:'#5a5058',style:'plain',body:'police',col:'#23305a',pants:'#1c2544',shoe:'#16161e',acc:['pcap'],len:1.06,wide:1.08,nose:9,must:.8,my:48,brow:1.2,blush:.2,mouth:.9};
CAST.cop2={...CAST.cop,skin:'#fad6bc',hair:'#8a5a34',must:0,wide:1,len:1.02,fem:0,nose:7};
CAST.narc={skin:'#f8d8c0',hair:'#a8a4b4',hi:'#dcd8e8',style:'teach',body:'coat',col:'#f6faf8',col2:'#8ac8b0',btn:'#8ab0a8',pants:'#5a7a8c',shoe:'#fff',fem:1,lash:1,glasses:'#4a6a78',acc:['earr'],len:1.02,blush:.8,browc:'#7a7484',wr:1,mouth:.9,nose:7};
CAST.judge={skin:'#f2ceb0',hair:'#6a5040',hi:'#a88468',style:'side',body:'robe',col:'#1f1c2c',pants:'#16161e',shoe:'#16161e',glasses:'#3a3a48',len:1.06,nose:8,brow:1.2,blush:.3,my:46,must:0,fem:0};
CAST.lom={...CAST.seller,body:'sweater',col:'#6a4a5a',col2:'#c8a040',zig:'#c8a040',glasses:'#3a2a20'};
CAST.newb={skin:'#fbdcc4',hair:'#d8a04a',hi:'#ffdf9a',iris:'#4a8a5a',style:'zig',body:'hoodie',col:'#5ab08a',pants:'#4a4a62',shoe:'#fff',eye:1.3,ex:38,ey:15,my:37,blush:1,mouth:.8,len:.95,glasses:'#3a3a4a'};
CAST.grp1={...CAST.man,tie:0};CAST.grp2={...CAST.girl};CAST.grp3={...CAST.beard,zig:'#ffd28a'};CAST.grp4={...CAST.oldman};
CAST.guard={skin:'#ffb0d0',hair:'#c85a90',hi:'#ffd0e4',style:'plain',body:'police',col:'#8a4ac0',pants:'#6a3a9a',shoe:'#3a2050',acc:['pcap'],len:.94,wide:1.1,nose:8,blush:1.2,mouth:.9};
CAST.momr={...CAST.mom,body:'coat',col:'#c87a8a',col2:'#fff4e0',pants:'#8a7ab0',shoe:'#ff9ab0',bags:1};
CAST.momt={...CAST.mom,bags:1};
// ---- герои этого фильма ----
CAST.php={...P0,acc:['hph']};
CAST.pk={...P0,len:.66,body:'tee',col:'#ffd24d',col2:'#e8574c',stripe:'#fff6dc',chain:0,pants:'#4a6ab0',shoe:'#e8574c',eye:1.44};
CAST.pbaby={...P0,style:'babyh',len:.44,body:'diaper',col:S0,pants:S0,shoe:'#a8d8ff',chain:0,eye:1.5,ey:20,hw:1.04,blush:1.2};
CAST.p14={...P0,len:.84,body:'hoodie',col:'#5a6a86',pants:'#3a3f52',shoe:'#e8e4dc',chain:0};
const PK={hair:'#ff86bd',hi:'#ffd6ea',browc:'#8a4a6a'};
CAST.ppink={...P0,...PK,len:.9,body:'hoodie',col:'#3a3450',pants:'#2a2c3a',shoe:'#fff',chain:0};
CAST.pgus={...P0,len:.94,body:'tee',col:'#2c2a3e',logo:'♥',col2:'#ff8ac0',pants:'#4a5068',shoe:'#fff',chain:0};
CAST.p18={...P0,len:.95,body:'sweater',col:'#6a4a9a',col2:'#ffb0d8',zig:'#ffb0d8',pants:'#2c2c3c',shoe:'#fff',chain:0};
// Лил Пип: розовая чёлка, тату, чёрное с розовым. h — только сердце, n — без тату
CAST.lpn={...P0,...PK,style:'peep',hair2:'#3a2a3c',body:'hoodie',col:'#2a2538',pants:'#3a3a4e',shoe:'#ff8ac0',chain:1,eye:1.38};
CAST.lph0={...CAST.lpn,acc:['hph']};CAST.lph={...CAST.lpn,acc:['heart2']};CAST.lp={...CAST.lpn,acc:['heart2','cryb']};
CAST.lpt={...CAST.lp,chain:0,body:'tee',col:'#1f1c2c',logo:'♥',col2:'#ff5a9a',ink:1};
CAST.lps={...CAST.lp,body:'sweater',col:'#ff8ac0',col2:'#2a2538',zig:'#2a2538',sleeve:'#ff8ac0'};
CAST.lpj={...CAST.lp,body:'puffer',col:'#ff7ab4',zip:'#fff',pants:'#2a2538',shoe:'#fff',chain:0};
CAST.lpf={...CAST.lp,body:'coat',col:'#c84a6a',col2:'#2a2538',fur:'#ffd8e8',btn:'#ffd24d'};
CAST.lpx={...CAST.lp,hair:'#f0c8d8',hi:'#fff0f4',hair2:'#d88ab0',bags:1,skin:'#f0d6cc',blush:.35,body:'hoodie',col:'#3a3648'};
CAST.lpxt={...CAST.lpx,chain:0,body:'tee',col:'#3a3648',logo:'♥',col2:'#d88ab0',ink:1};
// Трейси
CAST.tr={skin:'#a86f4b',dark:1,hair:'#1e161c',hi:'#6a4a5a',iris:'#4a2c1c',style:'dreads',dl:.95,tip:'#d8a04a',tl:.3,body:'tee',col:'#f6f4f0',ink:1,pants:'#22202c',shoe:'#1c1a24',eye:1.28,ex:38,ey:15,my:38,brow:1.1,browc:'#1a1216',mouth:.9,blush:.5,len:1,chain0:1,acc:['band','earr'],earring:'#dfe6f0'};
CAST.trh={...CAST.tr,body:'hoodie',col:'#8a2f3a',sleeve:0,bandc:'#2a2438'};CAST.trj={...CAST.tr,body:'jacket',col:'#2a2734',col2:'#f6f4f0',sleeve:'#2a2734',btn:'#c8ced8'};
// семья
CAST.liz={skin:'#f9d8be',hair:'#b07a4a',hi:'#e8b884',iris:'#4a7a8a',style:'liz',body:'cardigan',col:'#5a9ab0',col2:'#fff4e0',pants:'#4a5272',shoe:'#8a5a4a',fem:1,lash:1,eye:1.2,blush:.9,mouth:.92,ey:13,my:38};
CAST.lizw={...CAST.liz,body:'dress',col:'#a8d8d0',dots:'#ffffff',legc:'#f9d8be'};
CAST.liz2={...CAST.liz,hair:'#c0a48c',hi:'#ece0d0',glasses:'#6a4a5a',col:'#7a5a9a',wr:1,bags:1,blush:.7};
CAST.lizc={...CAST.liz2,body:'coat',col:'#b84a5a',col2:'#f4ead8',fur:'#f0e4d4',pants:'#3a3a52',scarf:'#e8b04a',scarf2:'#fff4dc'};
CAST.lizb={...CAST.liz2,body:'coat',col:'#2e2b3c',col2:'#4a4458',btn:'#8a8498',pants:'#262432',shoe:'#1c1a26',scarf:'#ffb0cc',scarf2:'#fff'};
CAST.gdad={skin:'#f4d0b2',hair:'#5a4030',hi:'#9a7458',style:'side',body:'jacket',col:'#7a6a50',col2:'#fff',tie:'#3f6a8a',pants:'#5a5044',shoe:'#4a3428',glasses:'#3a2c24',len:1.06,nose:8,blush:.4,mouth:.9,must:0};
CAST.osk={skin:'#fbdcc2',hair:'#7a4a2a',hi:'#c08a5a',iris:'#5a7a4a',style:'zig',body:'tee',col:'#e8574c',stripe:'#fff2dc',pants:'#4a5a7a',shoe:'#3f6ab0',len:.8,eye:1.36,ex:38,ey:16,my:37,blush:1,mouth:.82};
CAST.osk2={...CAST.osk,len:1,body:'hoodie',col:'#4a6a5a',eye:1.2,ey:13,stripe:0};CAST.osk3={...CAST.osk2,body:'coat',col:'#33303e',col2:'#4a4458',btn:'#8a8498',pants:'#262432',shoe:'#1c1a26'};
CAST.jw={skin:'#f4d4bc',hair:'#f0eef4',hi:'#ffffff',style:'side',body:'blazer',col:'#4a5a78',col2:'#fff',pants:'#5a5a68',shoe:'#3a2c28',glasses:'#4a3a34',fullb:0,must:1,mustc:'#f0eef4',my:50,browc:'#d8d4e0',len:.99,wr:1,nose:10,blush:.7};
CAST.gj={...CAST.gran,col:'#5a8a9a',dots:'#cfe8ee',kerch:0,glasses:'#7a5a8a'};CAST.gjb={...CAST.gj,col:'#3a3648',dots:'#6a6480',legc:'#8a8498',shoe:'#1c1a26'};
// Эмма, школа
CAST.em={skin:'#fcdcc6',hair:'#3a2436',hi:'#a86a98',iris:'#5a8a6a',style:'alina',body:'sweater',col:'#8ac8b8',col2:'#fff4e0',zig:'#fff4e0',pants:'#4a5a8a',shoe:'#fff',fem:1,lash:1,eye:1.36,ex:38,ey:16,my:36,blush:1,mouth:.8,len:.94,bh:38};
CAST.har={...CAST.narc,body:'cardigan',col:'#c87a4a',col2:'#fff4e0',pants:'#5a4a5a',shoe:'#6a4030',hair:'#8a6a58',hi:'#c8a88c',style:'liz',glasses:'#a84a3a',acc:['earr'],browc:'#6a4a3a'};
CAST.tch={...CAST.teach};
// друзья и город
CAST.ned={skin:'#f2cba8',hair:'#3a2a24',hi:'#7a5a48',style:'plain',body:'hoodie',col:'#4a8a7a',pants:'#3a3a4a',shoe:'#fff',acc:['stub','beanie'],capc:'#e8a03a',capc2:'#fff0d0',len:1,eye:1.15,nose:7,mouth:.9};
const G0={pants:'#1c1a26',shoe:'#1c1a26',eye:1.16,mouth:.9,blush:.5};
CAST.g1={...G0,skin:'#f4d0b4',hair:'#1a1620',hi:'#5a5470',style:'long',body:'jacket',col:'#22202c',col2:'#8a2f3a',len:1.04,nose:8};CAST.g2={...G0,skin:'#eec39c',hair:'#2a2228',hi:'#6a5a68',style:'plain',body:'hoodie',col:'#26242f',acc:['stub','beanie'],capc:'#22202c',capc2:'#3a3648',len:1,wide:1.1};CAST.g3={...G0,skin:'#8a5a3e',dark:1,hair:'#16121a',hi:'#4a3a4a',style:'twists',body:'tee',col:'#1c1a26',col2:'#fff',logo:'†',len:1.02,browc:'#16121a'};CAST.g4={...G0,skin:'#fbdcc6',hair:'#e8e0c8',hi:'#ffffff',style:'zig',body:'jacket',col:'#1c1a26',col2:'#fff',len:.98,browc:'#a89878'};CAST.g4b={...CAST.g4,skin:'#dfae8c',hair:'#c9a850',hi:'#ecd48c',browc:'#8a6a30'};CAST.g5={...G0,skin:'#f0c8a4',hair:'#3a1f4a',hi:'#8a5ab0',style:'slick',body:'puffer',col:'#2a2634',zip:'#ff8ac0',len:1.03,glasses:'#16141e'};
CAST.fr1={...CAST.toh,hair:'#c86a3a',col:'#4a9a6a',capc:'#ffd24d',shoe:'#e8574c',bags:0};CAST.fr2={skin:'#f2c4a0',hair:'#5a3a2a',hi:'#9a6a4a',style:'curly',body:'tee',col:'#e8a03a',stripe:'#fff2d0',pants:'#5a6a8a',shoe:'#fff',wide:1.28,belly:1.22,len:1.02,nose:9,blush:.9,mouth:.95,my:44};
CAST.mg1={...CAST.cons,col:'#3a4058',tie:'#8a93a8',pants:'#2a2e42',hair:'#4a4248'};CAST.mg2={...CAST.tax,acc:[],col:'#4a4450',len:1.08};
CAST.f1={...CAST.girl,hair:'#ff7ab4',hi:'#ffd0e8',body:'tee',col:'#2a2538',logo:'♥',col2:'#ff8ac0'};CAST.f2={...CAST.newb,hair:'#8ad0e8',hi:'#e0f8ff',glasses:0,body:'hoodie',col:'#8a5ab0'};CAST.f3={...CAST.kid3,len:1,body:'hoodie',col:'#d8434f'};CAST.f4={...CAST.sonya,hair:'#2a2030',hi:'#8a5a90'};
for(const k in CAST)CAST[k].id=k;
const E={ok:{smile:.5,brow:[.1,.1]},happy:{smile:.95,brow:[.1,.5],blushx:1},joy:{eye:'happy',smile:1,brow:[.1,.6],open:.5,blushx:1},laugh:{eye:'happy',smile:1,brow:[.15,.8],open:.85,blushx:1},smirk:{smile:.8,brow:[-.1,.2],browS:.6},sly:{eye:'half',smile:.7,brow:[-.35,.1],browS:.6},meh:{eye:'half',smile:-.1,brow:[0,-.1]},
 sad:{smile:-.6,brow:[.8,.2],look:[0,.5],wet:1},cry:{eye:'closed',smile:-.8,brow:[.95,.3],open:.2,tear:1},sob:{eye:'squeeze',smile:-.8,brow:[.95,.3],open:.6,tear:1},scared:{eye:'wide',smile:-.5,brow:[.7,.6],sweat:1,wavy:1},shock:{eye:'wide',smile:-.1,brow:[.2,.9],round:.8,open:.55},wow:{eye:'wide',smile:.9,brow:[.15,.9],open:.6},
 angry:{smile:-.7,brow:[-.95,-.35]},rage:{smile:-.5,brow:[-1.1,-.4],open:.7,anger:1,redface:.8},calm:{eye:'closed',smile:.55,brow:[.1,.2]},brave:{smile:.15,brow:[-.5,-.05]},warm:{smile:.7,brow:[.35,.3],blushx:1},think:{smile:-.1,brow:[-.05,.4],browS:.6,look:[.6,-.8]},grit:{grit:1,brow:[-.5,0],sweat:1},cringe:{grit:1,brow:[.6,.2],sweat:1},pain:{eye:'squeeze',grit:1,brow:[-.3,0]},sleep:{eye:'closed',smile:.1,brow:[.2,0],open:.25,round:.6},puff:{eye:'half',smile:-.2,brow:[.6,.1],open:.35,sweat:1,redface:.35},dizzy:{eye:'dizzy',smile:-.3,open:.3,round:.4,brow:[.4,.4]},
 shy:{smile:.45,brow:[.6,.3],look:[.6,.5],blushx:1},star:{smile:1,brow:[.2,.6],open:.45,star:1,blushx:1},money:{eye:'money',smile:1,brow:[.1,.7],open:.6},love:{eye:'heart',smile:.9,brow:[.3,.5],open:.3,blushx:1},nerv:{smile:.2,brow:[.6,.2],sweat:1,wavy:1},gloom:{smile:-.5,brow:[.6,-.1],gloom:1,pale:.45,look:[0,.6]},guilty:{smile:-.35,brow:[.85,.15],look:[-.3,.7]},stern:{smile:-.25,brow:[-.6,0]},tired:{eye:'half',smile:.15,brow:[.5,0]}};
// кисти: x вперёд по взгляду, y от пола; плечо на высоте -334
const DL=null;const G={hph:{la:[112,-462],ra:[-112,-462],lh:'flat',rh:'flat'},cart:{la:[120,-262],ra:[86,-256],lh:'fist',rh:'fist'},sing:{la:[40,-356],ra:[-150,-330],lh:'fist',rh:'open'},laps:{la:[56,-208],ra:[-56,-208],lh:'fist',rh:'fist'},write:{la:[96,-214],ra:[-70,-206],lh:'fist',rh:'flat'},toast:{la:[150,-420],ra:null,lh:'fist',rh:'fist'},belly:{la:[60,-250],ra:[-60,-250],lh:'flat',rh:'flat'},shov:{la:[96,-210],ra:[-4,-262],lh:'fist',rh:'fist'},crank:{la:[150,-330],ra:[110,-300],lh:'fist',rh:'fist'},eat:{la:[70,-372],ra:null,lh:'fist',rh:'fist'},tableh:{la:[96,-226],ra:[-96,-226],lh:'fist',rh:'fist'},hang:{la:null,ra:null,lh:'fist',rh:'fist'},talk:{la:[128,-262],ra:null,lh:'open',rh:'fist'},open:{la:[160,-286],ra:[-160,-286],lh:'open',rh:'open'},shrug:{la:[150,-312],ra:[-150,-312],lh:'open',rh:'open',el:[1,1]},hips:{la:[62,-196],ra:[-62,-196],lh:'fist',rh:'fist',el:[1,1]},point:{la:[214,-356],ra:null,lh:'point',rh:'fist'},pointup:{la:[116,-486],ra:null,lh:'point',rh:'fist'},up:{la:[132,-500],ra:[-132,-500],lh:'open',rh:'open'},fists:{la:[124,-474],ra:[-124,-474],lh:'fist',rh:'fist'},wave:{la:[150,-468],ra:null,lh:'open',rh:'fist'},
 think:{la:[34,-368],ra:null,lh:'point',rh:'fist'},cheeks:{la:[92,-398],ra:[-92,-398],lh:'flat',rh:'flat'},mouthc:{la:[24,-352],ra:[-24,-348],lh:'flat',rh:'flat'},palm:{la:[24,-432],ra:null,lh:'flat',rh:'fist'},hold:{la:[72,-250],ra:[-34,-250],lh:'fist',rh:'fist'},cross:{la:[-34,-246],ra:[36,-262],lh:'fist',rh:'fist'},thumb:{la:[146,-316],ra:null,lh:'thumb',rh:'fist'},give:{la:[186,-280],ra:null,lh:'flat',rh:'fist'},reach:{la:[200,-370],ra:[150,-372],lh:'open',rh:'open'},phone:{la:[88,-412],ra:null,lh:'fist',rh:'fist'},heart:{la:[22,-286],ra:null,lh:'flat',rh:'fist'},behind:{la:[30,-196],ra:[-30,-196],lh:'fist',rh:'fist'},scratchh:{la:[84,-486],ra:null,lh:'fist',rh:'fist'},guitar:{la:[134,-268],ra:[14,-224],lh:'fist',rh:'fist'},desk:{la:[70,-196],ra:[-60,-196],lh:'fist',rh:'fist'},catch:{la:[120,-330],ra:[-60,-330],lh:'open',rh:'open'},mic:{la:[66,-316],ra:null,lh:'fist',rh:'fist'},wash:{la:[60,-240],ra:[20,-232],lh:'fist',rh:'fist'},hug:{la:[96,-292],ra:[70,-262],lh:'flat',rh:'flat'}};
module.exports={CAST,E,G};
