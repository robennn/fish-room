import {drawPersonal} from './shop-personal.js';
import { illustrate } from './shop-travel.js';
import { interests, studioView, workPage, stamp } from './room-studio.js';

const palettes=[
  ['#f4a494','#ffecbf','#6594ad','#334969'],['#8dd0c0','#fff5cd','#549c9c','#215462'],
  ['#8379ba','#ffd6bb','#756cab','#363461'],['#e59755','#fff0bc','#90968c','#5e4a58'],
  ['#344986','#e1c5ea','#586fa6','#263555'],['#d47899','#ffe8be','#b27d9c','#554266']
];
let serial=0;
function painting(page){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 360 210');
  svg.setAttribute('role','img');svg.setAttribute('aria-label',page.title);
  const [sky,light,sea,ink]=palettes[page.palette];
  let n=page.seed;
  const rand=max=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return Math.floor(n/4294967296*max);};
  const repeat=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
  const id='wash'+(++serial), sun=55+rand(80), x=216+rand(66);
  const hills=y=>'M-20 145 '+repeat(12,i=>'L'+(i*36-16)+' '+(y+rand(32)))+' V146H-20Z';
  const subjects=[
    '<path d="M-85 31Q-10 1 26 12L100 26V36H-85Z"/><path d="M-14 13L-9-52H9L14 13Z" fill="#fff5de"/><path fill="#cb6659" d="M-12-19H12L13-4H-13Z M-11-45H11L11-34H-11Z"/><path d="M-15-52H15V-56H10V-70H-10V-56H-15ZM-15-70L0-81 15-70Z"/><rect x="-7" y="-67" width="14" height="10" fill="#ffe987"/><path d="M-6-65L-178-88V-51L-6-58Z" fill="#fff6bd" opacity=".4"/>',
    '<path d="M-160 25Q-36-26 122 4V28H-160Z"/><path fill="#cd8366" d="M-34 5V-27L-8-50 21-27V5Z"/><path d="M-44-22L-8-57 32-22H23L-8-47-34-22Z M7-39V-57H15V-32Z"/><path fill="#ffe68f" d="M-26-22H-12V-9H-26ZM-3-22H11V-9H-3Z"/>'+repeat(8,i=>'<path transform="translate('+(i<4?-47-i*20:41+(i-4)*18)+' 5) scale('+(0.5+rand(65)/100)+')" d="M0-65L-15-27H-9L-21-4H-2V8H2V-4H21L9-27H15Z"/>'),
    '<path d="M-56 15H44L26 30H-38ZM-8-57H-5V17H-8Z"/><path d="M-12-55Q-19-10-53 9H-12Z" fill="#fff7df"/><path d="M0-42L35 9H0Z" fill="#ef9673"/><path d="M-5-57H16L-5-47Z" fill="#ac504c"/>'
  ];
  svg.innerHTML=`<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${light}"/></linearGradient></defs>
    <rect width="360" height="210" fill="url(#${id})"/>
    <circle cx="${sun}" cy="71" r="${21+rand(14)}" fill="#fff8d4"/>
    ${repeat(10,()=>'<ellipse cx="'+rand(360)+'" cy="'+rand(98)+'" rx="'+(20+rand(60))+'" ry="'+(1+rand(4))+'" fill="#fff9de" opacity=".23"/>')}
    <path d="${hills(78)}" fill="${sea}" opacity=".38"/><path d="${hills(96)}" fill="${ink}" opacity=".44"/>
    <rect y="128" width="360" height="82" fill="${sea}"/>
    ${repeat(76,()=>'<path d="M'+rand(360)+' '+(129+rand(80))+'h'+(4+rand(45))+'" stroke="'+light+'" opacity=".35"/>')}
    ${repeat(22,i=>'<path d="M'+(sun-18+rand(31))+' '+(131+3*i)+'h'+(4+rand(21))+'" stroke="#fff9d6" stroke-width="2" opacity=".66"/>')}
    <g transform="translate(${x} 120)" fill="${ink}">${subjects[page.shape]}</g>
    ${repeat(4,()=>'<path d="M'+(122+rand(66))+' '+(24+rand(44))+'q5-2 9 4 3-6 9-7" stroke="'+ink+'" stroke-width="1.4" fill="none"/>')}
    <rect x="3" y="3" width="354" height="204" stroke="#fff9e8" stroke-width="6" fill="none"/>`;
  illustrate(svg,3+page.shape,360,210,rand(65)-32);
  return svg;
}
function listen(button,notes){
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio){button.textContent='当前浏览器无法试听';return;}
  const ctx=new Audio();
  button.disabled=true;
  notes.forEach((step,i)=>{
    const tone=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+0.05+i*.36;
    tone.frequency.value=261.63*2**(step/12);
    gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.11,t+.025);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.88);
    tone.connect(gain).connect(ctx.destination);
    if(i===notes.length-1)tone.onended=()=>{button.disabled=false;ctx.close();};
    tone.start(t);tone.stop(t+.9);
  });
}
function node(tag,text='',cls=''){
  const n=document.createElement(tag);
  n.textContent=text;n.className=cls;
  if(tag==='button')n.type='button';
  return n;
}
export function workArt(row){
  if(row.skill===0)return painting(row);
  if(!row.notes)return null;
  const play=node('button','♪ 试听八音小调');
  play.onclick=()=>listen(play,row.notes);
  return play;
}

