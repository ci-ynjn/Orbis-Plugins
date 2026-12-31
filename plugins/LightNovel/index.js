export default function createPlugin(host) {
  const site='https://www.lightnovel.fun/', api=site+'api/pc-proxy/api/';
  const feeds={recent:'最近更新',hot:'热门',lightnovel:'日轻',original:'原创',fanfic:'同人'};
  const fail=(code,message)=>{throw host.error(code,message)};
  function id(x){
    if(!/^[1-9]\d{0,17}$/.test(String(x))) fail('BAD_INPUT','书籍或章节编号无效');
    return String(x);
  }
  const clean=x=>typeof x==='string'?x.trim():'';
  const title=x=>clean(x.title)||clean(x.origin_title)||clean(x.name);
  const imageOK=url=>/^https:\/\/(?:www|api|res)\.lightnovel\.fun\/[^\s\\]+$/i.test(url);
  async function session(){
    if(!host.cookies?.get) return '';
    const jar=await host.cookies.get(site);
    let value=String(jar||'').match(/(?:^|;\s*)lk_security_key=([^;]+)/)?.[1]||'';
    try{value=decodeURIComponent(value)}catch{}
    try{const obj=JSON.parse(value);return clean(obj?.security_key||obj)}catch{return value}
  }
  async function post(path,params){
    const r=await host.request({url:api+path,method:'POST',headers:{Referer:site,'Content-Type':'application/json; charset=UTF-8',Accept:'application/json'},body:JSON.stringify(params)});
    if(r.status===429) fail('RATE_LIMITED','访问频繁，请稍后再试');
    if(/_cf_chl_opt|<title>Just a moment/i.test((r.body||'').slice(0,800)))
      throw host.error('CAPTCHA_REQUIRED','请在轻之国度完成网页验证',{verifyUrl:site});
    if(r.status===401) fail('AUTH_REQUIRED','请在来源内登录轻之国度');
    if(r.status===403) fail('ACCESS_DENIED','轻之国度拒绝访问，请检查站点或账号权限');
    if(r.status!==200) fail('HTTP_ERROR','轻之国度请求失败 '+r.status);
    let res;
    try{res=JSON.parse(r.body)}catch{fail('PARSE_ERROR','返回格式异常，请检查轻之国度网页能否打开')}
    if(Number(res?.code)!==0||!res?.data){
      if(/登录|登陆|login/i.test(res?.msg||res?.message||'')) fail('AUTH_REQUIRED','请在来源内登录轻之国度');
      fail('ACCESS_DENIED','站点未提供内容，请检查阅读权限。状态码 '+Number(res?.code));
    }
    if(params.book_id && res.data.book_id!=null && String(res.data.book_id)!==params.book_id) fail('PARSE_ERROR','书籍编号不匹配');
    return res.data;
  }
  function book(x){
    const key=id(x.book_id), author=clean(x.author_name)||clean(x.author), url=clean(x.cover_url||x.cover).replace(/^\/\//,'https://');
    if(!title(x)) fail('PARSE_ERROR','书名为空');
    return {id:key,title:title(x),url:site+'book/'+key,...(author?{authors:[author]}:{}),
      ...(imageOK(url)?{cover:{url,headers:{Referer:site}}}:{}),description:(clean(x.summary)||clean(x.summary_short)).slice(0,5000)};
  }
  const content=(action,params)=>post('new-content-read/get-'+action,params);
  async function detail({itemId}){
    const key=id(itemId);
    const d=await content('book-detail',{book_id:key,with_volumes:1,security_key:await session()});
    cached=null;
    if(Array.isArray(d.volumes)&&d.volumes.length&&d.volumes.length===Number(d.volume_count))
      cached={key,all:d.volumes};
    return book(d);
  }
  function rows(d){
    if(!Array.isArray(d.list)) fail('PARSE_ERROR','未找到列表数据');
    return d.list;
  }
  const more=(d,p)=>d.page_info?.has_next!=null?['1','true'].includes(String(d.page_info.has_next)):p<Number(d.pagination?.page_count);
  async function feed(kind,page){
    const name=kind==='recent'?'recent-updates-':kind==='hot'?'':kind+'-';
    const size=['recent','hot'].includes(kind)?24:20;
    return post('bff/home-'+name+'feed-v1',{page:page-1,pageSize:size,page_size:size,security_key:await session(),read_filter:'all',status_filter:'all',category_filter:'all'});
  }
  async function catalogue({query,filter,page=1}={}){
    const q=clean(query), pick=filter?.sort?.[0];
    const direct=q.match(/^(?:#|https:\/\/www\.lightnovel\.fun\/book\/)(\d+)(?:[/?#].*)?$/);
    if(direct)return {items:[await detail({itemId:direct[1]})],nextPage:null};
    const data=q?await post('bff/apk-search-result-v1',{q,page:page-1,pageSize:20,sort:'relevance',filters:{},scope:'',source:'',primary_tag:'',channel_code:'',work_type:'',preset:'',source_type:'',word_count_bucket:'',status_bucket:''}):await feed(Object.keys(feeds).includes(pick)?pick:'recent',page);
    const items=rows(data).filter(x=>x?.book_id&&title(x)).map(book);
    return {items,nextPage:items.length&&more(data,page)?page+1:null};
  }
  let cached;
  // One chapter page per host call. The cursor also works in a fresh VM.
  async function chapters({itemId,page=1}){
    const key=id(itemId), index=Math.floor((page-1)/1000), part=(page-1)%1000+1;
    const section=Math.floor(index/50)+1;
    const params={book_id:key,pageSize:50,page_size:50};
    let v,another;
    if(cached?.key===key && cached.all){
      v=cached.all[index];
      another=index+1<cached.all.length;
    }else{
      if(cached?.key!==key||cached.section!==section||page===1){
        const data=await content('book-volumes',{...params,page:section});
        cached={key,section,list:rows(data),more:more(data,section)};
      }
      v=cached.list[index%50];
      another=index%50+1<cached.list.length||cached.more;
    }
    if(!v)fail('NOT_FOUND','未找到该卷，请刷新目录');
    const volume_id=id(v.volume_id);
    const d=await content('volume-chapters',{...params,page:part,volume_id});
    if(d.pagination?.page!=null&&Number(d.pagination.page)!==part)fail('PARSE_ERROR','章节分页异常');
    const items=rows(d).map(x=>({id:id(x.chapter_id),title:title(x)||'章节 '+x.chapter_id,group:title(v)||'第'+(index+1)+'卷'}));
    if(!items.length)fail('NOT_FOUND','本卷暂无公开章节');
    return {items,nextPage:more(d,part)?page+1:another?(index+1)*1000+1:null};
  }
  async function read({itemId,chapterId}){
    const book_id=id(itemId),chapter_id=id(chapterId);
    const d=await content('chapter-detail',{book_id,chapter_id,security_key:await session()});
    if(String(d.chapter_id)!==chapter_id)fail('PARSE_ERROR','章节编号不匹配');
    if(Number(d.locked)===1)fail('ACCESS_DENIED','本章受限，请在轻之国度查看权限');
    const url=site+'book/'+book_id+'/chapter/'+chapter_id;
    const html=clean(d.body_snapshot?.body_html)||clean(d.body_html);
    let blocks=[];
    if(html)blocks=(await host.html.blocks('<div id="story">'+html+'</div>','#story',{baseUrl:url,referer:site,removeSelectors:['script','style','iframe']})).filter(b=>b.type==='paragraph'||imageOK(b.resource?.url));
    if(!blocks.length)blocks=(clean(d.body_snapshot?.body_text)||clean(d.body_text)).split(/\r?\n/).map(clean).filter(Boolean).map(text=>({type:'paragraph',text}));
    if(!blocks.length)fail('PARSE_ERROR','正文为空，请检查阅读权限或插图来源');
    return {kind:'novel',blocks};
  }
  return {latest:catalogue,search:catalogue,detail,chapters,read,
    async filters(){return {items:{sort:{title:'书库',default:'recent',options:feeds}}}},
    async loginUi(){return {webLoginUrl:site,captureWebCookies:true,cookieProbeUrls:[site],tips:'在首页登录后读取登录状态。公开章节可先直接阅读。'}},
    async profile(){const d=await feed('recent',1);return {loggedIn:Number(d.user_context?.logged_in)===1}}
  };
}
