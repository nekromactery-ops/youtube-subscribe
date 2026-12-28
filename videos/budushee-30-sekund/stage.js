// Вся режиссура вместе
const S={...require('./stage1').S};for(const f of['stage2','stage3'])try{Object.assign(S,require('./'+f).S)}catch(e){if(e.code!='MODULE_NOT_FOUND')throw e}
module.exports=process.env.DRAFT?new Proxy(S,{get:(t,k)=>t[k]||{set:'street',a:{}}}):S;
