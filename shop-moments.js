import {moments,replies,answers} from './room-moments.js';
import {scenery} from './shop-travel.js';
import {townSource} from './shop-town.js';

function el(tag,cls,text=''){
  const node=document.createElement(tag);
  node.className=cls;node.textContent=text;
  return node;
}
function button(label,fn,pressed){
  const b=el('button','',label);b.type='button';b.onclick=fn;
  if(pressed!==undefined)b.setAttribute('aria-pressed',String(pressed));
  return b;
}
function photo(p,picture,open){
  const b=button('',open);
  b.className='moment-photo';
  b.setAttribute('aria-label',p.day+' '+p.place+'，查看插画');
  b.style.backgroundSize='306% '+(p.sheet==='town'?306:204)+'%';
  b.style.backgroundPosition=p.tile%3*50+'% '+Math.floor(p.tile/3)*(p.sheet==='town'?50:100)+'%';
  const hint=el('i','','');b.append(hint);
  const load=async()=>{
    try{
      const url=p.sheet==='town'?await townSource('town'):p.sheet==='travel'?(await scenery())?.src:picture.tagName==='IMG'?picture.src:'/room/room-atlas.png';
      if(!url)throw Error();
      b.style.backgroundImage='url("'+url+'")';
      hint.textContent='';b.onclick=open;
    }catch{hint.textContent='点此重试配图';b.onclick=load;}
  };
  load();return b;
}
export function momentPanel(grid,shop,now,view,act,picture,back){
  const rows=moments(shop,now),panel=el('section','private-feed');
  grid.append(panel);
  function draw(){
    const photos=view.mode==='photos',saved=rows.filter(p=>p.saved).length;
    const filtered=rows.filter(p=>view.filter==='收藏'?p.saved:!view.filter||view.filter==='全部'||p.category===view.filter);
    const index=filtered.findIndex(p=>p.id===view.focus);
    const selected=filtered[index];
    const head=el('div','moment-heading');
    head.append(el('strong','',photos?'生活相册':'她的朋友圈'),button('生活记录',back));
    const nav=el('div','moment-actions');
    for(const [k,label] of [['feed','动态'],['photos','相册']]){
      nav.append(button(label,()=>{view.mode=k;view.focus=null;view.page=0;draw();},view.mode===k));
    }
    const choice=el('div','moment-actions');
    for(const tag of ['全部','日常','我们','小镇','旅行','收藏']){
      choice.append(button(tag+(tag==='收藏'?' '+saved:''),()=>{view.filter=tag;view.page=0;view.focus=null;draw();},(view.filter||'全部')===tag));
    }
    panel.replaceChildren(head,el('small','','仅你可见 · 小屋插画与虚拟经历 · 北京时间'),nav,choice);
    const per=photos?12:5;
    view.page=Math.min(view.page||0,Math.max(0,Math.ceil(filtered.length/per)-1));
    const from=view.page*per;
    const open=p=>{view.focus=p?.id;draw();};
    function card(p,large){
      const article=el('article','moment-card'+(large?' moment-large':''));
      const copy=el('div','moment-copy');
      copy.append(el('small','',p.day+'　'+p.time+' · '+p.place),el('p','',p.text));
      if(p.person)copy.append(el('small','moment-with','遇见了 '+p.person.name));
      const actions=el('div','moment-actions');
      const send=cmd=>act('moment',p.id+cmd);
      actions.append(button(p.liked?'♥ 已赞':'♡ 喜欢',()=>send(p.liked?'unlike':'like'),p.liked),
        button(p.saved?'★ 已收藏':'☆ 收藏',()=>send(p.saved?'unsave':'save'),p.saved),
        button('回应',()=>{view.respond=view.respond===p.id?null:p.id;draw();},view.respond===p.id));
      copy.append(actions);
      if(view.respond===p.id){
        const menu=el('div','moment-actions');
        for(let i=1;i<replies.length;i++)menu.append(button(replies[i],()=>{view.respond=null;send('r'+i);},p.reply===i));
        if(p.reply)menu.append(button('撤回',()=>{view.respond=null;send('r0');}));
        copy.append(menu);
      }
      if(p.reply)copy.append(el('div','moment-dialogue','你　'+replies[p.reply]+'\n她　'+answers[p.reply]));
      article.append(photo(p,picture,()=>open(large?null:p)),copy);
      return article;
    }
    if(selected){
      const controls=el('div','moment-actions');
      controls.append(button('返回列表',()=>open(null)));
      if(index>0)controls.append(button('上一张',()=>open(filtered[index-1])));
      if(index+1<filtered.length)controls.append(button('下一张',()=>open(filtered[index+1])));
      panel.append(controls,card(selected,true));
    }else if(!filtered.length){
      panel.append(el('p','moment-empty',rows.length?'这里还没有符合条件的动态。':'等她翻一页书、收到礼物或走进小镇，第一张生活照就会出现在这里。'));
    }else{
      let month,group;
      for(const p of filtered.slice(from,from+per)){
        if(!photos){panel.append(card(p,false));continue;}
        if(month!==p.day.slice(0,7)){
          month=p.day.slice(0,7);group=el('div','moment-gallery');
          panel.append(el('strong','moment-month',month.replace('-',' 年 ')+' 月'),group);
        }
        const shot=photo(p,picture,()=>open(p));
        shot.append(el('span','',(p.saved?'★ ':'')+p.day.slice(-2)+'日 · '+p.place));
        group.append(shot);
      }
      if(filtered.length>per){
        const controls=el('div','moment-actions');
        if(from)controls.append(button('上一页',()=>{view.page--;draw();}));
        controls.append(el('small','',(view.page+1)+' / '+Math.ceil(filtered.length/per)));
        if(from+per<filtered.length)controls.append(button('下一页',()=>{view.page++;draw();}));
        panel.append(controls);
      }
    }
    panel.append(el('small','','保留最近 90 条，另可收藏 60 条。回应可修改或撤回。'));
  }
  draw();
}
