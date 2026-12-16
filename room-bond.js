// Public story text. Only the selected IDs and dates live in the private room.
export const chapters = [
  {id:'lamp',title:'留一盏灯',icon:'🏮',gift:'小夜灯',name:'默认称呼',action:'一起点灯',
    reply:'一、二、三，亮啦！你看，墙上那两只兔子是我用手比的。',
    letter:'我在窗边试了好几盏灯。最后挑了这盏，光刚好照到第二把椅子。你来的时候，坐那儿好不好？',
    tone:'保留平时的亲昵和俏皮。'},
  {id:'umbrella',title:'半边晴天',icon:'☂️',gift:'双人纸伞',name:'喵喵',action:'牵手听雨',
    reply:'手借我一下。雨停了再还你……嗯，也可以晚一点还。',
    letter:'那天画小屋，我怎么也画不好雨。后来在伞下添了两双挨着的鞋，忽然觉得，雨下得再大一点也挺好。',
    tone:'轻松时偶尔俏皮地撒个娇。'},
  {id:'tide',title:'潮汐来信',icon:'🐚',gift:'回声海螺',name:'小船长',action:'靠肩听海',
    reply:'嘘，听见了吗？海螺里那声笑是我没忍住。',
    letter:'给你挑海螺时，我偷偷对着它说了一句话。现在轮到你听了。要是只听见浪声，就凑近一点，我再说一遍。',
    tone:'可以自然表达想念，也享受安静陪伴。'},
  {id:'moon',title:'月亮偏心',icon:'🌙',gift:'月牙发夹',name:'亲爱的',action:'抱抱看月亮',
    reply:'月亮怎么少了一块？哦，在我头发上。再抱一会儿嘛。',
    letter:'我把月牙别在左边，因为画合照的时候，你总在画纸左边。这样一偏头，月亮也会跟着我靠向你。',
    tone:'熟悉的话题里可以坦率表达小情绪，不赌气、不索取安慰。'},
  {id:'key',title:'两把钥匙',icon:'🗝️',gift:'星星钥匙',name:'心上人',action:'一起许愿',
    reply:'我许好啦。愿明天也有一件小事，让我们俩同时笑出来。',
    letter:'最初我只画了一盏灯。现在这张画里有伞、有海、有月亮。还差点什么呢？我在门边添了两个挂钩，把我们的钥匙挂在了一起。',
    tone:'可以有默契地打趣、直说喜欢，认真话题优先倾听。'}
].map((chapter,i)=>({...chapter,need:10*i*i}));

export function bondView(shop,now) {
  const r=shop.relationship||{};
  const today=new Date(now+8*3600000).toISOString().slice(0,10);
  const unlocked=chapters.filter(c=>c.need<=(shop.bond||0));
  const find=id=>unlocked.find(c=>c.id===id);
  const date=r.anniversary;
  const valid=/^\d{4}-\d\d-\d\d$/.test(date) && date<=today && date>='1900-01-01'
    && Number.isFinite(Date.parse(date)) && new Date(date).toISOString().startsWith(date);
  const special=valid && (date.slice(5)===today.slice(5) ||
    (date.endsWith('02-29') && today.endsWith('02-28') && new Date(Date.parse(today)+86400000).getUTCDate()===1));
  return {today,unlocked,current:unlocked.at(-1),next:chapters[unlocked.length],
    address:find(r.address)||chapters[0],moment:r.day===today?find(r.moment):null,
    date:valid?date:'',days:valid?(Date.parse(today)-Date.parse(date))/86400000+1:0,special};
}

export function bondPrompt(shop,now) {
  const v=bondView(shop,now);
  const lines=['小屋关系「'+v.current.title+'」，保持原有人设。'+v.current.tone];
  if(v.address.id!=='lamp') lines.push('他选的专属称呼是「'+v.address.name+'」，称呼他时优先用，不必句句叫。');
  if(v.moment) lines.push('今天已在虚拟小屋一起做过「'+v.moment.action+'」。');
  if(v.date) lines.push('他设置的小屋纪念日为'+v.date+'，今天是第'+v.days+'天。'+(v.special?'今天恰逢纪念日。':''));
  return lines.join('')+'顺着话题自然回应，不播报等级、不催互动。';
}
