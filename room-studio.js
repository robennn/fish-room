// Both clients reconstruct the same page from a numeric record.
export const interests=[
  {name:'绘画',icon:'🎨',scene:'diary',title:'调一盘水彩',detail:'先把天空铺湿，再等颜色慢慢融到一起。',pause:'先洗一下画笔，听你说。',
    supplies:['水彩颜料','细尖勾线笔','棉浆画纸','珠光颜料'],why:'想把天快黑时，云边那一圈亮亮的颜色留下来。'},
  {name:'阅读',icon:'📖',scene:'reading',title:'读故事，写页边小记',detail:'遇到喜欢的句子就停一停，试着给它写个别的结尾。',pause:'在这一页夹张书签，听你说。',
    supplies:['短篇故事集','压花书签','方格手账','蘸水钢笔'],why:'想读一个很短的故事，合上书以后还能想它好久。'},
  {name:'唱歌',icon:'🎵',scene:'voice',title:'哼一段新旋律',detail:'用指尖敲着拍子，试试最后一个音多停半拍。',pause:'把耳机挪开一点，听你说。',
    supplies:['五线谱本','小节拍器','拇指琴','手摇八音盒'],why:'有些旋律走着走着就忘了，这次想好好记下来。'},
  {name:'烹饪',icon:'🍮',scene:'tea',title:'试做一份小点心',detail:'把用量记在小纸片上，再画一颗星标出喜欢的味道。',pause:'擦干净手，过来啦。',
    supplies:['星形饼干模','陶瓷量勺','甜点图鉴','小烤盘'],why:'想练习做两人份的小点心，给你留一份漂亮的。'}
];
export const stamp=at=>new Date(at+28800000).toISOString().slice(0,16).replace('T',' ');
export function supply(skill,before){
  // Rotate successive wishes of the same kind, including both art slots.
  const n=Math.floor(before/8)*2+Number(before%8>=[2,5,6,7][skill]);
  return interests[skill].supplies[n%4];
}
export function studioView(s){
  if(!s?.plan?.length||!interests[s.wish]||s.xp?.length!==4) return null;
  const skills=interests.map((spec,i)=>{
    const xp=s.xp[i], level=1+Math.floor(Math.sqrt(xp/3));
    return {...spec,xp,level,base:3*(level-1)**2,target:3*level**2};
  });
  return {skills,top:s.total?skills.reduce((a,b)=>a.xp>=b.xp?a:b):null,
    wish:supply(s.wish,s.bought),next:interests[s.plan[0][1]],count:s.works.length};
}
export function studioSlot(slot,s){
  const pair=s?.plan?.find(([finish])=>finish===slot.until&&slot.since===finish-3600000);
  if(!pair||!['afternoon-craft','evening-craft'].includes(slot.id))return null;
  const h=interests[pair[1]];
  if(!h)return null;
  return {...slot,activityId:'studio-'+pair[1],scene:h.scene,title:h.title,description:h.detail,pause:h.pause,
    autonomous:true,reason:s.bought&&s.favorite===pair[1]?'最近买了喜欢的用品，想多练一会儿。':'给自己留了一小时练习'+h.name+'。'};
}

const skies=['蜜桃色','薄荷色','暮紫色','琥珀色','蓝莓色','蔷薇色'];
const places=['灯塔','山间小屋','归帆'];
const characters=['寄信的小狐狸','住在钟里的小鸟','戴草帽的鲸鱼','提灯的橘猫','收集雨声的小熊'];
const objects=['一粒带着海风的糖','一枚会发光的纽扣','一张画着月亮的车票','一片很轻的云','一朵藏在书里的花','一颗睡着的星星','一小瓶日落'];
const endings=['它把宝贝放在了门边。第二天，门外多了一排来串门的小脚印。','它决定把宝贝寄给远方的朋友。信封太小，便把想念写到了背面。','它在窗边等到夜色变蓝。后来它才知道，原来那个等它回家的人，就是灯光。','它在地图上画了一个圈，写下“下次两个人一起来”。'];
const scenes=['月光','晚风','海浪','灯火','雨声','晨雾','云影'];
const lines=['落在摊开的书页上','从窗帘的缝里溜进来','在杯沿绕了半圈','在树梢停了一小会儿','悄悄坐上了空椅子'];
const verses=['我把最后一行空着，等你来写。','我没有出声，怕惊醒你的梦。','数到第三拍，刚好是你的名字。','你看，连影子都慢慢挨近了。'];
const flavors=['桂花','蜜桃','草莓','柚子','青梅','橙子'];
const desserts=['牛奶冻','小松饼','酸奶杯','冰沙','夹心饼干'];

export function workPage(record,index){
  const [at,skill,cost,bought]=record;
  const seed=Math.floor(at/60000)+index*7919;
  let state=seed>>>0;
  const pick=list=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return list[Math.floor(state/4294967296*list.length)];};
  const page={id:'work-'+(index+1),at,skill,seed,cost,gift:cost?supply(skill,bought-1):''};
  const scene=pick(scenes),object=pick(objects);
  if(skill===0){
    const palette=pick([0,1,2,3,4,5]),shape=pick([0,1,2]);
    return {...page,palette,shape,kind:'水彩小画',title:skies[palette]+'的'+places[shape],
      text:['给晚归的小船留一束光。','山路拐弯的地方，有一扇亮着的窗。','风把帆吹得鼓鼓的，像装满了明天。'][shape]};
  }
  if(skill===1){
    if(index%2) return {...page,kind:'短故事',title:object,text:pick(characters)+'在回家的路上捡到了'+object+'。'+pick(endings)};
    return {...page,kind:'小诗',title:scene+'的脚步',text:scene+'，'+pick(lines)+'。\n'+pick(verses)};
  }
  if(skill===2){
    const notes=Array.from({length:7},()=>pick([0,2,4,7,9,12]));
    notes.push(0);
    return {...page,kind:'旋律手稿',title:scene+'的小调',notes,text:scene+pick(lines)+'，\n'+pick(verses)};
  }
  const title=pick(flavors)+pick(desserts);
  return {...page,kind:'给你的信',title:'留给你的'+title,text:'见字如面。\n今天试了'+title+'，'+pick(['第一份没舍得吃，','挑了最好看的那一份，','特意留了一小份，'])+
    '想等你来尝。要是能把味道装进信封，我还想附上'+object+'。\n—— 大鱼仆'};
}

export function studioPrompt(s){
  const view=studioView(s);
  if(!view)return '';
  const last=s.works.length?workPage(s.works.at(-1),s.works.length-1):null;
  return '虚拟小屋的兴趣手账：'+(view.top?'最熟练的是'+view.top.name+'，最近练习了'+interests[s.lastSkill].name+'。':'刚开始安排兴趣练习。')+
    '正在为'+view.wish+'攒钱（自己的贝壳 '+s.wallet+' / '+s.price+'）。'+
    (last?'作品集最新一页是'+stamp(last.at)+'的'+last.kind+'《'+last.title+'》：'+last.text+(last.gift?' 当时买了'+last.gift+'。':''):'暂时没有完成的作品。')+
    '仅在切题时聊起，已完成的作品可在小屋「她的生活」查看，不索要钱、不声称现实消费或已发送文件。';
}
