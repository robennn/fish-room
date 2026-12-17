import { roomSky } from './room-routine.js';
import { flowerArt } from './shop-garden.js';
import { kitten } from './shop-cat.js';
import { placedDecor, blooms, gardenView, catView } from './room-values.js';

// Each miniature uses a 100 × 100 view box. Anchors are in the original 512px scene.
const line = '#615466';
const shadow = '<ellipse cx="50" cy="93" rx="39" ry="5" fill="#594359" opacity=".24" stroke="none"/>';
const turn = (n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const daisy = (x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r})" stroke="#aa8873" stroke-width="1.4">
  ${turn(9,i=>`<ellipse cy="-9" rx="4" ry="8" fill="#fff8df" transform="rotate(${40*i})"/>`)}
  <circle r="5" fill="#eda844"/></g>`;
const star = (x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0-11 3-3 11-3 5 2 7 10 0 6-7 10-5 2-11-3-3-3Z" stroke="#976a4e" fill="#ffdc84"/>`;
const art = {
  whale: shadow+`
    <path fill="#76a7c7" d="M69 64Q80 69 81 51Q69 42 74 30Q84 30 88 42Q93 32 99 35Q101 49 89 54Q90 86 58 88Z"/>
    <path fill="#8fbdda" d="M81 67C75 36 52 25 29 34C6 41-6 74 18 86C42 100 80 91 86 73"/>
    <path fill="#fbf4df" d="M6 69Q26 87 77 78C63 100 9 96 6 69Z"/>
    <path fill="#6390b1" d="M50 67Q67 61 72 77Q57 84 50 67"/>
    <path d="M16 54Q24 38 44 39M16 78Q16 82 20 85M28 81L32 89M40 82L43 90" fill="none" stroke="#f6ebd6" stroke-width="3"/>
    <path d="M24 62Q28 67 32 61M10 66Q13 69 16 65" fill="none" stroke-width="3"/>
    <ellipse cx="32" cy="69" rx="6" ry="3" fill="#f4b6ae" stroke="none"/>
    <path d="M37 32Q34 22 26 25Q19 23 24 17Q35 14 38 27Q39 11 49 13Q58 16 49 22Q42 22 41 32Z" fill="#b8e1ed"/>
    ${star(58,47,.57)}`,
  flowers: shadow+`<path d="M45 75L21 23M52 70L83 24M52 67L46 15" fill="none" stroke="#748667" stroke-width="4"/>
    <path fill="#8fa681" d="M42 55Q14 54 10 36Q29 34 42 55M58 52Q73 32 91 42Q79 55 58 52"/>
    <path fill="#91bbc4" d="M34 48H66C55 65 85 78 65 92H35C15 78 45 62 34 48Z"/>
    <path d="M38 56H62M28 78Q48 85 72 78M38 66L35 73" fill="none" stroke="#fff7e0" stroke-width="4"/>
    ${daisy(23,27,1)}${daisy(46,17,.9)}${daisy(76,24,1.1)}${daisy(53,37,1)}`,
  pencils: shadow+['#de8575','#f1ba67','#85b9a1','#6697c5','#ba8fa7'].map((color,i)=>
    `<g transform="rotate(${i*12-24} 50 80) translate(0 ${i%2*10})"><path d="M45 80V18L50 6 55 18V80Z" fill="${color}"/><path fill="#fae1b7" d="M45 18L50 10 55 18Z"/></g>`).join('')+
    '<path d="M19 46H81L74 92Q50 98 26 92Z" fill="#f3d4a6"/><path d="M22 58H78L76 79H24Z" fill="#76a2b2"/>'+star(50,68,.8),
  clock: shadow+`<path fill="#a87b58" d="M15 88V45A35 35 0 0 1 85 45V88Z"/><rect x="9" y="84" width="82" height="10" rx="4" fill="#dca678"/>
    <circle cx="50" cy="46" r="29" fill="#fff2d5" stroke="#815b4c" stroke-width="4"/>
    ${turn(12,i=>`<path d="M50 21v4" transform="rotate(${30*i} 50 46)"/>`)}
    <path class="hour-hand" d="M50 46V32" stroke-width="4"/><path class="minute-hand" d="M50 46V25" stroke-width="3"/><circle cx="50" cy="46" r="3" fill="#e0a454"/>`,
  chime: `<path d="M50 0V80" stroke-width="1.5"/><path fill="#add9e1" fill-opacity=".9" d="M23 45C21 2 79 2 77 45Q50 54 23 45Z"/>
    <ellipse cx="50" cy="44" rx="27" ry="5" fill="#6a9cb1"/>
    <path d="M33 32Q34 23 41 21" stroke="#fff9dc" stroke-width="4" fill="none"/>
    <circle cx="50" cy="50" r="6" fill="#f4b775"/><path d="M42 61H58L64 92 46 98Z" fill="#fff6d8"/>
    <path d="M49 67L55 87" stroke="#78a7bc" stroke-width="4"/>`,
  flags: `<path d="M0 5Q50 50 100 5M17 18V36M50 28V48M83 18V36" stroke-width="1.1" fill="none"/>
    ${star(17,38,.58)}${star(83,38,.58)}
    <path fill="#ffe4a1" stroke-width="1" d="M52 44A10 10 0 1 0 60 58Q45 60 52 44Z"/>
    ${turn(5,i=>`<circle cx="${10+i*20}" cy="${27.5-3.6*(i-2)**2}" r="2" fill="#fff2b1" stroke-width=".7"/>`)}`,
  cabinet: shadow+`<path d="M16 59V94H22L25 63M78 63L81 94H87V59" fill="#946d54"/>
    <rect x="11" y="48" width="79" height="38" rx="3" fill="#ad785c"/><rect x="15" y="54" width="71" height="26" rx="3" fill="#e5bb8f"/>
    <circle cx="50" cy="66" r="4" fill="#f4cf85"/><rect x="6" y="44" width="89" height="8" rx="3" fill="#f1cc9f"/>
    <path d="M50 19V41M37 41H63" stroke-width="5"/>
    <path fill="#ffdc96" d="M33 6H67L80 29Q50 34 20 29Z"/>
    <path d="M43 8L38 27M57 8L62 27" stroke="#fffae2" stroke-width="4"/>`,
};

