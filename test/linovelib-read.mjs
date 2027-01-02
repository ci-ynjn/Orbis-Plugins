import assert from 'node:assert/strict';
import create from '../plugins/Linovelib/index.js';
const input={itemId:'2906',chapterId:'242199'};
const mobile='<title>插图</title><div id="acontent">简介（內容加載失敗）</div>';
const desktop='<div id="TextContent">正文</div>';
function fixture(pages){
  const urls=[];
  const p=create({
    request:async({url})=>{urls.push(url);return {status:200,url,body:pages.shift()}},
    error:(code,msg)=>Object.assign(new Error(msg),{code}),
    html:{
      first:async(h,q)=>h.includes('id="'+q.slice(1)+'"')?{html:h.match(/<div[^>]*>(.*?)<\/div>/)[1]}:null,
      blocks:async h=>[{type:'paragraph',text:h.replace(/<[^>]+>/g,'')}]
    }
  });
  return {urls,read:()=>p.read(input)};
}
for(const pages of [[mobile],['<html/>',mobile]]){
  const n=pages.length;
  const f=fixture(pages),r=await f.read();
  assert.equal(f.urls.length,n);
  if(n===2)assert.ok(f.urls[1].startsWith('https://www.bilinovel.net/'));
  assert.match(r.blocks[0].text,/部分预览/);
  assert.equal(r.blocks[1].text,'简介');
}
const f=fixture([desktop+"<script>var nextpage='/novel/2906/242199_2.html'</script>",desktop]);
assert.equal((await f.read()).blocks.length,2);
for(const [h,code] of [['<title>搜索验证</title>','CAPTCHA_REQUIRED'],['请先登录','ACCESS_DENIED']]){
  const denied=fixture([h]);
  await assert.rejects(denied.read(),{code});
  assert.equal(denied.urls.length,1);
}
await assert.rejects(fixture(['','']).read(),{code:'PARSE_ERROR'});
console.log('Linovelib chapter tests OK');
for(const id of ['TextContent','acontent']){
  const page='<script>fake</script><div id="'+id+'"><p>第一行&amp;&#x4e8c;</p><div><p>第二行</p></div><script>ignored</script><p>（內容加載失敗）</p></div><p>导航</p>';
  const p=create({request:async()=>({status:200,body:page}),html:{first:async()=>null,blocks:async()=>[]}});
  const r=await p.read(input);
  assert.deepEqual(r.blocks.slice(1,-1).map(b=>b.text),['第一行&二','第二行']);
}
// Cache-backed response is released on both success and size rejection.
for(const huge of [false,true]){
  let removed=false,reads=0;
  const page='<div id="TextContent"><p>测试</p></div>';
  const p=create({
    request:async r=>{assert.ok(r.responseCacheKey);return {status:200,body:''}},
    cache:{size:async()=>huge?1000000:Buffer.byteLength(page),
      readSlice:async()=>{reads++;return page},remove:async()=>{removed=true}},
    error:(code,msg)=>Object.assign(new Error(msg),{code})
  });
  if(huge)await assert.rejects(p.read(input),/512 KB/);
  else assert.equal((await p.read(input)).blocks[0].text,'测试');
  assert.equal(reads,huge?0:1);
  assert.ok(removed);
}
for(const [cls,size] of [['TextContent',27493],['contente',26957]]){
  const html='<div class="'+cls+'"><p>正文一</p><p>正文二</p></div><p>导航</p>';
  const result=await fixture([html.padEnd(size)]).read();
  assert.deepEqual(result.blocks.map(b=>b.text),['正文一','正文二']);
}
const wrapped='<div id="apage"><h1>序章</h1><div><p>段一</p><p>段二</p></div><div id="pinglun"><p>评论</p></div></div>';
assert.deepEqual((await fixture([wrapped]).read()).blocks.map(b=>b.text),['段一','段二']);
const gate=fixture(['<title>安全验证</title><div class="contente"><p>验证</p></div>']);
await assert.rejects(gate.read(),{code:'CAPTCHA_REQUIRED'});
assert.equal(gate.urls.length,1);
await assert.rejects(fixture(['<div id="volumes"></div>','<html><script></script></html>']).read(),/目录页.*脚本页/);
// Manual chapter checks never point to search or copy an untrusted redirect.
{
  const chapter={itemId:'5658',chapterId:'354198'};
  const url='https://www.linovelib.com/novel/5658/354198.html';
  const unknown='<html><p>未知页</p></html>';
  const gate='<form><input name="verifycode">请输入图形验证码</form>';
  const queue=[unknown,unknown,desktop,gate,gate];
  const p=create({
    html:{first:async()=>null},
    request:async()=>({status:queue.length===1?403:200,body:queue.shift(),url:'https://example.org/'}),
    error:(code,msg,opts)=>Object.assign(new Error(msg),{code,...opts})
  });
  await assert.rejects(p.read(chapter),{code:'ACCESS_DENIED',verifyUrl:url});
  assert.equal(queue.length,3);
  assert.equal((await p.read(chapter)).blocks[0].text,'正文');
  for(let i=0;i<2;i++)await assert.rejects(p.read(chapter),{code:'CAPTCHA_REQUIRED',verifyUrl:url});
  console.log('chapter verification and manual retry OK');
}
