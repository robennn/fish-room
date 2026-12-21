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
