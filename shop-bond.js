import { chapters, bondView } from './room-bond.js';

function node(tag,text,cls='') {
  const n=document.createElement(tag);
  n.className=cls;
  n.textContent=text;
  return n;
}

export function drawBond(grid,shop,now,act,draft) {
  const v=bondView(shop,now);
  const wrap=node('div','','bond-book');
  const head=node('section','','bond-head');
  head.append(node('small','我们的故事  /  第 '+v.unlocked.length+' 章'),
    node('strong',v.current.icon+' '+v.current.title),
    node('span',v.next?'亲密度 '+shop.bond+'  ·  再攒 '+(v.next.need-shop.bond)+' 点解锁「'+v.next.title+'」':'五章已集齐  ·  亲密度 '+shop.bond));
  if(v.next){
    const bar=node('progress','');
    bar.max=v.next.need; bar.value=shop.bond; bar.setAttribute('aria-label','下一章进度');
    head.append(bar);
  }
  wrap.append(head);
  function button(label,action,item) {
    const b=node('button',label);
    b.type='button'; b.onclick=()=>act(action,item());
    return b;
  }
  const daily=node('section','','bond-row');
  daily.append(node('strong',v.moment?'今天的约会 · '+v.moment.action:'今天一起做什么？'));
  if(v.moment) daily.append(node('p','「'+v.moment.reply+'」'),node('small','亲密度已增加 1 点，明天再约吧。'));
  else {
    daily.append(node('small','每天任选一次，亲密度 +1 · 北京时间零点刷新'));
    for(const c of v.unlocked) daily.append(button(c.icon+' '+c.action,'together',()=>c.id));
  }
  const names=node('section','','bond-row');
  names.append(node('strong','在 QQ 私聊里，叫你什么好？'));
  for(const c of v.unlocked){
    const b=button(c.name,'address',()=>c.id);
    b.disabled=c===v.address;
    b.setAttribute('aria-pressed',String(b.disabled));
    names.append(b);
  }
  const calendar=node('section','','bond-row');
  calendar.append(node('strong',v.days?'我们的第 '+v.days+' 天':'选一个值得记住的日子'));
  if(v.special) calendar.append(node('p','纪念日快乐！今天换我来点灯，你只管坐到我旁边。'));
  const date=node('input','');
  date.type='date'; date.min='1900-01-01'; date.max=v.today;
  date.setAttribute('aria-label','小屋纪念日');
  date.value=draft.date??v.date;
  const save=button('保存纪念日','anniversary',()=>date.value);
  date.oninput=()=>{draft.date=date.value; save.disabled=!date.value||!date.validity.valid||date.value===v.date;};
  save.disabled=!date.value||!date.validity.valid||date.value===v.date;
  calendar.append(date,save);
  if(v.date) calendar.append(button('清除','anniversary',()=>''));
  calendar.append(node('small','仅保存在私有小屋，供她聊天时记起。'));
  wrap.append(daily,names,calendar,node('strong','她的信与纪念品 · '+v.unlocked.length+' / '+chapters.length));
  for(const c of chapters){
    if(!v.unlocked.includes(c)){
      wrap.append(node('small','🔒 '+c.title+' · '+c.need+' 点解锁「'+c.action+'」','bond-locked'));
      continue;
    }
    const letter=node('details','','bond-letter');
    letter.append(node('summary',c.icon+' '+c.title+'　·　'+c.gift),node('p',c.letter));
    letter.open=draft[c.id]??(c===v.current);
    letter.ontoggle=()=>{draft[c.id]=letter.open;};
    wrap.append(letter);
  }
  grid.append(wrap);
}
