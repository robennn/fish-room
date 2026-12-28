const DAY=86400000, ZONE=28800000;
export const storyDay=at=>Math.floor((at+ZONE)/DAY);
const themes=[
  {name:'午后的蛋糕',idea:'食谱里夹了张旧便签，上面写着「给喜欢的人多切一点」。',ask:'今天想烤个蛋糕，你想吃哪种口味？',
   options:['草莓','巧克力'],work:['把草莓切成小扇子，沿着奶油摆一圈。','隔水化开黑巧，留几片碎屑撒在顶上。'],
   result:['草莓奶油蛋糕','双层巧克力蛋糕'],twist:'边缘烤得有点焦，我切掉那一圈，做成了两只小蛋糕杯。',save:'最大那份给你，冰箱里还藏了一把小勺。',link:'kitchen',next:'一起做点心'},
  {name:'窗边的明信片',idea:'翻到一张空白卡纸，刚好能装下窗外那片天。',ask:'给你画张明信片好不好？想看哪片风景？',
   options:['海边','山顶'],work:['用细笔给海浪描一圈白沫。','在山脊的背面添几颗小星星。'],
   result:['白帆与海浪明信片','山顶星夜明信片'],twist:'墨点洇开了，索性把它画成一只路过的小猫。',save:'卡片背后留了一行只有你能看的小字。',link:'post',next:'去做明信片'},
  {name:'花瓣里的信',idea:'整理旧书时掉出两朵压干的小花，还留着一点颜色。',ask:'挑一朵做成花笺吧，你喜欢哪朵？',
   options:['雏菊','绣球'],work:['用细镊子把雏菊的花瓣一片片展平。','把蓝色绣球小花排成弯弯的月牙。'],
   result:['雏菊花笺','蓝绣球花笺'],twist:'风吹走了一瓣，空下来的地方刚好画一颗心。',save:'写给你的是「下一次花开，也想和你一起看」。',link:'garden',next:'去看看花'},
  {name:'藏在书里的礼物',idea:'读到有趣的一页，舍不得把书角折起来。',ask:'想折个书签送你，做成什么样好呢？',
   options:['鲸鱼','兔子'],work:['顺着蓝纸的折痕，翘起小鲸鱼的尾巴。','把两只长耳朵折出来，给兔子点上眼睛。'],
   result:['小鲸鱼书签','长耳兔书签'],twist:'第一张纸折歪了，第二张终于能稳稳夹住书页。',save:'先夹在我喜欢的那页，等你来接着读。',link:'studio',next:'翻翻手账'}
];
export function storyView(shop,at){
  const day=storyDay(at),book=shop?.relationship?.stories,row=book?.days?.[day];
  if(!row||!Number.isInteger(row.kind)||!themes[row.kind])return null;
  const theme=themes[row.kind],start=day*DAY-ZONE,m=(at-start)/60000;
  const picked=['a','b'].includes(row.pick),remembered=['a','b'].includes(row.favorite);
  const choice=picked?row.pick:remembered?row.favorite:day%2?'a':'b';
  const index=choice==='a'?0:1, label=theme.options[index],result=theme.result[index];
  const work=row.work??660,done=row.done??750,readyAt=Math.max(840,done);
  const stage=m<570?0:m<600?1:m<work?2:m<done?3:m<readyAt?4:row.taken?6:5;
  const deferred=m>=660&&m<work;
  const time=n=>n>=1440?'今天暂停':new Date(start+n*60000+ZONE).toISOString().slice(11,16);
  const outcome=result+'做好啦。'+((day+row.kind*2)%5===0?theme.twist:'');
  const selected=(picked?'你选了':remembered?'照着你上次的选择，用了':'这次我自己选了')+label+'。';
  const lines=['今天的小计划还夹在书里。',theme.idea,deferred?selected+(work>=1440?'今天没有空档了。':'行程变了，准备在 '+time(work)+' 动手。'):picked?selected:theme.ask,
    selected+theme.work[index],outcome,theme.save,'你收下了'+result+'，我在手账上画了颗小星星。'];
  const summary=[theme.name,stage>=4?selected:'',stage>=4?outcome:lines[stage],
    stage>=5?lines[stage]:''].filter(Boolean).join(' ');
  return {...theme,day,start,stage,lines,summary,result,picked,label,choice,
    favorite:remembered?theme.options[row.favorite==='a'?0:1]:null,
    work,done,readyAt,deferred,times:[570,600,work,done,readyAt].map(time),choose:stage===2&&m<660&&!picked,ready:stage===5};
}
export function storySlot(slot,life,at){
  const s=storyView(life,at);
  if(!s)return slot;
  const windows=[[570,585,'翻看今天的灵感','reading'],[s.work,s.work+30,'动手准备','diary']];
  if(s.done===750)windows.push([750,760,'收尾检查','tea']);
  if(s.readyAt===840&&s.stage!==6)windows.push([840,850,'把礼物留给你','tea']);
  const bound=m=>s.start+m*60000;
  for(const [from,to,title,scene] of windows){
    if(at<bound(from))return {...slot,until:Math.min(slot.until,bound(from))};
    if(at<bound(to)){
      const baking=from===s.work&&s.link==='kitchen';
      return {kind:'virtual',id:'story',logCode:from===570?'idea':from===s.work?'make':from===750?'check':'save',activityId:from===570?'read-book':baking?'bake':
          from===s.work?({post:'little-doodle',garden:'little-note',studio:'fold-paper'})[s.link]:'tidy-desk',
        scene:baking?'tea':scene,space:baking&&life.bond>=80?'kitchen':undefined,
        since:bound(from),until:bound(to),title:s.name+' · '+title,description:s.lines[s.stage],
        pause:'把手边的东西放稳，先听你说。'};
    }
    if(slot.since<bound(to))slot={...slot,since:bound(to)};
  }
  return slot;
}
