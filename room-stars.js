// Each bit is one tile, row major. Repeating the same tap cancels it.
const routes=[41,178,316,455,81,216,355,489,131,263,391,63,152,291,425,95,193,323,460,111,224,360,496,123,259,394,31,159];
const cross=[11,23,38,89,186,308,200,464,416];
export const skyPages=[
  ['小鲸座','鲸鱼翻了个身，把一整片星光拍到了窗台上。'],
  ['纸船座','给小船装上星光，今晚就让它顺着银河漂吧。'],
  ['猫爪座','看，最亮的那颗刚好落在肉垫上。'],
  ['风铃座','等风经过，星星也会叮叮当当地响。'],
  ['雏菊座','白天朝着太阳，到了夜里就朝我们开花。'],
  ['糖罐座','我留了两颗最甜的，一人一颗，刚刚好。'],
  ['羽毛座','要是把这根羽毛夹进书里，故事会飞起来吗？'],
];
export function starDay(at) {
  return Math.floor((at+28800000)/86400000);
}
export function starBoard(day, taps=0) {
  const left=routes[day%routes.length]^taps;
  const lights=cross.reduce((bits,m,i)=>left&(1<<i)?bits^m:bits,511);
  const hint=cross.findIndex((_,i)=>left&(1<<i));
  return {lights,hint,done:lights===511,page:day%7};
}
export function starPrompt(stars,at) {
  const day=starDay(at);
  if(stars?.day!==day) return '';
  return '今天他在小屋和你一起点亮了「'+skyPages[day%7][0]+'」星图。仅聊到点星时参考，是虚拟小游戏，不是现实观星，不重复发奖。';
}
