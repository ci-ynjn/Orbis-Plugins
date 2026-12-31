export default function createPlugin(host) {
  const url = 'https://www.huya.com/10188';
  const item = {id:'10188', title:'DANK1NG · 虎牙直播', url};
  const headers = {Referer:url, Origin:'https://www.huya.com'};
  function parse(html, pattern) {
    const match = html.match(pattern);
    if (match) {
      try { return JSON.parse(match[1]); } catch (_) {}
    }
    throw host.error('PARSE_ERROR','虎牙页面格式已变化，请打开官方直播间查看');
  }
  async function room() {
    const r = await host.request({url,method:'GET',headers:{'Cache-Control':'no-cache'}});
    if (r.status !== 200) throw host.error('HTTP_ERROR','虎牙暂时无法访问，请稍后重试');
    const info = parse(r.body,/TT_ROOM_DATA\s*=\s*(\{[^\n]*?\})\s*;/);
    const profile = parse(r.body,/TT_PROFILE_INFO\s*=\s*(\{[^\n]*?\})\s*;/);
    if (String(profile.lp)!=='333393123' || String(profile.profileRoom)!=='10188')
      throw host.error('NOT_FOUND','房间已跳转，无法确认是 DANK1NG 本人');
    const live = info.isOn && !info.isReplay;
    const status = live ? '直播中' : info.isReplay ? '重播中，主播未开播' : '未开播';
    return {html:r.body,info,profile,live,status};
  }
  function list({query='',page=1}) {
    const q = query.trim().toLowerCase();
    return {items:page===1 && ['dank1ng','danking','蛋总','虎牙直播','10188','cs2'].some(s=>s.includes(q)) ? [item] : [],nextPage:null};
  }
  return {
    async latest(input){ return list(input); },
    async search(input){ return list(input); },
    async detail(){
      const {info,profile,status}=await room();
      const result={...item,authors:['DANK1NG'],chapterCount:1,
        description:status+' · 虎牙 10188'+(info.introduction?'\n'+info.introduction:'')+'\n只播放本人直播。开播后请重新进入直播间。'};
      if (/^https:\/\/huyaimg\.msstatic\.com\//.test(profile.avatar)) result.cover={url:profile.avatar};
      return result;
    },
    async chapters(){
      const {status}=await room();
      return {items:[{id:'live',title:'DANK1NG · '+status,live:true,playable:true}],nextPage:null};
    },
    async resolve(){
      const {html,live,status,info}=await room();
      if (!live) throw host.error('NOT_FOUND',status+'，请开播后再试');
      if (Number(info.isPayRoom)||Number(info.isSecret)) throw host.error('ACCESS_DENIED','请在虎牙官方客户端观看');
      const stream=parse(html,/\bstream\s*:\s*(\{"data"[^\n]*\})\s*[,;]?\s*(?:\n|$)/);
      const group=stream.data.find(g=>String(g.gameLiveInfo.uid)==='333393123');
      const sources=[];
      for (const kind of ['Hls','Flv']) {
        const hls=kind==='Hls';
        for (const row of (group && group.gameStreamInfoList)||[]) {
          const base=String(row['s'+kind+'Url']).replace(/^http:/,'https:');
          const name=row.sStreamName;
          const query=row['s'+kind+'AntiCode']||'';
          if (!/^https:\/\/[a-z0-9-]+\.(hls|flv)\.huya\.com\/[a-z0-9_/-]+$/i.test(base) ||
            !/^[a-z0-9_.-]+$/i.test(name||'') || /[\s#]/.test(query)) continue;
          const media=base.replace(/\/$/,'')+'/'+name+(hls?'.m3u8':'.flv')+(query?'?'+query:'');
          if (sources.length>=30 || sources.some(s=>s.url===media)) continue;
          sources.push({id:'line'+sources.length,label:kind.toUpperCase()+' · '+row.sCdnType+' '+(sources.length+1),
            url:media,headers,expiresAt:Date.now()+60000,live:true,mimeType:hls?'application/vnd.apple.mpegurl':'video/x-flv'});
        }
      }
      if (!sources.length) throw host.error('NOT_FOUND','虎牙未提供可用的直播线路，请前往官方直播间');
      return {kind:'video',live:true,sources,subtitles:[]};
    }
  };
}
