import assert from 'node:assert/strict';
import fs from 'node:fs';
import create from '../plugins/Linovelib/index.js';
import {validateResult,validateMethods} from '../sdk/validate.mjs';
const manifest=JSON.parse(fs.readFileSync(new URL('../plugins/Linovelib/manifest.json',import.meta.url)));
for(const q of ['魔法','明明就是']){
  let calls=0,challenge=true;
  const body=process.env.FIXTURES?fs.readFileSync(process.env.FIXTURES+'/'+q,'utf8'):'<title>搜索验证</title>';
  const host={cache:new Map(),error:(code,msg,meta)=>Object.assign(new Error(msg),{code,...meta}),
    html:{select:async()=>[{attrs:{href:'/novel/12.html'},text:q,html:q}]},
    request:async({url})=>{
      if(url.includes('bgm.tv'))return {status:200,body:'{"data":[]}'};
      calls++;
      return {url,status:200,body:challenge?body:'<a href="/novel/12.html">'+q+'</a>'};
    }};
  const p=create(host);
  validateMethods(p,manifest);
  const url='https://www.linovelib.com/S6/?searchkey='+encodeURIComponent(q);
  await assert.rejects(p.search({query:q}),e=>e.code==='CAPTCHA_REQUIRED'&&e.verifyUrl===url);
  const ui=await create(host).loginUi();
  validateResult('loginUi',ui,manifest);
  assert.equal(ui.webLoginUrl,url);
  assert.equal(ui.captureWebCookies,true);
  assert.equal((await p.profile()).loggedIn,false);
  challenge=false;
  const state=await p.profile();
  validateResult('profile',state,manifest);
  assert.ok(state.loggedIn);
  assert.equal((await p.search({query:q})).items[0].id,'12');
  await p.search({query:q});
  assert.equal(calls,4);
  console.log(q,'OK');
}
