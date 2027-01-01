import assert from 'node:assert/strict';
import fs from 'node:fs';
import {validateResult} from '../sdk/validate.mjs';
const title='魔女之旅', author='白石定规', itemId='2356';
for(const dir of ['Wenku8','LightNovel','Linovelib']){
  const create=(await import('../plugins/'+dir+'/index.js')).default;
  const manifest=JSON.parse(fs.readFileSync(new URL('../plugins/'+dir+'/manifest.json',import.meta.url)));
  for(const mode of ['rated','pending','offline','mismatch']){
    const values=new Map();
    const book={tags:mode==='rated'?['校園','校园','GA文库','恋爱']:[],book_id:itemId,title,author_name:author,summary:'简介',rating_score_10:mode==='rated'?8.8:0,rating_count:mode==='rated'?51:3,rating_displayable:mode==='rated'?1:0,rating_status:mode==='rated'?'visible':'insufficient_rating_count'};
    const detail={html:{
      select:()=>[{attrs:{property:'og:novel:author',content:author}}],
      first:(h,k)=>k==='img[vspace]'?null:{text:title}
    },cache:{get:k=>values.get(k),set:(k,v)=>values.set(k,v)},request:async req=>{
      const u=new URL(req.url);
      assert.ok(manifest.permissions.network.origins.includes(u.origin));
      if(u.host==='api.bgm.tv')return {status:200,body:'{"data":[]}'};
      if(u.host==='www.lightnovel.fun'){
        const search=u.pathname.includes('apk-search');
        if(search)assert.equal(JSON.parse(req.body).security_key,undefined);
        return {status:200,body:JSON.stringify({code:0,data:search?{list:[book]}:book})};
      }
      if(u.host==='www.bilinovel.net'){
        if(mode==='offline')throw Error('unavailable');
        return {status:200,body:'<meta property="og:novel:book_name" content="'+(mode==='mismatch'?'其他书':title)+'"><div class="score-num">9.6</div><p class="done-count"><em>8 人评分</em></p><p class="book-meta book-layout-inline">88 人收藏 / 12 次推荐</p>'};
      }
      return {status:200,body:'小说作者：'+author};
    }};
    const result=await create(detail).detail({itemId});
    validateResult('detail',result,manifest,{itemId});
    if(mode==='rated'){
      assert.equal(result.rating.value,8.8);
      assert.deepEqual(result.tags,['校园','恋爱']);
      assert.match(result.description,/标签 · 校园 \/ 恋爱/);
      assert.match(result.description,/轻之国度 8.8\/10 · 51 人评分/);
    }else {assert.match(result.description,/暂未出分/);assert.doesNotMatch(result.description,/标签 ·/);}
    if(['offline','mismatch'].includes(mode))assert.doesNotMatch(result.description,/哔哩轻小说/);
    else assert.match(result.description,/9.6\/10 · 8 人评分（样本较少）\n哔哩轻小说 · 88 人收藏 · 12 次推荐/);
  }
  console.log(dir,'multi-provider OK');
}
