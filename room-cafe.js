const DAY=86400000,HOUR=3600000;
export const drinks=['海盐美式','云朵拿铁','黑巧摩卡'];
export const prices=['亲民','标准','精品'];
export const equipment=['手冲吧台','双头咖啡机','窗边长桌','小院露台'];
export const costs=[180,360,720];
const dayOf=ms=>Math.floor((ms+8*HOUR)/DAY);
export const cafeDate=ms=>new Date(ms+8*HOUR).toISOString().slice(0,10);
export function shift(at){
  const day=dayOf(at),hour=(at+8*HOUR-day*DAY)/HOUR;
  const index=hour>=19?3:hour>=14?2:hour>=9?1:0;
  const nextDay=day+Math.floor(index/3),i=index%3;
  return {at:nextDay*DAY+(1+5*i)*HOUR,hot:(nextDay*7+i)%3,
    label:(index===3?'明天':'今天')+[' 09:00',' 14:00',' 19:00'][i]};
}
export function menu(plan){
  const [drink,tier]=[...plan].map(Number);
  return {drink,tier,label:drinks[drink]+' · '+prices[tier],cost:3+drink,price:6+drink+2*tier};
}
export function ledger(log){
  const days=new Map();
  for(const row of log){
    const day=cafeDate(row.at);
    const r=days.get(day)||{day,cups:0,income:0,expense:0,net:0};
    r.cups+=row.cups;r.income+=row.income;r.expense+=row.expense;
    r.net=r.income-r.expense;days.set(day,r);
  }
  return [...days.values()].reverse();
}
export function report(row){
  const m=menu(row.plan);
  const note=row.hot===m.drink?['今天的冰块都快不够用了，杯壁上的水珠一路滚到托盘里。','我拉了好几朵小云，最后一杯还多画了一只小鱼。','有人问能不能再多一点巧克力碎，我把最后一小勺也加上了。'][row.hot]:
    '好几位客人打听'+drinks[row.hot]+'，我把它记在小黑板上了。';
  return (row.first?'试营业':'这场')+'卖出 '+row.cups+' 杯'+drinks[m.drink]+'，净赚 '+(row.income-row.expense)+' 店金。'+note;
}
export function cafePrompt(shop,at){
  const c=shop.relationship.cafe,next=shift(at);
  const last=c.log.at(-1);
  return '仅聊起虚拟咖啡馆时参考：你经营「潮汐咖啡馆」，阿喵决定菜单、定价和升级。'+
    (c.paused?'已休店。':'下场'+next.label+'，预计'+drinks[next.hot]+'受欢迎。')+
    '主打'+menu(c.plan).label+'，'+equipment[c.level]+'，余额'+c.cash+'店金。'+
    '上次结算于'+cafeDate(last.at)+'，'+report(last)+'不当成现实工作或当前活动。';
}
