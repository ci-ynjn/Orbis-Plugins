import assert from 'node:assert/strict';
import create from '../plugins/Wenku8/index.js';
const store=new Map();
let hits=0,mode=200;
const host={
  error:(code,message,extra)=>Object.assign(Error(message),{code,...extra}),
  cache:{get:k=>store.get(k),set:(k,v)=>store.set(k,v)},charset:{encodeComponent:encodeURIComponent},
  html:{first:(h,q)=>q==='img[vspace]'?null:{text:'测试',attrs:{href:'55.htm'}},select:()=>[{html:'',attrs:{class:'ccss'}}]},
  request:async({url})=>{
    if(!url.startsWith('https://www.wenku8.net/'))return {status:200,body:'{"data":[]}'};
    hits++;
    if(mode===429)return {status:429,headers:{'retry-after':'53'}};
    if(mode===403)return {status:403,body:'Access denied'};
    if(url.includes('search.php'))return {status:200,body:'两次搜索的间隔为 45 秒'};
    return {status:200,body:'小说作者：测试 搜索间隔时间'};
  }
};
const p=create(host);
await assert.rejects(p.search({query:'abc'}),e=>e.code==='HTTP_ERROR'&&e.message.includes('45'));
await assert.rejects(create(host).search({query:'def'}),{code:'HTTP_ERROR'});
assert.equal(hits,1);
await Promise.all([p.detail({itemId:'11'}),p.detail({itemId:'11'})]);
await create(host).detail({itemId:'11'});
assert.equal(hits,2);
await p.chapters({itemId:'11'});
await p.chapters({itemId:'11'});
assert.equal(hits,3);
mode=429;
await assert.rejects(p.detail({itemId:'12'}),{code:'RATE_LIMITED',retryAfterMs:53000});
mode=403;
await assert.rejects(p.detail({itemId:'12'}),{code:'ACCESS_DENIED'});
mode=200;
await p.detail({itemId:'12'});
console.log('search, cache, concurrent detail, 429, 403 and recovery passed');
