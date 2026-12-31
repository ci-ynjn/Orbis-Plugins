import assert from 'node:assert/strict';
import create from '../plugins/Wenku8/index.js';
import {buildPackage,inspectPackage} from '../market/package.mjs';
import {validateMethods,validateResult} from '../sdk/validate.mjs';
const {manifest:m,zip}=await buildPackage('plugins/Wenku8');
inspectPackage(zip);
let body,status=200;
const input={itemId:'101',chapterId:'222'};
const plugin=create({
  error:(code,s)=>Object.assign(new Error(s),{code}),
  request:async()=>({status,body}),
  html:{
    first:async h=>h.includes('id="content"')?{html:h.slice(18,-6)}:null,
    select:async h=>[...h.matchAll(/<img class="imagecontent"[^>]*>/g)].map(a=>({outerHtml:a[0],attrs:{}})),
    blocks:async h=>h.includes('id="content"')?h.replace(/<[^>]*>/g,'').split('\n').map(t=>t.trim()).filter(Boolean).map(text=>({type:'paragraph',text})):[]
  }
});
validateMethods(plugin,m);
async function read(s,wrap=true){
  body=wrap?'<div id="content">'+s+'</div>':s;
  const result=await plugin.read(input);
  validateResult('read',result,m,input);
  return result.blocks.map(b=>{
    if(b.type==='paragraph')return b.text;
    assert.equal(b.resource.headers.Referer,'https://www.wenku8.net/novel/0/101/222.htm');
    return b.resource.url;
  });
}
const img='https://pic.wenku8.com/pictures/0/101/222/';
assert.deepEqual(await read('<div class="divimage"><a href="'+img+'1.jpg"><img class="imagecontent" src="loading.gif"></a></div><img src="//pic.wenku8.com/pictures/0/101/222/2.jpg">'),[img+'1.jpg',img+'2.jpg']);
assert.deepEqual(await read('甲<img src="loading.gif" data-original="http://pic.wenku8.com/pictures/0/101/222/3.jpg">乙'),['甲',img+'3.jpg','乙']);
assert.deepEqual(await read('<!--image-->'+img+'4.jpg<!--image-->'),[img+'4.jpg']);
assert.deepEqual(await read('<img class="imagecontent" src="'+img+'5.jpg">',false),[img+'5.jpg']);
assert.deepEqual(await read('第一段\n第二段'),['第一段','第二段']);
assert.deepEqual(await read('<img data-src="page.webp">'),['https://www.wenku8.net/novel/0/101/page.webp']);
await assert.rejects(read('<img src="https://pic.wenku8.com.invalid/1.jpg">'),{code:'PARSE_ERROR'});
await assert.rejects(read('请先登录',false),{code:'AUTH_REQUIRED'});
const original=img+'11588.jpg';
for(const tag of [
  '<div class="divimage" title="'+original+'"></div>',
  '<div class="divimage"><img data-echo="'+original+'" src="loading.gif" class="imagecontent"></div>',
  '<img class="imagecontent" srcset="small.jpg 1x, '+original+' 2x">',
  '<div class="divimage"><img src="/pictures/0/101/222/11588.jpg"/></div>',
  '<img src="'+original.replace(':','&#58;')+'">',
  '<img src="'+original.replace('.com/','.com:443/')+'">',
  '<div class="divimage"><script>showImg("'+original+'")</script></div>',
  '<div class="divimage"><a onclick="return openImg(\''+original+'\')"><img src="loading.gif"></a></div>',
  '<img src="loading.gif" data-cfsrc="'+original+'">',
  '<img src="loading.gif" _src="'+original+'">',
  '<div class="divimage"><script>load("'+original.replaceAll('/','\\/')+'")</script></div>'
])assert.deepEqual(await read(tag),[original]);
assert.deepEqual(await read('甲<img src="'+img+'1.jpg">乙<div class="divimage" title="'+img+'2.jpg"></div>丙<a href="'+img+'3.jpg"><img src="thumb.jpg"></a>丁'),
  ['甲',img+'1.jpg','乙',img+'2.jpg','丙',img+'3.jpg','丁']);
assert.deepEqual(await read('<div class="divimage"><script>load(["'+original+'","'+original+'","'+img+'3.jpg"])</script></div>'),
  [original,img+'3.jpg']);
await assert.rejects(read('<img src="https://unlisted.invalid/test.jpg?session=secret">'),
  e=>e.code==='PARSE_ERROR'&&e.message.includes('W8-014')&&!e.message.includes('secret'));
await assert.rejects(read('<img src="javascript:alert(1)">'),{code:'PARSE_ERROR'});
// The historical /pictures/ server may redirect to this exact CDN origin.
const cdn='https://pic.777743.xyz/0/101/222/11588.jpg';
assert.deepEqual(await read('<div class="divimage"><a href="'+cdn+'"><img class="imagecontent" src="'+cdn+'"></a></div>'),[cdn]);
assert.deepEqual(await read('<img data-src="'+cdn.slice(6)+'" src="loading.gif">'),[cdn]);
assert.deepEqual(await read('<!--image-->'+cdn+'<!--image-->'),[cdn]);
assert.deepEqual(await read('<div class="divimage"><script>show("'+cdn+'")</script></div>'),[cdn]);
await assert.rejects(read('<img src="https://pic.777743.xyz.invalid/0/101/222/11588.jpg">'),{code:'PARSE_ERROR'});
await assert.rejects(read('<img src="https://other.777743.xyz/0/101/222/11588.jpg">'),{code:'PARSE_ERROR'});
status=403;
await assert.rejects(read('blocked'),{code:'ACCESS_DENIED'});
console.log('Wenku8 reading checks passed');
