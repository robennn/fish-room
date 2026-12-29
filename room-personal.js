// All prose stays on the clients. The shared home stores only dates, choices and quantities.
export const goods={
  tea:['热奶茶','口','喝了几口热奶茶'],cake:['草莓蛋糕','份','吃了一份草莓蛋糕'],
  flowers:['雏菊花束','天','雏菊谢了，洗好花瓶等下一束'],
  soap:['泡泡浴球','颗','洗澡时用了一颗泡泡浴球'],whale:['鲸鱼抱枕','只','抱着小鲸鱼歇了会儿'],
  pencils:['彩色铅笔','盒','用彩铅给手账添了点颜色'],brush:['画笔','支','拿新画笔练习了几笔'],
  seed:['花种','包','把花种播进了小花盆'],bread:['面包','个','拿面包当了点心'],
  snack:['猫零食','包','给小猫分了一包零食'],book:['小镇故事书','本','翻开一本新书']
};
// Pick a useful stop on eligible outings without scheduling a new trip.
export function errand(shop,at){
  const p=shop?.relationship?.personal;
  const day=Math.floor((at+28800000)/86400000);
  const s=shop?.studio;
  if(!p||p.saving||p.spentDay===day||!(s?.wallet>=4))return;
  const need=[
    [0,'book','下一本想自己挑。'],
    [6,'brush','画画的时候想试试细一点的线。'],
    [2,'seed','想在小花盆里播点新种子。'],
    [3,'bread','想留一块面包当点心。'],
    [8,'snack','回家时想给小猫带点好吃的。']
  ].filter(([,k])=>!p.bag?.[k]?.qty&&(k!=='snack'||shop.cat?.name));
  if(!need.length)return;
  const favorite=['brush','book','seed','bread'][s.favorite];
  const pick=(day%2===0&&need.find(([,k])=>k===favorite))||need[day%need.length];
  if(pick)return {place:pick[0],name:goods[pick[1]][0],reason:pick[2]};
}
export const books=[
  {name:'海鸥寄来的信',pages:[12,36,68,96,96],choices:['跟着邮船','留在灯塔'],tokens:['邮船票根','灯塔剪影'],
    first:'借着窗边那点光翻开第一页。海鸥居然叼着一封没有地址的信。',
    question:'邮船要开了，守灯人还在等回信。你想让我先读哪条线？',
    paths:[
      ['船舱底下有一整箱退信。看见那张皱掉的船票，突然有点心酸。','邮差把信一封封送回写信人的手里。原来他们也在等自己的消息。','我在票根上画了只歪歪的海鸥。夹在你那一页，算我们一起出过海啦。'],
      ['守灯人每晚多亮一分钟灯。他怕有只小海鸥不认路。','小海鸥回来了，脚边系着守灯人小时候写的信。读完好想去吹吹海风。','把那座小灯塔剪成了书签，灯顶上特意给你留了一颗星。']
    ]},
  {name:'雨巷里的钟表铺',pages:[8,24,51,84,84],choices:['修好怀表','推开后门'],tokens:['黄铜表盘','雨巷门牌'],
    first:'新书第一行就下雨了。钟表铺门口，所有的钟都停在四点零七分。',
    question:'柜台上有块怀表，背后还有扇虚掩的门。你说先看哪个？',
    paths:[
      ['怀表里藏着一张照片。照片背后那行字，读得我鼻尖酸酸的。','指针走起来的瞬间，她终于赶上了那趟车。这一页我看了两遍。','画了张圆圆的表盘书签，指针停在我们翻开它的那一刻。'],
      ['推开门竟然还是那条巷子，只是雨停了，孩子们正在跳格子。','钟表匠找到小时候的自己，陪他玩到天黑。我也跟着松了口气。','做了张小门牌书签，写了四个字，随时回来。']
    ]},
  {name:'面包树下的夏天',pages:[10,30,57,88,88],choices:['打开食谱','爬上树屋'],tokens:['麦穗压花','树屋地图'],
    first:'书里的面包树开花了，风一吹，整条街都是烤黄油的味道。',
    question:'树下捡到一本食谱，树上还挂着软梯。我们从哪儿接着读？',
    paths:[
      ['食谱上每行字都不一样，原来整条街的人都来添过一笔。','最后一道菜只写了“多放一副碗筷”。读到这里有点想你。','压了一小枝麦穗做书签，留给下一次一起翻书的我们。'],
      ['树屋里全是小朋友们没敢寄出去的愿望。我在这页停了好久。','风把小纸条吹散了，第二天每家门口都多了一份早餐。','我画了张通往树屋的小地图，最上面那级台阶留给你。']
    ]}
];
export function chapter(b){
  const book=books[b?.volume];
  if(!book||!Number.isInteger(b.stage)||book.pages[b.stage]==null)return;
  const text=b.stage===0?book.first:b.stage===1?book.question:book.paths[b.pick]?.[b.stage-2];
  if(!text)return;
  return {...book,text,page:book.pages[b.stage],total:book.pages[4],token:b.stage===4?book.tokens[b.pick]:null};
}
export function personalLine([,type,key,n,pick]){
  if(type==='chapter'){
    const c=chapter({volume:key,stage:n,pick});
    return c?'《'+c.name+'》第 '+(n+1)+' 天 · '+c.text:'';
  }
  if(type==='share')return '咖啡馆分成 · 10 店金换入 1 枚零花贝壳';
  const item=goods[key];
  if(!item)return '';
  if(type==='buy')return '花 1 枚零花贝壳买了'+item[0];
  if(type==='gift')return '你送的'+item[0];
  if(type==='use')return item[2]+(n===0&&key!=='flowers'?'，已经用完啦':'');
  return '';
}
export function stockText(k,o){
  if(k==='flowers')return ['已凋谢','花瓣开始卷边','盛开','刚换上清水'][o.qty];
  if(k==='book')return o.qty?'等着翻开':'已上书架';
  if(['pencils','brush','whale'].includes(k))return o.qty+goods[k][1]+' · 用过 '+(o.used||0)+' 次';
  return o.qty?'还剩 '+o.qty+' '+goods[k][1]:'已用完';
}
export function personalPrompt(shop,at=Date.now()){
  const p=shop?.relationship?.personal;
  if(!p)return '';
  const b=p.serial,c=chapter(b);
  const lines=['仅为虚拟小屋经历，切题才说，不推断阿喵的真实生活。'];
  if(c)lines.push('连载《'+c.name+'》第 '+(b.stage+1)+' 天，读到 '+c.page+'/'+c.total+' 页。'+c.text+
    (b.pick!=null?'已选'+c.choices[b.pick]+(b.together?'（阿喵选的）':'（自己选的）')+'，不重复问。':'')+
    (c.token?'书签已收进小屋。':''));
  const stock=Object.entries(p.bag||{}).filter(([k])=>Object.hasOwn(goods,k));
  if(stock.length)lines.push(stock.map(([k,o])=>goods[k][0]+'（'+(o.source==='gift'?'阿喵送的':'自己买的')+'，'+stockText(k,o)+'）').join('、'));
  const wish=errand(shop,at);
  if(wish)lines.push('如果有空想买'+wish.name+'，还没买。'+wish.reason);
  lines.push('自己的钱包还有 '+(shop.studio?.wallet||0)+' 枚贝壳。最近记录：'+(p.log||[]).filter(x=>x[1]!=='chapter').slice(-3).map(personalLine).join('，'));
  return lines.join(' ');
}

