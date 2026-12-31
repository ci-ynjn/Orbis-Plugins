import assert from 'node:assert/strict';
import createPlugin from '../plugins/GiriGiriLove/index.js';
import {validateMethods,validateManifest,validateResult} from '../sdk/validate.mjs';
import {readFileSync} from 'node:fs';
const m=JSON.parse(readFileSync(new URL('../plugins/GiriGiriLove/manifest.json',import.meta.url)));
validateManifest(m);
const u='https://m3u8.girigirilove.com/';
const info={vod_id:7,vod_name:'Test',vod_play_from:'cht$$$chs$$$chs$$$备用$$$繁體中文',
vod_play_url:['第01話$'+u+'tw.m3u8?key=2#3$'+u+'3.m3u8','1$'+u+'cn.mp4#2$'+u+'2.mp4','01$'+u+'a.MP4','1$'+u+'alt.webm#2$https://example.org/bad.mp4','1$'+u+'b.mkv'].join('$$$')};
const plugin=createPlugin({request:async()=>({status:200,body:JSON.stringify({info})}),error:(code,msg)=>Error(msg)});
validateMethods(plugin,m);
async function call(method,input={}){
  const result=await plugin[method]({itemId:'giri_7',...input});
  validateResult(method,result,m,{itemId:"giri_7",...input});
  return result;
}
await call('settings');
const detail=await call('detail');
assert.equal(detail.chapterCount,3);
assert.equal(detail.sourceName,'GiriGiriLove');
const {items}=await call('chapters');
assert.equal(items.length,7);
assert.equal(new Set(items.map(i=>i.id)).size,7);
assert.equal(items[0].id,'g7_1%7C1');
assert.match(items[0].lineTitle,/简体/);
const tw=await call('chapters',{settings:{line:'tw'}});
assert.match(tw.items[0].lineTitle,/繁体/);
for(const item of items){
 const {sources}=await call('resolve',{chapterId:item.id});
 assert.equal(sources[0].label,item.lineTitle);
 assert.equal(sources.length,item.episodeNumber===1?5:1);
 assert.equal(new Set(sources.map(s=>s.label)).size,sources.length);
}
assert.equal((await call('resolve',{chapterId:tw.items[0].id})).sources[0].url,u+'tw.m3u8?key=2');
console.log('OK');