export function miniature(id, box='0 0 100 100') {
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox',box);
  svg.setAttribute('aria-hidden','true');
  svg.innerHTML=`<g fill="none" stroke="${line}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${art[id]}</g>`;
  return svg;
}

export function decorPositions(scene) {
  const desk = scene==='reading' || scene==='rest';
  return {
    whale: scene==='rest' ? [70,248,84] : [231,151,69],
    flowers: desk ? [404,188,51] : [126,169,59],
    pencils: [279,69,43], clock:[343,68,42],
    chime:[119,82,69], flags:[35,21,154],
    cabinet: scene==='reading' ? [233,223,70] : [205,211,62],
  };
}

// The curtain and the reader occlude different parts of the glass in each panel.
function atmosphere(scene,sky) {
  const air=document.createElement('div');
  air.className='room-air '+sky.phase+(sky.rain?' rainy':'');
  air.setAttribute('aria-hidden','true');
  const add=(parent,cls,x,y)=>{
    const n=document.createElement('i');
    n.className=cls;
    if(x!=null){ n.style.left=x+'%'; n.style.top=y+'%'; }
    parent.append(n);
    return n;
  };
  const glass=add(air,'window-glass');
  if(sky.rain||sky.phase==='night'){
    for(let i=0;i<(sky.rain?26:9);i++){
      const dot=add(glass,sky.rain?'rain-streak':'window-star',3+i*37%94,3+i*53%88);
      dot.style.animationDelay=-(i*0.37)+'s';
      dot.style.animationDuration=(sky.rain?0.76+i%5*0.08:3+i%4)+'s';
    }
  } else {
    add(air,'sun-shaft');
    for(let i=0;i<10;i++){
      const dust=add(air,'room-mote',9+i*23%38,18+i*31%43);
      dust.style.animationDelay=-i*1.7+'s';
    }
  }
  add(air,'lamp-aura',63,10);
  const cup={reading:[302,316],tea:[298,237],diary:[456,272]}[scene];
  if(cup){
    const steam=add(air,'cup-steam',cup[0]/5.12,cup[1]/5.12);
    for(let i=0;i<3;i++) add(steam,'steam-wisp',i*30,0).style.animationDelay=-i*1.2+'s';
  }
  return air;
}

function setClock(layer,at){
  const clock=layer.querySelector('.piece-clock');
  if(!clock) return;
  const minutes=Math.floor(at/60000)+480;
  clock.querySelector('.hour-hand').setAttribute('transform','rotate('+(minutes%720/2)+' 50 46)');
  clock.querySelector('.minute-hand').setAttribute('transform','rotate('+(minutes%60*6)+' 50 46)');
}

export function renderDecor(layer, scene, layout, garden, at=Date.now(), pet) {
  const visible = placedDecor(layout,scene);
  const plant=gardenView(garden,at), shelf=scene==='reading';
  const spot=shelf?'书架上':'窗台上';
  if(plant) visible.push({id:'pot',spot,name:plant.name+'（'+plant.label+'）'});
  if(Object.hasOwn(blooms,garden?.vase)) visible.push({id:'vase',spot,name:blooms[garden.vase].name+'花瓶'});
  const cat=catView(pet,at);
  const bed=scene==='reading'||(scene==='rest' && layout?.whale);
  if(cat) visible.push({id:'cat',spot:bed?'床上':'扶手椅上',name:cat.name});
  const sky=roomSky(at);
  const key=scene+':'+sky.phase+':'+sky.rain+':'+(cat?.pose||'')+':'+visible.map(x=>x.id+x.name).join();
  if(layer.dataset.decor===key) return setClock(layer,at);
  layer.dataset.decor=key;
  layer.className='room-decor decor-'+scene;
  layer.setAttribute('role','img');
  layer.setAttribute('aria-label',['小屋天气：'+sky.label,...visible.map(x=>x.spot+'的'+x.name)].join('、'));
  layer.hidden=false;
  const positions=decorPositions(scene);
  positions.cat=bed?[309,157,78]:[94,260,84];
  positions.pot=shelf?[253,114,38]:[40,184,55];
  positions.vase=shelf?[332,110,44]:[88,176,50];
  layer.replaceChildren(atmosphere(scene,sky),...visible.map(({id})=>{
    const [x,y,w]=positions[id];
    const piece=id==='cat'?kitten(cat.pose):id==='pot'?flowerArt(plant.id,plant.stage):id==='vase'?flowerArt(garden.vase,3,true):miniature(id);
    piece.style.left=x/5.12+'%'; piece.style.top=y/5.12+'%'; piece.style.width=w/5.12+'%';
    piece.classList.add('piece-'+id);
    return piece;
  }));
  setClock(layer,at);
}
