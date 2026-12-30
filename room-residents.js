export const residents=[
 ['小满','花店店员','说话轻轻的，擅长救活蔫掉的花。',2,[
 '小满教我把花枝斜剪，插进浅水里。','她认出了我的水壶，留给我一枝绣球。','我们把绣球压在旧书里，约好下回拆开。','压花干透了，我和小满把它贴成了窗边的花签。','她让我挑下一束花的配色，我选了海蓝和白。','一起给门边的花桶换了水。','我们把零散的花枝扎成了一小束。']],
 ['阿栞','书店管理员','安静，偶尔一本正经地开玩笑。',0,[
 '阿栞帮我从最高一层取下了一本海岛图册。','她把我上次没看完的那页夹好了。','书里掉出半张旧地图，她提议去找另一半。','我们在书套里找到了另半张，拼起来竟然是书店的旧址。','她让我在图册旁写了一张推荐卡。','我们给书架重新排了颜色。','她念了一段很短的诗，我猜错了结尾。']],
 ['麦麦','面包店学徒','热情，喜欢分享刚出炉的新品。',3,[
 '麦麦从烤箱旁探出头，跟我打了招呼。','她请我试吃新蛋糕，我说奶油有点甜。','她记下了上次的建议，试着少放一勺糖。','我尝了改过的那一版，这回能吃出草莓的酸味了。','我们一起给这款蛋糕取名叫初夏。','我们在柜台前商量下一季的口味。','我帮麦麦把新写的价签摆正了。']],
 ['颜颜','自由插画师','随性，出门总带一本小速写簿。',6,[
 '颜颜借给我一支很软的铅笔。','她翻开速写簿，里面画着上次见面的橱窗。','我们各画了半条街，留着下回拼在一起。','两张画接上了，路灯却一高一矮，像在踮脚。','我们把高出的那盏灯改成了月亮。','我们在纸边试了几种傍晚的颜色。','我和颜颜互相猜对方画的是什么。']],
 ['栗子','宠物店店员','爱小动物，常常忘了自己手里还拿着猫玩具。',8,[
 '栗子教我先把手伸低一点，让橘猫自己靠近。','那只橘猫闻了闻我的手，栗子说它记住我了。','我们用纸箱搭了个猫窝，等它自己进去。','栗子指给我看，橘猫已经在纸箱里睡着了。','我们给纸箱挂上了小鱼形的门牌。','我们轮流拿逗猫棒陪橘猫跑了一圈。','栗子和我一起收拾了散开的毛线。']],
 ['林姨','咖啡馆常客','总坐在靠街的位置，记得每个人爱喝什么。',5,[
 '林姨把靠窗的座位让给我看海。','她记得我喜欢靠窗，朝我招了招手。','我们在杯垫背面画了一艘小帆船。','林姨把上次的帆船杯垫带来了，还添了一座灯塔。','我们把杯垫装进了店里的小相框。','我们一边喝茶一边数经过的白帆。','林姨教我用杯子压住被风吹起的菜单。']]
].map(([name,job,description,place,stories],id)=>({name,job,description,place,stories,id}));

export function relation(count=0){
  return count>=12?'挚友':count>=6?'朋友':count>=3?'熟悉':count>=1?'认识':'陌生';
}
export function meeting(person,n){
  const p=residents[person];
  if(!p||!Number.isInteger(n)||n<1)return '';
  return p.stories[n<=5?n-1:5+(n-6)%2];
}
const pairs=[
  [[0,1],'花瓣借书证',[
    '小满想办压花读书会，托我约阿栞一起挑书。',
    '阿栞说旧书不能夹鲜花，小满听成了读书会办不成。',
    '我把两人约到一起。原来阿栞已经裁好透明书签袋，正等小满的花瓣。',
    '读书会散场后，小满和阿栞交换了第一张花瓣借书证，约好每月一起选书。']],
  [[2,5],'靠窗的试吃席',[
    '麦麦请林姨当新品的第一位试吃员，我帮忙画了张邀请卡。',
    '林姨只吃了一小口就把面包包起来，麦麦悄悄问我，是不是烤硬了。',
    '林姨拿出两只小袋子给我看。原来她想把另一半带给老朋友尝尝。',
    '麦麦把新面包做成一对小圆包。林姨说，以后靠窗这桌就叫试吃席。']],
  [[3,4],'橘猫的肖像',[
    '栗子托我问颜颜，愿不愿意给店里的橘猫画一张像。',
    '颜颜交来一张空椅子的画。栗子以为她忘了主角，有点失落。',
    '我把画翻过来，背面贴着一只剪纸橘猫。颜颜说它想坐哪儿就坐哪儿。',
    '栗子和颜颜一起给纸猫做了六个小场景，我投给了那张晒太阳的窗台。']]
];
export function pairLine(pair,step){
  return pairs[pair]?.[2][step-1]||'';
}
export function friendship(town,id){
  const i=pairs.findIndex(([ids])=>ids.includes(Number(id)));
  const n=town?.links?.[i]?.step;
  if(!n||!pairLine(i,n))return '';
  const [ids,title]=pairs[i];
  return ids.map(j=>residents[j].name).join('和')+' · '+title+' · '+['邀约','误会','说开了','好朋友'][n-1]+'（'+n+'/4）'+pairLine(i,n);
}
export function residentReply(shop,text){
  const town=shop?.relationship?.town;
  const p=residents.find(p=>text.includes(p.name));
  if(!p||text.length>15||!/(最近怎么样|熟吗|是谁|上次.*做了什么|认识吗|最近在干嘛)[？?呀啊呢]*$/.test(text))return '';
  const f=town?.friends?.[p.id];
  return f?'我和'+p.name+'已经见过 '+f.count+' 天啦。上次见面，'+meeting(p.id,f.count)+friendship(town,p.id):'还没正式认识'+p.name+'呢。';
}
export function residentHint(shop){
  const friends=Object.entries(shop?.relationship?.town?.friends||{}).filter(([id])=>residents[id]);
  if(!friends.length)return '';
  return '小镇虚拟居民，只有聊到时才提，不当成现实联系人，不虚构后续。'+friends.map(([id,f])=>
    residents[id].name+'（'+relation(f.count)+'）上次：'+meeting(id,f.count)+friendship(shop.relationship.town,id)).join('');
}
