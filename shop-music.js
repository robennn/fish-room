import { styles, rate, score, renderMusic, wave } from './room-music.js';

let context, playing;
function el(tag,cls,text=''){
  const e=document.createElement(tag);e.className=cls;e.textContent=text;return e;
}
function button(label,fn){
  const b=el('button','',label);b.type='button';b.onclick=fn;return b;
}
export function stopMusic(){
  const old=playing;
  if(!old)return;
  playing=null;
  old.source.stop();old.end();
}
async function listen(song,root,end,paint,single=false){
  document.dispatchEvent(new Event('fish-instrument'));
  stopMusic();
  try {
    context??=new (window.AudioContext||window.webkitAudioContext)();
    const source=context.createBufferSource();
    const active={source,end};
    playing=active;
    const pcm=renderMusic(song,single);
    const buffer=context.createBuffer(1,pcm.length,rate);
    buffer.copyToChannel(pcm,0);source.buffer=buffer;
    source.connect(context.destination);
    source.onended=()=>{if(playing===active){playing=null;end();}};
    const resumed=context.resume();
    const start=context.currentTime;
    source.start();
    await resumed;
    function frame(){
      if(playing!==active)return;
      if(!root.isConnected||document.hidden){stopMusic();return;}
      paint(Math.floor((context.currentTime-start)/song.beat));
      requestAnimationFrame(frame);
    }
    frame();
  } catch {playing=null;end();root.append(el('small','','暂时无法播放，请允许网页播放声音或下载 WAV。'));}
}
function download(song){
  const url=URL.createObjectURL(new Blob([wave(renderMusic(song))],{type:'audio/wav'}));
  const a=el('a','');a.href=url;a.download=song.title+'-'+song.id.slice(5)+'.wav';
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
export function transport(song,labels=['你','她']){
  const root=el('div','duet-player');
  const beats=[];
  for(const [name,notes] of [[labels[0],song.lead],[labels[1],song.answer]]){
    const line=el('div','duet-notes');
    line.append(el('strong','',name));
    for(const n of notes){
      const cell=el('span','',n===8?'高1':String(n));
      beats.push(cell);line.append(cell);
    }
    root.append(line);
  }
  let running=false,last=-1;
  function paint(i){
    if(i===last)return;
    beats[last]?.classList.remove('sounding');beats[i]?.classList.add('sounding');last=i;
  }
  const play=button('▶ 听合奏',()=>{
    if(running){stopMusic();return;}
    running=true;play.textContent='■ 停止';
    listen(song,root,()=>{running=false;play.textContent='▶ 听合奏';paint(-1);},paint);
  });
  root.append(play,button('下载 WAV',()=>download(song)));
  return root;
}
export function drawMusic(grid,shop,act,draft){
  const panel=el('section','music-desk');
  grid.append(panel);
  const scale=el('div','music-styles'), notes=el('div','music-keys'), output=el('div','music-output');
  const info=el('small','','轻点琴键写 4～8 拍，0 是停一拍。她会接着弹下一句。');
  const actions=el('div','music-edit');
  const undo=button('撤一拍',()=>{draft.lead.pop();update();});
  const clear=button('清空',()=>{draft.lead=[];update();});
  const vary=button('换个接法',()=>{draft.variant=(draft.variant+1)%3;update();});
  actions.append(undo,clear,vary);
  styles.forEach((name,i)=>scale.append(button(name,()=>{draft.style=i;update();})));
  for(const n of [1,2,3,4,5,6,7,8,0]){
    const key=button(n===8?'高1':String(n),()=>{
      if(draft.lead.length>=8)return;
      draft.lead.push(n);update();
      if(n)listen({lead:[n],beat:.2,style:draft.style},panel,()=>{},()=>{},true);
    });
    key.setAttribute('aria-label',n===0?'休止一拍':n===8?'高音一':'音符 '+n);
    notes.append(key);
  }
  function update(){
    stopMusic();
    const song=score('duet-'+draft.style+draft.variant+draft.lead.join(''));
    [...scale.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===draft.style)));
    for(const key of notes.children)key.disabled=draft.lead.length===8;
    undo.disabled=clear.disabled=!draft.lead.length;vary.disabled=!song;
    output.replaceChildren();
    if(!song){
      output.append(el('p','',draft.lead.map(n=>n===8?'高1':n).join('　')+'　'+
        (draft.lead.length>=4?'至少弹一个有声音的音符哦。':'还差 '+(4-draft.lead.length)+' 拍')));
      return;
    }
    const saved=!!shop.relationship?.stars?.[song.id];
    const save=button(saved?'已收进回忆宝盒':'☆ 收藏合奏',()=>act('star',song.id));
    save.disabled=saved;
    output.append(el('strong','',song.title),transport(song),save);
  }
  panel.append(el('strong','','双人八音盒'),scale,info,notes,actions,output,
    el('small','','收藏后在「回忆宝盒 → 八音盒」重听。只同步简谱与编曲编号，不上传声音。'));
  update();
}
