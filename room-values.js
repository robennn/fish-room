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
export function placedDecor(decor, scene) {
  return Object.entries(decorCatalog).filter(([id])=>decor?.[id] === true).map(([id,[name,spot]])=>{
    if (id==='whale' && scene==='rest') spot='扶手椅上';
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
