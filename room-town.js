import {errand} from './room-personal.js';
import {roomSchedule,routes} from './room-travel.js';
import {residentReply} from './room-residents.js';
import {spaces} from './room-spaces.js';

export const places=[
  ['旧时光书店',9,20,'窗边有一把旧藤椅，坐下就能翻到书里的夏天。','reading','翻看插画集'],
  ['中央公园',6,21,'喷泉边那排长椅，正好能看见白帆驶出港口。','chat','沿着喷泉散步'],
  ['小满花店',8,18,'门前的铁皮桶里，总有几枝刚剪下来的鲜花。','tea','挑选花种'],
  ['麦香面包店',7,18,'每天第一炉面包出炉时，半条街都是黄油香。','tea','尝一块新烤的点心'],
  ['她的小屋',0,24,'沿着花篱走到红屋顶下，就到家啦。','rest','在家休息'],
  ['潮汐咖啡馆',8,21,'海风掀起遮阳篷的一角，靠街的桌子上放着今日菜单。','tea','看看店里的客人'],
  ['青蓝画材店',10,19,'一排排颜料从浅到深，像把整片海装进了小管子。','diary','试一试新画笔'],
  ['海风商业街',9,21,'小旗子一路挂到码头，橱窗里摆着当季的新奇小物。','chat','沿街逛橱窗'],
  ['栗子宠物店',9,19,'门铃一响，猫窝里就会探出一对毛茸茸的耳朵。','reading','陪橘猫玩毛线球']
].map(([name,open,close,detail,scene,action],id)=>({id,name,open,close,detail,scene,action}));
export function business(place,at){
  const hour=new Date(at+28800000).getUTCHours();
  const open=hour>=place.open&&hour<place.close;
  const clock=h=>String(h).padStart(2,'0')+':00';
  return {open,label:place.id===4?'随时回家':(open?(place.id===1?'开放中':'营业中'):'已关闭')+' · '+clock(place.open)+'–'+clock(place.close)};
}
export function whereabouts(shop,at,s=roomSchedule(shop.journey,at,shop).routine){
  if(s.id==='town'){const id=currentVisit(shop,at).place;return {id,name:places[id].name};}
  if(s.id==='travel')return {id:null,name:routes[s.activityId].name,tab:'travel'};
  if(s.activityId==='lane-walk')return {id:null,name:'小屋附近的小巷'};
  if(s.id==='accompany'&&shop.relationship?.company?.run?.mode==='walk')return {id:null,name:'一起散步中',tab:'company'};
  return {id:4,name:spaces.find(p=>p.id===s.space)?.name||places[4].name};
}

import {climateAt,clockAt} from './room-weather.js';
import {careValues} from './room-values.js';
import {growth} from './room-growth.js';

export const townDay=t=>Math.floor((t+28800000)/86400000);
export function currentVisit(shop,at){
  const v=shop?.relationship?.town?.history?.at(-1);
  return v?.at<=at&&at<v.back?v:null;
}
export function townSlot(shop,at){
  const v=currentVisit(shop,at);
  if(!v)return null;
  const p=places[v.place];
  return {id:'town',activityId:'town-'+p.id,kind:'virtual',scene:p.scene,since:v.at,until:v.back,
    title:p.name+' · '+(v.mode==='gift'?'帮你挑礼物':v.mode==='pair'?'和你一起逛逛':p.action),
    description:p.detail+' 预计 '+clockAt(v.back)+' 回家。',pause:'停下脚步，看看你发来的消息。'};
}
export function available(shop,at,p){
  const r=shop.relationship||{},sky=climateAt(at,r.weather),m=Math.floor((at+28800000)%86400000/60000);
  if(currentVisit(shop,at)||shop.journey?.trip?.back>at||r.company?.run?.due>at)return '已有安排';
  if((r.town?.history||[]).filter(v=>v.day===townDay(at)).length>=2)return '今天已出门两次';
  const work=r.stories?.days?.[townDay(at)]?.work;
  if(!(m>=600&&m<640||m>=930&&m<1000)||m<work+30&&m+21>work)return '等下个空档';
  if(!sky.observation||/雷|雹|暴|雪|沙|雾|霾/.test(sky.label)||([1,7].includes(p)&&sky.indoors))return '天气不适合';
  return '';
}
export function nextOuting(shop,at){
  const r=shop?.relationship;
  if(!r||r.town?.paused||available(shop,at,0))return null;
  const d=townDay(at),m=Math.floor((at+28800000)%86400000/60000);
  const last=r.town?.history?.at(-1);
  if(last?.day===d&&Math.floor((last.at+28800000)%86400000/60000)>=(m<720?600:930))return null;
  const stats=careValues(shop,at);
  if(stats.energy<45||stats.mood<35)return null;
  const wish=errand(shop,at);
  if(wish&&wish.place!==last?.place&&!available(shop,at,wish.place)&&
    (m>=720||d%2===0))return wish.place;
  const favorite=({make:6,explore:7,care:2,quiet:0,taste:3,ritual:5})[growth(shop,at).top?.id]??[6,0,5,3][shop.studio?.favorite];
  const pool=[0,1,2,3,5,6,7,8,favorite,stats.mood>75?8:0,shop.studio?.wallet>=4?3:1]
    .filter(id=>id!=null&&id!==last?.place&&!available(shop,at,id));
  return pool[(d*5+(m<720?0:3))%pool.length]??null;
}
export const townErrors={town_time:'出发时间是 10:00–10:39 或 15:30–16:39，做故事时会错开。',town_busy:'已经有安排啦。',town_limit:'今天已经出门两次啦。',town_weather:'天气暂时不适合出门。',town_home:'已经回到小屋啦。'};
export function visitText(v){
  return (v.mode==='pair'?'一起逛':v.mode==='gift'?'帮你挑礼物 · ':'去了')+places[v.place].name+
    (v.cost?'，她花了 1 枚贝壳买'+({0:'小镇故事书',2:'花种',3:'面包',6:'画笔',8:'猫零食'})[v.place]:'');
}
export async function townCommand(room,text){
  const s=room.care.shop,now=room.now()+(room.care.cloudOffset||0);
  if(!s)return '';
  const reply=residentReply(s,text);
  if(reply)return reply;
  const v=currentVisit(s,now);
  if(/^(?:你)?(?:现在)?在哪(?:里|儿)?[呀呢啊？?]*$/.test(text))return '我在'+whereabouts(s,now).name+(v?'，大概 '+clockAt(v.back)+' 回家。':'。');
  const match=text.match(/^(一起去|去|一起逛)(书店|花店|公园|面包店|咖啡馆|画材店|商业街|宠物店)(?:逛逛|吧)?[。！!]?$/);
  const item=match?(match[1]==='去'?'visit':'pair')+places.find(p=>p.name.endsWith(match[2])).id:
    text==='小镇回家'?'home':text==='帮我挑礼物'?'gift7':null;
  if(!item)return '';
  const result=await room.trade({action:'town',item,expected:s.revision});
  if(result.status!=='ok')return townErrors[result.status]||'小镇进度变了，稍后再试吧。';
  if(item==='home')return '到家啦。';
  return item==='gift7'?'我去海风商业街看看，想帮你挑一张海边的明信片。':'出发啦，去'+places[Number(item.at(-1))].name+'逛二十分钟。';
}
