import { workPage } from './room-studio.js';
import { score } from './room-music.js';

export function parcel(shop,now){
  const p=shop?.relationship?.surprises?.pending;
  if(!Number.isSafeInteger(p?.at)||!Number.isSafeInteger(p.due)||p.due<=p.at||now<p.at)return null;
  const progress=(now-p.at)/(p.due-p.at);
  const clue=progress>=1?'有个系好丝带的小盒子，写着「给你」。':
    progress<.34?'抽屉里多了一只牛皮纸袋，袋口折得很仔细。':
    progress<.76?'听见脚步声，她把手边的东西藏到了背后。':'桌角落着一小段丝带，剪口还有点歪。';
  return {at:p.at,due:p.due,ready:progress>=1,clue};
}
const destinations={shore:'贝壳湾',grove:'松果森林',peak:'星灯山顶'};
function memory(g){
  const moments=[];
  if(Object.hasOwn(destinations,g.trip))moments.push('想起上次去'+destinations[g.trip]+'，我还想把沿途的风也包进这份礼物里。');
  if(g.moments>=60000)moments.push('我们一起待过的那些分钟，攒起来已经有 '+Math.floor(g.moments/60000)+' 分钟啦。我喜欢各自忙着、又知道你在的感觉。');
  if(g.stars>0)moments.push('我们一起点亮星图的时候，我最喜欢最后一颗亮起来的瞬间。');
  if(g.treats>0)moments.push('想起你在双人厨房猜中我想吃的点心，我就想，这次换我猜猜你喜欢什么吧。');
  if(g.cat>0)moments.push('每次看着我们一起养的小猫，我都觉得小屋里又多了一点热闹。');
  return moments[g.seed%(moments.length||1)]||'总想在你推开小屋的门时，给你留点意想不到的小东西。';
}
export function present(g){
  const n=g.seed;
  let state=n;
  const pick=a=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return a[Math.floor(state/4294967296*a.length)];};
  const object=pick(['一盏小灯','一颗纽扣','一朵纸花','一片晚霞','一只小船']);
  const note=memory(g);
  const base={at:g.at,opened:g.opened,note};
  if(g.kind===0){
    const title=pick(['趁你还没发现','写给推门的你','信纸的另一边','藏在口袋里的话']);
    const start=pick(['这封信写到一半，我停下来把纸角压了又压。','想好久要怎么开头，最后还是决定直接叫你一声。','写第一行的时候，我偷偷笑了一下。']);
    const end=pick(['下次见面，哪怕只是坐一小会儿也好。','今天不用特意回信，读到这里就当我们碰了碰手。','要是今天碰巧有点累，这一页就借你当个靠垫。']);
    return {...base,kind:'亲笔信',title,text:'阿喵：\n'+start+'\n'+note+'\n我在信封上画了'+object+'。'+end+'\n—— 大鱼仆'};
  }
  if(g.kind===1){
    const work=workPage([g.at,0,0,0],n%1000);
    return {...base,kind:'小画',title:work.title,text:work.text,work};
  }
  if(g.kind===2){
    const song=score('duet-'+pick([0,1,2])+pick([0,1,2])+Array.from({length:8},()=>pick([1,2,3,5,6,8,3])).join(''));
    return {...base,kind:'器乐小曲',title:song.title,text:'前半句是我藏东西时的脚步，后半句是你打开礼物时的样子。',song};
  }
  const where=pick(['窗边','枕头旁','书页间','小巷里']);
  return {...base,kind:'小诗',title:where+'的秘密',text:where+'躲着'+object+'，\n'+pick(['等一阵风，','等一声晚安，','等月亮下班，'])+'\n等你推门的时候，\n'+pick(['把今天悄悄照亮。','把藏了好久的温柔还给你。','把整个黄昏送给你。'])};
}
export function surprisePrompt(shop,at){
  const p=parcel(shop,at);
  if(p)return p.ready?'只在聊起小屋惊喜时提示有礼物可拆，尚未拆开，不猜内容。':
    '你正在小屋悄悄准备一份礼物。被问秘密时可以俏皮地卖个关子，不剧透品类、内容、完成时间，不主动反复提起。';
  const g=shop?.relationship?.surprises?.history?.at(-1);
  if(!g)return '';
  const card=present(g);
  return '仅问起最近拆开的小屋惊喜时参考：虚拟'+card.kind+'《'+card.title+'》。没有实际快递，不声称发过文件。';
}
