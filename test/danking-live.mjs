import assert from 'node:assert/strict';
import create from '../plugins/Danking/index.js';
import {buildPackage,inspectPackage} from '../market/package.mjs';
import {originMatches,validateMethods,validateResult} from '../sdk/validate.mjs';
const {manifest:m,zip}=await buildPackage('plugins/Danking');
inspectPackage(zip);
const allowed=m.permissions.network.origins;
assert.ok(originMatches(allowed,'https://node123.mobgslb.tbcache.com/live/demo.m3u8'));
assert.ok(!originMatches(allowed,'https://other.tbcache.com/live/demo.m3u8'));
assert.ok(!originMatches(allowed,'https://node123.mobgslb.tbcache.com.invalid/live/demo.m3u8'));
assert.ok(!originMatches(allowed,'http://node123.mobgslb.tbcache.com/live/demo.m3u8'));
let second403=false,redirect='',exception=false;
let info={isOn:'1',isReplay:'0',isPayRoom:'0',isSecret:0}, denied=false, probes=0;
const rows=['a','b','c'].map(x=>({sCdnType:x,sHlsUrl:'http://'+x+'.hls.huya.com/live',sFlvUrl:'https://'+x+'.flv.huya.com/live',sHlsAntiCode:'?fixture=ok&amp;ratio=2000&amp;a=3',sStreamName:'demo'}));
const stream={data:[{gameLiveInfo:{uid:333393123},gameStreamInfoList:rows}],vMultiStreamInfo:[{iBitRate:4000,sDisplayName:'HD'},{iBitRate:2000,sDisplayName:'SD'}]};
const plugin=create({error:(code,msg)=>Object.assign(Error(msg),{code}),request:async req=>{
 if(req.url==='https://www.huya.com/10188')return {status:200,body:'TT_ROOM_DATA='+JSON.stringify(info)+';\nTT_PROFILE_INFO={"lp":333393123,"profileRoom":10188};\nstream:'+JSON.stringify(stream)+'\n'};
 probes++;
 if(exception)throw Object.assign(Error('denied'),{code:'ACCESS_DENIED'});
 assert.equal(req.headers.Referer,'https://www.huya.com/10188');
 if(denied||(second403&&req.url.startsWith('https://b.'))||req.url.startsWith('https://a.'))return {status:403};
 return {status:200,url:redirect||req.url,body:req.url.startsWith('https://b.')?'<html>error</html>':'#EXTM3U\n#EXTINF:5,\nsegment.ts'};
}});
validateMethods(plugin,m);
async function call(method,chapterId='live',protocol='auto'){
 const input={itemId:'10188',chapterId,settings:{protocol}};
 const v=await plugin[method](input);
 validateResult(method,v,m,input);
 return v;
}
await call('settings');await call('detail');await call('chapters');
const v=await call('resolve');
assert.ok(v.liveDanmaku);
assert.equal(v.sources[0].url,'https://c.hls.huya.com/live/demo.m3u8?fixture=ok&ratio=2000&a=3');
assert.ok(v.sources[1].url.includes('ratio=4000&a=3'));
assert.equal(v.sources.filter(s=>s.url.includes('hls.huya.com')).length,3);
assert.ok(!(await call('resolve','plain','hls')).liveDanmaku);
const n=probes;
assert.ok((await call('resolve','plain','flv')).sources.every(s=>s.mimeType==='video/x-flv'));
assert.equal(probes,n);
redirect='https://sample.mobgslb.tbcache.com/sample.m3u8?private=value';
const d=await call('resolve','plain','hls');
assert.equal(d.sources[0].url,redirect);
assert.equal(d.sources[1].url,v.sources[0].url);
const diag=await plugin.search({query:'虎牙诊断'});
validateResult('search',diag,m,{query:'虎牙诊断'});
assert.match(diag.items[0].title,/HTTP403.*非清单.*正常/);
assert.ok(!JSON.stringify(diag).includes('private'));
redirect='https://invalid.example/bad.m3u8';
await assert.rejects(call('resolve','plain','hls'));
redirect='';exception=true;
await assert.rejects(call('resolve','plain','hls'),{code:'ACCESS_DENIED'});
exception=false;denied=true;
await assert.rejects(call('resolve','plain','hls'),{code:'ACCESS_DENIED'});
assert.ok((await call('resolve')).sources.every(s=>s.mimeType==='video/x-flv'));
info.isSecret='1';await assert.rejects(call('resolve'),{code:'ACCESS_DENIED'});
info.isReplay='1';await assert.rejects(call('resolve'),{code:'NOT_FOUND'});
console.log('DANK1NG checks OK');
let calls=0;
const offline=create({request:async()=>{calls++;throw Error('offline')}});
for(const it of [{itemId:'10188'},{itemId:'dank-plain'}]){
  const info=await offline.detail(it);
  const ch=await offline.chapters(it);
  validateResult('detail',info,m,it);
  validateResult('chapters',ch,m,it);
  assert.equal(info.chapterCount,ch.items.length);
  assert.equal(ch.items[0].id,'plain');
}
assert.equal((await offline.search({query:'仅看直播'})).items[0].id,'dank-plain');
assert.equal(calls,0);
console.log('Both menus load offline');

info.isReplay='0';info.isSecret=0;denied=false;second403=true;
const all=await plugin.latest({page:1});
validateResult('latest',all,m,{page:1});
assert.equal(new Set([...all.items,diag.items[0]].map(x=>x.url)).size,3);
const quick=(await plugin.search({query:'直达直播'})).items[0];
for(const row of [...all.items,diag.items[0]]){
 const input={itemId:row.id,page:1};
 const detail=await plugin.detail(input),ch=await plugin.chapters(input);
 validateResult('detail',detail,m,input);validateResult('chapters',ch,m,input);
 assert.equal(detail.id,row.id);assert.equal(ch.items.length,row.chapterCount);
 assert.ok(ch.items.every(c=>c.live&&c.group&&c.lineId));
 assert.equal((await plugin.chapters({...input,page:2})).items.length,0);
}
assert.match((await plugin.search({query:'虎牙诊断'})).items[0].title,/HTTP403\/HTTP403\/正常/);
const req={itemId:quick.id,chapterId:'plain',settings:{protocol:'flv'},shareUrl:'https://www.huya.com/10188'};
for(const method of ['resolve','resolveShareUrl']){
 const out=await plugin[method](req);validateResult(method,out,m,req);
 assert.equal(out.sources.length,1);assert.equal(out.sources[0].url,v.sources[0].url);
 assert.ok(!out.liveDanmaku);
}
await assert.rejects(plugin.resolveShareUrl({url:'https://www.huya.com/101881'}));
denied=true;await assert.rejects(plugin.resolve(req),{code:'ACCESS_DENIED'});
console.log('403/403/HLS, grouped catalog, direct and share OK');
