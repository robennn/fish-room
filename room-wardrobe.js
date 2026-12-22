export const hair=['微卷长发','高马尾','齐颈短发'];
export const clothes=['樱粉碎花开衫','海风水手衫','栗色格纹西装','雾蓝围巾大衣'];
export const pins=['不戴发饰','珊瑚蝶结','金色星夹','白雏菊'];
export const seasons=['春','夏','秋','冬'];
export const presets=['001','112','220','033'];
export function outfit(shop,at,choice=shop?.relationship?.outfit){
  const month=new Date(at+28800000).getUTCMonth();
  const season=Math.floor(((month+10)%12)/3);
  const mode=/^[0-2][0-3][0-3]$/.test(choice)&&typeof choice==='string'?choice:'auto';
  const code=mode==='auto'?presets[season]:mode;
  const [h,c,p]=[...code].map(Number);
  return {season,mode,code,h,c,p,label:[hair[h],clothes[c],pins[p]].join(' · ')};
}
export function wardrobePrompt(shop,at){
  const look=outfit(shop,at);
  return '小屋今日穿搭（虚拟）：'+look.label+'。仅聊起你的发型或衣着时参考。';
}
