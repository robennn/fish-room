import {spaces,unlocked} from './room-spaces.js';
function el(tag,cls,text=''){
  const n=document.createElement(tag);n.className=cls;n.textContent=text;
  if(tag==='button')n.type='button';
  return n;
}
function art(n,id,src){
  const i=spaces.findIndex(s=>s.id===id);
  if(!src||i<0)return;
  n.style.backgroundImage='url("'+src+'")';
  n.style.backgroundPosition=(i%2*100)+'% '+(i>=2?100:0)+'%';
}
export function spaceLayer(picture){
  const layer=el('div','space-art space-live');
  layer.hidden=true;layer.setAttribute('aria-hidden','true');
  picture.after(layer);
  return (id,src)=>{
    layer.hidden=!id||!src;
    if(!layer.hidden)art(layer,id,src);
  };
}
export function drawSpaces(grid,shop,current,src,view,go){
  const open=unlocked(shop.bond);
  const box=el('section','space-map'),row=el('div','space-doors'),preview=el('div','space-tour');
  grid.append(box);
  box.append(el('strong','','小屋地图　♡ '+shop.bond+'　已扩建 '+open.length+' / 4'),
    el('small','','亲密度达标自动开放。预览不会改变她的日程。'),row,preview);
  const doors=[];
  function select(s){
    view.id=s.id;
    for(const [button,id] of doors)button.setAttribute('aria-pressed',String(id===s.id));
    const image=el('div','space-art space-preview',src?'':'场景图暂未加载，稍后会自动重试。');
    image.setAttribute('role','img');image.setAttribute('aria-label',s.name+' · 场景预览');
    art(image,s.id,src);
    const link=el('button','',s.link);
    link.onclick=()=>go(s.tab);
    preview.replaceChildren(image,el('strong','',s.name+(current===s.id?' · 她在这里':' · 场景预览')),
      el('p','',s.detail),el('small','','常来时段 · '+s.when),link);
  }
  for(const s of spaces){
    const b=el('button','space-door');
    b.disabled=!open.includes(s);
    b.append(el('strong','',s.name),el('small','',b.disabled?'♡ '+s.need+' 开放 · 差 '+(s.need-shop.bond):current===s.id?'她在这里':'已开放'));
    b.onclick=()=>select(s);doors.push([b,s.id]);row.append(b);
  }
  if(open.length)select(open.find(s=>s.id===(view.id||current))||open[0]);
  else preview.textContent='第一把钥匙会在亲密度 20 时出现。';
}
