const MINUTE = 60000, HOUR = 60 * MINUTE;
const score = n => Math.max(0, Math.min(100, Math.round(n)));

// Beijing minutes and target values. Interpolate directly, even after months offline.
// Recovery windows correspond to meals, naps, washing and creative time in room-routine.
const curves = {
  fullness: [[0, 57], [420, 32], [440, 95], [690, 46], [720, 98], [1080, 35], [1110, 96], [1440, 57]],
  energy: [[0, 24], [420, 98], [780, 56], [840, 88], [1440, 24]],
  hygiene: [[0, 91], [600, 74], [630, 86], [1260, 48], [1280, 100], [1440, 91]],
  inspiration: [[0, 57], [420, 46], [600, 72], [690, 83], [840, 58], [1020, 86], [1200, 70], [1260, 91], [1440, 57]],
};
function valueAt(points, minute) {
  const i = points.findIndex(([end]) => end > minute);
  const [start, a] = points[i - 1], [end, b] = points[i];
  return score(a + (b - a) * (minute - start) / (end - start));
}

// First three pieces are unlocked by giving the corresponding gift.
export const decorCatalog = {
  whale: ['鲸鱼抱枕','床上',null],
  flowers: ['雏菊花瓶','窗台',null],
  pencils: ['彩铅笔筒','书架',null],
  clock: ['橡木座钟','书架',0],
  chime: ['海蓝风铃','窗边',10],
  flags: ['星月挂饰','窗帘',16],
  cabinet: ['暖灯床头柜','床边',22],
};
// Coordinates in one 512px atlas tile. Keep the chair free for the reader
// and the entire bed free while she sleeps. Each item has its own slot.
export function decorPositions(scene) {
  const reading=scene==='reading';
  const chair=scene==='rest'||scene==='tea';
  const beds={
    reading:[232,152,65], chat:[230,159,60],
    voice:[230,159,60], diary:[219,166,51],
  };
  const cabinets={
    reading:[240,222,62], tea:[174,230,45], rest:[171,244,41],
    chat:[203,224,56], voice:[203,224,56], diary:[194,225,53],
  };
  return {
    whale:chair?[14,247,70]:beds[scene],
    cat:reading?[309,156,78]:[89,266,76],
    cabinet:cabinets[scene],
    flowers:reading||scene==='rest'?[404,188,51]:[130,180,46],
    pot:reading?[253,116,33]:[37,188,44],
    vase:reading?[297,116,33]:[84,184,42],
    chime:reading?[119,81,57]:[104,82,69],
    flags:[124,6,100],
    pencils:[279,69,43], clock:[343,68,42],
  };
}

export function placedDecor(decor, scene) {
  return Object.entries(decorCatalog).filter(([id])=>decor?.[id] === true).map(([id,[name,spot]])=>{
    if (id==='whale' && ['rest','tea'].includes(scene)) spot='扶手椅上';
    if (id==='flowers' && ['reading','rest'].includes(scene)) spot='书桌上';
    return {id,name,spot};
  });
}

export const items = {
  tea: ['热奶茶','energy',12,'杯子暖烘烘的，困意都跑掉了。'],
  cake: ['草莓蛋糕','fullness',18,'第一口是草莓，第二口分你！'],
  soap: ['泡泡浴球','hygiene',20,'泡泡飘到鼻尖上啦。'],
  pencils: ['彩色铅笔','inspiration',20,'我想用这支蓝色画一小片海。'],
  flowers: ['雏菊花束','mood',15,'放在窗边吧，一抬头就能看见。'],
  whale: ['鲸鱼抱枕','mood',22,'今晚给小鲸鱼留半张床。'],
};
export function careValues({ bond, pat, chat, gifts = {} }, at) {
  const minute = ((at / MINUTE + 480) % 1440 + 1440) % 1440;
  const age = stamp => stamp && stamp <= at ? (at - stamp) / HOUR : Infinity;
  const apart = Math.min(age(pat), age(chat));
  const values = Object.fromEntries(Object.entries(curves).map(([key, points]) => [key, valueAt(points, minute)]));
  const mood = score(42 + values.energy * .2 + values.fullness * .15 +
    Math.max(0, 12 - age(pat) * 6) + Math.max(0, 8 - age(chat) * 4));
  const longing = apart === Infinity ? 20 : score(Math.min(85, apart * 4));
  const level = Math.floor(Math.sqrt(bond / 10)) + 1;
  values.mood = mood;
  let gift = null, latest = 0;
  const boosts = {};
  for (const [id,[name,stat,amount]] of Object.entries(items)) {
    const stamp = gifts[id], elapsed = age(stamp);
    if (elapsed < 2) boosts[stat] = Math.max(boosts[stat] || 0, amount * (1 - elapsed/2));
    if (elapsed < .5 && stamp > latest) { latest = stamp; gift = name; }
  }
  for (const [stat,value] of Object.entries(boosts)) values[stat] = score(values[stat]+value);
  return { ...values, bond, level, nextBond: level * level * 10, gift, longing,
    recentPat: age(pat) < 1 / 6 };
}