export async function personalCommand(room,text){
  const q=text.normalize('NFKC').replace(/[。!?！？]$/u,'');
  if(!/^(?:看看|查看)?(?:她的|你的)?(?:小屋连载|连载|小抽屉|个人物品|小钱包|书架)$|^连载选?\s*[AB12]$/i.test(q))return '';
  const shop=room.care.shop,p=shop?.relationship?.personal;
  if(!p)return '等小屋同步好，我再翻给你看呀。';
  const b=p.serial,c=chapter(b);
  if(/小抽屉|个人物品/.test(q))return Object.entries(p.bag).map(([k,o])=>goods[k][0]+' · '+stockText(k,o)).join('\n')||'小抽屉还是空的呢。';
  if(q.includes('小钱包'))return '我有 '+shop.studio.wallet+' 枚零花贝壳。'+(p.saving?'最近在攒钱。':'逛小镇每天最多花一枚，还要留三枚。');
  if(q.includes('书架'))return (p.shelf||[]).slice(-5).reverse().map(x=>{const v=chapter(x);return '《'+v.name+'》 · '+v.token;}).join('\n')||'等我读完第一本，就有书签给你啦。';
  if(!c)return '还没翻开第一本呢，等我白天在家有空的时候读。';
  const pick=q.match(/^连载选?\s*([AB12])$/i);
  if(pick){
    if(b.stage!==1||b.pick!=null)return '这一页现在不用选啦。';
    const i=/[A1]/i.test(pick[1])?0:1;
    const result=await room.trade({action:'personal',item:b.start+':'+i,expected:shop.revision});
    return result.status==='ok'?'夹好啦，下次就读「'+c.choices[i]+'」。':'刚刚进度变了，再看看连载吧。';
  }
  return '《'+c.name+'》 · 第 '+(b.stage+1)+' 天，读到 '+c.page+' 页。\n'+c.text+
    (b.stage===1?(b.pick==null?'\n回「连载A」选'+c.choices[0]+'，或「连载B」选'+c.choices[1]+'。':'\n选好了「'+c.choices[b.pick]+'」。'):'');
}