export function drawStudio(grid,shop,now,act,view){
  const s=shop.studio, info=studioView(s);
  if(!info){grid.append(node('p','兴趣手账等待小屋同步。','shell-empty'));return;}
  const wrap=node('section','','studio-book');
  grid.append(wrap);
  const head=node('div','','studio-intro');
  head.append(node('small','她的生活　/　练习 '+s.total+' 次 · 作品 '+info.count+' 件'),
    node('strong',info.top?'最近最拿手的是'+info.top.name:'从第一笔水彩开始'),
    node('span',stamp(s.next).slice(5,10)+' '+stamp(s.next-3600000).slice(11)+'  ·  '+info.next.title));
  wrap.append(head);
  drawPersonal(wrap,shop,now,act,view);
  const levels=node('div','','studio-levels');
  for(const h of info.skills){
    const cell=node('div'),bar=node('progress');
    bar.max=h.target-h.base;bar.value=h.xp-h.base;bar.setAttribute('aria-label',h.name+'升级进度');
    cell.append(node('strong',h.icon+' '+h.name+'　Lv.'+h.level),bar,node('small','熟练度 '+h.xp+' / '+h.target));
    levels.append(cell);
  }
  wrap.append(levels);
  const wish=node('div','','studio-wish');
  wish.append(node('small','她的心愿　·　已实现 '+s.bought+' 个'),node('strong','想买一份'+info.wish),
    node('p',interests[s.wish].why),node('b','她的小钱包　🐚 '+s.wallet+' / '+s.price),
    node('small',s.wallet>=s.price?'攒够啦，下次练习结束时她会自己买。':'还差 '+(s.price-s.wallet)+' 枚。她每次练习都能自己攒 2 枚。'));
  const paid=s.paid===stamp(now).slice(0,10);
  if(paid)wish.append(node('span','今天已给她 '+s.amount+' 枚零花钱。'));
  else for(const n of [5,10]){
    const b=node('button','给她 '+n+' 枚');
    b.disabled=shop.shells<n;
    b.onclick=()=>{if(confirm('从你的 '+shop.shells+' 枚贝壳里给她 '+n+' 枚零花钱？每天一次，给出后由她自己支配。'))act('allowance',String(n));};
    wish.append(b);
  }
  wrap.append(wish);
  const guide=node('details','','studio-guide');
  guide.append(node('summary','练习、零花钱和创作规则'),node('p','每天 14:30 和 20:00 各练一小时，旅行或陪伴占用超过半小时，或结束时仍在进行，就跳过该次练习。每次熟练度 +1，首次和每 3 次练习都有作品。攒够后每次最多买一件心愿用品，相关熟练度再加 2，并留下纪念作品。离线进度下次同步时补齐。只有点按钮确认才扣你的贝壳。'));
  wrap.append(guide);
  const filters=node('div','','album-filter');
  wrap.append(filters);
  function redraw(){grid.replaceChildren();drawStudio(grid,shop,now,act,view);}
  for(const label of ['作品集','心愿回忆']){
    const b=node('button',label);
    b.setAttribute('aria-pressed',String(view.filter===label));
    b.onclick=()=>{view.filter=label;view.limit=6;redraw();};filters.append(b);
  }
  const rows=s.works.map((rec,i)=>({rec,i})).reverse().filter(x=>view.filter==='作品集'||x.rec[2]);
  if(!rows.length&&view.filter==='心愿回忆')wrap.append(node('p','第一件心愿用品买回来后，就会在这里留下一页。'));
  function card(p,sample){
    const article=node('article','','studio-page');
    article.append(node('small',sample?'创作示例 · 不计入她的作品':stamp(p.at)+'　·　'+p.kind+'　/　第 '+p.id.slice(5)+' 页'),
      node('strong','《'+p.title+'》'));
    if(p.gift)article.append(node('b','用 '+p.cost+' 枚贝壳买到了'+p.gift+'，'+interests[p.skill].name+'熟练度 +2'));
    const art=workArt(p);
    if(art)article.append(art);
    article.append(node('p',p.text));
    if(!sample){
      const saved=shop.relationship?.stars?.[p.id];
      const b=node('button',saved?'★ 取消收藏':'☆ 放进回忆宝盒');
      b.onclick=()=>act(saved?'unstar':'star',p.id);article.append(b);
    }
    wrap.append(article);
  }
  if(!info.count&&view.filter==='作品集'){
    wrap.append(node('small','第一件作品还在等她动笔。先翻翻示例吧。'));
    card(workPage([0,0,0,0],0),true);
    card(workPage([0,2,0,0],1),true);
  }
  for(const {rec,i} of rows.slice(0,view.limit))card(workPage(rec,i));
  if(rows.length>view.limit){
    const more=node('button','再翻六页');more.onclick=()=>{view.limit+=6;redraw();};wrap.append(more);
  }
}
