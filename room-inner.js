import {climateAt} from './room-weather.js';
import { growth } from './room-growth.js';
import { careValues } from './room-values.js';

const lines = {
  害羞: ['头发好像翘起来了……先别照镜子。','再靠近一点点，应该也没关系吧。'],
  开心: ['嘴角有自己的想法，压不下去啦。','今天的空气里好像掺了一勺糖。'],
  得意: ['这回的小作品，我想给自己盖颗星。','要把这一页收好，以后翻到会偷笑的。'],
  期待: ['要是现在闭眼数到十，会有惊喜吗？','心里那颗小种子，好像往上蹿了一点。'],
  满足: ['好想把这一小会儿夹进书里。','嗯，今天有值得画个圈的事啦。'],
  小失落: ['有点蔫蔫的，让我慢慢缓一会儿。','心里有朵小乌云，等风来吹吹。'],
  思念: ['下次见面，先讲哪件好玩的小事呢？','想把这会儿的天光分你一半。'],
  慵懒: ['想把自己叠成一块软软的小方巾。','连影子都想跟着伸个懒腰。'],
  平静: ['听，安静的时候也有好多小声音。','慢慢来，今天还有好多空白可以填。'],
};
export function innerView(life, at, current = {}, tone = '') {
  const stats = careValues(life, at);
  const age = t => t && t <= at ? (at-t)/60000 : Infinity;
  const work = life.studio?.works?.at(-1)?.[0];
  const pot = life.garden?.pot;
  const sleeping = ['sleep','nap'].includes(current.id);
  let mood = '平静';
  if (sleeping) mood = '慵懒';
  else if (tone) mood = ({hurt:'小失落',quiet:'平静',warm:'害羞',bright:'开心',sleepy:'慵懒',easing:'平静'})[tone] || '平静';
  else if (stats.recentPat) mood = '害羞';
  else if (stats.gift) mood = '开心';
  else if (age(work)<45) mood = '得意';
  else if (age(life.journey?.last?.opened)<60 || age(work)<90 || age(life.pat)<35) mood = '满足';
  else if (current.id==='travel' || (pot?.at<=at && pot.ready>at && pot.ready-at<7200000)) mood = '期待';
  else if (stats.energy<40) mood = '慵懒';
  else if (stats.longing>=60 && stats.longing<80) mood = '思念';
  else if (stats.mood>=80) mood = '开心';
  if(current.activityId?.startsWith('habit-')&&!tone&&!stats.recentPat&&!stats.gift){
    const g=growth(life,at);
    const r=g.rows.find(row=>'habit-'+row.id===current.activityId);
    if(g.enabled&&r)return {mood,thought:r.thought};
  }
  if(!tone&&mood==='平静'&&current.kind==='virtual'&&current.id!=='accompany'){
    const sky=climateAt(at,life.relationship?.weather);
    if(sky.hot)mood='慵懒';
    else if(sky.kind==='snow')mood='期待';
    else if(sky.rain&&current.activityId==='read-comic')mood='满足';
  }
  const choices = sleeping ? ['呼……再睡一小会儿。','唔……枕头好软。']
    : current.id==='travel' && mood==='期待' ? ['下一站会遇到什么呢？','想挑一段好看的路，记在心里。']
    : tone==='quiet' ? ['就这样安静地陪一会儿吧。'] : lines[mood];
  return {mood, thought:choices[Math.floor(at/1200000)%choices.length]};
}
