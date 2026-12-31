// Data-only RSS connector; never requests a media URL. Playback is delegated to Orbis.
export default function createPlugin(host) {
  const ORIGIN = 'https://alioss.gcores.com';
  const FEED = ORIGIN + '/feeds/apple_podcast_v1.xml';
  const COVER = ORIGIN + '/download/podcast/gadio.png?v=1';
  const CHANNEL = '机核游戏频道';
  const MAX_BYTES = 8 * 1024 * 1024, MAX_ITEMS = 10000, PAGE = 30;
  const error = () => host.error('PARSE_ERROR', '公开播客 RSS 格式不受支持或内容超限');
  function decode(s) {
    return s.replace(/&(?:#x([0-9a-fA-F]+)|#([0-9]+)|(amp|lt|gt|apos|quot));/g, (m,h,d,n) => {
      if (n) return {amp:'&',lt:'<',gt:'>',apos:"'",quot:'"'}[n];
      const cp = h ? parseInt(h,16) : Number(d);
      return cp > 0 && cp <= 0x10ffff && !(cp >= 0xd800 && cp <= 0xdfff) ? String.fromCodePoint(cp) : '\uFFFD';
    });
  }
  function plain(s) { return s.replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,1024); }
  function attrs(s) {
    const values = Object.create(null);
    const pattern = /\s+([A-Za-z_][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/y;
    let off = 0;
    while (off < s.length) {
      if (/^\s*$/.test(s.slice(off))) break;
      pattern.lastIndex=off;
      const m=pattern.exec(s); if (!m || Object.hasOwn(values,m[1])) throw error();
      values[m[1]]=decode(m[2] ?? m[3]); off=pattern.lastIndex;
    }
    return values;
  }
  function duration(s) {
    if (!/^\d{1,6}(?::\d{1,2}){0,2}$/.test(s)) return undefined;
    const secs=s.split(':').reduce((n,v) => n*60+Number(v),0);
    const ms=secs*1000;
    return Number.isSafeInteger(ms)&&ms>=0&&ms<=7*24*3600*1000 ? ms : undefined;
  }
  function row(e) {
    const title=plain(e.title || '');
    const guid=(e.guid || '').trim();
    const enc=e.enclosure || {};
    // The publisher emits HTTP enclosure links. Preserve host/path exactly;
    // HTTPS-only Orbis permission requires upgrading ONLY the scheme.
    const match = /^https?:\/\/alioss\.gcores\.com(\/uploads\/audio\/[a-zA-Z0-9._-]+\.mp3)$/.exec(enc.url || '');
    if (!title || !guid || guid.length>1024 || /[\u0000-\u001f\u007f]/.test(guid) || enc.type !== 'audio/mpeg' || !match) return null;
    return {id:guid,title,artist:plain(e.author||'')||CHANNEL, date:plain(e.pubDate||''),
      durationMs:duration((e['itunes:duration']||'').trim()), url:ORIGIN+match[1]};
  }
  function parse(xml) {
    if(typeof xml !== 'string'||xml.length>MAX_BYTES) throw error();
    // XML scanner: quoted attributes, comments, processing instructions, CDATA and text.
    // External declarations/entities are intentionally rejected; never retrieve anything.
    const token= /<!--[\s\S]*?-->|<\?[^]*?\?>|<!\[CDATA\[[\s\S]*?\]\]>|<\/[A-Za-z_][\w:.-]*\s*>|<[A-Za-z_][\w:.-]*(?:\s+[A-Za-z_][\w:.-]*\s*=\s*(?:"[^"]*"|'[^']*'))*\s*\/?>|[^<]+/gy;
    const stack=[], out=[], seen=new Set(), fields=new Set(['title','guid','author','pubDate','itunes:duration']);
    let pos=0,e=null,sawRSS=false,count=0;
    const inField=()=>e&&stack.length===4&&fields.has(stack[3]) ? stack[3] : null;
    function append(t) { const f=inField(); if(f) e[f]=((e[f]||'')+t).slice(0,4096); }
    function close(name) {
      if(stack.pop()!==name) throw error();
      if(name==='item'&&stack.length===2&&e){
        const r=row(e);e=null;
        if(r&&!seen.has(r.id)){ seen.add(r.id);out.push(r); }
      }
    }
    while(pos<xml.length){
      token.lastIndex=pos;const m=token.exec(xml);
      if(!m)throw error();
      const t=m[0];pos=token.lastIndex;
      if(t.startsWith('<!--')||t.startsWith('<?')) continue;
      if(t.startsWith('<![CDATA[')){append(t.slice(9,-3));continue;}
      if(t.startsWith('</')){close(t.slice(2,-1).trim());continue;}
      if(t.startsWith('<')){
        const tag=/^<([A-Za-z_][\w:.-]*)([\s\S]*?)(\/?)>$/.exec(t);
        if(!tag)throw error();
        const name=tag[1], self=tag[3]==='/';
        const a=attrs(tag[2]);
        if(stack.length===0){if(sawRSS||name!=='rss')throw error();sawRSS=true;}
        if(stack.length===2&&stack[0]==='rss'&&stack[1]==='channel'&&name==='item'){
          if(++count>MAX_ITEMS)throw error();e=Object.create(null);
        }
        if(e&&stack.length===3&&name==='enclosure')e.enclosure=a;
        stack.push(name);if(stack.length>64)throw error();
        if(self) close(name);
        continue;
      }
      if(!stack.length&&t.trim())throw error();
      append(decode(t));
    }
    if(stack.length||!sawRSS||!out.length)throw error();
    return out;
  }
  let cached=null, cachedAt=0, pending;
  async function catalog(){
    if(cached&&Date.now()-cachedAt<300000) return cached;
    if(!pending)pending=(async()=>{
      const r=await host.request({url:FEED,method:'GET',maxBytes:MAX_BYTES});
      if(r.status!==200)throw host.error('HTTP_ERROR','机核公开 RSS 暂不可用');
      if(r.url && !/^https:\/\/alioss\.gcores\.com\/feeds\/apple_podcast_v1\.xml(?:\?.*)?$/.test(r.url))throw error();
      cached=parse(r.body);cachedAt=Date.now();return cached;
    })().finally(()=>{pending=null;});
    return pending;
  }
  function item(r){return {id:r.id,title:r.title,url:FEED,kind:'song',artist:r.artist,authors:[r.artist],sourceName:CHANNEL,cover:{url:COVER},description:r.date,trackCount:1};}
  function page(n=1){if(!Number.isSafeInteger(n)||n<1||n>1000000)throw host.error('BAD_INPUT','页码无效');return n;}
  async function list(input={},search=false){
    const n=page(input.page),q=search?input.query??'':'';
    if(typeof q!=='string'||q.length>200)throw host.error('BAD_INPUT','搜索词无效');
    const rows=(await catalog()).filter(r=>!q.trim()||[r.title,r.artist].some(v=>v.toLowerCase().includes(q.trim().toLowerCase())));
    const start=(n-1)*PAGE;return {items:rows.slice(start,start+PAGE).map(item),nextPage:start+PAGE<rows.length?n+1:null};
  }
  async function find(id){
    if(typeof id!=='string'||!id||id.length>1024)throw host.error('BAD_INPUT','节目 ID 无效');
    const r=(await catalog()).find(r=>r.id===id);if(!r)throw host.error('NOT_FOUND','节目不在当前公开 RSS 中');return r;
  }
  return {
    latest:input=>list(input),
    search:input=>list(input,true),
    async detail({itemId}){return item(await find(itemId));},
    async chapters({itemId,page:n=1}){const r=await find(itemId);return {items:page(n)===1?[{id:r.id,title:r.title,artist:r.artist,album:CHANNEL,playable:true,...(r.durationMs===undefined?{}:{durationMs:r.durationMs}),cover:{url:COVER}}]:[],nextPage:null};},
    async resolve({itemId,chapterId}){
      if(itemId!==chapterId)throw host.error('BAD_INPUT','曲目不属于该节目');
      const r=await find(itemId);return {kind:'audio',sources:[{id:'rss',label:'机核公开 RSS',url:r.url,mimeType:'audio/mpeg',expiresAt:null}]};
    }
  };
}
