import assert from 'node:assert/strict';
import create from '../plugins/LightNovel/index.js';
for(const unrestricted of [true,false]){
 let locked=0, large=false;
 const p=create({runtime:{unrestricted},error:(code,message)=>Object.assign(Error(message),{code}),request:async r=>{
  assert.equal(r.maxBytes,unrestricted?33554432:undefined);
  if(large)throw Error('来源响应超过大小限制');
  return {status:200,body:JSON.stringify({code:0,data:{chapter_id:2,locked,body_text:'甲\n乙\n丙\n丁'}})};
 }});
 const read=chapterId=>p.read({itemId:'1',chapterId});
 assert.equal((await read('2')).blocks.length,4);
 assert.equal((await read('2~2~2')).blocks[0].text,'丙');
 await assert.rejects(read('2~3~2'),{code:'BAD_INPUT'});
 locked=1;
 await assert.rejects(read('2~1~2'),{code:'ACCESS_DENIED'});
 large=true;
 await assert.rejects(read('2'),unrestricted?/原站/:/信任轻之国度/);
}
