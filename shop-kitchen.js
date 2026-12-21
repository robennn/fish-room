import { flavors, methods, kitchenDay, menu, recipe } from './room-kitchen.js';

function el(tag,cls,text='') {
  const e=document.createElement(tag);
  e.className=cls;
  e.textContent=text;
  return e;
}
function btn(label,fn,pressed) {
  const b=el('button','',label);
  b.type='button';
  b.onclick=fn;
  if(pressed!==undefined) b.setAttribute('aria-pressed',String(pressed));
  return b;
}
export function drawKitchen(grid,state,now,act,draft) {
  const day=kitchenDay(now), target=menu(day), kitchen=state.kitchen||{};
  const paid=kitchen.day===day, known=id=>!!(kitchen.mask & (1<<id));
  if(draft.day!==day) Object.assign(draft,{day,flavor:null,method:null,view:null});
  const panel=el('div','duet-kitchen');
  grid.append(panel);
  function draw() {
    panel.replaceChildren();
    const head=el('div','duet-title');
    head.append(el('strong','','今日点心铺'),el('span','',paid?'今日心愿已完成 · ♡ +1':'今日心愿 · ♡ +1'));
    const clue=el('div','duet-clue',paid?'今天的'+target.name+'正合我意！再试试别的口味吧。':'我想吃这样的点心……'+target.clue);
    panel.append(head,clue);
    const row=(key,title,labels)=>{
      const group=el('div','duet-row');
      labels.forEach((label,i)=>group.append(btn(label,()=>{
        draft[key]=i;draft.view=null;draw();
        panel.querySelectorAll('.duet-row')[key==='flavor'?0:1].children[i].focus({preventScroll:true});
      },i===draft[key])));
      panel.append(el('strong','',title),group);
    };
    row('flavor','01　你挑口味',flavors.map(([icon,label])=>icon+' '+label));
    row('method','02　选个做法，我来帮忙',methods.map(([label])=>label));
    const selected=draft.flavor!==null && draft.method!==null?recipe(draft.flavor*3+draft.method):null;
    const card=recipe(draft.view);
    const tray=el('div','duet-tray');
    tray.setAttribute('aria-live','polite');
    if(card && known(card.id)) {
      const plate=el('div','duet-plate shape-'+card.method,flavors[card.flavor][0]);
      plate.style.setProperty('--flavor',['#ec8795','#f4c752','#97604a','#96b873'][card.flavor]);
      const caption=el('div','');
      caption.append(el('strong','',card.name),el('small','',card.formula),el('p','',card.note));
      if(!paid) caption.append(el('small','',card.flavor===target.flavor?'口味对啦，再换个做法试试？':card.method===target.method?'做法猜对了，再看看口味吧。':'今天想吃的是另一种口味和做法。'));
      tray.append(plate,caption);
    } else tray.append(el('span','',draft.method===null?'食材都准备好啦。':methods[draft.method][2]));
    const cook=btn('一起做点心',()=>{
      draft.view=selected.id;
      if(known(selected.id) && (paid || selected.id!==target.id)) draw();
      else act('cook',day+'-'+selected.id);
    });
    cook.disabled=!selected;
    cook.className='duet-cook';
    panel.append(tray,cook);
    const book=el('div','duet-recipes');
    let count=0;
    for(let id=0;id<12;id++) {
      const r=recipe(id), seen=known(id);
      if(seen) count++;
      const page=btn(seen?r.name:'◇ '+r.formula,()=>{
        Object.assign(draft,{flavor:r.flavor,method:r.method,view:id});
        draw();
      });
      page.disabled=!seen;
      book.append(page);
    }
    panel.append(el('strong','','双人食谱　'+count+' / 12'),book,
      el('small','','食材免费，可反复试做。点已收录的点心翻看留言。每天北京时间零点换心愿，首次做对亲密度 +1。'));
  }
  draw();
}
