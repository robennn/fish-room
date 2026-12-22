import {decorCatalog,items} from './room-values.js';
import {score} from './room-music.js';

export const prizes=[
  [3,'推开窗的早晨','1013523065'],
  [9,'松果邮差','1165303125'],
  [18,'月光在杯底','2058306531'],
  [27,'两个人的灯塔','0215032621'],
  [36,'回家的最后一班船','0156185032'],
].map(([need,title,code])=>({...score('duet-'+code),need,title}));

const medals=['铜','银','金'];
const count=n=>Number.isSafeInteger(n)&&n>0?n:0;
const bits=(mask,n)=>(count(mask)&((1<<n)-1)).toString(2).split('1').length-1;

// Rebuild from durable room counters. Moving furniture or removing favorites never costs a badge.
export function hall(shop={}){
  const {cat,gifts,decor,garden,journey,relationship}=shop;
  const letters=Object.entries(relationship?.mail||{}).filter(([id,m])=>
    /^post-[0-3][0-5][0-3]$/.test(id)&&count(m?.opened)>0&&m.opened>=m.due).length;
  const trips=['shore','grove','peak'].reduce((n,id)=>n+count(journey?.visits?.[id]),0);
  const events=Object.keys(journey?.events||{}).filter(k=>/^(shore|grove|peak)[01]a$/.test(k)).length+
    Object.keys(journey?.finds||{}).filter(k=>/^(shore|grove|peak)[01]$/.test(k)).length;
  const flowers=['sun','tulip','iris'].filter(id=>count(garden?.collection?.[id]?.count)).length;
  const furniture=Object.keys(decorCatalog).filter(id=>Object.hasOwn(decor||{},id)).length;
  const presents=Object.keys(items).filter(id=>count(gifts?.[id])).length;
  const rows=[
    ['♡','心有灵犀','亲密度','点',count(shop.bond),[10,60,160],'bond','我们的故事'],
    ['🎁','礼物清单','送过不同礼物','种',presents,[1,3,6],'store','礼物商店'],
    ['🪴','布置达人','拥有家具','件',furniture,[2,4,7],'decor','布置小屋'],
    ['🐾','小猫信任','猫咪好感','点',count(cat?.bond),[1,8,20],'cat','一起养猫'],
    ['🌷','四季花匠','收获不同花卉','种',flowers,[1,2,3],'garden','小花园'],
    ['⛵','一路有风','旅行后打开行囊','次',trips,[1,5,15],'travel','外出探索'],
    ['🧭','奇遇手记','收集不同奇遇结局','种',events,[1,4,12],'travel','外出探索'],
    ['🎨','灵感作坊','她完成练习','次',count(shop.studio?.total),[1,10,30],'studio','她的生活'],
    ['✦','银河拾光','收录星座','种',bits(shop.stars?.mask,7),[1,3,7],'stars','一起点星'],
    ['🍮','甜点图鉴','收录点心','种',bits(shop.kitchen?.mask,12),[1,6,12],'kitchen','双人厨房'],
    ['✉','时光邮差','拆开回信','封',letters,[1,3,10],'mail','时光信箱'],
    ['⏳','并肩时光','结束的陪伴','分钟',Math.floor(count(relationship?.company?.total)/60000),[10,60,600],'company','陪伴模式'],
  ].map(([icon,title,label,unit,value,goals,tab,link])=>{
    const level=goals.filter(n=>value>=n).length;
    const target=goals[level]??goals[2];
    const left=Math.max(0,target-value);
    return {icon,title,label,unit,value,goals,tab,link,level,target,left,
      tip:left?'距'+medals[level]+'章还差 '+left+' '+unit:'金章已点亮'};
  });
  const total=rows.reduce((sum,r)=>sum+r.level,0);
  const next=rows.filter(r=>r.left).sort((a,b)=>a.left/a.target-b.left/b.target)[0];
  return {rows,total,next,tracks:prizes.filter(t=>t.need<=total),reward:prizes.find(t=>t.need>total)};
}
export function awardReply(shop){
  if(!shop)return '小屋还没同步好，等一会儿再查吧。';
  const {total,next,reward,tracks}=hall(shop);
  return ['小屋徽章 '+total+' / 36，已解锁 '+tracks.length+' 首纪念曲。',
    next?next.title+' · '+next.label+' '+next.value+' '+next.unit+'，'+next.tip+'。去「'+next.link+'」看看吧。':'十二类金章都亮啦！',
    reward?'再点亮 '+(reward.need-total)+' 枚就能听《'+reward.title+'》。':'五首纪念曲都能在小屋电台里听啦。'].join('\n');
}
