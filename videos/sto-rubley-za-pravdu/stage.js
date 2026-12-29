// Вся режиссура вместе
const S={...require('./stage1').S};Object.assign(S,require('./stage2').S,require('./stage3').S);
module.exports=S;
