export default function createPlugin(host){
  const pid='697d89b181f5d59286969451';
  const endpoint='https://itunes.apple.com/lookup?id=1885855012&country=cn&entity=podcastEpisode&limit=200';
  const show={id:pid,title:'时雨集',artist:'稻边',authors:['稻边'],sourceName:'时雨集 · 稻边',
    url:'https://www.xiaoyuzhoufm.com/podcast/'+pid};
  let cached,until=0;
  async function catalog(){
    if(cached && Date.now()<until)return cached;
    const res=await host.request({url:endpoint,method:'GET'});
    if(res.status!==200)throw host.error('HTTP_ERROR','节目目录暂时无法访问，请稍后刷新');
    let rows;
    try{rows=JSON.parse(res.body).results;}catch(_){}
    if(!Array.isArray(rows))throw host.error('PARSE_ERROR','节目目录格式异常');
    const episodes=rows.filter(e=>e.kind==='podcast-episode' && e.collectionId===1885855012 &&
      e.episodeGuid && e.trackName && typeof e.episodeUrl==='string' &&
      (e.episodeUrl.startsWith('https://dts-api.xiaoyuzhoufm.com/track/'+pid+'/') ||
       e.episodeUrl.startsWith('https://media.xyzcdn.net/'+pid+'/')))
      .sort((a,b)=>Date.parse(b.releaseDate)-Date.parse(a.releaseDate));
    if(!episodes.length)throw host.error('NOT_FOUND','暂未读到《时雨集》的公开单集');
    const detail={...show,description:'一档单人播客，记录人间观察。',chapterCount:episodes.length,
      lastUpdate:episodes[0].trackName,isComplete:false};
    const cover=rows[0].artworkUrl600;
    if(cover && cover.startsWith('https://is1-ssl.mzstatic.com/'))detail.cover={url:cover};
    cached={episodes,detail};until=Date.now()+60000;
    return cached;
  }
  async function list({query='',page=1}){
    if(page!==1)return {items:[],nextPage:null};
    const q=query.trim().toLowerCase();
    const {detail,episodes}=await catalog();
    const match='时雨集 稻边 小宇宙 播客 kai shiyuji'.includes(q)||episodes.some(e=>e.trackName.toLowerCase().includes(q));
    return {items:match?[detail]:[],nextPage:null};
  }
  return {
    latest:list,search:list,
    async detail(){return (await catalog()).detail;},
    async chapters({page=1}){
      const {episodes}=await catalog();
      return {items:page===1?episodes.map(e=>({id:e.episodeGuid,title:e.trackName,artist:'稻边',playable:true,
        ...(e.trackTimeMillis>0?{durationMs:e.trackTimeMillis}:{})})):[],nextPage:null};
    },
    async resolve({chapterId}){
      const {episodes,detail}=await catalog();
      const e=episodes.find(x=>x.episodeGuid===chapterId);
      if(!e)throw host.error('NOT_FOUND','请刷新时雨集单集列表');
      return {kind:'audio',...(detail.cover?{cover:detail.cover}:{}),sources:[{
        id:'original',label:'小宇宙 · 原始音频',url:e.episodeUrl,expiresAt:null,
        mimeType:e.episodeFileExtension==='mp3'?'audio/mpeg':'audio/mp4'
      }]};
    }
  };
}
