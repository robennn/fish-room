import {outfit,hair,clothes,pins,seasons,presets} from './room-wardrobe.js';
function el(tag,cls,text=''){
  const n=document.createElement(tag);n.className=cls;n.textContent=text;
  if(tag==='button')n.type='button';
  return n;
}
function portrait(look,src){
  const photo=el('span','look-photo hair-'+look.h);
  photo.setAttribute('role','img');photo.setAttribute('aria-label',look.label);
  const img=el('img','look-atlas');
  img.alt='';
  img.style.transform='translate('+(-100*look.h/3)+'%,'+(-25*look.c)+'%)';
  if(src){img.src=src;photo.append(img);}
  else photo.append(el('small','','试衣图加载中…'));
  if(src&&look.p){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 64 64');
    const add=(d,fill,angle=0)=>{
      const path=document.createElementNS(svg.namespaceURI,'path');
      for(const [k,v] of Object.entries({d,fill,stroke:'#694e62','stroke-width':1.5,transform:'rotate('+angle+' 32 32)'}))path.setAttribute(k,v);
      svg.append(path);
    };
    if(look.p===1){
      add('M30 31Q3 2 6 28T30 36L34 36Q61 54 58 28T34 31Z','#ff95a2');
      add('M15 28L29 34L16 36M49 28L35 34L48 36','#dc6279');
    }else if(look.p===2)add('M32 3L40 22L61 25L45 40L49 60L32 50L14 60L18 40L3 25L24 22Z','#ffd66f');
    else for(let i=0;i<6;i++)add('M32 32C2 -6 62 -6 32 32Z','#fffdf7',i*60);
    add('M24 32a8 8 0 1 0 16 0a8 8 0 1 0 -16 0',look.p===3?'#ffc257':'#fff1cb');
    photo.append(svg);
  }
  return photo;
}
export function todayLook(button,look,src){
  button.replaceChildren(portrait(look,src),el('span','',look.label),el('b','','换装 ›'));
}
export function drawWardrobe(grid,shop,now,act,view,src){
  const saved=outfit(shop,now);
  const box=el('section','wardrobe'),mirror=el('div','look-mirror'),controls=el('div','look-controls');
  grid.append(box);box.append(mirror,controls);
  const options=[];
  function group(title,labels,select,active){
    const row=el('div','look-row');
    row.append(el('strong','',title));
    labels.forEach((label,i)=>{
      const b=el('button','',label);
      b.onclick=()=>{view.mode=select(current(),i);paint();};
      options.push([b,l=>active(l,i)]);row.append(b);
    });
    controls.append(row);
  }
  const current=()=>outfit(shop,now,view.mode??saved.mode);
  group('四季套装',seasons,(_,i)=>presets[i],(l,i)=>l.mode===presets[i]);
  [hair,clothes,pins].forEach((labels,k)=>group(['发型','衣服','发饰'][k],labels,
    (l,i)=>l.code.slice(0,k)+i+l.code.slice(k+1),(l,i)=>l.code[k]===String(i)));
  const auto=el('button','','随季节换装'),reset=el('button','','还原试穿'),save=el('button','look-save');
  auto.onclick=()=>{view.mode='auto';paint();};
  reset.onclick=()=>{delete view.mode;paint();};
  save.onclick=()=>act('dress',current().mode);
  const actions=el('div','look-row');actions.append(auto,reset,save);
  controls.append(actions,el('small','','按北京时间，3、6、9、12 月换季。选择单品或套装后保存即可固定。换装免费，活动插画保留原造型。'));
  function paint(){
    const l=current(),dirty=l.mode!==saved.mode;
    mirror.replaceChildren(el('strong','',(dirty?'试穿':'今日')+' · '+(l.mode==='auto'?seasons[l.season]+'季自动':'固定搭配')),portrait(l,src),el('span','',l.label));
    for(const [b,active] of options)b.setAttribute('aria-pressed',String(active(l)));
    auto.setAttribute('aria-pressed',String(l.mode==='auto'));
    reset.disabled=save.disabled=!dirty;
    save.textContent=dirty?'保存穿搭':'已穿上';
    if(!src)save.disabled=true;
  }
  paint();
}
