// Branches are fixed locally. Cloud saves just the activity, times and two letters.
export const pairs={
  book:{
    name:'看书',minutes:15,scene:'reading',opening:'我把书挪到咱俩中间，翻开哪一页？',
    paths:[
      ['海上来信','信封里掉出一张画着鲸鱼的地图。','追着鲸鱼走','去找寄信人',
        '鲸鱼背上驮着一座图书馆，我把咱俩的名字写在了借书卡上。','灯塔守夜人收到了回信。书的最后一页，灯终于亮了。'],
      ['山间书店','书店打烊前，柜台上只剩两件东西。','翻旧相册','听八音盒',
        '相册最后空了一格，刚好留给两个挤在一起看书的人。','八音盒响起来，书架后的猫咪跟着晃了晃尾巴。']
    ]},
  cook:{
    name:'做饭',minutes:20,scene:'tea',opening:'我把围裙系好啦，今天做点什么？',
    paths:[
      ['番茄面','面条快出锅啦，最后加点什么？','煎个蛋','撒点葱花',
        '两碗番茄面上各躺着一颗太阳蛋。我那颗有一点歪，像在朝你眨眼。','葱花落进红汤里，我给咱俩一人盛了一大碗。'],
      ['饭团','米饭放凉了一点，捏成什么形状？','小猫','小鲸鱼',
        '我用海苔剪了猫胡子，两只饭团排排坐，谁也舍不得先下筷。','鲸鱼饭团的尾巴老是翘起来，我拿芝麻给它点了双小眼睛。']
    ]},
  movie:{
    name:'看电影',minutes:30,scene:'chat',opening:'靠垫放好啦，今天的小放映厅想看哪部？',
    paths:[
      ['云端车站','列车开进云里，车票背面浮出两个站名。','落日站','星光站',
        '列车停在晚霞里。片尾的两张车票拼在一起，刚好是一颗心。','车窗外的星星一盏盏亮起来，原来车厢也是一颗星星。'],
      ['猫咪侦探','小侦探找到一串梅花脚印，要跟去哪儿？','面包房','钟楼',
        '失踪的面包师在给小猫们过生日，奶油沾了侦探一鼻子。','午夜的钟声惊醒一群鸽子，丢失的钥匙就在鸽子窝里。']
    ]},
  walk:{
    name:'散步',minutes:10,scene:'tea',opening:'出门走一小圈吧，往哪边拐？',
    paths:[
      ['海边','浪花退下去，沙滩上多出一条小路。','捡贝壳','画条鱼',
        '捡到两枚刚好能合起来的贝壳，一人一半。','小鱼画完，浪花刚好涌上来。它游回海里啦。'],
      ['花巷','巷子拐角飘来香气，还有细细的铃声。','闻花香','找铃声',
        '白色的小花落在肩头，我把它夹进了散步手记。','原来是花店门口的小猫。它一路把咱俩送到了巷口。']
    ]}
};
export function pairView(run){
  if(!Object.hasOwn(pairs,run?.mode))return null;
  const def=pairs[run.mode],picks=/^[ab]{1,2}$/.test(run.picks)?run.picks:'';
  const path=def.paths[Number(picks[0]==='b')];
  const options=!picks?def.paths.map(p=>p[0]):picks.length===1?path.slice(2,4):[];
  const trail=!picks?'':path[0]+(options.length?'':' · '+path[picks[1]==='a'?2:3]);
  const line=!picks?def.opening:options.length?path[1]:path[picks[1]==='a'?4:5];
  const result=options.length?(trail?'这次停在了「'+trail+'」，下一段留白。':'这次就这样安安静静地待了一会儿。'):line;
  const step=picks.length+1;
  const prompt=line+(options.length?' 双人'+step+'A · '+options[0]+'，双人'+step+'B · '+options[1]+'。':'');
  return {name:def.name,scene:def.scene,trail,line,options,prompt,result,step};
}
export function pairDiary(shop,day){
  const rows=shop?.relationship?.company?.pairs||[];
  const notes=rows.filter(r=>new Date(r.ended+28800000).toISOString().slice(0,10)===day)
    .slice(0,3).map(r=>{
      const p=pairView(r);
      return p&&[p.name,p.trail,r.early?'提前结束':p.result].filter(Boolean).join(' · ');
    }).filter(Boolean);
  return notes.length?'小屋虚拟双人活动，不代表线下经历或真实观影。'+notes.join(' / '):undefined;
}
