export const sections=[
  ['日常',['log','story','studio','growth','cafe']],
  ['陪伴',['company','bond','stars','kitchen','music']],
  ['小屋',['map','decor','wardrobe','garden','cat']],
  ['探索',['town','travel','festival','awards','surprises']],
  ['收藏',['album','post','mail','store','bag']]
];
function el(tag,cls,text=''){
  const n=document.createElement(tag);
  n.className=cls;n.textContent=text;
  if(tag==='button')n.type='button';
  return n;
}
export function navigation(tabs,buttons,go){
  const groups=el('nav','home-sections'),links=el('div','home-links');
  groups.setAttribute('aria-label','小屋分类');
  const controls=sections.map(([name,ids])=>{
    const b=el('button','',name);
    b.onclick=()=>go(ids[0]);
    groups.append(b);
    return b;
  });
  tabs.append(groups,links);
  let last=-1;
  return (active,attention)=>{
    const index=sections.findIndex(([,ids])=>ids.includes(active));
    if(index<0)return;
    if(last!==index){
      links.replaceChildren(...sections[index][1].map(id=>buttons[id]));
      last=index;
    }
    sections.forEach(([name,ids],i)=>{
      const b=controls[i],pending=ids.some(id=>attention.has(id));
      b.setAttribute('aria-pressed',String(i===index));
      b.setAttribute('aria-label',name+(pending?'，有待处理事项':''));
      b.classList.toggle('pending',pending);
      for(const id of ids){
        buttons[id].setAttribute('aria-pressed',String(id===active));
        buttons[id].classList.toggle('pending',attention.has(id));
      }
    });
  };
}
export function drawLog(grid,readDay,today,view,open,pending){
  const box=el('section','daybook'),nav=el('div','daybook-week');
  const head=el('header','daybook-title');
  const day=view.day>=today-6&&view.day<=today?view.day:today;
  const rows=readDay(day).reverse();
  const date=n=>new Date(n*86400000).toISOString().slice(5,10).replace('-',' / ');
  head.append(el('strong','',day===today?'今天的生活记录':date(day)+' 的生活记录'),el('small','',rows.length+' 条 · 北京时间'));
  box.append(head);
  for(let i=6;i>=0;i--){
    const n=today-i,b=el('button','',i===0?'今天':i===1?'昨天':date(n).slice(-2)+'日');
    b.setAttribute('aria-label',date(n));b.setAttribute('aria-pressed',String(day===n));
    b.onclick=()=>{view.day=i?n:null;grid.replaceChildren();drawLog(grid,readDay,today,view,open,pending);};
    nav.append(b);
  }
  box.append(nav);
  if(day===today&&pending.size){
    const links=el('div','daybook-actions');
    for(const [id,label] of pending){
      const b=el('button','',label+' ›');b.onclick=()=>open(id);links.append(b);
    }
    box.append(links);
  }
  if(!rows.length)box.append(el('p','daybook-empty',day===today?'今天还没有记录，等她开始下一件小事吧。':'这天没有留下小屋记录。'));
  const list=el('ol','daybook-list');
  for(const row of rows){
    const line=el('li','');
    line.append(el('time','',row.time),el('span','',row.kind),el('div','',row.text));
    if(row.tab){
      const b=el('button','','查看');b.setAttribute('aria-label','查看'+row.text);b.onclick=()=>open(row.tab);line.append(b);
    }
    list.append(line);
  }
  box.append(list,el('small','','近七天的虚拟小屋片段。日常只记录同步时看到的活动，时间为首次记录时间。'));
  grid.append(box);
}
