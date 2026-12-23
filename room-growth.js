// Derive preferences from dated room events only. Never read private conversations.
const day=86400000,zone=28800000;
const dayOf=at=>Math.floor((at+zone)/day);
export const dateOfDay=d=>new Date(d*day).toISOString().slice(0,10);
const traits=[
  ['explore','好奇心','打开旅行行囊','travel','翻看旅行地图','沿着地图上的海岸线，找一个下次想去的转角。','我越来越喜欢研究没走过的小路了。','聊到出行时喜欢留意沿途的小发现'],
  ['care','细心照料','陪猫玩、喂猫或照料花草','garden','整理照料手账','把照顾小生命时发现的细节画在手账边上。','我想把那些一点点长大的变化都记下来。','喜欢留意日常的小变化，关心时少追问'],
  ['make','创作欲','留下练习作品或收藏合奏与明信片','studio','画一页灵感草图','试着用三种颜色画出今天的心情。','我最近总想把小事画成一幅画。','喜欢用颜色和画面表达感受'],
  ['taste','爱琢磨味道','在双人厨房猜中当日点心','kitchen','翻看点心食谱','在食谱边上记下想尝试的下一种搭配。','有点想试试把酸味和甜味放在一起。','聊起美食时喜欢分享自己的口味和搭配'],
  ['quiet','安静陪伴','一天累计陪伴至少 5 分钟','company','给窗边留一段安静时间','翻几页书，偶尔抬头看看另一把椅子。','我开始喜欢各忙各的、又知道彼此在的感觉。','享受安静相处，能用简短回应接住对方，不必追问'],
  ['ritual','仪式感','点星、完成约会或留下节日纪念卡','festival','写一张纪念小卡','给今天挑一个小小的符号，画在日期旁边。','平常的一天，我也喜欢给它留个小记号。','喜欢记住共同经历的小细节，不虚构纪念日']
];
export function growth(shop,at){
  const rel=shop?.relationship||{},today=dayOf(at),history=rel.growth||{};
  const days=Object.fromEntries(traits.map(([id])=>[id,new Set()]));
  function add(id,d){
    if(Number.isSafeInteger(d)&&d>0&&d<=today)days[id].add(d);
  }
  function stamp(id,ms){
    if(Number.isSafeInteger(ms)&&ms>0&&ms<=at)add(id,dayOf(ms));
  }
  for(const [id] of traits)for(const d of history[id]||[])add(id,d);
  stamp('explore',shop?.journey?.last?.opened);
  for(const ms of [...Object.values(shop?.journey?.finds||{}),...Object.values(shop?.journey?.events||{})])stamp('explore',ms);
  for(const ms of [shop?.cat?.feed_cat,shop?.cat?.play_cat,shop?.garden?.pot?.at,shop?.garden?.pot?.helped])stamp('care',ms);
  for(const plant of Object.values(shop?.garden?.collection||{}))stamp('care',plant.at);
  for(const work of shop?.studio?.works||[])stamp('make',work[0]);
  for(const [key,ms] of Object.entries(rel.stars||{}))if(/^(duet|post)-/.test(key))stamp('make',ms);
  add('taste',shop?.kitchen?.day);
  add('ritual',shop?.stars?.day);
  stamp('ritual',rel.at);
  for(const card of Object.values(rel.festivalBook||{}))stamp('ritual',card.at);
  for(const [date,row] of Object.entries(rel.company?.days||{})){
    if((row.focus||0)+(row.rest||0)>=300000)add('quiet',Date.parse(date+'T00:00Z')/day);
  }
  const rows=traits.map(([id,name,source,tab,title,detail,thought,tone])=>{
    const list=[...days[id]].sort((a,b)=>b-a);
    const recent=list.filter(d=>today-d<28).length;
    const count=Math.min(7,list.length);
    const stage=count===7?'小习惯':recent>=3?'渐渐喜欢':count?'初体验':'待发现';
    // A long-standing habit keeps a small vote. Newer shared days carry more weight.
    const score=(count===7?1:0)+(recent>=3||count===7?list.reduce((n,d)=>n+(today-d<7?3:today-d<28?1:0),0):0);
    return {id,name,source,tab,title,detail,thought,tone,count,recent,stage,score,last:list[0]};
  });
  const enabled=rel.growthMuted!==true;
  const ranked=rows.filter(r=>r.score).sort((a,b)=>b.score-a.score||b.last-a.last);
  return {enabled,rows,ranked,top:enabled?(ranked[0]??null):null};
}
export function habitSlot(slot,life){
  if(!['afternoon-book','evening-book'].includes(slot.id))return null;
  const d=dayOf(slot.since);
  if(slot.id!==(d%2?'afternoon-book':'evening-book'))return null;
  // Today's choices only affect the next day's routine.
  const g=growth(life,d*day-zone-1);
  if(!g.top)return null;
  const total=g.ranked.reduce((sum,r)=>sum+r.score,0);
  let roll=((Math.imul(d,2654435761)>>>0)/4294967296)*total;
  const r=g.ranked.find(x=>(roll-=x.score)<0)||g.top;
  return {...slot,activityId:'habit-'+r.id,scene:['care','make','ritual'].includes(r.id)?'diary':'reading',
    title:r.title,description:r.detail,pause:'先放下手里的东西，听你说。',autonomous:true,reason:r.thought};
}
export function growthPrompt(shop,at){
  const g=growth(shop,at);
  if(!g.top)return '';
  return '小屋里你逐渐养成的偏好：'+g.ranked.slice(0,2).map(r=>r.tone).join('，')+'。只在自然切题时轻轻体现，保留原本性格，不套用到对方身上，不播报成长数据。';
}
