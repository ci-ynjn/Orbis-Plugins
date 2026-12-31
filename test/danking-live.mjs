import assert from 'node:assert/strict';
import create from '../plugins/Danking/index.js';
import {buildPackage,inspectPackage} from '../market/package.mjs';
import {validateMethods,validateResult} from '../sdk/validate.mjs';
const {manifest:m,zip}=await buildPackage('plugins/Danking');
inspectPackage(zip);
let info={isOn:'1',isReplay:'0',isPayRoom:'0',isSecret:0}, denied=false, probes=0;
const rows=['a','b','c'].map(x=>({sCdnType:x,sHlsUrl:'http://'+x+'.hls.huya.com/live',sFlvUrl:'https://'+x+'.flv.huya.com/live',sHlsAntiCode:'?fixture=ok&amp;ratio=2000&amp;a=3',sStreamName:'demo'}));
const stream={data:[{gameLiveInfo:{uid:333393123},gameStreamInfoList:rows}],vMultiStreamInfo:[{iBitRate:4000,sDisplayName:'HD'},{iBitRate:2000,sDisplayName:'SD'}]};
const plugin=create({error:(code,msg)=>Object.assign(Error(msg),{code}),request:async req=>{
 if(req.url==='https://www.huya.com/10188')return {status:200,body:'TT_ROOM_DATA='+JSON.stringify(info)+';\nTT_PROFILE_INFO={"lp":333393123,"profileRoom":10188};\nstream:'+JSON.stringify(stream)+'\n'};
 probes++;
 assert.equal(req.headers.Referer,'https://www.huya.com/10188');
 if(denied||req.url.startsWith('https://a.'))return {status:403};
 return {status:200,body:req.url.startsWith('https://b.')?'<html>error</html>':'#EXTM3U\n#EXTINF:5,\nsegment.ts'};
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
denied=true;
await assert.rejects(call('resolve','plain','hls'),{code:'ACCESS_DENIED'});
assert.ok((await call('resolve')).sources.every(s=>s.mimeType==='video/x-flv'));
info.isSecret='1';await assert.rejects(call('resolve'),{code:'ACCESS_DENIED'});
info.isReplay='1';await assert.rejects(call('resolve'),{code:'NOT_FOUND'});
console.log('DANK1NG checks OK');