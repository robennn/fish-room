import {playlist,atmosphere,remaining,suggestion} from './room-radio.js';
import {rate,renderMusic} from './room-music.js';
import {stopMusic} from './shop-music.js';

function node(tag,cls,text=''){
  const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;
}
function select(label,values){
  const el=node('select','');
  el.setAttribute('aria-label',label);
  for(const [value,text] of Object.entries(values)){
    const option=node('option','',text);option.value=value;el.append(option);
  }
  return el;
}
function slider(label,value){
  const input=node('input','');
  input.type='range';input.min='0';input.max='100';input.value=value;
  input.setAttribute('aria-label',label);
  return input;
}
function button(label){
  const b=node('button','',label);b.type='button';return b;
}
export function radioPanel(){
  const root=node('details','fish-radio'), summary=node('summary','','♫ 小屋电台');
  const title=node('strong','station-title','今晚想听点什么？'), info=node('small','');
  const station=select('频道',{sun:'晴天散步',sleep:'晚安小调',rain:'雨窗慢调',saved:'我的合奏',awards:'纪念曲集',ambient:'只听环境声'});
  const bed=select('环境声',{none:'无环境声',rain:'窗边雨声',sea:'贝壳湾海浪',fire:'壁炉轻响'});
  const sleep=select('定时停播',{off:'不定时',15:'15 分钟',30:'30 分钟',60:'60 分钟',session:'陪伴结束时'});
  sleep.value='off';
  const bonus=station.querySelector('[value="awards"]');
  let awards=[];
  const follow=sleep.querySelector('[value="session"]');
  const play=button('▶ 播放'),skip=button('下一首'),loop=button('顺序循环'),recommend=button('按此刻推荐');
  const volume=slider('旋律音量',45),noise=slider('环境音量',32);
  const controls=node('div','station-controls');
  controls.append(play,skip,loop);
  const options=node('div','station-options');
  for(const [name,input] of [['频道',station],['旋律',volume],['背景',bed],['环境',noise],['停播',sleep]]){
    const label=node('label','',name);label.append(input);options.append(label);
  }
  options.append(recommend);
  const songs=node('div','station-list');
  root.append(summary,title,info,controls,options,songs,node('small','','设备本地播放 · 切换小屋玩法可继续听，离开页面或锁屏会停止。'));
  let tracks=[],index=0,repeat=false,session,sky,offset=0,stars,initialized=false;
  let ctx,musicGain,bedGain,track,background,timer,interval,signature='',status='';
  const now=()=>Date.now()+offset;
  function update(){
    const current=tracks[index], ambient=station.value==='ambient';
    const empty=!current&&!ambient;
    const label=ambient?bed.selectedOptions[0].textContent:current?.title||'先去双人八音盒收藏合奏吧';
    title.textContent=label;
    const left=remaining(timer,now(),session);
    const time=Number.isFinite(left)?' · '+Math.ceil(left/60000)+' 分钟后停播':'';
    summary.textContent=ctx?'♫ 正在播放 · '+label+time:'♫ 小屋电台';
    info.textContent=status || (empty?'收藏后可在这里循环播放。':(current?'第 '+(index+1)+' / '+tracks.length+' 首':'纯环境声')+time);
    play.textContent=ctx?'■ 停止':'▶ 播放';
    play.disabled=empty;
    skip.disabled=tracks.length<2;
    loop.disabled=tracks.length<2;
    loop.textContent=repeat?'单曲循环':'顺序循环';
    volume.disabled=ambient;
    noise.disabled=bed.value==='none';
    follow.disabled=!session;
    for(const [i,b] of [...songs.children].entries())b.setAttribute('aria-pressed',String(i===index));
  }
  function stop(reason=''){
    clearInterval(interval);
    document.removeEventListener('visibilitychange',check);
    document.removeEventListener('fish-instrument',interrupt);
    window.removeEventListener('pagehide',interrupt);
    if(track)track.onended=null;
    if(ctx)ctx.close().catch(()=>{});
    ctx=track=background=timer=null;
    status=reason;update();
  }
  function interrupt(){stop();}
  function check(){
    if(!ctx)return;
    if(!root.isConnected || document.hidden || root.closest('[hidden]'))return stop();
    const left=remaining(timer,now(),session);
    if(!left)return stop('定时结束，已停播。');
    mix(Math.min(1,left/4000));update();
  }
  function mix(fade=1){
    if(!ctx)return;
    musicGain.gain.setTargetAtTime(Number(volume.value)/100*fade,ctx.currentTime,.08);
    bedGain.gain.setTargetAtTime(Number(noise.value)/100*fade,ctx.currentTime,.08);
  }
  function arm(){
    timer=sleep.value==='session'&&session?{session:session.at,due:session.due}:
      Number(sleep.value)>0?{due:now()+Number(sleep.value)*60000}:null;
    check();
  }
  function source(pcm,destination,cycle){
    const buffer=ctx.createBuffer(1,pcm.length,rate);
    buffer.copyToChannel(pcm,0);
    const src=ctx.createBufferSource();
    src.buffer=buffer;src.loop=cycle;src.connect(destination);src.start();return src;
  }
  function setBed(){
    if(station.value==='ambient'&&bed.value==='none')bed.value='rain';
    if(background){background.stop();background=null;}
    if(ctx&&bed.value!=='none')background=source(atmosphere(bed.value),bedGain,true);
    update();
  }
  function cue(){
    if(track){track.onended=null;track.stop();track=null;}
    if(ctx&&tracks[index]){
      track=source(renderMusic(tracks[index]),musicGain,false);
      track.onended=()=>{
        if(!ctx)return;
        if(!repeat)index=(index+1)%tracks.length;
        cue();
      };
    }
    update();
  }
  function start(){
    if(!tracks.length&&station.value!=='ambient')return;
    stopMusic();
    status='';
    try {
      ctx=new (window.AudioContext||window.webkitAudioContext)();
      const current=ctx;
      ctx.resume().catch(()=>{if(current===ctx)stop('请允许浏览器播放声音后重试。');});
      musicGain=ctx.createGain();bedGain=ctx.createGain();
      for(const gain of [musicGain,bedGain]){gain.gain.value=0;gain.connect(ctx.destination);}
      document.addEventListener('visibilitychange',check);
      document.addEventListener('fish-instrument',interrupt);
      window.addEventListener('pagehide',interrupt);
      interval=setInterval(check,1000);
      arm();setBed();cue();
    } catch {stop('这台设备暂时无法播放，请检查浏览器声音权限。');}
  }
  function refresh(){
    const next=station.value==='awards'?awards:playlist(station.value,stars);
    const key=station.value+':'+next.map(t=>t.id).join(',');
    if(key===signature)return;
    signature=key;status='';
    const old=tracks[index]?.id;
    tracks=next;
    index=Math.max(0,tracks.findIndex(t=>t.id===old));
    songs.replaceChildren();
    tracks.forEach((t,i)=>{
      const b=button((i+1)+' · '+t.title+(station.value==='saved'?'　'+t.lead.join(''):''));
      b.onclick=()=>{index=i;if(ctx)cue();else start();};
      songs.append(b);
    });
    if(!tracks.length&&station.value!=='ambient')stop();
    setBed();
    if(old!==tracks[index]?.id)cue();
    update();
  }
  function suggest(){
    const [channel,kind]=suggestion(sky,session);
    const same=station.value===channel && signature;
    station.value=channel;bed.value=kind;
    if(same)setBed();else refresh();
  }
  play.onclick=()=>ctx?stop():start();
  skip.onclick=()=>{index=(index+1)%tracks.length;cue();};
  loop.onclick=()=>{repeat=!repeat;update();};
  recommend.onclick=suggest;station.onchange=refresh;bed.onchange=setBed;
  volume.oninput=noise.oninput=()=>mix();
  sleep.onchange=()=>{if(ctx)arm();};
  return {root,playAward(id){
    const picked=awards.findIndex(t=>t.id===id);
    if(picked<0)return;
    root.open=true;station.value='awards';refresh();index=picked;
    if(ctx)cue();else start();
    root.scrollIntoView({block:'nearest'});
  },sync(shop,at,weather,run,unlocked=[]){
    awards=unlocked;
    bonus.disabled=!awards.length;
    bonus.textContent=awards.length?'纪念曲集 · '+awards.length:'纪念曲集 · 需 3 枚章';
    if(!awards.length && station.value==='awards'){stop();station.value='sun';refresh();}
    offset=at-Date.now();session=run;sky=weather;stars=shop.relationship?.stars;
    if(!initialized){initialized=true;suggest();if(session)sleep.value='session';}
    if(!session&&sleep.value==='session')sleep.value='off';
    if(station.value==='saved'||station.value==='awards')refresh();
    check();update();
  }};
}
