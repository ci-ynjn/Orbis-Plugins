import assert from 'node:assert/strict';
for(const dir of ['Wenku8','LightNovel','Linovelib']){
  const wen=dir==='Wenku8',lk=dir==='LightNovel';
  const books=['恋爱','后宫','青春'].map((t,i)=>({book_id:i+1,title:'test'+i,tags:['校园',t]}));
  const html=books.map(({book_id:id,title,tags})=>'<a href="'+(wen?'/book/'+id+'.htm':'/novel/'+id+'.html')+'">'+title+'</a><a href="'+(wen?'tags.php?t=x':'/wenku/lastupdate_64_0_0_0_0_0_0_1_0.html')+'">'+tags[1]+'</a>').join('');
  let seen;
  const p=(await import('../plugins/'+dir+'/index.js')).default({
    error:(code,msg)=>new Error(code+' '+msg),
    charset:{encodeComponent:async s=>s},
    html:{select:async h=>Array.from(h.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g),([html,href,text])=>({html,attrs:{href},text}))},
    request:async r=>{
      if(r.url.includes('bgm.tv'))return {status:200,body:'{"data":[]}'};
      seen=r;
      return {status:200,url:r.url,body:lk?JSON.stringify({code:0,data:{list:books}}):html};
    }
  });
  assert.ok((await p.filters()).items.genre.options['校园']);
  const ids=r=>r.items.map(x=>x.id);
  assert.deepEqual(ids(await p.search({query:'#校園 #戀愛 -后宫'})),['1']);
  if(lk)assert.equal(JSON.parse(seen.body).primary_tag,'校园');
  else assert.ok(seen.url.includes(wen?'tags.php?t=校园':'monthvisit_63_'),seen.url);
  assert.deepEqual(ids(await p.latest({filter:{genre:['校园'],omit:['后宫']}})),['1','3']);
  assert.deepEqual(ids(await p.latest({filter:{genre:['校园'],also:['青春']}})),['3']);
  await assert.rejects(p.search({query:'#校园 -校园'}),/同一标签/);
  console.log(dir,'tags OK');
}

