import { blooms, gardenView } from './room-values.js';

const petals = {
  sun: Array.from({length:12},(_,i)=>'<ellipse cx="50" cy="12" rx="5.5" ry="11" fill="'+(i%2?'#ffce57':'#ffb84e')+'" transform="rotate('+30*i+' 50 24)"/>').join('')+
    '<circle cx="50" cy="24" r="12" fill="#986342"/><path d="M43 22l6-5m-4 12 10-10m-4 12 6-6" stroke="#ebb769"/>',
  tulip: '<path fill="#df8092" d="M50 4Q18 30 50 43Q83 27 50 4"/><path fill="#fab8bb" d="M26 9Q22 41 50 44Q67 25 26 9"/><path fill="#f59ca9" d="M74 9Q42 21 43 42Q76 50 74 9Z"/><path d="M33 21Q33 30 39 33" stroke="#fff4df" fill="none"/>',
  iris: '<path fill="#8d9cdb" d="M50 35Q17 16 35 9L42 12Q50-8 59 12Q82 4 61 35Z"/><path fill="#6679bf" d="M50 31Q24 8 16 33Q25 49 43 34Q36 54 50 51Q66 50 57 34Q78 48 85 30Q73 12 50 31Z"/><path d="M34 29L50 33 66 28M50 33V43" stroke="#ffe397" stroke-width="4" fill="none"/>',
};
export function flowerArt(id,stage=3,vase=false) {
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 100 100');
  svg.setAttribute('aria-hidden','true');
  const pot=vase ? '<path fill="#96c6cd" d="M37 54H63Q58 66 70 77Q76 84 65 94H35Q24 84 31 76Q42 65 37 54Z"/><path d="M34 80Q51 87 66 80" stroke="#fff7db" fill="none" stroke-width="4"/>' :
    '<path fill="#e59970" d="M23 65H77L70 92Q50 99 30 92Z"/><rect x="18" y="60" width="64" height="10" rx="4" fill="#f7bc8c"/><path d="M43 79Q43 73 50 78Q57 73 57 79L50 86Z" fill="#fff0cb" stroke="none"/>';
  const plant=stage===0 ? '<path d="M23 60Q49 48 77 60Z" fill="#986349"/><path d="M60 54L70 27" stroke-width="4"/><rect x="56" y="19" width="31" height="18" rx="4" fill="#fff4d8"/><path fill="#73a97d" d="M64 30Q72 17 80 25Q73 35 64 30Z"/>' :
    '<g fill="#8ab581" stroke="#496b58" transform="'+(stage===1?'translate(10 24) scale(.8 .6)':'')+'"><path d="M50 60V32" stroke-width="4"/><path d="M50 59Q32 64 19 40Q42 37 50 59M50 53Q59 31 80 36Q74 54 50 53"/></g>'+
    (stage===2?'<path fill="#94b97e" d="M50 40Q32 28 50 11Q69 29 50 40Z"/>':stage===3 && Object.hasOwn(petals,id)?petals[id]:'');
  svg.innerHTML='<ellipse cx="50" cy="94" rx="34" ry="4" fill="#78593e" opacity=".22"/><g stroke="#765449" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+plant+pot+'</g>';
  return svg;
}
function el(tag,cls,text='') {
  const node=document.createElement(tag);
  node.className=cls;
  node.textContent=text;
  return node;
}
const stamp=at=>new Date(at+28800000).toISOString().slice(5,16).replace('T',' ');
export function drawGarden(grid,garden,now,act) {
  function button(action,id,text) {
    const b=el('button','',text);
    b.type='button';
    b.onclick=()=>act(action,id);
    return b;
  }
  const bed=el('div','flower-bed'), plant=gardenView(garden,now);
  grid.append(bed);
  if (!plant) {
    bed.append(el('strong','','一起种一盆花'),el('p','','种子免费。播种后我每天早上八点来浇水，你不在的时候也会好好照顾它。'));
    const seeds=el('div','garden-seeds');
    for (const [id,spec] of Object.entries(blooms)) {
      const cell=el('div','');
      const sow=button('sow',id,'播种');
      sow.setAttribute('aria-label','播种'+spec.name);
      cell.append(flowerArt(id),el('strong','',spec.name),el('small','',spec.days+' 天开花'),sow);
      seeds.append(cell);
    }
    bed.append(seeds);
  } else {
    const box=el('div','garden-plant'), info=el('div','');
    const bar=el('progress','');bar.max=100;bar.value=plant.percent;
    bar.setAttribute('aria-label','生长进度');
    info.append(el('strong','',plant.name+' · '+plant.label),bar,
      el('small','',plant.remaining ? plant.percent+'%　预计 '+stamp(plant.ready)+' 开花':'100%　我把最漂亮的一朵留给你了。'));
    box.append(flowerArt(plant.id,plant.stage),info);
    bed.append(box,el('p','','我上次浇水 · '+stamp(plant.water)+(plant.helped?'　你也来浇过水啦。':'')));
    if (plant.remaining) {
      if(!plant.helped) bed.append(button('water',plant.id,'陪她浇水 · 提前 4 小时'));
      bed.append(el('small','','每天 08:00 自动浇水，每盆可帮忙一次。花开后不会枯萎。'));
    } else {
      const options=el('div','garden-options');
      options.append(button('arrange',plant.id,'摆进小屋'),button('pluck',plant.id,'送我一朵'));
      bed.append(options,el('small','','二选一，都会收录花册并增加 2 点亲密度。「送我一朵」还会留下花笺并尝试发送 QQ 私聊。'));
    }
  }
  const book=el('div','flower-book');
  book.append(el('strong','','我们的花册 · '+Object.keys(garden.collection||{}).length+' / 3'));
  grid.append(book);
  if (!garden.collection) book.append(el('p','','等第一朵花开，我们就有第一页了。'));
  for(const [id,spec] of Object.entries(blooms)) {
    const record=garden.collection?.[id];
    if(!record) continue;
    const showing=garden.vase===id;
    const row=el('div','garden-entry');
    row.append(flowerArt(id,3,true),el('span','',spec.name+' × '+record.count),button(showing?'shelve':'display',id,showing?'收起花瓶':'摆进小屋'));
    book.append(row);
    if(record.letter) book.append(el('blockquote','',spec.message),el('small','',stamp(record.letter)+'　来自大鱼仆'));
  }
}
