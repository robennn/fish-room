import {setPhotoSource} from './shop-moments.js';
import {roomLight,dayPeriod} from './room-weather.js';
import {visitQueue} from './sync.js';
import {setTownSource} from './shop-town.js';
import { innerView } from './room-inner.js';
import { renderDecor } from './shop-decor.js';
import { createShop } from './shop-ui.js';
import { roomSchedule } from './room-travel.js';
import { showJourney,setScenerySource } from './shop-travel.js';
import { careValues } from './room-values.js';

const url = 'https://injmrbbwmrglqlfttxve.supabase.co', apikey = 'sb_publishable_E14d1NdLTWl9XDgv0YQwPA_4zq06mEC';
const $ = id => document.getElementById(id);
const clock = at => new Date(at + 28800000).toISOString().slice(11,16);
const live = {
  voice: ['voice','在准备语音'], chat: ['chat','在桌边想给你的回复'],
  diary: ['diary','正在写日记'], cover: ['voice','正在制作翻唱'], company: ['chat','还在桌边陪你'],
};
import {scenes,artKey,artFile} from './room-art.js';
const fields = {fullness:'饱腹度',energy:'精力',mood:'心情',hygiene:'清洁度',longing:'思念值',inspiration:'灵感'};
let rooms=null,light;
const pictures=new Map(), retry=new Map();
const fetching=new Map();
function sheetUrl(id){
  if(pictures.has(id))return Promise.resolve(pictures.get(id));
  if(!fetching.has(id))fetching.set(id,privateArt(id).then(blob=>{
    if(!session||closing)throw Error('closed');
    const src=URL.createObjectURL(blob);
    pictures.set(id,src);
    return src;
  }).finally(()=>fetching.delete(id)));
  return fetching.get(id);
}
setPhotoSource(sheetUrl);
function selectArt(next){
  light=next;
  for(const sheet of ['atlas','rooms']){
    if(sheet==='rooms'&&!(data.shop?.bond>=20))continue;
    const id=artKey(sheet,next);
    if(pictures.has(id)||fetching.has(id)||Date.now()<retry.get(id))continue;
    if(sheet==='rooms'&&!pictures.has(artKey('atlas',next)))continue;
    sheetUrl(id).then(()=>{
      if(!closing&&light===next){render();if(sheet==='atlas')void loadWardrobe();}
    }).catch(()=>{
      pictures.delete(id);retry.set(id,Date.now()+30000);
      if(!closing&&light===next)$('notice').textContent='插画加载失败，稍后自动重试。';
    });
  }
  const src=pictures.get('atlas-'+next);
  if(src&&src!==image){
    image=src;
    $('atlas').src=image;
    $('atlas').hidden=false;
  }
  rooms=pictures.get('rooms-'+next)||null;
}
let wardrobe=null,loadingWardrobe=false,retryAfter=0;
async function loadWardrobe(){
  if(closing||wardrobe||loadingWardrobe||Date.now()<retryAfter)return;
  loadingWardrobe=true;
  try{
    const bytes=atob(await api('/rest/v1/rpc/fish_wardrobe',{}));
    if(!session||closing)return;
    wardrobe=URL.createObjectURL(new Blob([Uint8Array.from(bytes,v=>v.charCodeAt(0))],{type:'image/png'}));
    render();
  }catch{retryAfter=Date.now()+60000;$('notice').textContent='试衣图暂未加载，稍后自动重试。';}
  finally{loadingWardrobe=false;}
}
let session, data, offset, image, timer, closing=false, message, lastPlan;
const bars = {};
for (const [key,label] of Object.entries(fields)) {
  const cell = document.createElement('div'), line = document.createElement('label');
  const value = document.createElement('span'), bar = document.createElement('progress');
  bar.max = 100; bar.id = 'bar-' + key; line.htmlFor = bar.id;
  line.append(label,value); cell.append(line,bar); $('stats').append(cell);
  bars[key] = {value,bar};
}
const backdrop=document.createElement('div');
backdrop.className='journey-layer'; backdrop.hidden=true; backdrop.setAttribute('role','img');
$('decor').after(backdrop);
let sceneryUrl;
const townArt=new Map();
setTownSource(id=>{
  if(!townArt.has(id))townArt.set(id,privateArt(id).then(blob=>URL.createObjectURL(blob)).catch(e=>{townArt.delete(id);throw e;}));
  return townArt.get(id);
});
async function privateArt(activity){
  artFile(activity);
  const encoded=await api('/rest/v1/rpc/fish_painting',{activity});
  if(!session||!encoded)throw Error('missing image');
  const bytes=Uint8Array.from(atob(encoded),v=>v.charCodeAt(0));
  if(String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP')
    return new Blob([bytes],{type:'image/webp'});
  if(bytes[0]!==137||String.fromCharCode(...bytes.slice(1,4))!=='PNG')throw Error('invalid image');
  return new Blob([bytes],{type:'image/png'});
}
setScenerySource(async()=>{
  sceneryUrl=URL.createObjectURL(await privateArt('travel'));
  return sceneryUrl;
});
const visit=visitQueue(syncRoom,pending=>{$('pat').disabled=pending;});
const showShop = createShop($('shop'),order=>visit(false,order),$('atlas'));
function render() {
  const at = Date.now()+offset;
  selectArt(roomLight(at,data.shop?.relationship?.weather));
  const stats = careValues({bond:data.local+data.remote,chat:data.chat,pat:data.pat,gifts:data.shop?.gifts},at);
  const life={...data.shop,pat:data.pat,chat:data.chat,bond:data.local+data.remote};
  const {routine:current,upcoming}=roomSchedule(data.shop?.journey,at,life);
  showJourney(backdrop,data.shop?.journey,at);
  const recent = data.seen > 0 && at-data.seen < 75000;
  const task = recent && live[data.live];
  const inner=innerView(life,at,task?{}:current);
  $('feeling').textContent='♡ '+inner.mood;
  $('thought').textContent=inner.thought;
  const traveling = current.id==='travel';
  const index = scenes.indexOf(task ? task[0] : current.scene);
  $('atlas').style.transform = 'translate(' + (-index%3*100/3) + '%, ' + (-Math.floor(index/3)*50) + '%)';
  showShop(data.shop,scenes[index],at,{},wardrobe,task?null:current.space,rooms,task?task[1]:current.title,current);
  renderDecor($('decor'),scenes[index],data.shop?.decor,data.shop?.garden,at,data.shop?.cat,data.shop?.relationship?.weather);
  $('clock').textContent = dayPeriod(at)+' '+clock(at);
  $('origin').textContent = traveling ? '虚拟出游' : task ? '实时活动' : current.autonomous ? '自己选的' : '小屋日常';
  $('activity').textContent = traveling ? current.title : task ? task[1] : current.title;
  $('detail').textContent = traveling ? (task ? '旅途中也在处理消息或任务。' : current.description) : task ? '等忙完了，再接着做手边的小事。' : current.description;
  $('bond').textContent = 'Lv.' + stats.level + '　亲密度 ' + stats.bond + ' / ' + stats.nextBond;
  $('status').textContent = (recent ? '电脑已连接' : '电脑暂未同步，按云端进度显示') + ' · 北京时间';
  for (const [key,{value,bar}] of Object.entries(bars)) {
    value.textContent = stats[key]; bar.value = stats[key];
  }
  const planKey=upcoming.map(item=>item.since+item.activityId).join('|');
  if (lastPlan !== planKey) {
    lastPlan = planKey;
    $('plan').replaceChildren(...upcoming.map(item=>{
      const row = document.createElement('div'), time = document.createElement('time');
      row.className = 'item'; time.textContent = clock(item.since); row.append(time,item.title); return row;
    }));
  }
  return current;
}
async function api(route, body) {
  const headers = {apikey};
  if (body) headers['Content-Type'] = 'application/json';
  if (session && !route.startsWith('/auth/')) headers.Authorization = 'Bearer ' + session.access_token;
  const res = await fetch(url+route,{headers,method:body?'POST':'GET',body:body && JSON.stringify(body),
    redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000)});
  if (!res.ok) throw new Error(route.startsWith('/auth/') ? '登录失败，请检查账号和密码或重新登录。' :
    res.status === 403 ? '当前账号没有小屋权限。' : '暂时无法同步，请检查网络或小屋配置。');
  return route.startsWith('/storage/') ? res.blob() : res.json();
}
function scheduleRefresh(){
  clearTimeout(timer);
  if(closing||!data)return;
  const r=data.shop?.relationship;
  const waiting=Object.values(r?.moments?.posts||{}).some(p=>p.comments?.some(c=>c.state==='pending'&&data.now-c.at<90000));
  timer=setTimeout(async()=>{
    if(!document.hidden)await visit();
    scheduleRefresh();
  },waiting?5000:30000);
}
async function syncRoom(pat,order) {
  if(!session||closing)return 'busy';
  try {
    if (session.expires_at * 1000 < Date.now()+60000) {
      session = await api('/auth/v1/token?grant_type=refresh_token',{refresh_token:session.refresh_token});
    }
    if(closing)return 'busy';
    data = order ? await api('/rest/v1/rpc/fish_shop',order) : await api('/rest/v1/rpc/fish_visit',{do_pat:pat});
    if(closing)return 'busy';
    offset = data.now - Date.now();
    const current=render();
    $('login').hidden = true; $('home').hidden = $('exit').hidden = false;
    $('notice').textContent = '';
    if (pat) {
      const rest = ['sleep','nap'].includes(current.id);
      $('reply').textContent = data.rewarded ? (rest ? '唔……蹭蹭你的手。' : '嘿嘿，再靠近一点。') + ' ♡ +1' + (data.bonus ? ' 贝壳 +2' : '') : '头发要揉乱啦，等一会儿再来嘛。';
      clearTimeout(message); message = setTimeout(()=>{ $('reply').textContent=''; },4000);
    }
    if(pictures.has(artKey('atlas',light)))void loadWardrobe();
    scheduleRefresh();
    if(order)return data.status;
  } catch (e) {
    if(order){
      if(data&&!closing){
        $('notice').textContent='未确认操作结果，正在重新读取小屋。';
        clearTimeout(timer);timer=setTimeout(()=>{if(!closing)void visit().finally(scheduleRefresh);},2000);
      }
      throw e;
    }
    $('notice').textContent = data && !image ? '插画暂未加载，请检查私有存储。' :
      (data ? '显示上次记录。' : '') + (e.name === 'Error' ? e.message : '网络连接中断，请稍后重试。');
  }
}
$('login').onsubmit = async event => {
  event.preventDefault();
  $('enter').disabled = true;
  $('notice').textContent = '正在开门…';
  try {
    session = await api('/auth/v1/token?grant_type=password',{email:$('email').value.trim(),password:$('password').value});
    await visit(false,document.hidden?null:{action:'arrival',item:'',expected:0});
    if (data) scheduleRefresh();
    else session = null;
  } catch { $('notice').textContent = '开门失败，请检查网络、邮箱或密码。'; }
  finally { $('password').value = ''; $('enter').disabled = false; }
};
$('pat').onclick = ()=>visit(true);
$('exit').onclick = async () => {
  closing=true;clearTimeout(timer);
  $('home').hidden = true;
  for(const art of townArt.values())art.then(url=>URL.revokeObjectURL(url)).catch(()=>{});
  townArt.clear();
  if(sceneryUrl)URL.revokeObjectURL(sceneryUrl);
  for(const src of pictures.values())if(src)URL.revokeObjectURL(src);
  pictures.clear();
  if(wardrobe)URL.revokeObjectURL(wardrobe);

  try {
    await fetch(url+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey,Authorization:'Bearer '+session.access_token},
      signal:AbortSignal.timeout(3000),redirect:'error'});
  } finally { location.reload(); }
};
document.addEventListener('visibilitychange',()=>{ if (!document.hidden && data) visit(false,{action:'arrival',item:'',expected:0}).catch(()=>visit()); });
