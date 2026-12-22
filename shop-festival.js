import {stories,ending} from './room-festival.js';

function el(tag,cls,text=''){
  const n=document.createElement(tag);n.className=cls;n.textContent=text;
  if(tag==='button')n.type='button';
  return n;
}
const colors={
  spring:['#dd7995','#fff0eb'],summer:['#297c87','#d7f5f1'],autumn:['#bd652c','#fff1cc'],winter:['#527bb1','#e8f4ff'],
  newyear:['#9c6041','#fff1c1'],lunar:['#bd3539','#ffe39c'],lantern:['#b8372f','#ffe3af'],boat:['#307a59','#e4f5c6'],
  bridge:['#91568d','#ffe1f1'],moon:['#484692','#ffe397'],pumpkin:['#593869','#ffb45f'],xmas:['#226354','#ffe8ae']
};
function tint(n,key){
  n.style.setProperty('--ink',colors[key][0]);n.style.setProperty('--paper',colors[key][1]);
}
export function bunting(picture){
  const layer=el('div','festoon');
  layer.setAttribute('aria-hidden','true');
  picture.after(layer);
  let previous;
  return theme=>{
    const key=theme?.key;
    if(key===previous)return;
    previous=key;layer.hidden=!key;
    layer.replaceChildren();
    if(!key)return;
    tint(layer,key);
    for(const [i,drop] of [1,3,5,6,5,3,1].entries()){
      const flag=el('span','',i%2?'✧':stories[key][1]);
      flag.style.setProperty('--drop',drop+'cqw');
      layer.append(flag);
    }
  };
}
export function drawFestival(grid,f,act,draft){
  const box=el('section','festival-panel');
  grid.append(box);
  const head=el('div','festival-head');
  const total=Object.keys(f.book).length;
  head.append(el('strong','',f.date+'　'+f.label+' · 已收集 '+total+' 张纪念卡'));
  const bar=el('div','festival-bar');
  for(const [v,name] of [['auto','节日优先'],['season','只挂四季'],['off','收起挂饰']]){
    const b=el('button','',name);
    b.setAttribute('aria-pressed',String(f.mode===v));
    b.onclick=()=>{if(f.mode!==v)act('festoon',v);};bar.append(b);
  }
  head.append(bar,el('small','','北京时间 · 每期故事可选一次，选择后永久保留纪念卡。'));
  box.append(head);
  function card(id,saved,active){
    const key=id.slice(4),story=stories[key],row=el('article','festival-card');
    tint(row,key);
    row.append(el('small','',active?active.start+' 至 '+active.end:'留念于 '+new Date(saved.at+28800000).toISOString().slice(0,10)),
      el('strong','',story[1]+'　'+story[0]),el('p','',story[2]));
    const result=ending(id,saved?.choice);
    if(result){
      row.append(el('b','','你选了「'+result[0]+'」'),el('p','',result[2]),el('span','festival-stamp','✧ '+result[1]));
    }else{
      const choices=el('div','festival-bar'),save=el('button','festival-save','确认选择并留念');
      const paint=()=>{
        [...choices.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(draft[id]===i)));
        save.disabled=draft[id]===undefined;
      };
      for(const i of [0,1]){
        const b=el('button','',story[3+i][0]);
        b.onclick=()=>{draft[id]=i;paint();};choices.append(b);
      }
      save.onclick=()=>act('festival',id+':'+draft[id]);paint();
      row.append(choices,save);
    }
    return row;
  }
  for(const r of f.current)box.append(card(r.id,f.book[r.id],r));
  if(f.next)box.append(el('small','','下一场 · '+f.next.start+'　'+stories[f.next.key][0]));
  const past=Object.entries(f.book).filter(([id,g])=>ending(id,g.choice)&&!f.current.some(r=>r.id===id)).sort((a,b)=>b[1].at-a[1].at);
  if(past.length){
    const archive=el('details','festival-archive');
    archive.append(el('summary','','往期纪念卡 · '+past.length));
    archive.open=!!draft.archive;
    archive.ontoggle=()=>{if(archive.isConnected)draft.archive=archive.open;};
    for(const [id,g] of past)archive.append(card(id,g));
    box.append(archive);
  }
}
