// Вся режиссура вместе
const S={...require('./stage1').S};try{Object.assign(S,require('./stage2').S)}catch(e){if(e.code!='MODULE_NOT_FOUND')throw e}
module.exports=S;