export const blooms = {
  sun: { name:'向日葵', days:1, message:'我把窗台上那朵向日葵摘给你啦。今天要是没晒到太阳，就让它替你存一小会儿阳光。' },
  tulip: { name:'粉郁金香', days:2, message:'这枝粉郁金香送给你。它刚开的时候，花瓣尖尖还是卷着的，像藏了一句悄悄话。' },
  iris: { name:'蓝鸢尾', days:3, message:'等了好久的蓝鸢尾终于开啦。花瓣像只停在手心的小蝴蝶，轻轻地，送给你。' },
};

// 08:00 in Beijing is midnight UTC. Calculate past watering directly, without a timer.
export function gardenView(garden, at) {
  const pot=garden?.pot;
  if (!pot || !Object.hasOwn(blooms,pot.id) || !Number.isSafeInteger(pot.at) ||
      !Number.isSafeInteger(pot.ready) || pot.ready<=pot.at) return null;
  const day=24*HOUR;
  const last=Math.min(at,pot.ready-1);
  const water=Math.max(pot.at,Math.floor(last/day)*day);
  const remaining=Math.max(0,pot.ready-at);
  const ratio=Math.min(1,Math.max(0,1-remaining/(pot.ready-pot.at)));
  const stage=ratio===1?3:ratio>=.6?2:ratio>=.1?1:0;
  return { ...pot, name:blooms[pot.id].name, water, remaining, stage,
    label:['刚播种','发芽了','结花苞了','开花了'][stage], percent:Math.floor(ratio*100) };
}

export function gardenPrompt(garden, at, scene) {
  const plant=gardenView(garden,at);
  const parts=[];
  if (plant) {
    const watered=new Date(plant.water+8*HOUR).toISOString().slice(5,16).replace('T',' ');
    parts.push(plant.name+'（'+plant.label+'），你上次浇水是 '+watered+(plant.helped?'，他也帮忙浇过水':''));
  }
  if (Object.hasOwn(blooms,garden?.vase)) parts.push((scene==='reading'?'书架':'窗台')+'摆着'+blooms[garden.vase].name);
  const letter=garden?.letter;
  if (Object.hasOwn(blooms,letter?.id) && at>=letter.at && at-letter.at<24*HOUR)
    parts.push('他已收下你送的'+blooms[letter.id].name+'花笺，不重复赠送');
  return parts.length?'小屋花园（虚拟）：'+parts.join('。')+'。只在相关时聊起，不假定实际快递或QQ送达。':'';
}

export function catView(cat, at) {
  if (!/^[A-Za-z0-9一-鿿]{1,8}$/u.test(cat?.name || '') ||
      !Number.isSafeInteger(cat.since) || at < cat.since) return null;
  const day=t=>Math.floor((t+8*HOUR)/(24*HOUR));
  const hour=new Date(at+8*HOUR).getUTCHours();
  const wait=key=>Math.max(0,Math.ceil(((cat[key]||0)+HOUR-at)/MINUTE));
  const feed=wait('feed_cat'), play=wait('play_cat');
  const sleepy=hour<7 || hour===13 || hour>=23;
  const latest=Math.max(cat.feed_cat||0,cat.play_cat||0);
  const active=latest>0 && at>=latest && at-latest<10*MINUTE;
  const pose=active ? latest===cat.play_cat?'play':'eat' : sleepy?'sleep':'sit';
  const text={play:'正抱着毛线球翻来滚去。',eat:'吃了你给的小点心，正认真舔爪子。',sleep:'把鼻尖藏在尾巴里睡着了。',sit:[
    '两只前爪并得整整齐齐，盯着窗外的小鸟。','抬起一只爪子，跟自己的影子打招呼。','刚把靠垫挤歪，又装作什么都没发生。'
  ][(day(at)+hour)%3]}[pose];
  const bond=cat.bond||0;
  return {name:cat.name,days:day(at)-day(cat.since)+1,bond,feed,play,pose,text,
    trust:bond>=20?'小跟班':bond>=8?'爱蹭你的手':bond>=3?'认得你的脚步':'好奇地看着你'};
}
