export const spaces = [
  {id:'bedroom',name:'月光卧室',need:20,when:'夜间休息、午睡',detail:'床头给你留了一盏小灯，兔子靠着枕头守夜。',tab:'company',link:'一起小憩'},
  {id:'balcony',name:'海风阳台',need:50,when:'晴天傍晚、白天茶歇',detail:'把藤椅往旁边挪一点，就能一起听风铃、看白帆。',tab:'stars',link:'一起点星'},
  {id:'kitchen',name:'暖光厨房',need:80,when:'早、中、晚三餐',detail:'汤碗旁边留着一只小碟子，正好放你们做的点心。',tab:'kitchen',link:'做份点心'},
  {id:'yard',name:'绣球庭院',need:100,when:'晴天早上 8 点',detail:'顺着石板路绕过小喷泉，看看哪朵绣球先开。',tab:'garden',link:'照顾小花园'},
];

export function unlocked(bond){
  return spaces.filter(s=>Number.isFinite(bond)&&bond>=s.need);
}

// Retain the six original scene keys for the fallback atlas and furniture editor.
export function inSpace(slot,bond,rain){
  const available=unlocked(bond);
  const put=(i,title,description,pause)=>({...slot,space:spaces[i].id,
    title:title||'在'+spaces[i].name+'里'+slot.title,description:description||slot.description,pause:pause||slot.pause});
  if(slot.kind!=='virtual'||slot.id==='travel'||slot.id==='accompany')return slot;
  if(available[0]&&['sleep','nap'].includes(slot.activityId))
    return put(0,slot.id==='sleep'?'在月光卧室里睡觉':'在卧室里午睡');
  if(available[2]&&['breakfast','lunch','dinner'].includes(slot.activityId))
    return put(2,'在暖光厨房吃'+({breakfast:'早饭',lunch:'午饭',dinner:'晚饭'})[slot.activityId]);
  if(rain)return slot;
  if(available[3]&&slot.id==='wake-up'){
    if(slot.activityId==='water-pot')return put(3,'在庭院'+slot.title);
    return {...put(3,'在绣球庭院照顾花草','沿着石板路走一圈，给树荫下的绣球浇点水。','把水壶放到石阶上，转过来听你说。'),
      activityId:'yard-flowers',scene:'tea'};
  }
  if(available[1]&&(slot.id==='window-break'||['morning-tea','noon-tea','slow-wake'].includes(slot.id)&&
    ['morning-tea','tea-break','warm-cup','refill-tea'].includes(slot.activityId))){
    const {reason,autonomous,...base}=slot;
    return {...base,space:'balcony',activityId:'balcony-tea',scene:'tea',title:'在海风阳台喝茶',
      description:'一只小船慢慢驶过屋顶那边，风铃跟着响了两声。',pause:'把茶杯放回小圆桌，挪出身边的藤椅。'};
  }
  return slot;
}
export function spacesPrompt(shop){
  const names=unlocked(shop?.bond).map(s=>s.name);
  return names.length?'小屋已开放客厅和'+names.join('、')+'。地图预览不代表去了那里。':'';
}
