export default function createPlugin(host) {
  const source=originalSource(host);
  const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu,'');
  function fields(x,key){
    return (x.infobox||[]).filter(i=>i.key===key).flatMap(i=>[i.value].flat()).map(v=>norm(v?.v||v));
  }
  function titles(title){
    const alt=title.match(/^(.{2,}?)[（(]([^()（）]+)[）)]$/);
    const names=[title];
    if(alt&&!/外传|短篇|后传|番外|第.{1,5}卷|续篇|新装|篇章|漫画|文库版|单行本|^\d+$/.test(alt[2])){
      names.push(alt[1].trim());
      if(norm(alt[2]).length>=4)names.push(alt[2].trim());
    }
    // This series has no Chinese main title in Bangumi, only alternate names.
    if(names.some(n=>norm(n)==='拼命回避团灭结局没想到却全员病娇化'))
      names.push('拼死回避全灭结局。队伍的精神出了问题。');
    return [...new Set(names)];
  }
  function match(rows,title,author){
    const names=titles(title).map(norm);
    for(const name of names){
      if(!name)continue;
      const hits=rows.filter(x=>x.type===1&&x.platform==='小说'&&
        [norm(x.name_cn),norm(x.name),...fields(x,'别名')].includes(name));
      if(!hits.length)continue;
      const byAuthor=author?hits.filter(x=>fields(x,'作者').includes(norm(author))):[];
      const pool=byAuthor.length?byAuthor:hits;
      const series=pool.filter(x=>x.series===true);
      const x=series.length===1?series[0]:pool.length===1?pool[0]:null;
      if(!x||(!byAuthor.length&&new Set(hits.flatMap(v=>fields(v,'作者'))).size>1))return null;
      if(!x.series&&/[(（]\d+[)）]|第.{1,4}卷/.test(x.name))return null;
      const r=x.rating;
      if(!(Number.isFinite(r?.score)&&r.score>0&&r.score<=10&&Number.isInteger(r.total)&&r.total>0))return null;
      return {value:r.score,scale:10,voteCount:r.total,source:'Bangumi',
        ...(Number.isInteger(r.rank)&&r.rank>0?{rank:r.rank}:{})};
    }
    return null;
  }
  let pauseUntil=0;
  async function rate(item,allow,detail=false){
    const notice=reason=>detail?{...item,description:('Bangumi · '+reason+'\n\n'+(item.description||'')).slice(0,6000)}:item;
    try{
      const key='bgm22_'+item.id, title=item.title.trim(),author=item.authors?.[0];
      if(!title||title.length>180)return item;
      let entry;
      try{entry=JSON.parse(await host.storage.get(key))}catch{}
      let rating=entry?.title===title?entry.rating:undefined;
      if(author&&entry?.author!==author)rating=undefined;
      if(rating===undefined){
        if(!allow)return item;
        if(Date.now()<pauseUntil&&!detail)return item;
        const options=titles(title);
        const fetchScore=async keyword=>{
          const res=await host.request({url:'https://api.bgm.tv/v0/search/subjects?limit=10',
            method:'POST',headers:{'User-Agent':'Personal/OrbisNovels/0.2.2','Content-Type':'application/json',Accept:'application/json'},
            body:JSON.stringify({keyword,filter:{type:[1]}})});
          if(res.status!==200)throw Error('ratings offline');
          const rows=JSON.parse(res.body).data;
          if(!Array.isArray(rows))throw Error('invalid response');
          return match(rows,title,author);
        };
        const result=(async()=>{
          const first=await fetchScore(options[options.length-1]);
          if(first||options.length<3)return first;
          return fetchScore(options[1]);
        })();
        rating=typeof host.sleep==='function'?await Promise.race([result,host.sleep(detail?6500:2600).then(()=>undefined)]):await result;
        if(rating===undefined)throw Error('timeout');
        try{await host.storage.set(key,JSON.stringify({title,author,rating}),{ttlMs:rating?21600000:900000})}catch{}
      }
      if(!rating)return notice('未匹配到评分');
      const line='★ '+rating.value.toFixed(1)+'/10 · '+rating.voteCount+' 人评分 · Bangumi'+
        (rating.voteCount<20?'（样本较少）':'');
      return {...item,rating,description:(line+(item.description?'\n\n'+item.description:'')).slice(0,6000)};
    }catch{pauseUntil=Date.now()+60000;return notice('评分查询失败')}
  }
  const list=fn=>async input=>{
    const page=await fn(input);
    const items=await Promise.all(page.items.map((v,i)=>rate(v,i<3)));
    return {...page,items};
  };
  return {...source,latest:list(source.latest),search:list(source.search),
    async detail(input){return rate(await source.detail(input),true,true)}};
}

