import {drinks,prices,equipment,costs,menu,shift,ledger,report,cafeDate} from './room-cafe.js';

function el(tag,cls,text=''){
  const n=document.createElement(tag);n.className=cls;n.textContent=text;
  if(tag==='button')n.type='button';
  return n;
}
export function drawCafe(grid,shop,now,act,draft){
  const c=shop.relationship?.cafe,next=shift(now);
  const box=el('section','cafe'),sign=el('div','cafe-sign');
  grid.append(box);
  const button=(label,on,cls='')=>{
    const b=el('button',cls,label);b.onclick=on;return b;
  };
  const send=item=>act('cafe',item);
  sign.append(el('strong','','潮汐咖啡馆'),el('span','',!c?'筹备中':c.paused?'打烊中':equipment[c.level]+' · 营业中'));
  box.append(sign);
  if(draft.base!==c?.plan){delete draft.plan;draft.base=c?.plan;}
  if(c){
    const stats=el('div','cafe-stats');
    for(const [label,value] of [['可用店金',c.cash],['累计售出',c.cups+' 杯'],['口碑',c.stars]]){
      const cell=el('div','');cell.append(el('small','',label),el('strong','',String(value)));stats.append(cell);
    }
    const last=c.log.at(-1);
    box.append(stats,el('p','cafe-note','店长手记 · '+cafeDate(last.at)+'　'+report(last)));
  }else box.append(el('p','cafe-note','“我来磨豆子、接待客人，你来定菜单和价格，好不好？” 开张送 100 店金，马上接待第一批客人。店金独立记账，不扣贝壳。'));
  const order=el('div','cafe-order');
  order.append(el('strong','',c?'当前主打 · '+menu(c.plan).label:'定下第一份菜单'),
    el('p','',(c?.paused?'若现在复业，':'')+'下场 '+next.label+'　预计畅销 · '+drinks[next.hot]));
  const opts=[];
  const choice=()=>draft.plan??c?.plan??(next.hot+'1');
  for(const [i,labels] of [drinks,prices].entries()){
    const row=el('div','cafe-options');
    for(const [j,label] of labels.entries()){
      const b=button(label,()=>{
        const v=[...choice()];v[i]=String(j);draft.plan=v.join('');paint();
      });
      opts.push([b,i,j]);row.append(b);
    }
    order.append(row);
  }
  const desc=el('small',''),save=button(c?'保存经营方案':'开门试营业',()=>send((c?'plan':'open')+choice()),'cafe-primary');
  function paint(){
    const p=choice(),m=menu(p);
    for(const [b,i,j] of opts)b.setAttribute('aria-pressed',String(Number(p[i])===j));
    desc.textContent='每杯售价 '+m.price+'，材料 '+m.cost+'，净赚 '+(m.price-m.cost)+' 店金。'+
      ['薄利多销，口碑积累最快。','兼顾客流和利润。','单杯利润高，客人会少一些。'][m.tier];
    save.disabled=p===c?.plan;
  }
  paint();order.append(desc,save);box.append(order);
  if(c){
    const cost=costs[c.level];
    if(cost){
      const upgrade=button('升级至'+equipment[c.level+1]+' · '+cost+' 店金',()=>send('upgrade'));
      upgrade.disabled=c.cash<cost;
      box.append(upgrade,el('small','','升级后每场多吸引 1 位客人，接待上限从 '+(12+3*c.level)+' 提高到 '+(15+3*c.level)+' 杯。'));
    }else box.append(el('small','','露台已经开张，店铺升满啦。'));
    const personal=shop.relationship.personal;
    if(personal)box.append(el('small','',personal.noShare?'零花分成已暂停。':'每日最多分成 10 店金，保留 720 店金。可在「她的生活 → 收支」管理。'));
    const log=el('div','cafe-book');
    log.append(el('strong','','营业账本 · 最近 21 场'));
    for(const r of ledger(c.log)){
      const line=el('div','');
      line.append(el('span','',r.day+' · '+r.cups+' 杯'),el('span','','收入 '+r.income+' − 材料 '+r.expense),el('b','','净赚 '+r.net+((personal?.log||[]).some(x=>x[1]==='share'&&cafeDate(x[0])===r.day)?' · 已分 10':'')));
      log.append(line);
    }
    box.append(log,button(c.paused?'重新营业':'暂停营业',()=>send(c.paused?'resume':'rest')));
  }
  box.append(el('small','','北京时间每天 09、14、19 点结算，离线最多补算最近 21 场。口碑每满 25 多吸引 1 人，最多 4 人。周末和热门饮品有额外客流。升级支出另扣，休店不补算。'));
}
