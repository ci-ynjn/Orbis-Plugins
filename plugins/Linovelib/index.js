export default function createPlugin(host){
  const root='https://www.linovelib.com', home=root+'/';
  const sorts={lastupdate:'最近更新',monthvisit:'月榜',postdate:'新书入库'};
  const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
  const fail=(code,msg)=>{throw host.error(code,msg)};
  function valid(id){
    if(!/^[1-9]\d{0,9}$/.test(String(id)))fail('BAD_INPUT','无效的书籍或章节编号');
    return String(id);
  }
  const book=id=>root+'/novel/'+valid(id)+'.html';
  const imageOK=url=>/^https:\/\/(?:(?:www|w)\.linovelib\.com|www\.bilinovel\.net|img3\.readpai\.com)\/[^\s\\]+$/i.test(url);
  function cover(url){
    url=clean(url).replace(/^\/(?!\/)/,root+'/').replace(/^\/\//,'https://');
    return imageOK(url)&&!url.includes('book-cover-no')?{cover:{url,headers:{Referer:home}}}:{};
  }
  async function get(path,referer=home){
    const url=root+path,r=await host.request({url,headers:{Referer:referer},charset:'utf-8'});
    const html=r.body||'';
    if(r.status===429)fail('RATE_LIMITED','请稍后再试');
    if(/id=["']search-captcha|name=["']search_challenge|<title>搜索验证/.test(html))
      throw host.error('CAPTCHA_REQUIRED','请在网页输入图片验证码，同步会话后重搜。也可以输入 #书号。',{verifyUrl:url});
    if(/<title>\s*Just a moment|window\._cf_chl_opt\s*=/.test(html))
      throw host.error('CAPTCHA_REQUIRED','请在原站完成网页验证',{verifyUrl:url});
    if(r.status===403)fail('ACCESS_DENIED','哔哩轻小说拒绝访问，请检查原站');
    if(r.status===404)fail('NOT_FOUND','未找到该页面');
    if(r.status!==200)fail('HTTP_ERROR','哔哩轻小说请求失败 '+r.status);
    return {html,url:r.url||url};
  }
  async function info(id,html){
    const m={};
    for(const a of await host.html.select(html,'meta[property]'))m[a.attrs.property]=clean(a.attrs.content);
    const title=m['og:novel:book_name']||m['og:title']||clean((await host.html.first(html,'h1'))?.text);
    if(!title)fail('PARSE_ERROR','未识别到书名');
    const author=m['og:novel:author'];
    return {id,title,url:book(id),...cover(m['og:image']),...(author?{authors:[author]}:{}),
      description:(m['og:description']||'').slice(0,4500),metadata:{latestChapter:m['og:novel:latest_chapter_name']||'',lastUpdate:m['og:novel:update_time']||'',isComplete:/完结/.test(m['og:novel:status']||'')}};
  }
  async function detail({itemId}){
    const id=valid(itemId);
    return info(id,(await get('/novel/'+id+'.html')).html);
  }
  async function catalogue({query,filter,page=1}={}){
    const q=clean(query),order=filter?.sort?.[0];
    const direct=q.match(/^(?:#|https?:\/\/(?:www|w|m)\.(?:linovelib\.com|bilinovel\.(?:com|net))\/novel\/)([1-9]\d{0,9})(?:\.html|\/catalog|\/\d+(?:_\d+)?\.html)?(?:[?#].*)?$/i);
    if(direct)return {items:[await detail({itemId:direct[1]})],nextPage:null};
    const sort=Object.keys(sorts).includes(order)?order:'lastupdate';
    const path=q?'/S6/?searchkey='+encodeURIComponent(q)+(page>1?'&page='+page:''):'/top/'+sort+'/'+page+'.html';
    const {html,url}=await get(path);
    const single=url.match(/\/novel\/(\d+)\.html/);
    if(single)return {items:[await info(single[1],html)],nextPage:null};
    const found=new Map(),photos=new Map();
    let next=false;
    for(const a of await host.html.select(html,'a[href]')){
      const href=a.attrs.href||'';
      if(q?new RegExp('[?&]page='+(page+1)+'(&|$)').test(href):href.endsWith('/top/'+sort+'/'+(page+1)+'.html'))next=true;
      const id=href.match(/\/novel\/([1-9]\d*)\.html(?:[?#]|$)/)?.[1];
      if(!id)continue;
      const img=/<img\b/i.test(a.html)?(await host.html.first(a.html,'img'))?.attrs:null;
      if(img)photos.set(id,cover(img['data-original']||img['data-src']||img.src));
      const title=clean(a.text||img?.alt||a.attrs.title);
      if(title&&!found.has(id))found.set(id,{id,title,url:book(id)});
    }
    const items=Array.from(found.values(),entry=>({...entry,...photos.get(entry.id)}));
    if(!items.length&&!/没有找到|无搜索结果|没有符合|未找到|没有搜索到/.test(html))fail('PARSE_ERROR','未识别书目，可尝试搜索 #书号');
    return {items,nextPage:items.length&&next?page+1:null};
  }
  async function chapters({itemId,page=1}){
    const key=valid(itemId),{html}=await get('/novel/'+key+'/catalog',book(key));
    const items=[],seen=new Set();
    let group='';
    for(const a of await host.html.select(html,'#volume-list a[href], #volumes a[href], .chapter-li a[href]')){
      const m=a.attrs.href.match(/\/novel\/(\d+)\/(vol_)?(\d+)\.html/);
      if(!m||m[1]!==key)continue;
      const title=clean(a.text);
      if(m[2]){if(title)group=title;continue}
      if(!title||seen.has(m[3]))continue;
      seen.add(m[3]);items.push({id:m[3],title,...(group?{group}:{})});
    }
    if(!items.length)fail('PARSE_ERROR','未找到分卷目录，请检查原站');
    return {items:items.slice((page-1)*500,page*500),nextPage:items.length>page*500?page+1:null};
  }
  async function read({itemId,chapterId}){
    const key=valid(itemId),cid=valid(chapterId),base='/novel/'+key+'/'+cid;
    const original=root+base+'.html',blocks=[];
    let incomplete=false;
    for(let p=1;p<=4;p++){
      const path=base+(p>1?'_'+p:'')+'.html';
      const {html}=await get(path,root+'/novel/'+key+'/catalog');
      const part=await host.html.first(html,'#TextContent');
      if(!part)fail('PARSE_ERROR','网页未提供可读取的正文 '+original);
      const cut=/[.…。]*[（(]內[容]加載失敗|[.…。]*[（(]内容加载失败|[（(]內容載入失敗/;
      const body=part.html.split(cut)[0];
      const batch=await host.html.blocks('<div id="story">'+body+'</div>','#story',{baseUrl:root+path,referer:root+path,removeSelectors:['script','style','iframe','ins','#show-more-images']});
      for(const b of batch)if(b.type==='paragraph'||imageOK(b.resource?.url))blocks.push(b);
      if(cut.test(part.html)||part.html.includes('show-more-images')){incomplete=true;break}
      const next=html.match(/var\s+nextpage\s*=\s*["']([^"']+)/)?.[1];
      if(next!==base+'_'+(p+1)+'.html')break;
      if(p===4)incomplete=true;
    }
    if(!blocks.length)fail('ACCESS_DENIED','此章需在原站查看 '+original);
    if(incomplete){
      blocks.unshift({type:'paragraph',text:'【部分预览】网站未返回完整章节，原文地址见末尾。'});
      blocks.push({type:'paragraph',text:'请复制到浏览器阅读全文：'+original});
    }
    return {kind:'novel',blocks};
  }
  return {latest:catalogue,search:catalogue,detail,chapters,read,async filters(){return {items:{sort:{title:'榜单',default:'lastupdate',options:sorts}}}}};
}
