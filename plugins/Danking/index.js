export default function createPlugin(host) {
  const url = 'https://www.huya.com/10188';
  const item = {id:'huya_10188_tv', title:'DANK1NG · 直播间', url:url+'?view=tv',sourceName:'虎牙直播',chapterCount:2};
  const quick={...item,id:'huya_10188_hls',title:'DANK1NG · 直达直播',url:url+'?view=hls',chapterCount:1};
  const diagnostic={...item,id:'huya_10188_status',url:url+'?view=status'};
  function single(id){return id===plain.id||id===quick.id}
  const section={group:'虎牙直播',lineId:'huya',lineTitle:'虎牙直播',seasonId:'s1',seasonTitle:'直播间',seasonNumber:1,editionId:'full',live:true,playable:true};
  const plain={...item,id:'dank-plain',url:url+'?view=plain',chapterCount:1,title:'DANK1NG · 仅看直播'};
  const entries=[
    {...section,id:'plain',title:'仅看直播',episodeNumber:1,playable:true},
    {...section,id:'live',title:'弹幕版',episodeNumber:2,playable:true}
  ];
  const agent='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
  const headers = {Referer:url, Origin:'https://www.huya.com','User-Agent':agent};
  const flag=x=>!!x&&!/^(0|false|no)$/i.test(String(x).trim());
  async function checkPlaylist(b){
    try{
      const res=await host.request({method:'GET',url:b.url,headers,maxBytes:262144});
      if(res.status!==200&&res.status!==206)return 'HTTP'+res.status;
      if(!/^\s*#EXTM3U\b/.test(res.body||''))return '非清单';
      const end=res.url||b.url;
      if(!/^https:\/\/(?:[a-z0-9-]+\.hls\.huya\.com|[a-z0-9-]+\.mobgslb\.tbcache\.com)\/[^\s\\#]+$/i.test(end))return '跳转域名异常';
      if(end!==b.url)b.final=end;
      return '正常';
    }catch(e){
      return e?.code==='ACCESS_DENIED'?'拒绝':e?.code==='AUTH_REQUIRED'?'需授权':'请求异常';
    }
  }
  // Anonymous subscription to live:333393123 and chat:333393123.
  const chat = {
    mode:'websocket',url:'wss://cdnws.api.huya.com/',usePluginParser:true,
    initMessages:[{encoding:'hex',data:'00101d000025090002060e6c6976653a333333333933313233060e636861743a3333333339333132331600'}],
    heartbeat:{encoding:'hex',data:'00141d000c',intervalMs:30000}
  };
  function unpack(frame) {
    if(typeof frame!=='string' || frame.length>262144) throw Error();
    let s=frame.replace(/^(base64|hex):/i,'');
    if(/^[0-9a-f]+$/i.test(s) && s.length%2===0)
      return s.match(/../g).map(x=>parseInt(x,16));
    if(s.charCodeAt(0)===0) return s.split('').map(x=>x.charCodeAt(0));
    const abc='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    const out=[]; let carry=0,bits=0;
    for(const ch of s.replace(/=+$/,'')){
      const n=abc.indexOf(ch); if(n<0) throw Error();
      carry=(carry<<6)|n; bits+=6;
      if(bits>=8){bits-=8;out.push((carry>>bits)&255);}
    }
    return out;
  }
  // Bounded Tars decoder. Byte strings stay opaque until chat text is needed.
  function fields(a){
    let p=0,budget=4096;
    function take(n){
      if(!Number.isSafeInteger(n)||n<0||n>a.length-p)throw Error();
      p+=n;return a.slice(p-n,p);
    }
    function num(n){return take(n).reduce((x,y)=>x*256+y,0);}
    function read(depth){
      if(depth>14 || --budget<0)throw Error();
      const h=num(1),t=h&15,k=(h>>4)===15?num(1):h>>4;
      const next=()=>read(depth+1)[1];
      let v;
      if(t<=3)v=num(1<<t);
      else if(t<=5)take(t===4?4:8);
      else if(t<=7)v=take(num(t===6?1:4));
      else if(t===8||t===9){
        const n=next();if(!Number.isInteger(n)||n>1024)throw Error();
        v=[];for(let j=0;j<n;j++){if(t===8)next();v.push(next());}
      }else if(t===10)v=obj(depth+1);
      else if(t===11)return [-1,null];
      else if(t===12)v=0;
      else if(t===13){if(num(1)!==0)throw Error();v=take(next());}
      else throw Error();
      return [k,v];
    }
    function obj(depth){
      const o={};
      while(p<a.length){const [k,v]=read(depth);if(k<0)break;o[k]=v;}
      return o;
    }
    return obj(0);
  }
  function decodeText(bytes){
    if(!Array.isArray(bytes)||bytes.length>4096)return '';
    return decodeURIComponent(bytes.map(b=>'%'+('0'+b.toString(16)).slice(-2)).join('')).trim();
  }
  async function parseLiveDanmaku({frames}){
    const comments=[],seen=new Set();
    for(const frame of frames.slice(0,256)){
      try{
        const packet=fields(unpack(frame));
        if(packet[0]!==7 && packet[0]!==22)continue;
        const push=fields(packet[1]);
        const messages=packet[0]===7?[[push[1],push[2]]]:push[1];
        for(const [uri,body] of messages.map(m=>[m[0],m[1]])){
          if(uri!==1400)continue;
          const notice=fields(body);
          const text=decodeText(notice[3]).slice(0,500);
          if(!text||seen.has(text))continue;
          seen.add(text);
          const sender=decodeText((notice[0]||{})[2]).slice(0,60);
          comments.push(sender?{text,sender}:{text});
          if(comments.length===100)return {comments};
        }
      }catch(_){ /* Ignore malformed or unsupported frames. */ }
    }
    return {comments};
  }
  function parse(html, pattern) {
    const match = html.match(pattern);
    if (match) {
      try { return JSON.parse(match[1]); } catch (_) {}
    }
    throw host.error('PARSE_ERROR','虎牙页面格式已变化，请打开官方直播间查看');
  }
  async function room() {
    // The TT_ROOM_DATA and TT_PROFILE_INFO fields are part of the desktop page.
    const options={method:'GET',headers:{
      'User-Agent':agent,
      Accept:'text/html,application/xhtml+xml'
    }};
    let r=await host.request({...options,url});
    if (r.status===200 && !/TT_ROOM_DATA\s*=/.test(r.body)){
      r=await host.request({...options,url:'https://www.huya.com/dank1ng'});
    }
    if (r.status !== 200) throw host.error('HTTP_ERROR','虎牙暂时无法访问，请稍后重试');
    const info = parse(r.body,/TT_ROOM_DATA\s*=\s*(\{[^\n]*?\})\s*;/);
    const profile = parse(r.body,/TT_PROFILE_INFO\s*=\s*(\{[^\n]*?\})\s*;/);
    if (String(profile.lp)!=='333393123' || String(profile.profileRoom)!=='10188')
      throw host.error('NOT_FOUND','房间已跳转，无法确认是 DANK1NG 本人');
    const live = flag(info.isOn) && !flag(info.isReplay);
    const status = live ? '直播中' : flag(info.isReplay) ? '重播中，主播未开播' : '未开播';
    return {html:r.body,info,profile,live,status};
  }
  async function inspect(data,settings){
      const {html,live,status,info}=data;
      if (!live) throw host.error('NOT_FOUND',status+'，请开播后再试');
      if (flag(info.isPayRoom)||flag(info.isSecret)) throw host.error('ACCESS_DENIED','请在虎牙官方客户端观看');
      const stream=parse(html,/\bstream\s*:\s*(\{"data"[^\n]*\})\s*[,;]?\s*(?:\n|$)/);
      const group=stream.data.find(g=>String(g.gameLiveInfo.uid)==='333393123');
      const bases=[];
      for (const kind of ['Hls','Flv']) {
        const hls=kind==='Hls';
        for (const row of (group && group.gameStreamInfoList)||[]) {
          const base=String(row['s'+kind+'Url']).replace(/^http:/,'https:');
          const name=row.sStreamName;
          const query=String(row['s'+kind+'AntiCode']||'').replace(/^\?/,'').replace(/&amp;/gi,'&');
          if (!/^https:\/\/[a-z0-9-]+\.(hls|flv)\.huya\.com\/[a-z0-9_/-]+$/i.test(base) ||
            !/^[a-z0-9_.-]+$/i.test(name||'') || /[\s#]/.test(query)) continue;
          const media=base.replace(/\/$/,'')+'/'+name+(hls?'.m3u8':'.flv')+(query?'?'+query:'');
          if(!bases.some(b=>b.url===media))bases.push({url:media,hls,line:kind.toUpperCase()+' · '+String(row.sCdnType).slice(0,30)});
        }
      }
      const rates=[];
      for(const r of Array.isArray(stream.vMultiStreamInfo)?stream.vMultiStreamInfo:[]){
        if(!r)continue;
        const rate=Number(r.iBitRate),quality=String(r.sDisplayName||'').trim().slice(0,36);
        if(!quality||!Number.isSafeInteger(rate)||rate<0||rate>100000||rates.some(q=>q.rate===rate))continue;
        rates.push({rate,quality});
      }
      if(!rates.some(q=>q.rate===0))rates.push({rate:0,quality:'默认'});
      const protocol=settings?.protocol||'auto';
      const hs=bases.filter(b=>b.hls).slice(0,3);
      const fs=bases.filter(b=>!b.hls).slice(0,2);
      const results=protocol==='flv'?[]:await Promise.all(hs.map(checkPlaylist));
      return {hs,fs,results,rates,protocol};
  }
  async function diagnosis(){
    try{
      const data=await room();
      if(!data.live)return data.status;
      if(flag(data.info.isPayRoom)||flag(data.info.isSecret))return '房间有观看限制，请用官方入口';
      const {hs,fs,results}=await inspect(data,{protocol:'hls'});
      return '直播中 · HLS '+(hs.map((b,i)=>results[i]+(b.final?'(跳转)':'')).join('/')||'无')+' · FLV '+fs.length+'条未测';
    }catch(e){
      return '房间检查失败 · '+(['NOT_FOUND','PARSE_ERROR','ACCESS_DENIED','HTTP_ERROR'].includes(e?.code)?e.code:'请求异常');
    }
  }
  function list({query='',page=1}) {
    const q = String(query||'').trim().toLowerCase();
    page=Number(page||1);
    if(q==='直达直播')return {items:page===1?[quick]:[],nextPage:null};
    if(q==='仅看直播'||q==='纯净版')return {items:page===1?[plain]:[],nextPage:null};
    return {items:page===1 && ['dank1ng','danking','蛋总','虎牙直播','10188','cs2'].some(s=>s.includes(q)) ? [quick,item] : [],nextPage:null};
  }
  return {
    parseLiveDanmaku,
    async settings(){
      return {items:[{key:'protocol',title:'直播线路',type:'radio',role:'line',defaultValue:'auto',
        options:{auto:'自动（优先检测 HLS）',hls:'仅 HLS',flv:'仅 FLV（需播放器支持）'}}]};
    },
    async latest(input){ return list(input); },
    async search(input){
      if(['虎牙诊断','直播诊断'].includes(String(input.query||'').trim())&&Number(input.page||1)===1)
        return {items:[{...diagnostic,title:'DANK1NG · '+await diagnosis()}],nextPage:null};
      return list(input);
    },
    async detail({itemId}={}){
      const row=[item,plain,quick,diagnostic].find(x=>x.id===itemId)||{...item,id:itemId||item.id,url};
      return {...row,authors:['DANK1NG'],
        description:'虎牙 10188 · 点击后检查开播状态和观看权限。搜索「虎牙诊断」查看直播清单状态。'};
    },
    async chapters({itemId,page=1}={}){
      const items=single(itemId)?entries.slice(0,1):entries;
      return {items:Number(page||1)===1?items:[],nextPage:null};
    },
    async resolveShareUrl({shareUrl,url:link}){
      if(!/^https:\/\/(?:(?:www|m)\.)?huya\.com\/10188\/?(?:[?#].*)?$/i.test(String(shareUrl||link||'')))
        throw host.error('BAD_INPUT','仅支持虎牙 10188 直播间');
      return resolve({itemId:quick.id,chapterId:'plain'});
    },
    resolve
  };
  async function resolve({itemId,chapterId,settings}){
      const direct=itemId===quick.id;
      if(direct)settings={protocol:'hls'};
      if(!entries.some(e=>e.id===chapterId)||(single(itemId)&&chapterId!=='plain'))
        throw host.error('BAD_INPUT','请返回直播间重新选择入口');
      const {hs,fs,results,rates,protocol}=await inspect(await room(),settings);
      const checked=hs.filter((b,i)=>results[i]==='正常');
      const unknown=hs.filter((b,i)=>results[i]==='请求异常');
      const lines=direct?checked.slice(0,1):protocol==='flv'?fs:protocol==='hls'?[...checked,...unknown]:
        checked.length?checked:[...fs,...unknown];
      if(!lines.length&&results.some(v=>['HTTP401','HTTP403','拒绝','需授权'].includes(v)))
        throw host.error('ACCESS_DENIED','虎牙拒绝了直播清单请求，请在官方直播间观看');
      if(!lines.length&&results.length)
        throw host.error('HTTP_ERROR','未获取到有效的 HLS 直播清单，请稍后重试');
      const sources=[];
      // Preserve the complete upstream URL first, including any existing ratio.
      const limit=Math.floor((30-checked.filter(b=>b.final).length)/Math.max(1,lines.length));
      for(const [i,b] of lines.entries()){
        const existing=b.url.match(/[?&]ratio=(\d+)(?:&|$)/);
        const rate=existing?Number(existing[1]):0;
        const defaults=rates.find(q=>q.rate===rate);
        if(b.final&&!direct){
          const quality=defaults?.quality||'默认';
          sources.push({id:'final'+i,line:b.line+' · 直达',quality,label:quality+' · '+b.line+' · 直达',
            url:b.final,headers,expiresAt:Date.now()+60000,live:true,mimeType:'application/vnd.apple.mpegurl'});
        }
        const choices=[{rate,quality:defaults?.quality||'默认'},...rates.filter(q=>q.rate!==rate)].slice(0,limit);
        for(const [j,q] of choices.entries()){
          if(direct&&j>0)break;
          const link=j===0?(direct&&b.final||b.url):existing?
            b.url.replace(/([?&]ratio=)\d+(?=&|$)/,(_,prefix)=>prefix+q.rate):
            b.url+(b.url.includes('?')?'&':'?')+'ratio='+q.rate;
          sources.push({id:'l'+i+'r'+q.rate,line:b.line,quality:q.quality,
            label:q.quality+' · '+b.line,url:link,headers,expiresAt:Date.now()+60000,live:true,
            mimeType:b.hls?'application/vnd.apple.mpegurl':'video/x-flv'});
        }
      }
      if (!sources.length) throw host.error('NOT_FOUND','虎牙未提供可用的直播线路，请前往官方直播间');
      return {kind:'video',live:true,sources,subtitles:[],...(chapterId==="plain"?{}:{liveDanmaku:chat})};
  }
}
