import { roomRoutine, roomPlan } from './room-routine.js';

export const routes = {
  shore: {
    name:'贝壳湾', minutes:15, reward:3,
    steps:['沿着木栈道往海边走，风把头发吹得有点乱。','蹲在潮水边，等浪花退回去。','沿着沙滩往回走，鞋子里好像进沙子了。'],
    notes:[
      ['粉纹贝壳','捡到一枚像小耳朵的贝壳。我凑过去听了半天，听见自己的头发被风吹得沙沙响。'],
      ['海玻璃','沙子里有一点绿光。我把那颗海玻璃举到眼前，隔着它看了一会儿薄荷色的海。'],
      ['帆船邮票','邮局的窗子正对着码头。我挑了一张小帆船邮票，贴上去的时候，窗外那艘船也开了。'],
    ],
  },
  grove: {
    name:'松果森林', minutes:60, reward:6,
    steps:['踩着松针铺成的小路，去找藏在林子里的木桥。','坐在桥边听水声，看一只松鼠忙着搬家。','拍掉裙角的小草叶，顺着溪水往家走。'],
    notes:[
      ['松果','一颗松果咚地掉在脚边。我抬头看了看，松鼠也探出头看我。那我就当它送我的啦。'],
      ['蕨叶书签','捡起一片细细的蕨叶，夹进随身的小本子。合上书的时候，像给整片森林盖了一条被子。'],
      ['木头纽扣','林间小铺的老奶奶让我挑一颗木头纽扣。上面有一圈一圈的年轮，正好够我数到桥的另一头。'],
    ],
  },
  peak: {
    name:'星灯山顶', minutes:180, reward:10,
    steps:['背着小包沿石阶上山，走几步就想回头看风景。','在山顶的观景台歇脚，给远处的小房子数屋顶。','背着装满小发现的行囊，沿着石阶慢慢下山。'],
    notes:[
      ['星星徽章','山顶有一台压徽章的小机器。我摇得太用力，星星有点歪，别在包上倒像它在朝你眨眼。'],
      ['云朵拓印','风把地图吹得鼓起来。我用铅笔拓下石碑上的云纹，纸上也有了一小片会飘的云。'],
      ['铜铃','山顶小铺挂着一排铜铃。我挑了声音最小的那颗，放在口袋里，走一步它就轻轻答应一声。'],
    ],
  },
};

const beijing = at => new Date(at+28800000).toISOString();
export const travelClock = at=>beijing(at).slice(11,16);
export function travelView(journey,at) {
  const today=beijing(at).slice(0,10);
  const left=journey?.day===today ? Math.max(0,2-journey.used) : 2;
  const trip=journey?.trip;
  if (!Object.hasOwn(routes,trip?.id) || !Number.isSafeInteger(trip.at) ||
      !Number.isSafeInteger(trip.back) || trip.back<=trip.at) return {left};
  const route=routes[trip.id];
  const progress=Math.min(1,Math.max(0,(at-trip.at)/(trip.back-trip.at)));
  const away=at<trip.back;
  const step=Math.min(2,Math.floor(progress*3));
  return {left,trip,route,away,step,percent:Math.floor(progress*100),
    eta:(beijing(trip.back).slice(0,10)>today?'明天 ':'')+travelClock(trip.back),
    description:away?route.steps[step]:'已经回到小屋，等你一起打开行囊。'};
}

export function roomSchedule(journey,at) {
  const travel=travelView(journey,at);
  if(!travel.away) return {routine:roomRoutine(at,true), upcoming:roomPlan(at,true)};
  const {trip,route,description}=travel;
  const routine={id:'travel',activityId:trip.id,scene:'chat',kind:'virtual',
    title:'在'+route.name+'探索',description,pause:'在路上停下脚步，看看你的消息。',
    since:trip.at,until:trip.back};
  const first={...roomRoutine(trip.back,true),since:trip.back};
  first.title='回到小屋，'+first.title;
  return {routine,upcoming:[first,...roomPlan(trip.back,true).slice(0,2)]};
}

export function tripPrompt(journey,at) {
  const {route,away,eta,description}=travelView(journey,at);
  if(away) return '虚拟出游：正在'+route.name+'，'+description+'预计北京时间'+eta+'回家。聊天时仍在路上，不说自己在家，不预告还没拿到的纪念品。';
  if(route) return '已从'+route.name+'回到小屋，行囊尚未打开，里面的东西暂时保密。';
  const last=journey?.last;
  if(!Object.hasOwn(routes,last?.id) || at<last.opened || at-last.opened>86400000) return '';
  const note=routes[last.id].notes[last.variant];
  return note?'最近一次虚拟出游去了'+routes[last.id].name+'，带回'+note[0]+'。游记：'+note[1]+' 仅在聊到旅行时参考，不当作现实出行。':'';
}
