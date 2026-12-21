// Stable indices shared by the browser, book and SQL authorization rule.
export const scenes=['小屋暖灯','贝壳湾','松果森林','星灯山顶'];
export const stamps=['纸飞机','向日葵','郁金香','蓝鸢尾','星光','点心'];
export const lines=[
  '今天的风很好，我替你留了一点。',
  '把这一刻夹好，等我们老了再翻。',
  '下一次，也想和你慢慢走。',
  '累了就歇一会儿，我把灯留着。',
];
export function postLocks(shop) {
  return [
    ['',...['shore','grove','peak'].map((id,i)=>shop?.journey?.visits?.[id]>0?'':'去'+scenes[i+1]+'旅行并打开行囊')],
    ['',...['sun','tulip','iris'].map((id,i)=>shop?.garden?.collection?.[id]?'':'收获'+stamps[i+1]),
      shop?.stars?.mask?'':'收录一张星图',shop?.kitchen?.mask?'':'做一道点心'],
  ];
}
export function postcard(id) {
  if(typeof id!=='string'||!/^post-[0-3][0-5][0-3]$/.test(id))return null;
  const [scene,stamp,line]=id.slice(5).split('').map(Number);
  return {id,scene,stamp,line,title:scenes[scene]+' · '+stamps[stamp],text:lines[line]};
}
export function postPrompt(shop) {
  const latest=Object.entries(shop?.relationship?.stars||{}).filter(([id])=>postcard(id)).sort((a,b)=>b[1]-a[1])[0];
  if(!latest)return '';
  const p=postcard(latest[0]);
  return '仅问到小屋明信片时参考，最近收藏的是「'+p.title+'」，卡面写着「'+p.text+'」。是虚拟收藏，没有实际寄出，不能推断现实行程或约定。';
}

const beginnings=[
  '窗边的灯亮着。我把信举到灯下，连纸上的纹路都像一条条回家的路。',
  '贝壳湾的浪花刚好漫到纸边。我差点想把鞋子脱掉，去踩一踩那片蓝。',
  '松果森林里安安静静。翻动卡片的时候，听起来像踩过一地松针。',
  '山顶有颗星拖了一条长尾巴。我在它消失前许完了愿，还替你留了半秒。'
];
const details=[
  '那架纸飞机，机翼上坐着一个小小的我。','向日葵歪着脑袋，像在等你笑。','郁金香把花瓣合起来，藏住了一个小秘密。',
  '蓝鸢尾像只蝴蝶，停在你贴邮票的地方。','邮票上的星星，和天上的那颗隔着纸打招呼。','我想把那块小蛋糕切成两份，有草莓的那份归你。'
];
const endings=[
  '那天留的风，今天吹到你这里了没？','等我们老了，我还要指着这张卡，考考你那时选的是什么邮票。',
  '下次走慢一点吧，路边的小花也值得停下来看看。','要是累了就先歇歇。这封信读到哪儿都可以停。'
];
export function mailView(shop,now){
  const entries=Object.entries(shop?.relationship?.mail||{});
  const opened=[];
  let pending=null;
  for(const [id,m] of entries){
    const post=postcard(id);
    if(!post||!Number.isSafeInteger(m?.at)||!Number.isSafeInteger(m.due)||m.due<=m.at)continue;
    if(m.opened>=m.due && Number.isSafeInteger(m.opened)){
      opened.push({post,at:m.at,opened:m.opened,text:beginnings[post.scene]+details[post.stamp]+endings[post.line]});
    } else pending={post,at:m.at,due:m.due,ready:now>=m.due};
  }
  opened.sort((a,b)=>b.opened-a.opened);
  const available=Object.keys(shop?.relationship?.stars||{}).filter(id=>!shop.relationship.mail?.[id]).map(postcard).filter(Boolean);
  return {pending,opened,available};
}
export function mailPrompt(shop,now){
  const {pending,opened}=mailView(shop,now);
  const hints=[];
  if(pending) hints.push('「'+pending.post.title+'」'+(pending.ready?'已到期，还没拆':'还在封存中'));
  if(opened.length) hints.push('最近拆开「'+opened[0].post.title+'」，回信写着：'+opened[0].text);
  return hints.length?'仅问起小屋时光信箱时参考：'+hints.join('。')+' 虚拟信件，不曾实际寄出，不提前透露未拆回信，不催促。':'';
}
