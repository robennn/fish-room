import {layout,artKey,artFile} from './room-art.js';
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
let loadSheet=id=>Promise.resolve('/room/'+artFile(id));
export function setPhotoSource(source){loadSheet=source;}
function photo(p,picture,open){
  const b=button('',open);
  b.className='moment-photo';
  b.setAttribute('aria-label',p.day+' '+p.place+'，查看插画');
  const [cols,rows]=layout(p.sheet);
  b.style.backgroundSize=cols*102+'% '+rows*102+'%';
  b.style.backgroundPosition=(p.tile%cols)*100/(cols-1)+'% '+Math.floor(p.tile/cols)*100/(rows-1)+'%';
  const hint=el('i','','');b.append(hint);
  const load=async()=>{
    try{
      const url=p.sheet==='town'?await townSource('town'):p.sheet==='travel'?(await scenery())?.src:await loadSheet(artKey(p.sheet,p.light));
      if(!url)throw Error();
      b.style.backgroundImage='url("'+url+'")';
      hint.textContent='';b.onclick=open;
    }catch{hint.textContent='点此重试配图';b.onclick=load;}
  };
  load();return b;
}
export function momentPanel(grid,shop,now,view,act,picture,back){
  const drafts=view.drafts??=new Map();
  const rows=moments(shop,now),panel=el('section','private-feed');
  const unread=rows.filter(p=>p.unread);
  const mark=p=>act('moment_read',p?p.id+':'+p.latest:'all:'+Math.max(...unread.map(q=>q.latest)));
  grid.append(panel);
  function draw(){
    const photos=view.mode==='photos',saved=rows.filter(p=>p.saved).length;
    const filtered=rows.filter(p=>view.filter==='未读'?p.unread:view.filter==='收藏'?p.saved:!view.filter||view.filter==='全部'||p.category===view.filter);
    const index=filtered.findIndex(p=>p.id===view.focus);
    const selected=filtered[index];
    const head=el('div','moment-heading');
    head.append(el('strong','',photos?'生活相册':'她的朋友圈'),button('生活记录',back));
    const nav=el('div','moment-actions');
    for(const [k,label] of [['feed','动态'],['photos','相册']]){
      nav.append(button(label,()=>{view.mode=k;view.focus=null;view.page=0;draw();},view.mode===k));
    }
    if(unread.length)nav.append(button('全部标为已读',()=>mark()));
    const choice=el('div','moment-actions');
    for(const tag of ['全部',...(unread.length||view.filter==='未读'?['未读']:[]),'日常','我们','小镇','旅行','收藏']){
      choice.append(button(tag+(tag==='收藏'?' '+saved:tag==='未读'?' '+unread.length:''),()=>{view.filter=tag;view.page=0;view.focus=null;draw();},(view.filter||'全部')===tag));
    }
    panel.replaceChildren(head,el('small','','仅你可见 · 小屋插画与虚拟经历 · 北京时间'),nav,choice);
    const per=photos?12:5;
    view.page=Math.min(view.page||0,Math.max(0,Math.ceil(filtered.length/per)-1));
    const from=view.page*per;
    const open=p=>{view.focus=p?.id;draw();};
    function card(p,large){
      const article=el('article','moment-card'+(large?' moment-large':''));
      const copy=el('div','moment-copy');
      copy.append(el('small','',p.day+'　'+p.period+' '+p.time+' · '+p.place+(p.weather?' · '+p.weather:'')),el('p','',p.text));
      if(p.person)copy.append(el('small','moment-with','遇见了 '+p.person.name));
      const actions=el('div','moment-actions');
      const send=cmd=>act('moment',p.id+cmd);
      const pending=p.comments.some(c=>c.state==='pending');
      actions.append(button(p.liked?'♥ 已赞':'♡ 喜欢',()=>send(p.liked?'unlike':'like'),p.liked),
        button(p.saved?'★ 已收藏':'☆ 收藏',()=>send(p.saved?'unsave':'save'),p.saved),
        pending?el('small','','等她回复中'):button(view.respond===p.id?'收起':'评论',()=>{
          view.respond=view.respond===p.id?null:p.id;draw();
          if(view.respond)panel.querySelector('textarea')?.focus();
        },view.respond===p.id));
      if(p.unread){
        const label=p.comments.some(c=>c.fresh)?'新回复':'新动态';
        const read=button(label+' · 标为已读',()=>mark(p));
        read.className='feed-unread';actions.append(read);
      }
      copy.append(actions);
      const thread=el('div','moment-thread');
      if(p.reply){
        const old=el('div','moment-dialogue','你　'+replies[p.reply]+'\n她　'+answers[p.reply]);
        old.append(button('撤回',()=>send('r0')));thread.append(old);
      }
      const visible=pending||p.comments.some(c=>c.fresh)||view.respond===p.id||view.more===p.id;
      if(!visible&&p.comments.length>2)thread.append(button('展开全部 '+p.comments.length+' 条评论',()=>{view.more=p.id;draw();}));
      if(!pending&&view.more===p.id&&view.respond!==p.id)thread.append(button('收起早前评论',()=>{view.more=null;draw();}));
      for(const c of visible?p.comments:p.comments.slice(-2)){
        const block=el('div','moment-comment');
        const line=el('div','moment-by');
        const date=new Date(c.at+28800000).toISOString().slice(5,16).replace('T',' ');
        line.append(el('strong','','你'),el('small','',date),button('撤回',()=>send('-'+c.id)));
        block.append(line,el('p','',c.text));
        if(c.state==='done'){
          const reply=el('div','moment-answer');
          reply.append(el('strong','',c.fresh?'大鱼仆 · 新回复':'大鱼仆'),el('p','',c.answer));
          block.append(reply);
        }else if(c.state==='failed'){
          block.append(el('small','','回复生成失败 '));
          if(!pending)block.append(button('重新回复',()=>send('?'+c.id)));
        }else block.append(el('small','',now-c.at>90000?'还在等待电脑端处理，已保存，无需重发。':'已收到，正在等她回复。'));
        thread.append(block);
      }
      copy.append(thread);
      if(view.respond===p.id&&!pending){
        const form=el('div','moment-editor'),input=el('textarea','');
        input.rows=3;input.maxLength=300;input.placeholder='想跟她说点什么？';
        input.setAttribute('aria-label','写评论');
        input.value=drafts.get(p.id)||'';
        const count=el('small',''),error=el('small','');
        error.setAttribute('role','status');
        const submit=button('发送评论',async()=>{
          const text=input.value.trim();
          if(!text||pending||submit.disabled)return;
          submit.disabled=true;
          const status=await send('+'+text);
          if(status!=='ok'){
            error.textContent='未确认发送，请核对评论列表。';
            update();
          }
        });
        function update(){
          count.textContent=input.value.length+' / 300';
          submit.disabled=pending||!input.value.trim();
        }
        input.oninput=()=>{drafts.set(p.id,input.value);update();};
        input.onkeydown=e=>{
          if(!e.isComposing&&e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();submit.click();}
        };
        update();
        const bar=el('div','moment-actions');
        bar.append(count,submit);form.append(input,bar,error);
        copy.append(form);
      }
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
      panel.append(el('p','moment-empty',view.filter==='未读'?'都看完啦。':rows.length?'这里还没有符合条件的动态。':'等她翻一页书、收到礼物或走进小镇，第一张生活照就会出现在这里。'));
    }else{
      let month,group;
      for(const p of filtered.slice(from,from+per)){
        if(!photos){panel.append(card(p,false));continue;}
        if(month!==p.day.slice(0,7)){
          month=p.day.slice(0,7);group=el('div','moment-gallery');
          panel.append(el('strong','moment-month',month.replace('-',' 年 ')+' 月'),group);
        }
        const shot=photo(p,picture,()=>open(p));
        shot.append(el('span','',(p.unread?'● ':'')+(p.saved?'★ ':'')+p.day.slice(-2)+'日 · '+p.place));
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
    panel.append(el('small','','保留最近 90 条，另可收藏 60 条。每条动态保留最近 12 条评论。评论由聊天 API 回复，撤回会一并移除回复。'));
  }
  draw();
}
