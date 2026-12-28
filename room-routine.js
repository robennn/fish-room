import { habitSlot } from './room-growth.js';
import { studioSlot } from './room-studio.js';
import { careValues, gardenView, catView } from './room-values.js';

// Stable fictional room arrangements. No timers, model calls or real media playback.
const MINUTE = 60000, ZONE = 8 * 3600000;
const activity = (activityId, scene, title, description, pause) => ({ activityId, scene, title, description, pause });
const activities = {
  breakfast: activity('breakfast', 'tea', '慢慢吃早饭', '热乎乎的早餐，还有一小杯茶。', '放下勺子，听你说。'),
  lunch: activity('lunch', 'tea', '给自己盛了碗午饭', '坐到窗边，一口一口把肚子填饱。', '把碗往旁边挪挪，听你说。'),
  dinner: activity('dinner', 'tea', '在暖灯下吃晚饭', '给自己留了一碗热汤，慢慢喝。', '吹吹汤，抬头听你说。'),
  wash: activity('wash', 'rest', '洗漱，换上软睡衣', '把毛巾叠好，洗掉一天的困倦。', '擦擦手，听你说。'),
  sleep: activity('sleep', 'rest', '窝在被子里休息', '灯光留得很轻，先把今天的小事交给梦。', '从被子里探出头，轻轻听你说话。'),
  morningTea: activity('morning-tea', 'tea', '捧着热茶慢慢醒过来', '杯沿暖暖的，先给清晨留一点不着急的时间。', '把茶杯放稳，先抬头听你说。'),
  warmCup: activity('warm-cup', 'tea', '用热乎乎的杯子暖手', '掌心贴着杯壁，在窗边坐得松松软软。', '捧着杯子转过来，给你留一个位置。'),
  refill: activity('refill-tea', 'tea', '给茶杯续一点温水', '把杯子照顾得暖暖的，连时间也慢下来。', '把杯子轻轻搁好，先陪你聊。'),
  stretch: activity('stretch', 'rest', '伸个懒腰，松一松肩膀', '窝了好一会儿，给自己留一点轻轻舒展开的空隙。', '伸懒腰伸到一半，先转过来听你说。'),
  window: activity('window-break', 'rest', '抱着靠垫看一会儿窗外', '不急着做什么，给脑袋留一点安静的空白。', '把靠垫抱好，转过来陪你聊。'),
  book: activity('read-book', 'reading', '在窗边翻书', '书页翻得很慢，喜欢的地方可以多停一会儿。', '把书页夹好，先抬头陪你聊。'),
  comic: activity('read-comic', 'reading', '抱着一本漫画慢慢翻', '在舒服的位置窝好，给自己留一段轻松的时间。', '用书签夹住漫画，先把注意力留给你。'),
  reread: activity('reread-page', 'reading', '把喜欢的书页再翻一遍', '这一页还舍不得翻过去，就多待一小会儿。', '把书合到书签那页，先听你说。'),
  bookmarks: activity('sort-bookmarks', 'chat', '在桌边整理小书签', '把散在手边的书签和便签归到一起，让桌面清清爽爽。', '把小书签叠好，先坐过来陪你。'),
  tidy: activity('tidy-desk', 'chat', '把桌边的小东西归整齐', '笔和纸都找回自己的位置，桌边也留出一小块空地方。', '把手里的东西放好，先听你说话。'),
  doodle: activity('little-doodle', 'diary', '趴在桌边画小涂鸦', '随手画几根软软的线条，画得歪一点也没关系。', '把画笔先搁在一边，抬头看看你。'),
  paper: activity('fold-paper', 'diary', '慢慢折一枚纸书签', '沿着纸角压出小折痕，给下次翻书留一点小心意。', '把折到一半的纸放稳，先陪你说话。'),
  sketch: activity('sketch-corner', 'diary', '给小屋画一张随手小画', '把喜欢的小角落画在纸上，慢慢添一笔就好。', '把笔盖合上，先转过来听你说。'),
  music: activity('quiet-music', 'voice', '在小屋里听一会儿轻音乐', '给这一段空闲配一点轻轻的旋律。', '把小屋里的音乐先放轻一点，听你说话。'),
  hum: activity('hum-melody', 'voice', '轻轻哼一段没名字的小调', '不急着唱完整，只让旋律在心里绕一小圈。', '把没哼完的小调先收起来，专心陪你。'),
  rhythm: activity('tap-rhythm', 'voice', '跟着心里的旋律轻轻打拍子', '指尖落在桌边，节奏也懒懒的。', '把手指停下来，先听听你的声音。'),
  nap: activity('nap', 'rest', '在软软的毯子里小憩', '把书签夹好，闭眼歇一小会儿。', '揉揉眼睛，从毯子里探出头来陪你。'),
  blanket: activity('blanket-break', 'rest', '把毯子拢好，安静窝一会儿', '不赶下一件事，给自己留一点松软的空闲。', '把毯子往旁边挪一点，给你留位置。'),
  snack: activity('tea-break', 'tea', '给自己留一会儿茶歇', '杯子放在手边，午间的时间也慢一点。', '把杯子轻轻放下，先陪你聊。'),
  note: activity('little-note', 'diary', '在灯下写两行随手小记', '只是小屋里的纸上片刻，把零零碎碎的念头放好。', '把随手小记先合上，听你讲今天的事。'),
  wish: activity('wish-note', 'diary', '给小愿望画一个小角标', '在便签边角添一点可爱的线条，留着以后慢慢看。', '把便签夹起来，先把注意力留给你。'),
};

