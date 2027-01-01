import assert from 'node:assert/strict';
for(const [dir,hot,recent,url,latest] of [
  ['Wenku8','allvisit','lastupdate','sort=allvisit&page=2','sort=lastupdate&page=2'],
  ['LightNovel','hot','recent','home-feed-v1','home-recent-updates-feed-v1'],
  ['Linovelib','monthvisit','lastupdate','/top/monthvisit/2.html','/top/lastupdate/2.html']
]){
  let seen;
  const stop=new Error('request captured');
  const p=(await import('../plugins/'+dir+'/index.js')).default({
    request:async r=>{seen=r.url;throw stop},
    charset:{encodeComponent:async s=>s}
  });
  const {sort}= (await p.filters()).items;
  assert.equal(sort.default,hot);
  assert.equal(Object.keys(sort.options)[0],hot);
  assert.equal(sort.options[hot],'热门');
  assert.equal(sort.options[recent],'最近更新');
  for(const choice of [undefined,hot,recent,'unknown']){
    await assert.rejects(p.latest({page:2,filter:choice?{sort:[choice]}:undefined}),e=>e===stop);
    assert.ok(seen.includes(choice===recent?latest:url),seen);
  }
  await assert.rejects(p.search({page:1,query:'test'}),e=>e===stop);
  assert.match(seen,/search/i);
  console.log(dir,'OK');
}
