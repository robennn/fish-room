import {pairs,pairView} from './room-pair.js';
const DAY=86400000, ZONE=28800000;
const date=t=>new Date(t+ZONE).toISOString().slice(0,10);
export const clock=t=>new Date(t+ZONE).toISOString().slice(11,16);
export const modes={
  ...Object.fromEntries(Object.entries(pairs).map(([id,p])=>[id,[p.name,p.minutes]])),
  work:['工作',30],study:['学习',25],extra:['加班',30],
  nap:['午睡',20],rain:['听雨',15],tea:['喝下午茶',15],idle:['摸鱼',10],
};
const focus=[
  ['diary','练字','留下一句小字：一笔一画，慢慢来。'],
  ['reading','看书','给书里的小船想了个名字，叫慢悠悠。'],
  ['diary','画画','画了两只挨着晒太阳的小鱼，一只醒着，一只睡着。'],
];
const rest={
  nap:['rest','小憩','我也伸了个懒腰，枕头上还留着一点暖意。'],
  rain:['rest','听雨','我给雨声配了个节奏，滴答、滴滴答。'],
  tea:['tea','泡茶','我想好下次配茶的小点心了，月牙形的小饼干。'],
  idle:['rest','发呆','刚才想象了一朵像小鲸鱼的云。'],
};
export function duration(ms){
  const m=Math.floor(ms/60000);
  if(!m)return ms>0?'不到 1 分钟':'0 分钟';
  return [(m>=60?Math.floor(m/60)+' 小时':''),(m%60?m%60+' 分钟':'')].filter(Boolean).join(' ');
}
export function companyInfo(run){
  if(!run || !Object.hasOwn(modes,run.mode) || !Number.isSafeInteger(run.at) || !(run.due>run.at))return null;
  const pair=pairView(run);
  if(pair)return {...run,pair,scene:pair.scene,activity:pair.name,user:pair.name,result:pair.result};
  const [scene,activity,result]=rest[run.mode]||focus[Math.floor(run.at/60000)%3];
  return {...run,scene,activity,result,user:modes[run.mode][0]};
}
export function activeCompany(shop,now){
  const r=companyInfo(shop?.relationship?.company?.run);
  return r && now>=r.at && now<r.due?r:null;
}
export function companySlot(shop,now){
  const r=activeCompany(shop,now);
  if(!r)return null;
  return {id:'accompany',space:r.mode==='cook'&&shop.bond>=80?'kitchen':undefined,activityId:r.mode,task:r.activity,since:r.at,until:r.due,scene:r.scene,kind:'virtual',
    title:r.pair?'一起'+r.user:'陪你'+r.user+' · 我在'+r.activity,
    description:r.pair?r.pair.line+' · '+clock(r.due)+' 结束':'安静陪到 '+clock(r.due)+'，还有 '+Math.ceil((r.due-now)/60000)+' 分钟。',
    pause:'计时还在继续，我听着呢。'};
}
export function companyEnd(r){
  const period=duration(r.ended-r.at).trim();
  if(r.early)return '好，今天先到这里。这次一起待了'+period+'，已经记进陪伴日历啦。';
  if(r.pair)return '一起'+r.user+'的'+period+'结束啦。'+r.result;
  return '这次陪你'+r.user+'了'+period+'。'+r.result+(rest[r.mode]?'现在感觉怎么样？':'你那边进展怎么样呀？');
}
export function weekView(company,now,offset=0){
  const n=Math.floor((now+ZONE)/DAY);
  const monday=(n-(n+3)%7+offset*7)*DAY-ZONE;
  const days=Array.from({length:7},(_,i)=>{
    const key=date(monday+DAY*i);
    const {focus=0,rest=0}=company?.days?.[key]||{};
    return {key,focus,rest,total:focus+rest};
  });
  const total=days.reduce((s,d)=>s+d.total,0), focus=days.reduce((s,d)=>s+d.focus,0);
  const count=days.filter(d=>d.total>0).length;
  return {days,total,focus,rest:total-focus,summary:total?
    '这周有 '+count+' 天一起待了 '+duration(total).trim()+'，其中专注 '+duration(focus).trim()+'，休息 '+duration(total-focus).trim()+'。':'这周还没有结束的陪伴。'};
}
export function companyPrompt(shop,now){
  const r=activeCompany(shop,now);
  if(r?.pair)return '小屋虚拟双人互动：一起'+r.user+'，'+clock(r.due)+' 结束。'+r.pair.trail+' '+r.pair.prompt+'仅问起时回应，不擅自替他选，不声称现实活动。';
  if(r)return '陪伴计时中：他选了'+r.user+'，你在'+r.activity+'，北京时间'+clock(r.due)+'结束。安静陪伴，除非他问起不催进度，不声称任务完成。';
  const last=companyInfo(shop?.relationship?.company?.last);
  return last && now>=last.ended && now-last.ended<DAY?
    '仅问到最近一次小屋陪伴时参考：'+last.user+'，'+duration(last.ended-last.at).trim()+'。'+(last.early?'提前结束。':'虚拟收获：'+last.result)+'不推断他实际完成了什么。':'';
}
