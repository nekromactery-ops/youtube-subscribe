const fs=require('fs');const o={};for(const n of[1,2,3,4])if(fs.existsSync(__dirname+`/stage${n}.js`))Object.assign(o,require(`./stage${n}`));delete o.__h;module.exports=o;
