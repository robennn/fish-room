import { parcel,present } from './room-surprise.js';
import { workArt } from './shop-studio.js';
import { transport } from './shop-music.js';

function el(tag,text='',cls=''){
  const n=document.createElement(tag);
  n.className=cls;n.textContent=text;return n;
}
export function drawSurprise(grid,shop,now,act,view,notes={}){
  const s=shop.relationship?.surprises||{}, p=parcel(shop,now);
  const box=el('section','','parcel');
  const button=(label,action,item='')=>{
    const b=el('button',label);b.type='button';b.onclick=()=>act(action,item);box.append(b);
  };
  box.append(el('strong',p?.ready?'🎁  给你，亲手拆开哦':p?'她好像藏了什么…':'她的惊喜'));
  const idle=s.paused?'新的惊喜已暂停。':s.next>now?'她还在回味你拆礼物的样子。':
    shop.studio?.wallet>=2?'等她在家练习过、有了灵感，就会悄悄开工。':'她在攒材料钱，等小钱包里有 2 枚贝壳就够啦。';
  box.append(el('p',p?.clue||idle));
  if(p?.ready)button('拆开礼物','unwrap',String(p.at));
  box.append(el('small','她的小钱包还剩 '+(shop.studio?.wallet||0)+' 枚贝壳。每份材料花 2 枚，准备 2～3 天。拆开后至少休息 3 天。暂停只影响下一份。'));
  button(s.paused?'恢复准备':'暂停新惊喜',s.paused?'surprise_resume':'surprise_pause');
  grid.append(box);
  const history=s.history||[];
  if(!history.length)return;
  if(view.latest!==history.at(-1).at){view.latest=history.at(-1).at;view.open=new Set([view.latest]);}
  for(const g of [...history].reverse()){
    const card=present(g),row=el('details','','parcel letter');
    const date=new Date(g.opened+28800000).toISOString().slice(0,10);
    row.append(el('summary',date+' · '+card.kind+'《'+card.title+'》'));
    function fill(){
      if(row.childElementCount>1)return;
      if(card.work){const art=workArt(card.work);art.classList.add('studio-art');row.append(art);}
      if(card.song)row.append(transport(card.song,['上句','下句']));
      row.append(el('p',card.text));
      if(g.kind!==0)row.append(el('small',card.note));
      if(notes[g.at])row.append(el('small','仅电脑可见 · 附言　'+notes[g.at]));
    }
    row.open=view.open.has(g.at);
    if(row.open)fill();
    row.ontoggle=()=>{
      if(!row.isConnected)return;
      if(row.open){view.open.add(g.at);fill();}else view.open.delete(g.at);
    };
    grid.append(row);
  }
}
