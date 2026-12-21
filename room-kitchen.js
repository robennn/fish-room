// IDs are stable positions in the shared recipe book. Append new recipes at the end.
export const flavors=[
  ['🍓','草莓','红裙子上缀满小点点，咬开有点酸。'],
  ['🍋','柠檬','切开像个小太阳，闻着清爽，酸得眯眼。'],
  ['🍫','巧克力','棕色小方块，在手心里会慢慢化掉。'],
  ['🍵','抹茶','一勺绿绿的细粉，微苦，回味有茶香。'],
];
export const methods=[
  ['烘烤','边边要烤成金黄，掰开能听见咔嚓一声。','我来铺烘焙纸，等边沿变成金色就出炉。'],
  ['冷藏','想用凉凉的小勺，挖一口会轻轻晃的甜点。','我来拌奶油，放进冰箱，等它凝成软软的一层。'],
  ['清蒸','想掀开盖子，看见一团冒着热气的软云朵。','我来调米浆，咱们给小蒸笼盖好盖子。'],
];
const recipes=[
  ['草莓心酥','我把果酱挤成了心形，烤完居然像两只碰头的小鱼。'],
  ['莓果雪顶杯','上面那颗最大最红的草莓，已经推到你那一边了。'],
  ['草莓云朵糕','一掰开，粉粉的热气就跑到了鼻尖上。'],
  ['柠檬月牙饼','月亮被我咬弯了，剩下的半弯正好泡茶。'],
  ['柠檬奶冻','刚才轻轻碰了一下杯子，里面的小太阳还在晃。'],
  ['柠香米糕','趁热闻闻，我在米浆里藏了一点点柠檬皮。'],
  ['可可棋盘酥','黑白格子排得这么整齐，先从哪个角落下口呀？'],
  ['黑巧慕斯','我想把勺背上的巧克力刮干净，结果鼻尖也沾了一点。'],
  ['可可流心糕','中间那一小汪巧克力，得拿你那半块蘸着吃。'],
  ['抹茶叶片酥','叶脉是我拿小叉子压的，挑片最漂亮的给你。'],
  ['抹茶薄雾杯','奶油上那层绿雾，吹一下就变成一片小山坡。'],
  ['抹茶青团糕','刚出笼的小绿团挤在一起，像雨后冒头的苔藓。'],
];
export const kitchenDay=at=>Math.floor((at+28800000)/86400000);
export function recipe(id) {
  if(!Number.isInteger(id)||!recipes[id]) return null;
  const flavor=Math.floor(id/3), method=id%3;
  const [name,note]=recipes[id];
  return {id,flavor,method,name,note,formula:flavors[flavor][1]+' · '+methods[method][0]};
}
export function menu(day) {
  const target=recipe(day*5%12);
  return {...target,clue:flavors[target.flavor][2]+methods[target.method][1]};
}
export function kitchenPrompt(kitchen,at) {
  const today=kitchenDay(at), target=menu(today);
  if(kitchen?.day===today) return '今天你们在双人厨房完成了虚拟点心「'+target.name+'」。只在相关话题提起，不能推断现实饮食或冰箱库存。';
  return '仅被问小屋双人厨房今日想吃什么时提示：'+target.clue+' 这是虚拟游戏，不是现实饮食需求。';
}
