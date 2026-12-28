import {available,currentVisit,visitText,places,business,whereabouts} from './room-town.js';

// Use one cache key per desktop page load. Mobile supplies private blob URLs.
const artVersion=Date.now();
let source=id=>Promise.resolve('/room/'+id+'.png?v='+artVersion);
export const townSource=id=>source(id);
export function setTownSource(load){source=load;}
function el(tag,cls,text=''){
  const n=document.createElement(tag);
  n.className=cls;n.textContent=text;
  if(tag==='button')n.type='button';
  return n;
}
function art(place){
  const n=el('div','town-picture');
  n.style.backgroundPosition=(place.id%3)*50+'% '+Math.floor(place.id/3)*50+'%';
  n.setAttribute('aria-hidden','true');
  return n;
}
export function drawTown(grid,shop,at,view,go,act){
  const here=whereabouts(shop,at);
  const panel=el('section','town-guide'),board=el('div','town-blocks');
  const title=el('div','town-header'),focus=el('button','town-focus','她在 · '+here.name);
  title.append(el('strong','','潮汐小镇'),focus);
  const detail=el('div','town-detail');
  detail.setAttribute('aria-live','polite');
  const buttons=places.map(place=>{
    const b=el('button','town-stop'),hours=business(place,at);
    b.append(art(place),el('span','',place.name));
    b.setAttribute('aria-label',place.name+'，'+hours.label+(here.id===place.id?'，她在这里':''));
    if(here.id===place.id)b.append(el('i','','在这儿'));
    if(!hours.open)b.classList.add('closed');
    b.onclick=()=>select(place.id);
    board.append(b);
    return b;
  });
  function select(id){
    view.id=id;
    const p=places[id],info=el('div','town-copy');
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(id===i)));
    info.append(el('strong','',p.name),el('small','',business(p,at).label),el('p','',p.detail));
    const link={4:['查看小屋','map'],5:['管理咖啡馆','cafe']}[id];
    if(link){
      const b=el('button','',link[0]);b.onclick=()=>go(link[1]);info.append(b);
    }
    if(id!==4){
      const reason=available(shop,at,id);
      const visit=el('button','',reason||'一起去 · 20 分钟');
      visit.disabled=!!reason;visit.onclick=()=>act('town','pair'+id);info.append(visit);
      if(!reason&&[2,3,6,8].includes(id)&&shop.studio?.wallet>=4)info.append(el('small','','她会花自己的 1 枚贝壳买一件小物。'));
    }
    detail.replaceChildren(art(p),info);
  }
  focus.onclick=()=>here.id!=null?select(here.id):go(here.tab||'log');
  const travel=el('button','town-travel','镇外旅行　贝壳湾 · 松果森林 · 星灯山顶 ›');
  travel.onclick=()=>go('travel');
  panel.append(title,el('small','','点选地点看风景，不会让她出发。时间为北京时间。'),board,detail,travel);
  const town=shop.relationship?.town,active=currentVisit(shop,at);
  const controls=el('div','town-controls');
  const pause=el('button','',town?.paused?'恢复自主外出':'暂停自主外出');
  pause.onclick=()=>act('town',town?.paused?'resume':'pause');controls.append(pause);
  if(active){
    const home=el('button','','叫她回家');home.onclick=()=>act('town','home');controls.append(home);
  }
  panel.append(controls,el('p','','她的钱包 · '+(shop.studio?.wallet??0)+' 枚贝壳'),el('small','','可出发 10:00–10:39、15:30–16:39 · 每天最多两次，避开故事和恶劣天气。'));
  const last=town?.history?.at(-1);
  if(last)panel.append(el('p','',visitText(last)));
  grid.append(panel,residentBook(shop,at,view));
  select(view.id??here.id??4);
  const retry=el('button','','插画暂未加载，点此重试');
  async function load(){
    retry.hidden=true;
    try{const url=await source('town');panel.style.setProperty('--town-art','url("'+url+'")');}
    catch{retry.hidden=false;}
  }
  retry.onclick=load;panel.append(retry);load();
}

import {residents,relation,meeting} from './room-residents.js';
export function residentBook(shop,at,view){
  const town=shop.relationship?.town;
  const book=el('details','resident-book');
  const known=Object.keys(town?.friends||{}).length;
  book.append(el('summary','','小镇居民图鉴 · 已认识 '+known+' / 6'));
  const deck=el('div','resident-deck'),info=el('div','resident-info');
  info.setAttribute('aria-live','polite');
  const buttons=residents.map(p=>{
    const b=el('button','resident-cell');
    const face=el('div','resident-face');
    face.style.backgroundPosition=(p.id%3)*50+'% '+Math.floor(p.id/3)*100+'%';
    b.append(face,el('strong','',p.name),el('small','',relation(town?.friends?.[p.id]?.count)));
    b.onclick=()=>pick(p.id);
    deck.append(b);return b;
  });
  function pick(id){
    view.person=id;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(id===i)));
    const p=residents[id],f=town?.friends?.[id];
    info.replaceChildren(el('strong','',p.name+' · '+p.job),el('p','',p.description),el('small','','常在'+places[p.place].name));
    if(!f){info.append(el('p','','还没有见过面。'));return;}
    info.append(el('p','',relation(f.count)+' · 相遇 '+f.count+' 天 · 认识 '+(1+Math.floor((at+28800000)/86400000)-f.first)+' 天'));
    const rows=town.history.filter(v=>v.person===id).reverse();
    if(!rows.length)info.append(el('p','',meeting(id,f.count)));
    for(const v of rows.slice(0,5)){
      const date=new Date(v.at+28800000).toISOString().slice(5,10);
      info.append(el('p','',date+'　'+meeting(id,v.chapter)));
    }
  }
  pick(view.person??0);
  const retry=el('button','','重新加载头像');
  async function load(){
    retry.hidden=true;
    try{const url=await source('residents');book.style.setProperty('--portraits','url("'+url+'")');}
    catch{retry.hidden=false;}
  }
  retry.onclick=load;retry.hidden=true;
  book.ontoggle=()=>{view.expanded=book.open;if(book.open)load();};
  book.append(deck,info,retry);
  book.open=!!view.expanded;
  return book;
}

export function townLayer(picture){
  const layer=el('div','town-live');
  layer.hidden=true;
  layer.setAttribute('aria-hidden','true');
  picture.after(layer);
  let active=null;
  return (shop,at)=>{
    const v=currentVisit(shop,at);
    if(active===v?.place)return;
    active=v?.place;layer.hidden=true;
    if(!v)return;
    source('town').then(url=>{
      if(active!==v.place)return;
      layer.style.backgroundImage='url("'+url+'")';
      layer.style.backgroundPosition=v.place%3*50+'% '+Math.floor(v.place/3)*50+'%';
      layer.hidden=false;
    }).catch(()=>{active=null;});
  };
}
