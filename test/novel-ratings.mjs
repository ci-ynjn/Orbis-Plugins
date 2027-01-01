import fs from 'node:fs';
import assert from 'node:assert/strict';
import {validateResult} from '../sdk/validate.mjs';
for(const dir of ['Wenku8','LightNovel','Linovelib']){
  const create=(await import('../plugins/'+dir+'/index.js')).default;
  async function lookup(title,author,rows,original){
    const host={
      html:{
        first:(h,q)=>q==='img[vspace]'?null:{text:title},
        select:()=>[{attrs:{property:'og:novel:author',content:author}}]
      },
      request:async r=>{
        if(r.url.startsWith('https://api.bgm.tv/')){
          assert.deepEqual(Object.keys(JSON.parse(r.body)),['keyword','filter']);
          return {status:200,body:JSON.stringify({data:rows})};
        }
        return {status:200,body:dir==='LightNovel'?JSON.stringify({code:0,data:{title,author,origin_title:original,book_id:'1'}}):'小说作者：'+author};
      }
    };
    const item=await create(host).detail({itemId:'1'});
    validateResult('detail',item,JSON.parse(fs.readFileSync(new URL('../plugins/'+dir+'/manifest.json',import.meta.url))),{itemId:'1'});
    return item;
  }
  const book={id:1,type:1,series:true,platform:'小说',name:'仮の題名',rating:{score:7,total:22},
    infobox:[{key:'作者',value:'雨音恵'},{key:'别名',value:[{v:'我家成了女生們的聚集地這檔事'}]}]};
  const title='我家成了女生们的聚集地这档事',author='雨音惠';
  const near='我家变成了女生们的聚集地这档事';
  assert.equal((await lookup(title,author,[book])).rating.value,7);
  assert.match((await lookup(near,author,[book])).description,/近似匹配/);
  assert.equal((await lookup(near,'另一人',[book])).rating,undefined);
  assert.equal((await lookup(near,author,[book,{...book,id:2}])).rating,undefined);
  assert.equal((await lookup(title+'（外傳）',author,[book])).rating,undefined);
  assert.equal((await lookup(title,author,[{...book,platform:'漫画'}])).rating,undefined);
  assert.equal((await lookup(title,author,[{...book,rating:{score:0,total:0}}])).rating,undefined);
  if(dir==='LightNovel')assert.equal((await lookup('另一译名',author,[book],book.name)).rating.value,7);
  console.log(dir,'matched variants and rejected unsafe matches');
}
