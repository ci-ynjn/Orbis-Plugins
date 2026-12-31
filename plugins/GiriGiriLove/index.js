export default function createPlugin(host) {
  const base='https://m3u8.girigirilove.com/api.php/Vod/';
  const safe=url=>/^https:\/\/[a-z0-9.-]+\.girigirilove\.com\/[^\s\\]+$/i.test(url);
  async function get(path){
    const r=await host.request({url:base+path,method:'GET'});
    if(r.status!==200) throw host.error('HTTP_ERROR','GiriGiriLove 请求失败 '+r.status);
    let d;
    try{d=JSON.parse(r.body)}catch(e){throw host.error('PARSE_ERROR','未收到有效的目录数据')}
    if(!d.info) throw host.error('NOT_FOUND','未找到对应内容');
    return d.info;
  }
  function item(d){
    const id=String(d.vod_id);
    return {id:'giri_'+id,sourceName:'GiriGiriLove',title:d.vod_name.trim(),url:base+'get_detail?vod_id='+encodeURIComponent(id),
      ...(safe(d.vod_pic)?{cover:{url:d.vod_pic}}:{})};
  }
  let last;
  async function load(itemId){
    const id=String(itemId).replace(/^giri_/,'');
    if(!/^\d+$/.test(id))throw host.error('BAD_INPUT','作品编号异常，请重新搜索');
    if(last && last.id===id && Date.now()<last.until)return last.data;
    const data=await get('get_detail?vod_id='+id);
    last={id,data,until:Date.now()+60000};
    return data;
  }
  const mime={mp4:'video/mp4',mkv:'video/x-matroska',webm:'video/webm',m3u8:'application/vnd.apple.mpegurl'};
  function language(name){
    const cn=/(?:chs|zh[-_]?cn|hans|简|簡|gb2312|^gb$)/i.test(name);
    const tw=/(?:cht|zh[-_]?(?:tw|hk)|hant|繁|big5)/i.test(name);
    return cn && tw || /[简簡]繁|繁[简簡]/.test(name)?'both':cn?'cn':tw?'tw':'other';
  }
  function episodes(d,settings){
    const names=String(d.vod_play_from||'').split('$$$');
    const preferred=settings?.line==='tw'?'tw':'cn';
    const lines=[], codes=new Map(), oldCounts=new Map(), entries=new Map();
    String(d.vod_play_url||'').split('$$$').forEach((line,i)=>{
      const code=(names[i]||'').trim().replace(/[\x00-\x1f]/g,'').slice(0,38);
      const lang=language(code), tag={cn:'简体',tw:'繁体',both:'简繁',other:''}[lang];
      const n=(codes.get(code)||0)+1;
      codes.set(code,n);
      const lineId='l'+encodeURIComponent(code)+'-'+n;
      const label=[tag,'线路'+(i+1),code].filter(Boolean).join(' · ');
      const counts=new Map();
      const rows=[];
      line.split('#').forEach((pair,j)=>{
        const k=pair.indexOf('$'),url=pair.slice(k+1).trim();
        const ext=url.split(/[?#]/)[0].match(/\.(mp4|m3u8|webm|mkv)$/i);
        if(k<0||!safe(url)||!ext)return;
        const raw=pair.slice(0,k).trim()||String(j+1);
        const num=raw.match(/^(?:第\s*|EP\s*)?0*(\d+(?:\.\d+)?)\s*(?:集|话|話)?$/i);
        const key=num?'N'+Number(num[1]):'T'+raw;
        const nth=(counts.get(key)||0)+1;
        counts.set(key,nth);
        const match=key+'|'+nth;
        const legacy=/^(chs|zh-cn|zh-hans|简体|简中|简体中文)$/i.test(code);
        const old=(oldCounts.get(raw)||0)+1;
        if(legacy)oldCounts.set(raw,old);
        const id='g'+d.vod_id+'_'+(legacy?encodeURIComponent(raw+'|'+old):lineId+'_'+encodeURIComponent(match));
        const title=/^\d+$/.test(raw)?'第'+raw+'集':raw;
        const source={id:lineId,label,line:label,url,expiresAt:null,mimeType:mime[ext[1].toLowerCase()]};
        rows.push({id,title,lineId,lineTitle:label,group:label,match,source,number:num?Number(num[1]):null});
      });
      if(rows.length)lines.push({rank:lang===preferred?0:lang==='both'?1:lang==='other'?3:2,rows});
    });
    const chapters=[];
    lines.sort((a,b)=>a.rank-b.rank);
    let max=0;
    for(const l of lines)for(const r of l.rows)if(Number.isSafeInteger(r.number))max=Math.max(max,r.number);
    const used=new Set();
    for(const l of lines)for(const row of l.rows){
      if(!entries.has(row.match)){
        let number=row.number;
        if(!Number.isSafeInteger(number)||used.has(number))number=++max;
        used.add(number);
        entries.set(row.match,{number,streams:[]});
      }
      const entry=entries.get(row.match);
      entry.streams.push(row.source);
      chapters.push({...row,entry});
    }
    return {chapters,count:entries.size};
  }
  async function search({query="",page=1}){
      const offset=(page-1)*24;
      const d=await get('get_list?vod_name='+encodeURIComponent(query.trim())+'&offset='+offset+'&limit=24');
      const rows=d.rows||[];
      return {items:rows.filter(x=>x.vod_name&&x.vod_id).map(item),nextPage:rows.length&&offset+rows.length<Number(d.total)?page+1:null};
  }
  return {search,
    async settings(){return {items:[{key:"line",title:"字幕偏好",type:"radio",role:"line",defaultValue:"cn",options:{cn:"简体优先",tw:"繁体优先"}}]};},
    async latest({page=1}){return search({query:"",page});},
    async detail({itemId}){
      const d=await load(itemId);
      const desc=String(d.vod_blurb||d.vod_content||'').replace(/<[^>]*>/g,'').trim();
      return {...item(d),authors:[],chapterCount:episodes(d).count,description:desc};
    },
    async chapters({itemId,settings}){
      const {chapters}=episodes(await load(itemId),settings);
      if(!chapters.length)throw host.error('NOT_FOUND','该作品暂无可用播放线路');
      return {items:chapters.map(({id,title,lineId,lineTitle,group,entry})=>({
        id,title,group,lineId,lineTitle,seasonId:'s1',seasonNumber:1,editionId:'full',
        episodeNumber:entry.number,playable:true
      })),nextPage:null};
    },
    async resolve({itemId,chapterId,settings}){
      const row=episodes(await load(itemId),settings).chapters.find(x=>x.id===chapterId);
      if(!row)throw host.error('NOT_FOUND','请刷新选集列表');
      const more=row.entry.streams.filter(x=>x.id!==row.lineId);
      return {kind:'video',sources:[row.source,...more].slice(0,30),subtitles:[]};
    }
  };
}
