import { routes, travelView, stories, encounter } from './room-travel.js';

const trees=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})">
  <path fill="#644f49" d="M-2 0h4v-22h-4z"/>
  <path fill="#33685b" d="M0-56l-12 22h6l-12 18h8l-10 10h40L10-16h8L6-34h6z"/>
  <path fill="#5d9580" d="M0-56l-12 22h6l-12 18h8l-10 10H0z"/></g>`;
const skies={
  shore:`<path fill="#f9d9b0" d="M0 0h320v320H0z"/>
    <path fill="#95ced5" d="M0 0H320V122Q225 145 0 104Z"/>
    <circle cx="219" cy="85" r="33" fill="#fff1c3"/>
    <path d="M0 127Q83 108 178 124T320 117V222Q136 177 0 256Z" fill="#4da2af"/>
    <path d="M0 159Q143 128 320 158V219Q125 205 0 246Z" fill="#7accc7"/>
    <path d="M-5 214Q83 180 171 202T327 208" stroke="#fff4d7" stroke-width="8" fill="none"/>
    <g class="trip-boat"><path fill="#fffaf0" d="M88 142V69L49 139ZM94 139V94L119 139Z"/>
    <path fill="#955d4d" d="M43 146H127L111 157H58Z"/></g>
    <path stroke="#fff1c9" stroke-width="3" stroke-linecap="round" d="M180 144h36m-14 9h42m-58 9h29m-24 10h12M42 173h63m-50 7h27"/>
    <path stroke="#466677" stroke-width="2.4" fill="none" d="M124 63q9-3 14 6 3-10 14-11m-4 24q6-1 10 5 4-7 10-7"/>`,
  grove:`<path fill="#ffe6b0" d="M0 0h320v320H0z"/>
    <circle cx="132" cy="93" r="43" fill="#fff7d7"/>
    <path fill="#abbe8d" d="M0 110Q56 57 153 131Q233 48 320 65V320H0Z"/>
    <path fill="#689a74" d="M0 95Q143 181 320 102V320H0Z"/>
    <path fill="#a9d9c8" d="M176 139Q104 156 159 177Q246 209 24 259L320 305V225Q253 194 178 169Q135 156 184 139Z"/>
    ${trees(47,173,2.6)}${trees(100,165,1.5)}${trees(272,172,2.5)}${trees(229,143,1.5)}
    <path d="M105 169Q165 152 219 175M105 155Q165 138 219 161M109 151v21m25-27v22m52-19v21m28-12v20" fill="none" stroke="#98674a" stroke-width="5"/>
    ${trees(1,257,3)}${trees(303,257,3.7)}
    <path class="trip-fireflies" d="M42 214l3-8 3 8-3 8zM87 191l3-8 3 8-3 8zM221 109l3-8 3 8-3 8z" fill="#ffe6a4"/>`,
  peak:`<path fill="#343756" d="M0 0h320v320H0z"/>
    ${Array.from({length:40},(_,i)=>'<circle fill="#ffebbd" cx="'+(i*73%320)+'" cy="'+(i*37%140)+'" r="'+(i%3*.6+.5)+'"/>').join('')}
    <path fill="#fff2c5" d="M233 50a37 37 0 1 0 34 53Q215 106 233 50"/>
    <path fill="#8084ac" d="M0 151L82 100 129 137 167 88 242 155 320 104V320H0Z"/>
    <path fill="#f5d4c6" d="M136 128L167 88 205 122 176 111 168 124 157 115Z"/>
    <path fill="#515c84" d="M0 119L97 166 177 142 226 170 320 118V320H0Z"/>
    <path fill="#29374d" d="M0 162Q117 225 320 151V320H0Z"/>
    <path stroke="#ffd395" stroke-dasharray="3 7" stroke-width="4" d="M-1 190Q80 169 136 194T320 174" fill="none"/>
    <path fill="#f8bf82" d="M100 138H149V181H100Z"/><path fill="#663e51" d="M88 142L124 111 161 142ZM115 181V154H130V181Z"/>
    <path class="trip-star" d="M55 66l4 10 11 4-11 3-4 11-3-11-10-3 10-4Z" fill="#fff4cb"/>`,
};

// The phone supplies a private blob URL after login. Share a single decode across cards.
let source=()=>Promise.resolve('/room/travel.png'), sheet;
export function setScenerySource(loader){source=loader;sheet=null;}
export function scenery(){
  return sheet??=source().then(async url=>{
    const art=new Image();
    art.src=url;
    await art.decode();
    return art;
  }).catch(()=>{sheet=null;return null;});
}
export function illustrate(svg,index,width,height,offset=0){
  scenery().then(art=>{
    if(!art)return;
    const tile=document.createElementNS(svg.namespaceURI,'image');
    const unit=width/508;
    tile.setAttribute('href',art.src);
    tile.setAttribute('width',1536*unit);
    tile.setAttribute('height',1024*unit);
    tile.setAttribute('x',-(512*(index%3)+2)*unit);
    tile.setAttribute('y',(height-width)/2-(512*Math.floor(index/3)+2+offset)*unit);
    svg.style.overflow='hidden';
    svg.replaceChildren(tile);
  });
}

export function landscape(id) {
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 320 320');
  svg.setAttribute('aria-hidden','true');
  svg.innerHTML=skies[id];
  illustrate(svg,['shore','grove','peak'].indexOf(id),320,320);
  return svg;
}

export function showJourney(layer,journey,at) {
  const {away,trip,route}=travelView(journey,at);
  const key=away?trip.id:'';
  if(layer.dataset.route===key) return;
  layer.dataset.route=key;
  layer.hidden=!away;
  layer.replaceChildren();
  if(away) {
    layer.setAttribute('aria-label',route.name+'风景');
    layer.append(landscape(key));
  }
}

function node(tag,cls,text='') {
  const e=document.createElement(tag);
  e.className=cls; e.textContent=text;
  if(tag==='button') e.type='button';
  return e;
}
function card(id) {
  const box=node('div','journey-scenery');
  box.append(landscape(id));
  return box;
}

export function drawTravel(grid,journey,now,act) {
  const view=travelView(journey,now);
  const visits=journey.visits||{};
  const total=Object.keys(routes).reduce((n,k)=>n+Math.min(3,visits[k]||0),0);
  const summary=node('div','journey-title');
  summary.append(node('strong','','出门走走'),node('small','','今日还可出发 '+view.left+' 次'));
  grid.append(summary);
  if(view.trip) {
    const {route,trip,away,eta,description,percent}=view;
    const box=node('div','journey-current'), info=node('div','journey-text');
    const bar=node('progress',''); bar.max=100;bar.value=percent;bar.setAttribute('aria-label','旅程进度');
    info.append(node('strong','',route.name+' · '+(away?'预计 '+eta+' 回家':'已回来')),node('p','',description));
    if(away) info.append(bar,node('small','',percent+'% · 回来后一起打开行囊'));
    else {
      const button=node('button','','打开行囊 · +'+(route.reward+(trip.choice==='a'?2:0))+' 贝壳');
      button.onclick=()=>act('unpack',trip.id);
      info.append(button);
    }
    box.append(card(trip.id),info);
    grid.append(box);
    if(view.event && (away || trip.choice)) {
      const {question,a,b,find,outcome}=view.event;
      const story=node('section','journey-page journey-event');
      story.append(node('strong','','途中奇遇 · '+route.name),node('p','',outcome||question));
      if(!outcome) {
        for(const [key,label] of [['a',a+' · 额外 2 贝壳'],['b',b+' · 收藏「'+find+'」']]){
          const choice=node('button','',label);
          choice.onclick=()=>act('encounter',key);
          story.append(choice);
        }
        story.append(node('small','','回家前可选一次，打开行囊时结算。跳过也能拿基础奖励。'));
      }
      grid.append(story);
    }
  } else {
    const options=node('div','journey-routes');
    for(const [id,route] of Object.entries(routes)) {
      const box=node('div','journey-choice');
      const button=node('button','',view.left?'出发':'明天再来');
      button.setAttribute('aria-label','前往'+route.name);
      button.disabled=!view.left;
      button.onclick=()=>act('depart',id);
      box.append(card(id),node('strong','',route.name),node('small','',(route.minutes<60?route.minutes+' 分钟':route.minutes/60+' 小时')+' · +'+route.reward+' 贝壳'),button);
      options.append(box);
    }
    grid.append(options);
  }
  grid.append(node('p','journey-tip','免费出发，离线也计时。走完三分之一时会遇到小插曲。每次打开行囊得 1 点亲密度。每条路线前三次的纪念品都不同。'));
  const album=node('div','journey-album');
  album.append(node('strong','','旅行手账 · '+total+' / 9'));
  const last=journey.last;
  if(last && Object.hasOwn(routes,last.id)){
    const [title,text]=routes[last.id].notes[last.variant];
    const page=node('div','journey-page');
    const date=new Date(last.back+28800000).toISOString().slice(0,10);
    page.append(node('small','',date+' · '+routes[last.id].name),node('strong','',title),node('p','',text));
    const ending=encounter(last)?.outcome;
    if(ending) page.append(node('p','',ending));
    album.append(page);
  } else album.append(node('p','journey-tip','第一次旅行的纪念品和游记，会留在这里。'));
  for(const [id,route] of Object.entries(routes)) {
    const count=visits[id]||0;
    if(!count) continue;
    const book=node('details',''), names=route.notes.slice(0,count);
    book.append(node('summary','',route.name+' · 去过 '+count+' 次 · 已收集 '+names.length+'/3'));
    for(const [title,text] of names) book.append(node('strong','',title),node('p','',text));
    album.append(book);
  }
  const finds=[];
  for(const [id,list] of Object.entries(stories)) list.forEach((story,i)=>{
    if(journey.finds?.[id+i]) finds.push(node('strong','',routes[id].name+' · '+story[3]),node('p','',story[5]));
  });
  const collection=node('details','');
  collection.append(node('summary','','奇遇收藏 · '+finds.length/2+' / 6'),...finds);
  if(!finds.length) collection.append(node('p','','旅途中选一件喜欢的小物，回家后就能在这里翻看。'));
  album.append(collection);
  grid.append(album);
}
