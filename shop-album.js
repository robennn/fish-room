import { transport } from './shop-music.js';
import { picture, downloadButton } from './shop-post.js';
import { dayKey, onThisDay, roomAlbum } from './room-album.js';
import { workArt } from './shop-studio.js';
import { landscape } from './shop-travel.js';

export function albumCard(row,now,toggle){
  const card=document.createElement('article');
  card.className='keepsake';
  function add(tag,text){
    const n=document.createElement(tag);
    n.textContent=text; card.append(n); return n;
  }
  if(row.post) card.append(picture(row.post,480));
  if(row.route) card.append(landscape(row.route));
  add('small',row.kind+(row.at?' · '+dayKey(row.at):'')+(row.at&&onThisDay(row.at,now)?' · 那年今日':''));
  add('strong',row.title);
  if(row.work){
    const art=workArt(row.work);
    if(art){art.classList.add('studio-art');card.append(art);}
  }
  if(row.song)card.append(transport(row.song));
  else add('p',row.text);
  const btn=add('button',row.at?'★ 取消收藏':'☆ 收藏');
  btn.type='button';
  btn.onclick=()=>{
    if(row.song && row.at && !confirm('取消收藏会移除这份合奏，建议先下载 WAV。继续吗？'))return;
    toggle(row);
  };
  if(row.post) card.append(downloadButton(row.post));
  return card;
}

export function drawAlbum(grid,shop,now,act,view){
  const rows=roomAlbum(shop);
  const top=document.createElement('div');
  top.className='album-filter';
  grid.append(top);
  for(const label of ['已收藏','全部','信件','花笺','旅行','奇遇','作品','明信片','八音盒']){
    const btn=document.createElement('button');
    btn.type='button'; btn.textContent=label;
    btn.setAttribute('aria-pressed',String(label===view.filter));
    btn.onclick=()=>{view.filter=label;grid.replaceChildren();drawAlbum(grid,shop,now,act,view);};
    top.append(btn);
  }
  const hint=document.createElement('small');
  hint.className='album-hint';
  hint.textContent='小屋收藏两端同步。作品请从「她的生活」加入。取消收藏后，明信片可在工坊重新制作。';
  grid.append(hint);
  const list=rows.filter(r=>view.filter==='全部'||(view.filter==='已收藏'?r.at:r.kind===view.filter));
  if(!list.length) hint.textContent=view.filter==='已收藏'?'还没收藏，去「全部」挑一件喜欢的小物吧。':'等下一封信、开花或旅行归来，再来看看吧。';
  for(const row of list) grid.append(albumCard(row,now,r=>act(r.at?'unstar':'star',r.id)));
}
