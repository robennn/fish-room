import {outfit,seasons} from './room-wardrobe.js';

// Date, motif, scene, two choices with their keepsake and ending.
export const stories={
 spring:['春日压花','✿','窗缝里飞进一片花瓣，她拿来一本厚书。夹在哪一页好呢？',
 ['夹在第一页','花瓣扉页','她在花瓣下面画了一把小伞。“等下次下雨，这页就有地方躲啦。”'],
 ['放进书末','春末书签','合上书，花梗正好露出一截。她说，读到结尾就能重新遇见春天。']],
 summer:['盛夏风铃','♫','冰水杯上挂满小水珠，她拎着刚串好的贝壳，想给窗边添一点声音。',
 ['挂在窗边','贝壳风铃','第一阵风只响了半声。她凑近吹了口气，把另外半声补给你。'],
 ['挂在门口','迎客铃','她试着进进出出三次，最后一次绷不住笑了。“好啦，以后听见它就知道你来啦。”']],
 autumn:['秋日邮局','❧','桌上躺着一片金黄的叶子，叶脉很像一张地图。她把笔递了过来。',
 ['画一条回家路','落叶地图','两条小路在叶柄汇合，她在尽头画了一扇亮着灯的窗。'],
 ['做一枚叶印','琥珀邮戳','她把叶子涂上橙色压在纸上，抬起时，指尖也印上了一个小小的秋天。']],
 winter:['初雪夜灯','❄','她用白纸剪了好多雪花，桌上只剩一只空玻璃罐。今晚做点什么？',
 ['装一盏雪灯','初雪罐灯','灯一亮，天花板上就下起了纸做的雪。她把最亮的那片指给你看。'],
 ['贴一扇雪窗','六角窗花','两片雪花贴歪了，她干脆在中间添了一条围巾。“看，它们在挤着取暖。”']],
 newyear:['元旦 · 第一声钟','✦','她把一张空白日历摊平，留出新年的第一个小格子。',
 ['画一轮朝阳','日出贴纸','她又在太阳边画了两杯热茶，说今年第一杯要慢慢喝。'],
 ['写一个愿望','新年纸卷','她把纸折得很小。“先藏一年，等下一个元旦再看看我们走了多远。”']],
 lunar:['春节 · 门前的福','福','一张刚写好的福字还泛着墨光。她扶着门，等你帮忙看位置。',
 ['正着贴','朱红门笺','她退后两步，郑重敲了敲门。“新年第一位客人，请进！”'],
 ['倒着贴','福到剪纸','纸角轻轻翘起来，她按住那一角，小声念了一句：“福到了，你也到了。”']],
 lantern:['元宵 · 灯谜铺','灯','她藏了两张谜底，只肯给你看灯笼的轮廓。',
 ['挑兔子灯','月兔灯','纸兔耳朵一晃，谜底掉了出来。上面写着“团圆”，还粘了一点糯米粉。'],
 ['挑小鱼灯','游鱼灯','一尾纸鱼从墙上游到桌角。她追着光，把谜底“年年有余”念给你听。']],
 boat:['端午 · 香草结','舟','她摊开两束彩线，手边的香囊只差最后一颗结。',
 ['系成小船','艾草小舟','小船一头高一头低。她托在掌心，说这样正好能乘风破浪。'],
 ['系成叶子','青叶香囊','她在叶尖留了一小段线，轻轻一晃，艾草的香气就散开了。']],
 bridge:['七夕 · 纸上的河','♡','她把深蓝色纸铺在桌上，两颗星星隔着一条银色的河。',
 ['折一座桥','星河小桥','桥身弯了一点，两颗星便一起滚到了正中央。'],
 ['放一艘船','银河纸舟','船帆被她画成月牙。“风向刚好，今晚能捎一句晚安过去。”']],
 moon:['中秋 · 月亮的影子','☾','她端着一块圆月饼，窗外的月亮刚好也落在盘子里。',
 ['分成两半','半月瓷盘','她把两半轻轻往一起推。“原来拼一个满月，只要我们各挪一点点。”'],
 ['泡一壶茶','桂花茶盏','两朵桂花漂过杯口，她低头一看，茶里也藏着一个月亮。']],
 pumpkin:['万圣夜 · 小小恶作剧','☆','纸南瓜还没有表情。她偷偷把剪刀背在身后，问你想吓谁。',
 ['剪个鬼脸','尖牙南瓜','她刚学着南瓜龇牙，自己先笑出了声。今晚的恶作剧只吓到了她自己。'],
 ['剪个笑脸','笑眼南瓜','笑眼透出暖光。她把糖摆成一条小路，一直通到你的座位。']],
 xmas:['圣诞 · 窗前的星','★','她踮着脚比了比树顶，手里攥着一颗金星和一串小铃铛。',
 ['把星星挂高','树梢金星','星星在玻璃上多映出一颗。她眨眨眼：“这颗归你，那颗归我。”'],
 ['一起系铃铛','红绳银铃','她把红绳打成两个挨在一起的结。轻轻一碰，小屋里就响起了第一声圣诞铃。']]
};
// Gregorian MMDD for lunar 1/1, 5/5, 7/7 and 8/15. Leap months are skipped.
const dates=[
 '0129 0531 0829 1006','0217 0619 0819 0925','0206 0609 0808 0915','0126 0528 0826 1003',
 '0213 0616 0816 0922','0203 0605 0805 0912','0123 0624 0824 1001','0211 0612 0812 0919',
 '0131 0601 0801 0908','0219 0620 0820 0927','0208 0610 0810 0916','0128 0530 0828 1004',
 '0215 0618 0817 0924','0204 0607 0807 0913','0124 0527 0826 1002','0212 0614 0814 0920',
 '0201 0603 0803 0910','0122 0622 0822 0928','0210 0611 0811 0917','0130 0531 0731 1005','0217 0619 0819 0925'
];
const names=['spring','summer','autumn','winter'],day=86400000;
const iso=ms=>new Date(ms).toISOString().slice(0,10);
export function windows(year){
  const rows=[];
  function add(key,md,early,late){
    const t=Date.UTC(year,Number(md.slice(0,2))-1,Number(md.slice(2)));
    rows.push({key,id:year+key,start:iso(t-early*day),end:iso(t+late*day)});
  }
  for(let i=0;i<4;i++){
    const t=Date.UTC(year,2+3*i,1);
    rows.push({key:names[i],id:year+names[i],start:iso(t),end:iso(Date.UTC(year,5+3*i,0))});
  }
  add('newyear','0101',2,2);add('pumpkin','1031',2,1);add('xmas','1225',3,1);
  const lunar=dates[year-2025]?.split(' ');
  if(lunar){
    add('lunar',lunar[0],1,6);add('lantern',lunar[0],-13,15);
    ['boat','bridge','moon'].forEach((k,i)=>add(k,lunar[i+1],1,1));
  }
  return rows;
}
export function festival(shop,at){
  const date=iso(at+28800000),year=Number(date.slice(0,4)),season=outfit(shop,at).season;
  const rows=[year-1,year,year+1].flatMap(windows);
  const active=rows.filter(r=>r.start<=date&&date<=r.end);
  const regular=active.find(r=>r.key===names[season]),special=active.find(r=>!names.includes(r.key));
  const next=rows.filter(r=>r.start>date&&!names.includes(r.key)).sort((a,b)=>a.start.localeCompare(b.start))[0];
  const {festivalBook:book={},festoon:mode='auto'}=shop.relationship||{};
  const current=[special,regular].filter(Boolean);
  const theme=mode==='off'?null:mode==='season'?regular:special||regular;
  return {date,season,label:seasons[season]+'天',current,next,book,mode,theme};
}
export function ending(id,choice){
  const key=id.slice(4);
  return Object.hasOwn(stories,key)&&[0,1].includes(choice)?stories[key][3+choice]:null;
}
export function festivalPrompt(shop,at){
  const f=festival(shop,at);
  return '小屋限定故事，仅聊起时参考：'+f.current.map(r=>{
    const e=ending(r.id,f.book[r.id]?.choice);
    return stories[r.key][0]+(e?'，一起选了「'+e[0]+'」，留下「'+e[1]+'」':'（尚未选择）');
  }).join('；')+'。只属于虚拟小屋。';
}
