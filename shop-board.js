function el(tag,text='',cls=''){
  const n=document.createElement(tag);
  n.className=cls;n.textContent=text;
  return n;
}
function button(text,fn){
  const b=el('button',text);b.type='button';b.onclick=fn;return b;
}
const stamp=t=>new Date(t+28800000).toISOString().slice(5,16).replace('T',' ');
export function welcome(board,now){
  if(!board?.welcome||now-board.welcome>=300000)return '';
  if(board.recentChat)return '在 QQ 里聊过，转眼又在小屋见到你啦。';
  return board.gap>=259200000?'好些天没在小屋碰面啦。坐过来，慢慢讲你的近况吧。':
    board.gap>=86400000?'欢迎回来呀，想先逛逛，还是坐一会儿？':'又见面啦，给你留了个靠窗的位置。';
}
export function drawBoard(grid,board={},draft,act,back,voices){
  const panel=el('section','','fish-board');
  const input=el('textarea');
  input.maxLength=240;input.rows=3;input.placeholder='留点想对她说的话…';
  input.setAttribute('aria-label','给她的便签');input.value=draft.value||'';
  const count=el('small');
  const send=button('贴上便签',()=>act('note_add',input.value.trim()));
  input.oninput=()=>{draft.value=input.value;send.disabled=!input.value.trim();count.textContent=input.value.length+' / 240';};
  input.oninput();
  panel.append(button('‹ 回到日常',back),el('h3','小屋留言板'),el('small','仅你们可见 · 双端同步 · 她有空时会用聊天 API 回复这张便签。每天最多 8 次，保留 20 张。'),input,count,send);
  const prefs=el('div','','board-prefs');
  prefs.append(el('strong','QQ 分享'),el('small','每天最多一次，安静时段暂停。语音使用 BreezeBlue 积分。'));
  for(const [mode,label] of [['both','照片和语音'],['photo','只发照片'],['off','暂停']]){
    const b=button(label,()=>act('share_mode',mode));
    b.disabled=mode===(board.share||'off');b.setAttribute('aria-pressed',String(b.disabled));prefs.append(b);
  }
  panel.append(prefs);
  if(voices?.length){
    const box=el('details');box.append(el('summary','她的语音留言 · 仅本机'));
    for(const v of voices){
      const b=button('▷ '+stamp(v.at)+'  '+v.text,async()=>{
        b.disabled=true;
        try{
          const r=await fetch('/api/room/voice/'+v.at,{headers:{'X-Memory-Panel':'1'}});
          if(!r.ok)throw Error();
          const audio=el('audio');audio.controls=true;
          audio.src=URL.createObjectURL(await r.blob());
          audio.onloadeddata=()=>URL.revokeObjectURL(audio.src);
          b.replaceWith(audio);audio.play().catch(()=>{});
        }catch{b.textContent='录音暂不可用';b.disabled=false;}
      });box.append(b);
    }
    panel.append(box);
  }
  for(const n of [...(board.notes||[])].reverse()){
    const card=el('article');
    card.append(el('small','你 · '+stamp(n.at)),el('p',n.text));
    if(n.state==='done'){
      card.append(el('small','大鱼仆 · '+stamp(n.answered??n.at)),el('p',n.answer));
      if(n.fresh)card.append(button('已读',()=>act('note_read',n.id)));
    }else if(n.state==='failed')card.append(button('回复失败，重试',()=>act('note_retry',n.id)));
    else card.append(el('small','等她有空时回笺…'));
    card.append(button(n.state==='pending'?'撤回':'删除',()=>{if(confirm('从电脑和手机一起移除这张便签和回复？'))act('note_delete',n.id);}));
    panel.append(card);
  }
  grid.append(panel);
}
