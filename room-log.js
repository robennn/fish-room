import {personalLine} from './room-personal.js';
import {meeting,pairLine} from './room-residents.js';
import {visitText} from './room-town.js';
import {clock,modes} from './room-company.js';
import {interests} from './room-studio.js';
import {storyView,storyDay} from './room-story.js';
import {routes} from './room-travel.js';
import {items,blooms} from './room-values.js';
import {recipe} from './room-kitchen.js';
import {chapters} from './room-bond.js';
import {drinks} from './room-cafe.js';

const DAY=86400000, ZONE=28800000;
const labels={
  'snow-sketch':'画雪景','iced-tea':'泡冰茶',
  breakfast:'吃早饭',lunch:'吃午饭',dinner:'吃晚饭',wash:'洗漱',sleep:'睡觉',nap:'午睡',
  'morning-tea':'喝早茶','warm-cup':'捧着热茶暖手','refill-tea':'添茶','tea-break':'茶歇',
  stretch:'伸懒腰','window-break':'在窗边发呆','blanket-break':'裹着毯子休息',
  'read-book':'看书','read-comic':'看漫画','reread-page':'重读喜欢的段落','sort-bookmarks':'整理书签',
  'tidy-desk':'收拾书桌','little-doodle':'画涂鸦','fold-paper':'折纸书签','sketch-corner':'画小屋的一角',
  'quiet-music':'听音乐','hum-melody':'哼歌','tap-rhythm':'打拍子','little-note':'写手记','wish-note':'记下小愿望',
  'cat-breakfast':'给猫添早饭','cat-brush':'给猫梳毛','cat-supper':'给猫添晚饭','water-pot':'浇花',
  'balcony-tea':'在阳台喝茶','yard-flowers':'照顾庭院的花','lane-walk':'在巷子里散步','wish-star':'折许愿星',
  'habit-explore':'研究旅行路线','habit-care':'整理照料手账','habit-make':'画灵感草图',
  'habit-taste':'研究食谱','habit-quiet':'安静阅读','habit-ritual':'做纪念卡',
  'idea':'翻看今天的灵感','make':'动手制作今日礼物','check':'检查成品','save':'把礼物留给你',
  'cafe':'核对咖啡馆账本'
};
for(const [i,s] of interests.entries())labels['studio-'+i]='练习'+s.name;
export function sampleCode(slot){
  const key=slot?.logCode||slot?.activityId;
  return slot?.kind==='virtual'&&!['travel','accompany'].includes(slot.id)&&Object.hasOwn(labels,key)?'slot:'+key:null;
}
export function dayLog(shop,now,day=storyDay(now)){
  const r=shop?.relationship||{},start=day*DAY-ZONE,end=Math.min(now,start+DAY-1);
  if(end<start)return [];
  const rows=[];
  const add=(at,kind,text,tab)=>{if(at>=start&&at<=end&&text)rows.push({at,kind,text,tab});};
  for(const row of r.personal?.log||[]){
    const kind=({chapter:'连载',use:'物品',share:'分成'})[row[1]];
    if(kind)add(row[0],kind,personalLine(row),'studio');
  }
  for(const v of r.town?.history||[]){
    add(v.at,'小镇',visitText(v),'town');
    if(v.chapter)add(v.at,'相遇',meeting(v.person,v.chapter)+pairLine(v.pair,v.step),'town');
    add(v.back,'小镇',v.mode==='gift'?'挑好礼物建议 · 海边明信片':'逛完小镇回家','town');
  }
  for(const [at,key,id] of r.lifeEvents||[]){
    const event={
      give:['收到'+items[id]?.[0],'bag'],cook:['一起做了'+recipe(Number(id?.split('-')[1]))?.name,'kitchen'],
      sow:['种下'+blooms[id]?.name,'garden'],water:['一起给花浇水','garden'],pluck:['收下一朵花和花笺','garden'],
      play_cat:['陪小猫玩','cat'],feed_cat:['给小猫喂食','cat'],together:[chapters.find(c=>c.id===id)?.action,'bond'],
      starlight:['一起点亮星图','stars'],unwrap:['拆开一份惊喜','surprises'],unpack:['打开'+routes[id]?.name+'的行囊','travel'],
      seal:['封存一封信','mail'],unseal:['打开时光来信','mail'],festival:['留下节日纪念卡','festival']
    }[key];
    if(event?.[0]&&!event[0].includes('undefined'))add(at,'互动',...event);
  }
  for(const [at,key] of r.visits||[])if(Object.hasOwn(labels,key))add(at,'日常',labels[key]);
  for(const [at,until,type,id] of r.spans||[]){
    const travel=type==='trip',title=travel?routes[id]?.name:modes[id]?.[0];
    if(!title)continue;
    add(at,travel?'出游':'陪伴',travel?'出发去'+title:'开始一起'+title,travel?'travel':'company');
    add(until,travel?'出游':'陪伴',travel?'从'+title+'回到小屋':'陪伴结束 · '+title,travel?'travel':'company');
  }
  for(const [at,id,ok] of shop?.studio?.recent||[]){
    if(interests[id])add(at,'练习',interests[id].name+(ok?'练习完成':'练习让位给其他安排，本次未结算'),'studio');
  }
  for(const row of r.cafe?.log||[]){
    add(row.at,'经营','自动营业 · '+drinks[Number(row.plan[0])]+' '+row.cups+' 杯，净赚 '+(row.income-row.expense)+' 店金','cafe');
  }
  const record=r.stories?.days?.[day],s=storyView(shop,end);
  if(s){
    add(record.pickedAt,'故事','选了'+s.label,'story');
    if(s.stage>=4)add(start+s.done*60000,'故事',s.result+'做好了','story');
    add(record.takenAt,'故事','收下'+s.result,'story');
  }
  return rows.sort((a,b)=>a.at-b.at).map(row=>({...row,time:clock(row.at)}));
}
export const moodCodes=['平静','慵懒','开心','得意','满足','期待','思念','害羞','小失落'];
export function weekReview(shop,now,previous=false){
  const today=storyDay(now),from=today-(today+3)%7-(previous?7:0);
  const to=Math.min(today,from+6),r=shop?.relationship||{};
  const within=t=>t<=now&&storyDay(t)>=from&&storyDay(t)<=to;
  const days=[],shared=[];
  for(let d=from;d<=to;d++){
    const rows=dayLog(shop,now,d);
    const memory=rows.find(x=>x.kind==='互动'||x.kind==='陪伴');
    if(memory)shared.unshift(new Date(d*DAY).toISOString().slice(5,10)+' '+memory.text);
    const pick=rows.find(x=>['相遇','连载','出游','故事','经营'].includes(x.kind))||rows.at(-1);
    if(pick)days.push(new Date(d*DAY).toISOString().slice(5,10)+'　'+pick.text);
  }
  const joined=(r.lifeEvents||[]).filter(([t])=>within(t)).length;
  const spans=(r.spans||[]).filter(([at,,type])=>type==='company'&&within(at));
  const minutes=spans.reduce((n,[a,b])=>n+Math.floor((Math.min(b,now,(to+1)*DAY-ZONE)-a)/60000),0);
  const spent=(r.town?.history||[]).filter(v=>within(v.at)).reduce((n,v)=>n+(v.cost||0),0);
  const income=(r.personal?.log||[]).filter(([t,k])=>within(t)&&k==='share').length;
  const moods={};
  for(const [slot,index] of r.moodSamples||[]){
    if(slot<from*4||slot>=(to+1)*4||!moodCodes[index])continue;
    const key=moodCodes[index];moods[key]=(moods[key]||0)+1;
  }
  const mood=Object.entries(moods).sort((a,b)=>b[1]-a[1]).map(([m,n])=>m+' ×'+n).join('、');
  const date=d=>new Date(d*DAY).toISOString().slice(5,10);
  return [(previous?'上周':'本周')+' · '+date(from)+' 至 '+date(to),
    '心情采样　'+(mood||'暂无记录'),
    '小镇购物 '+spent+' 枚贝壳，咖啡馆分成 '+income+' 枚。',
    '互动 '+joined+' 次，开始陪伴 '+spans.length+' 次，共 '+minutes+' 分钟。',
    ...shared.slice(0,3).map(x=>'♡ '+x),...(days.length?days:['这周还没有留下生活片段。'])];
}
export function logHint(shop,now,day=storyDay(now)){
  const rows=dayLog(shop,now,day);
  if(!rows.length)return '';
  const count=Math.min(rows.length,8);
  return Array.from({length:count},(_,i)=>{
    const row=rows[Math.round(i*(rows.length-1)/Math.max(count-1,1))];
    return row.time+' '+row.text;
  }).join('，');
}
export function logCommand(room,cmd){
  if(/^(本周|上周|每周)(生活|小屋)?回顾$/.test(cmd))
    return weekReview(room.care.shop,room.now()+(room.care.cloudOffset||0),cmd.startsWith('上')).join('\n');
  if(!/^(?:今天|昨天)(?:的)?(?:小屋记录|生活记录|小屋足迹)$/.test(cmd))return '';
  const now=room.now()+(room.care.cloudOffset||0);
  const summary=logHint(room.care.shop,now,storyDay(now)-Number(cmd.startsWith('昨天')));
  return summary?cmd.slice(0,2)+'的小屋片段～\n'+summary+'。':'这天还没有可以回看的小屋记录。';
}
