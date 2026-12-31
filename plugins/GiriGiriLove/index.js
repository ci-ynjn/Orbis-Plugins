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
    return {id:'giri_'+id,sourceName:'GiriGiriLove（仅简体）',title:d.vod_name.trim(),url:base+'get_detail?vod_id='+encodeURIComponent(id),
      ...(safe(d.vod_pic)?{cover:{url:d.vod_pic}}:{})};
  }
  let last;
  async function load(itemId){
    const id=String(itemId).replace(/^giri_/,'');
    if(!/^\d+$/.test(id))throw host.error('BAD_INPUT','作品编号异常，请从简体版重新搜索');
    if(last && last.id===id && Date.now()<last.until)return last.data;
    const data=await get('get_detail?vod_id='+id);
    last={id,data,until:Date.now()+60000};
    return data;
  }
  function episodes(d){
    const names=String(d.vod_play_from||'').split('$$$');
    const out=[];
    String(d.vod_play_url||'').split('$$$').forEach((line,i)=>{
      const code=names[i]||String(i+1);
      if(!/^(chs|zh-cn|zh-hans|简体|简中|简体中文)$/i.test(code.trim()))return; const group='简体中文';
      line.split('#').forEach((pair,j)=>{
        const k=pair.indexOf('$'),url=pair.slice(k+1).trim();
        if(k<0||!safe(url)||!/[.](mp4|m3u8|webm|mkv)([?#]|$)/i.test(url))return;
        const title=pair.slice(0,k).trim()||String(j+1);
        out.push({id:i+'-'+j,group,title,url});
      });
    });
    const entries=[], seen=new Map(), counts=new Map();
    for(const row of out){
      const key=row.group+'|'+row.title;
      const n=(counts.get(key)||0)+1;
      counts.set(key,n);
      const label=row.title+'|'+n;
      if(!seen.has(label)){
        const title=/^\d+$/.test(row.title)?'第'+row.title+'集':row.title;
        const entry={id:'g'+d.vod_id+'_'+encodeURIComponent(label),title,streams:[]};
        seen.set(label,entry);
        entries.push(entry);
      }
      seen.get(label).streams.push(row);
    }
    return entries;
  }
  async function search({query="",page=1}){
      const offset=(page-1)*24;
      const d=await get('get_list?vod_name='+encodeURIComponent(query.trim())+'&offset='+offset+'&limit=24');
      const rows=d.rows||[];
      return {items:rows.filter(x=>x.vod_name&&x.vod_id).map(item),nextPage:rows.length&&offset+rows.length<Number(d.total)?page+1:null};
  }
  return {search,async latest({page=1}){return search({query:"",page});},
    async detail({itemId}){
      const d=await load(itemId);
      const desc=String(d.vod_blurb||d.vod_content||'').replace(/<[^>]*>/g,'').trim();
      return {...item(d),authors:[],chapterCount:episodes(d).length,...(desc?{description:desc}:{})};
    },
    async chapters({itemId}){
      const list=episodes(await load(itemId));
      if(!list.length)throw host.error('NOT_FOUND','该作品暂无可用的简体字幕线路');
      return {items:list.map(({id,title},i)=>({id,title,playable:true,episodeNumber:i+1})),nextPage:null};
    },
    async resolve({itemId,chapterId}){
      const row=episodes(await load(itemId)).find(x=>x.id===chapterId);
      if(!row)throw host.error('NOT_FOUND','请刷新选集列表');
      return {kind:'video',sources:row.streams.map(row=>({id:row.id,label:row.group,url:row.url,expiresAt:null,mimeType:({mp4:'video/mp4',mkv:'video/x-matroska',webm:'video/webm',m3u8:'application/vnd.apple.mpegurl'})[row.url.split('?')[0].split('.').pop().toLowerCase()]})),subtitles:[]};
    }
  };
}