const schedule = [
  [0, 420, 'sleep', ['sleep']],
  [420, 480, 'morning-tea', ['morningTea', 'warmCup', 'refill']],
  [480, 510, 'wake-up', ['stretch', 'window']],
  [510, 600, 'morning-book', ['book', 'comic', 'reread']],
  [600, 630, 'desk-tidy', ['bookmarks', 'tidy']],
  [630, 690, 'little-craft', ['doodle', 'paper', 'sketch']],
  [690, 750, 'noon-tea', ['snack', 'warmCup', 'refill']],
  [750, 780, 'quiet-music', ['music', 'hum', 'rhythm']],
  [780, 840, 'nap', ['nap']],
  [840, 870, 'slow-wake', ['stretch', 'blanket', 'warmCup']],
  [870, 930, 'afternoon-craft', ['paper', 'doodle', 'sketch']],
  [930, 1020, 'afternoon-book', ['book', 'comic', 'reread']],
  [1020, 1080, 'window-break', ['window', 'warmCup', 'refill']],
  [1080, 1140, 'evening-music', ['music', 'hum', 'rhythm']],
  [1140, 1200, 'evening-book', ['comic', 'reread', 'book']],
  [1200, 1260, 'evening-craft', ['doodle', 'paper', 'bookmarks']],
  [1260, 1320, 'quiet-corner', ['blanket', 'window', 'warmCup']],
  [1320, 1440, 'wind-down', ['note', 'wish', 'sketch']],
];
// Split only the opening minutes of these slots in the interactive room.
const careSlots = {
  'morning-tea': ['breakfast', 20], 'noon-tea': ['lunch', 30],
  'evening-music': ['dinner', 30], 'quiet-corner': ['wash', 20],
};
const hash = text => { let value = 2166136261; for (const ch of text) value = Math.imul(value ^ ch.charCodeAt(0), 16777619); return value >>> 0; };
export function roomRoutine(at, withCare = false) {
  const d = new Date(at + ZONE), date = d.toISOString().slice(0, 10), minute = d.getUTCHours() * 60 + d.getUTCMinutes();
  const [start, end, id, choices] = schedule.find(([from, to]) => minute >= from && minute < to);
  const selected = activities[choices[hash(`${date}:${id}`) % choices.length]];
  const midnight = Date.parse(date + 'T00:00:00+08:00');
  if (withCare && careSlots[id]) {
    const [name, duration] = careSlots[id], split = midnight + (start + duration) * MINUTE;
    if (at < split) return { id: name, ...activities[name], kind: 'virtual', since: midnight + start * MINUTE, until: split };
    return { id, ...selected, kind: 'virtual', since: split, until: midnight + end * MINUTE };
  }
  return { id, ...selected, kind: 'virtual', since: midnight + start * MINUTE, until: midnight + end * MINUTE };
}
export function roomPlan(at, withCare = false) {
  const next = []; let cursor = roomRoutine(at, withCare).until;
  for (let i = 0; i < 3; i++) { const item = roomRoutine(cursor, withCare); next.push(item); cursor = item.until; }
  return next;
}

import {climateAt} from './room-weather.js';
export const roomSky=climateAt;

