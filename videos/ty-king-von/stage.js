// Вся режиссура вместе
const S={};for(const f of['./stage1','./stage2','./stage3','./stage4']){try{Object.assign(S,require(f).S)}catch(e){if(!process.env.DRAFT||e.code!='MODULE_NOT_FOUND')throw e}}
module.exports=S;
