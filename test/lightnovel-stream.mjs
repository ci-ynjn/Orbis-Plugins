import assert from 'node:assert/strict';
import create from '../plugins/LightNovel/index.js';
const parts=Array.from({length:8000},(_,i)=>'<p class="x">'+i+'章🌙“段落”文本，中文與日文かな。</p>');
for(const locked of [0,1]){
 const store=new Map();
 let count=0,full='',max=0;
 const host={runtime:{unrestricted:true},error:(code,msg)=>Object.assign(Error(msg),{code}),
 cache:{
   remove:async k=>store.delete(k),
   size:async k=>store.get(k)?.length,
   get:async k=>store.get(k)?.toString(),
   set:async(k,value)=>store.set(k,Buffer.from(value)),
   readSlice:async(k,off,len,format)=>{
     max=Math.max(max,len);
     return store.get(k).subarray(off,off+len).toString(format);
   }
 },html:{blocks:async h=>{
   full+=h.slice('<div id="story">'.length,-6);
   return [{type:'paragraph',text:'test'}];
 }},request:async req=>{
   const params=JSON.parse(req.body);
   assert.equal(params.with_render_preview,0);assert.equal(params.with_reader_metadata,0);
   assert.equal(req.maxBytes,16777216);assert.ok(req.responseCacheKey);
   count++;
   const body=JSON.stringify({code:0,data:{book_id:9,chapter_id:10,body_snapshot:{body_text:'文章'.repeat(100000),body_html:parts.join('\n'),char_count:320000},legacy_resources:[],locked,access_type:'public',coin_price:0}});
   store.set(req.responseCacheKey,Buffer.from(body));
   return {body:'',status:200,bodyCacheKey:req.responseCacheKey};
 }};
 const run=n=>create(host).read({itemId:'9',chapterId:'10~'+n+'~6'});
 if(locked){
   await assert.rejects(run(1),{code:'ACCESS_DENIED'});
   assert.equal(store.size,0);
 }else{
   for(let i=1;i<=6;i++)await run(i);
   assert.equal(count,1);
   assert.ok(max<=262147);
   assert.ok(full===parts.join('\n'));
 }
}
console.log('public chunk boundaries, cache and locked response OK');