// Resolve the same free-time slot on both clients, including while the bot is offline.
import { innerView } from './room-inner.js';
export function freeTime(slot, life, sky=roomSky(slot.since,life?.relationship?.weather)) {
  if (!life) return slot;
  const practice=studioSlot(slot,life.studio);
  if(practice)return practice;
  const habit=habitSlot(slot,life);
  if(habit)return habit;
  const {since, id}=slot;
  const day=Math.floor((since+ZONE)/86400000);
  const roll=hash(day+':'+id);
  const rainy=sky.rain;
  const stats=careValues(life,since);
  const choose=(item,reason)=>({...slot,...item,autonomous:true,reason,
    description:reason+' '+item.description});
  const cat=catView(life.cat,since);
  if(cat && id==='morning-tea')
    return choose(activity('cat-breakfast','tea','给'+cat.name+'添早饭','洗净小碗，再换一碗清水。','把小碗放稳，再听你说。'),'小家伙已经守在碗边啦。');
  if(cat && id==='slow-wake' && roll%2===0)
    return choose(activity('cat-brush','rest','给'+cat.name+'梳毛','刚梳好背上的毛，它就翻了个身。','放下小梳子，听你说。'),'午睡醒来，想和小猫一起伸个懒腰。');
  if(cat && id==='evening-music')
    return choose(activity('cat-supper','tea','照顾'+cat.name+'吃晚饭','添好猫粮，坐在旁边陪它慢慢吃。','把猫粮袋收好，转过来陪你。'),'小尾巴绕着脚踝转了两圈。');
  const plant=gardenView(life.garden,since);
  if(id==='wake-up' && plant && plant.water===since && plant.remaining>0)
    return choose(activity('water-pot','tea','给'+plant.name+'浇水','小水壶沿着盆边慢慢绕一圈。','先把水壶放好。'),'早上八点，该照顾窗台上的花啦。');
  if(id==='morning-book'||id==='window-break') {
    if(sky.kind==='storm')return choose(activities.book,'外面有雷雨，留在屋里看书。');
    if(sky.kind==='snow')return choose(activity('snow-sketch','diary','在窗边画雪景','给屋顶留出一点白。','放下画笔。'),'想记住落雪的样子。');
    if(rainy) return choose(activities.comic,'窗外在下雨，想听着雨翻几页。');
    if(sky.hot)return choose(activity('iced-tea','tea','泡一杯冰茶','等冰块在杯子里轻轻碰响。','把杯子放稳。'),'今天好热，想喝点凉的。');
    if(sky.cold)return choose(id==='window-break'?activities.blanket:activities.warmCup,'外面冷，留在屋里暖和一下。');
    if(sky.indoors)return choose(activities.book,'想在屋里安静地读一会儿书。');
    if(stats.mood>=70 && stats.energy>=50 && (roll%3!==0 || stats.recentPat))
      return choose(activity('lane-walk','chat','去小屋附近散步','沿着巷口绕一圈，看看哪块路砖上有猫爪印。','在巷口停下来看看消息。'),'今天心情轻快，想出去透透气。');
    return choose(stats.energy<55?activities.blanket:activities.book,stats.energy<55?'有点犯懒，先歇一歇。':'难得这么安静，想把时间留给自己。');
  }
  if(id==='desk-tidy') return choose(life.decor?.pencils?activities.bookmarks:activities.tidy,'想给待会儿的小手工腾个地方。');
  if(id==='little-craft'||id==='afternoon-craft'||id==='evening-craft') {
    if(innerView(life,since).mood==='害羞' && !stats.gift)
      return choose(activities.paper,'脸颊有点热，低头折一只小纸船吧。');
    if(stats.gift==='彩色铅笔'||stats.inspiration>=78)
      return choose(roll%2?activities.sketch:activities.doodle,'脑袋里冒出了一个画面，想把它留下来。');
    if(stats.longing>=60 && id==='evening-craft')
      return choose(activity('wish-star','diary','折一颗许愿星','想下次一起去看看星星，把这个愿望藏进纸条里。','把小星星放到手边。'),'有点想你了。');
    return choose([activities.paper,activities.hum,activities.comic][roll%3],'有点无聊，临时给自己找了件小事。');
  }
  if(id==='quiet-music'||id==='evening-music')
    return choose(stats.mood>=80?activities.rhythm:activities.music,stats.mood>=80?'心情好得想打拍子。':'想让耳朵也休息一下。');
  if(id==='wind-down' && innerView(life,since).mood==='得意')
    return choose(activities.note,'喜欢刚完成的作品，想给这一页写两句注脚。');
  if(id==='wind-down' && roll%2===0)
    return choose(activities.wish,life.decor?.whale?'想给小鲸鱼也缝一条小毯子。':'明天想找一张漂亮的纸折小船。');
  return slot;
}