function originalSource(host) {
  const base='https://www.wenku8.net', api=base+'/modules/article/';
  const options={lastupdate:'最近更新',allvisit:'人气排行',postdate:'新书上架',anime:'动画化',finished:'已完结'};
  const first=(html,q)=>host.html.first(html,q), select=(html,q)=>host.html.select(html,q);
  const clean=s=>(s||'').replace(/\s+/g,' ').trim();
  const book=id=>base+'/book/'+id+'.htm';
  function check(id){
    if(!/^[1-9]\d{0,8}$/.test(id)) throw host.error('BAD_INPUT','无效的文库8编号');
    return String(id);
  }
  function identify(url){
    return String(url).match(/(?:^|\/)book\/(\d+)\.html?\b|articleinfo\.php\?id=(\d+)/i)?.slice(1).find(Boolean);
  }
  function cover(src){
    const url=(src||'').replace(/^http:/,'https:').replace(/^\/\//,'https://').replace(/^\//,base+'/');
    if(/^https:\/\/(?:(?:pic|img)\.wenku8\.(?:com|net)|www\.wenku8\.net|dl\.wenku8\.com|pic\.777743\.xyz)\/[^\s\\]+$/i.test(url))
      return {cover:{url,headers:{Referer:base+'/'}}};
    return {};
  }
  const login=base+'/login.php';
  function loggedIn(html){
    return /<a\b[^>]*\bhref\s*=\s*["']?(?:https?:\/\/www\.wenku8\.net)?\/?logout\.php\b|>\s*(?:退出登录|安全退出|退出登陆|登出账号)\s*</i.test(html);
  }
  async function fetchPage(url){
    const r=await host.request({url,charset:'gbk',headers:{Referer:base+'/'}});
    const html=r.body||'', final=r.url||url;
    const part=html.slice(0,32000);
    if(r.status===429||/两次搜索的间隔|搜索间隔时间|请不要频繁搜索/.test(part))
      throw host.error('RATE_LIMITED','文库8 限制访问频率，请稍后再试');
    // A block page can itself embed Cloudflare's background JS.
    if(/data-translate=["']block_headline|<h1[^>]*>\s*Sorry, you have been blocked|<title>\s*Access denied\s*\|/i.test(part))
      throw host.error('ACCESS_DENIED','文库8 已拦截本次请求，没有可完成的验证。请用 Safari 检查文库8登录页。');
    const challenge=r.headers?.['cf-mitigated']==='challenge'||
      /window\._cf_chl_opt\s*=|<form\b[^>]*id=["']challenge-form["']|<title>\s*Just a moment[^<]*<\/title>/i.test(part);
    if(challenge){
      // Use a clean same-site entry for GBK-encoded search queries.
      const target=url.startsWith(api+'search.php?')||final===login?login:url;
      throw host.error('CAPTCHA_REQUIRED','请在文库8网页完成安全验证后重试',{verifyUrl:target});
    }
    if(r.status===403)
      throw host.error('ACCESS_DENIED','文库8 拒绝访问（403）。请先在来源内网页登录，若仍被拒绝请稍后再试。');
    const form=/<form[^>]+action=["'][^"']*login\.php[^>]*>[\s\S]{0,2000}name=["']password["']/i.test(part);
    const protectedPage=/请先登[录陆]|您还没有登[录陆]|您尚未登[录陆]|只有注册用户才能/.test(part);
    const content=/(?:class=["']ccss|id=["']content["']|\/book\/\d+\.htm|小说作者[：:])/.test(html);
    if(r.status===401||(!loggedIn(part)&&(/\/login\.php(?:\?|$)/.test(final)||(!content&&(form||protectedPage)))))
      throw host.error('AUTH_REQUIRED','请在文库8来源中网页登录后重试');
    if(r.status===404) throw host.error('NOT_FOUND','页面不存在');
    if(r.status<200||r.status>=300) throw host.error('HTTP_ERROR','文库8 请求失败 '+r.status);
    if(!html.trim()) throw host.error('PARSE_ERROR','文库8 返回了空页面，请检查网站能否打开');
    return {html,final};
  }
  async function info(id,html){
    const title=clean((await first(html,'[valign="middle"][align="center"] b'))?.text||
      (await first(html,'meta[property="og:novel:book_name"]'))?.attrs.content||
      (await first(html,'title'))?.text.split(/\s+[-_]| -/)[0]);
    if(!title) throw host.error('PARSE_ERROR','未识别到书名，请查看站点页面');
    const text=clean(html.replace(/<[^>]*>/g,' '));
    const author=text.match(/小说作者\s*[:：]\s*([^\s<>]+)/)?.[1];
    const intro=html.match(/内容简介[^<]{0,12}(?:<[^>]+>\s*){0,5}?<span\b[^>]*>([\s\S]*?)<\/span>/i);
    const description=intro?clean((await first('<div>'+intro[1]+'</div>','div'))?.text):'';
    return {id,title,url:book(id),...cover((await first(html,'img[vspace]'))?.attrs.src),
      ...(author?{authors:[author]}:{}),...(description?{description:description.slice(0,6000)}:{})};
  }
  async function detail({itemId}){
    const id=check(itemId);
    return info(id,(await fetchPage(book(id))).html);
  }
  async function catalogue(input){
    const page=input.page||1, key=clean(input.query), sort=input.filter?.sort?.[0];
    if(/^#([1-9]\d{0,8})$/.test(key)) return {items:[await detail({itemId:key.replace('#','')})],nextPage:null};
    const path=key?'search.php?searchkey='+await host.charset.encodeComponent(key,'gbk'):
      sort==='finished'?'articlelist.php?fullflag=1':'toplist.php?sort='+(Object.hasOwn(options,sort)?sort:'lastupdate');
    const {html,final}=await fetchPage(api+path+'&page='+page);
    const direct=identify(final)||html.match(/\/novel\/\d+\/(\d+)\/index\.htm/i)?.[1];
    if(direct&&(identify(final)||html.includes('小说作者'))) return {items:[await info(direct,html)],nextPage:null};
    const results=new Map(), pictures=new Map();
    for(const a of await select(html,'a[href]')){
      const id=identify(a.attrs.href);
      if(!id) continue;
      if(/<img/i.test(a.html)) pictures.set(id,(await first(a.html,'img'))?.attrs.src);
      const title=clean(a.attrs.title||a.text);
      if(!title||/^(推荐本书|我要阅读|加入书架|点击阅读|查看详情)$/.test(title)||results.has(id)) continue;
      results.set(id,{id,title,url:book(id)});
    }
    const items=Array.from(results.values(),v=>({...v,...cover(pictures.get(v.id))}));
    if(!items.length&&!/没有找到|未找到|没有符合|没有搜索到|未搜索到|没有相关|无相关|没有查到/.test(html))
      throw host.error('PARSE_ERROR','未识别到书目，请检查文库8登录状态或网页提示');
    const next=(await select(html,'a[href]')).some(a=>Number(a.attrs.href.match(/[?&]page=(\d+)/)?.[1])===page+1);
    return {items,nextPage:next&&items.length?page+1:null};
  }
  // Keep the chapter as the Referer. Only emit images from the declared origins.
  async function chapterBlocks(html,url){
    const attrs=['data-original','data-src','data-lazy-src','data-url','data-actualsrc',
      'data-echo','data-lazy','data-original-src','data-img','data-image','data-cfsrc','_src','src'];
    const opt={baseUrl:url,referer:url,imageAttrs:attrs,removeSelectors:['#contentdp','.ads','script','style']};
    const source=(await first(html,'#content'))?.html||'';
    const resources=[];
    const file=/\.(?:jpe?g|webp|png|avif|gif)(?:[?#]|$)/i;
    const gallery=/imagecontent|divimage|<img\b|<!--\s*image|\/pictures\/|pic\.777743\.xyz\//i;
    const picHost='https://pic.wenku8.com';
    // Decode URL punctuation only. Never execute page scripts or follow arbitrary hosts.
    function decode(raw){
      return String(raw||'').trim().replace(/&amp;/gi,'&')
        .replace(/&#(x[\da-f]{1,4}|\d{1,5});/gi,(s,n)=>{
          const c=n[0].toLowerCase()==='x'?parseInt(n.slice(1),16):Number(n);
          return c>=33&&c<=126?String.fromCharCode(c):s;
        }).replace(/&sol;|\\\/|\\u002f|\\x2f/gi,'/').replace(/&colon;|\\u003a|\\x3a/gi,':');
    }
    function picture(raw){
      let s=decode(raw);
      if(!s||/[\s\\<>"'{}\x00-\x1f]/.test(s)||/^(?:data|javascript|blob):/i.test(s))return;
      s=s.replace(/^(https?:\/\/[^/:]+):(?:443|80)\//i,'$1/');
      if(/^(?:(?:pic|img)\.wenku8\.(?:com|net)|pic\.777743\.xyz)\//i.test(s))s='https://'+s;
      if(/^\/?pictures\/\d+\/\d+\/\d+\//i.test(s))s=picHost+'/'+s.replace(/^\//,'');
      if(!/^(?:https?:|\/)/i.test(s)){
        if(!/^[a-z0-9_.%-][^:]*$/i.test(s)||!file.test(s))return;
        let dir=url.slice(0,url.lastIndexOf('/')+1);
        while(s.startsWith('../')){
          if(dir===base+'/')return;
          dir=dir.slice(0,dir.lastIndexOf('/',dir.length-2)+1);
          s=s.slice(3);
        }
        s=dir+s.replace(/^\.\//,'');
      }
      const v=cover(s).cover?.url;
      if(!v||/\/(?:s?loading|placeholder|blank|spacer|transparent|pixel|1x1|lazyload|nocover)\.\w+(?:[?#]|$)/i.test(v))return;
      return {type:'image',resource:{url:v,headers:{Referer:url}}};
    }
    function attr(tag,name){
      const re=new RegExp('\\s'+name+'\\s*=\\s*(?:"([^"]*)"|\\x27([^\\x27]*)\\x27|([^\\s>]+))','i');
      const m=tag.match(re);
      return m&&(m[1]||m[2]||m[3]||'');
    }
    // A thumbnail, click handler or script can contain the original's numerical path.
    // Rebuild just that path on the picture server, never forwarding tokens or scripts.
    function originals(fragment){
      const paths=decode(fragment).match(/(?:\/pictures|\/\/pic\.777743\.xyz)\/\d+\/\d+\/\d+\/[\w.-]+\.(?:jpe?g|webp|png|avif|gif)\b/gi)||[];
      return [...new Set(paths)].map(p=>picture(p.startsWith('//')?'https:'+p:picHost+p)).filter(Boolean);
    }
    function imageTag(tag){
      for(const name of attrs){
        if(name==='src'){
          const list=attr(tag,'data-srcset')||attr(tag,'srcset')||'';
          for(const item of list.split(',').reverse()){
            const candidate=picture(item.trim().split(/\s+/)[0]);
            if(candidate)return candidate;
          }
        }
        const img=picture(attr(tag,name));
        if(img)return img;
      }
      return originals(tag)[0];
    }
    const marker=img=>img?'[W8FIG'+(resources.push(img)-1)+']':'';
    if(source&&!gallery.test(source)&&!/<a\b[^>]*\.(?:jpe?g|png|webp|gif|avif)/i.test(source)&&!/divimage|imagecontent/i.test(html)){
      const text=await host.html.blocks(html,'#content',opt);
      if(text.length)return text;
    }
    const content=source.replace(/<div\b[^>]*(?:id=["']contentdp["']|class=["']ads["'])[^>]*>[\s\S]*?<\/div\s*>/gi,'');
    const scripts=/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi;
    const inline=new Set(originals(content.replace(scripts,'')).map(img=>img.resource.url));
    const stripped=content.replace(scripts,(tag,type)=>{
      if(type.toLowerCase()!=='script')return '';
      return originals(tag).filter(img=>!inline.has(img.resource.url)).map(marker).join('');
    });
    const body=stripped
      .replace(/<!--\s*image\s*-->\s*([^<]+?)\s*<!--\s*\/?image\s*-->/gi,(_,s)=>marker(picture(s)||originals(s)[0]))
      .replace(/<div\b[^>]*\bdivimage\b[^>]*>\s*<\/div\s*>/gi,tag=>{
        const title=attr(tag,'title');
        return marker((file.test(title)&&picture(title))||imageTag(tag));
      })
      .replace(/<a\b[^>]*>\s*(?:<img\b[^>]*>)?\s*<\/a\s*>/gi,all=>{
        const link=all.slice(0,all.indexOf('>')+1);
        const href=attr(link,'href');
        const full=(href&&file.test(href)&&picture(href))||originals(link)[0];
        return full?marker(full):all;
      })
      .replace(/<img\b[^>]*>/gi,tag=>marker(imageTag(tag)));
    const parsed=await host.html.blocks(source?'<div id="content">'+body+'</div>':html,'#content',opt);
    const blocks=[];
    for(const block of parsed){
      if(block.type!=='paragraph'||!resources.length||!block.text.includes('[W8FIG')){
        blocks.push(block);continue;
      }
      for(const part of block.text.split(/(\[W8FIG\d+\])/)){
        const key=part.match(/^\[W8FIG(\d+)\]$/)?.[1];
        if(resources[key])blocks.push(resources[key]);
        else if(part.trim())blocks.push({type:'paragraph',text:part.trim()});
      }
    }
    if(!blocks.some(b=>b.type==='image')){
      const seen=new Set();
      function add(img){
        if(img&&!seen.has(img.resource.url)){
          seen.add(img.resource.url);blocks.push(img);
        }
      }
      // Replacement passes run by tag type, but markers in the final HTML are in page order.
      for(const key of body.match(/\[W8FIG\d+\]/g)||[])add(resources[Number(key.slice(6,-1))]);
      if(!seen.size){
        for(const n of await select(html,'.divimage img, img.imagecontent, .divimage a, .divimage[title]')){
          const a=n.attrs||{};
          const link=a.href||a.title;
          add((file.test(link)&&picture(link))||imageTag(n.outerHtml||'')||attrs.map(k=>picture(a[k])).find(Boolean));
        }
      }
      if(!seen.size&&gallery.test(content)){
        originals(content).forEach(add);
        if(!seen.size){
          const id=url.match(/\/(\d+)\/(\d+)\.htm$/);
          const path='/'+id[1]+'/'+id[2]+'/';
          originals(html).filter(img=>img.resource.url.includes(path)).forEach(add);
        }
      }
    }
    if(!blocks.length){
      if(/请先登[录陆]|您还没有登[录陆]|只有注册用户才能/.test(html))
        throw host.error('AUTH_REQUIRED','文库8要求登录，请在来源内重新登录');
      if(gallery.test(source)){
        const tags=source.match(/<img\b[^>]*>/gi)||[];
        const hostName=decode(source).match(/\/\/([a-z0-9.-]{1,64})\//i)?.[1];
        const kind=hostName||(/<script\b/i.test(source)?'脚本':'无直链');
        const ids=url.match(/\/(\d+)\/(\d+)\.htm$/);
        throw host.error('PARSE_ERROR','插图解析失败 W8-014 · '+ids[1]+'/'+ids[2]+' · '+tags.length+' 图 · '+kind);
      }
      throw host.error('PARSE_ERROR','该章节没有返回正文或可用插图，请检查原网页');
    }
    return blocks;
  }
  const folder=id=>base+'/novel/'+Math.floor(Number(id)/1000)+'/'+id+'/';
  return {
    async loginUi(){
      return {webLoginUrl:login,webLoginDesktopUrl:base+'/',captureWebCookies:true,
        cookieProbeUrls:[base+'/',login],tips:'请在文库8登录后再返回。若登录页空白，可切换到桌面版首页，从首页登录。'};
    },
    async profile(){
      try {
        const {html}=await fetchPage(base+'/');
        return {loggedIn:loggedIn(html)};
      } catch(e) {
        if(e.code==='AUTH_REQUIRED') return {loggedIn:false};
        throw e;
      }
    },
    async filters(){return {items:{sort:{title:'分类',default:'lastupdate',options}}};},
    latest:catalogue,search:catalogue,detail,
    async chapters({itemId,page=1}){
      const id=check(itemId);
      const {html}=await fetchPage(folder(id)+'index.htm');
      const all=[],seen=new Set();
      let volume='';
      for(const cell of await select(html,'td')){
        if(/\bvcss\b/i.test(cell.attrs.class||'')){volume=clean(cell.text);continue;}
        if(!/\bccss\b/i.test(cell.attrs.class||'')) continue;
        const a=await first(cell.html,'a[href]');
        const cid=a?.attrs.href.match(/(?:^|\/)(\d+)\.htm(?:[?#]|$)/i)?.[1];
        if(!cid||seen.has(cid)||!clean(a.text)) continue;
        seen.add(cid);
        all.push({id:cid,title:clean(a.text),...(volume?{group:volume}:{})});
      }
      if(!all.length) throw host.error('PARSE_ERROR','目录为空，请确认登录状态和作品可用性');
      return {items:all.slice((page-1)*200,page*200),nextPage:all.length>page*200?page+1:null};
    },
    async read({itemId,chapterId}){
      const url=folder(check(itemId))+check(chapterId)+'.htm';
      const {html}=await fetchPage(url);
      const blocks=await chapterBlocks(html,url);
      return {kind:'novel',blocks};
    }
  };
}
