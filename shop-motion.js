import {brushes,character} from './shop-character.js';

export function action(current={},scene){
  const id=current.activityId||current.id||'';
  if(current.id==='accompany'){
    if(id==='walk')return 'walk';
    if(id==='cook')return 'mix';
    if(id==='movie')return 'movie';
  }
  if(current.id==='travel')return 'away';
  if(['nap','sleep'].includes(id))return 'sleep';
  if(['water-pot','yard-flowers'].includes(id))return 'water';
  if(current.id==='accompany'&&current.task==='画画')return 'paint';
  if(id==='lane-walk')return 'walk';
  if(id==='stretch')return 'stretch';
  if(['little-doodle','sketch-corner','studio-0'].includes(id))return 'paint';
  if(id==='studio-3'||id==='bake')return 'mix';
  if(['breakfast','lunch','dinner'].includes(id))return 'meal';
  if(['quiet-music','tap-rhythm'].includes(id))return 'listen';
  if(['sort-bookmarks','tidy-desk','fold-paper'].includes(id))return 'tidy';
  if(id.startsWith('cat-'))return 'idle';
  return {tea:'tea',voice:'sing',diary:'write',chat:'type',reading:'read'}[scene]||'idle';
}

function background(b,{sky,space,decor:d,mode}){
  const {ctx,rect,path,group,fade,oval,star,white}=b;
  const night=sky.phase==='night', yard=space==='yard'||mode==='walk', outside=yard||space==='balcony';
  const skyColors=night?['#344071','#9484b9']:sky.rain?['#93adca','#e5eff3']:sky.phase==='evening'?['#f9a699','#ffe4af']:['#80d3f0','#fff7d4'];
  const wood='#ae7053', edge='#805860', cream='#fff1d3';
  rect(0,0,480,368,fade(0,282,...(night?['#89779c','#efb598']:['#ffdfbe','#fff2cd'])),0);
  for(let x=4;x<480;x+=21)rect(x,0,4,300,'#fffdf134');
  ctx.save();
  if(!outside){
    const arch=new Path2D('M125 227 V119 A115 110 0 0 1 355 119 V227 Z');
    path(arch,cream,wood,23);path(arch,cream,cream,16);ctx.clip(arch);
  }
  rect(0,0,480,275,fade(0,202,...skyColors),0);
  oval(320,83,24,24,'#fff8c550');oval(320,83,18,18,'#ffefbe');
  if(night)oval(328,77,16,16,'#656097');
  for(let i=0;i<17;i++){
    const x=(i*143)%480,y=10+i*51%133;
    if(night)star(x,y,i%4+2);
    else if(i%3===0){
      oval(x,y,41,7,'#ffffff95');oval(x+8,y-6,22,12,'#ffffff95');
    }
  }
  rect(0,162,480,111,fade(162,80,night?'#515783':'#69c5d7','#c8e9d8'),0);
  for(let i=0;i<34;i++)rect(i*83%480,165+i*13%60,25,2,'#fff9de80');
  path('M385 164 V108 L418 162 Z M358 163 L380 128 V163 Z M351 168 H423 L410 177 H365 Z',white,null);
  if(yard){
    for(let i=0;i<30;i++)oval(i*17,223-24*sin(i),38,63,i%2?'#70ae92':'#92c690');
    for(let i=0;i<100;i++)oval(i*73%480,185+i*23%60,4,4,i%2?'#e6c6f5':white);
  }
  if(sky.rain)for(let i=0;i<120;i++)path('M'+i*71%480+' '+i*17%223+' l-5 10',null,'#ffffff88',2);
  ctx.restore();
  if(outside){
    for(let i=0;i<16;i++)rect(i*32,211,13,69,cream);
    rect(-5,204,490,13,cream,5,wood);
  }else{
    rect(121,117,238,8,cream);rect(236,10,8,221,cream);
    rect(100,226,280,13,cream,5,wood);
    for(let i=0;i<2;i++)group(i?480:0,0,0,()=>{
      if(i)ctx.scale(-1,1);
      path('M75 -5 Q175 6 222 -5 Q194 83 113 142 L136 222 Q108 236 78 222 Z',fade(0,220,'#9bc8ca','#639aaa'),'#547d91',2);
      path('M160 0 Q151 76 101 144 L111 220 M126 0 Q124 70 94 124',null,'#bee6dc',5);
      rect(75,136,43,10,'#ffcc71');
    });
  }
  rect(0,268,480,100,fade(268,100,'#d38f6d','#f9cb96'),0);
  for(let i=0;i<8;i++)path('M'+i*70+' 268 l'+(i-3)*26+' 100',null,'#af66553d',2);
  oval(241,321,208,39,'#b778655c');oval(241,317,205,38,'#ffedd0',edge,2);
  oval(241,317,188,31,'#a1d5cf','#75aeb3',2);
  if(!outside){
    rect(-10,115,99,161,wood,8,edge);
    for(let j=0;j<3;j++){
      rect(-6,124+j*48,85,39,'#8c5851');
      for(let i=0;i<6;i++){
        const h=21+(i*13+j*7)%16,x=2+i*13,y=163+j*48-h;
        rect(x,y,11,h,[cream,'#d98178','#82b8b6','#e8b463'][(j+i)%4],2);
        rect(x+2,y+5,7,2,white);
      }
    }
    rect(380,206,115,76,'#d88e67',7,edge);
    for(let j=0;j<2;j++){rect(389,216+31*j,83,25,'#f6bc87',5,wood);oval(430,228+31*j,4,4,edge)}
    if(space==='kitchen'){
      rect(383,173,84,33,'#ec806c',11,edge);rect(375,169,99,8,cream,5,edge);oval(425,163,10,6,edge);
    }else if(d.cabinet||space==='bedroom'){
      oval(426,145,53,68,'#fff69c44');rect(422,129,8,78,wood);path('M405 118 H448 L461 156 H392 Z','#ffda89',edge);
    }
    if(d.clock){oval(37,95,21,21,cream,edge,5);path('M37 82 V95 L48 99',null,edge)}
    if(d.pencils){for(let i=0;i<4;i++)rect(65+5*i,79+i%3*4,4,32,['#e87b71',wood,'#639bcc',edge][i]);rect(61,94,26,21,'#9bcac5')}
  }
  if(d.flags||d.chime){
    path('M0 0 Q240 107 480 0',null,wood,2);
    for(let i=1;i<12;i++)star(i*40,10+214*i/12*(1-i/12),9,'#ffe277');
  }
  if(d.whale&&mode!=='walk'){
    oval(403,302,37,20,'#73aadc',edge);oval(409,311,26,9,white);oval(386,299,3,3,edge);
    path('M435 301 Q455 301 460 278 Q439 276 435 301','#73aadc',edge);
  }
  if(mode==='water'||(mode!=='walk'&&(d.flowers||outside))){
    const x=mode==='water'?115:43;
    group(x,mode==='water'?310:267,0,()=>{
      for(let i=-2;i<=2;i++){
        oval(i*10,-39,9,24,'#499884',null,1,i*.39);
        oval(i*12,-56+6*Math.abs(i),11,11,i%2?'#ffafa9':cream);
        oval(i*12,-56+6*Math.abs(i),4,4,'#e69847');
      }
      path('M-24 -30 H24 L18 4 H-18Z','#eb9473',edge);
    });
  }
}
const sin=Math.sin;
export function paintingFor(model){
  if(model?.style!=='watercolor')return null;
  if(!model.space){
    const {mode,activity}=model;
    if(mode==='type'&&activity==='chat')return 'reply';
    if(mode==='write'&&['diary','little-note','wish-note','work','study','extra'].includes(activity))return 'write';
    if(mode==='read'&&['book','read-book','read-comic','reread-page','studio-1','work','study','extra'].includes(activity))return 'read';
    if(mode==='paint'||mode==='listen')return mode;
  }
  const space={tea:'balcony',meal:'kitchen',water:'yard',sleep:'bedroom'}[model.mode];
  return space&&space===model.space?model.mode:null;
}

export function createMotion(picture,loadArt){

  const frame=picture.parentElement,canvas=document.createElement('canvas');
  const cache=document.createElement('canvas');
  for(const c of [cache,canvas]){c.width=960;c.height=736}
  const ctx=canvas.getContext('2d'),bg=cache.getContext('2d');
  if(!ctx||!bg||!ctx.roundRect)return ()=>{}
  ctx.scale(2,2);bg.scale(2,2);
  const b=brushes(ctx),base=brushes(bg);
  canvas.className='fish-stage';canvas.hidden=true;canvas.setAttribute('aria-hidden','true');
  picture.after(canvas);
  const gif=new Image(),poster=document.createElement('canvas');
  gif.alt='';gif.className=poster.className='fish-stage';
  gif.hidden=poster.hidden=true;
  canvas.after(gif,poster);
  let visible=true,model,key,request,last=null,time=0;
  let wanted=null,ready=false,retry=0,version=0;
  function updateArt(){
    const id=paintingFor(model);
    if(wanted===id)return;
    wanted=id;ready=false;retry=0;
    const v=++version;
    gif.removeAttribute('src');
    if(!id)return;
    Promise.resolve().then(()=>loadArt(id)).then(async src=>{
      if(version!==v||!frame.isConnected)return;
      gif.src=src;
      await gif.decode();
      if(version!==v)return;
      poster.width=gif.naturalWidth;poster.height=gif.naturalHeight;
      poster.getContext('2d').drawImage(gif,0,0);
      ready=true;sync();
    }).catch(()=>{
      if(version!==v)return;
      wanted=null;retry=Date.now()+60000;
    });
  }
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');

  function paint(){
    ctx.drawImage(cache,0,0,480,368);
    if(model.cat){
      b.group(model.mode==='idle'?313:43,331,0,()=>{
        b.oval(0,-12,20,17,'#f7be7e',b.ink);
        b.path('M-21 -27 L-18 -52 -6 -43 H6 L18 -52 21 -27 Q3 -6 -21 -27','#ffd89f');
        for(const x of [-9,9])b.oval(x,-32,2,3,b.ink);
        b.path('M15 -6 Q42 -2 33 '+(-24+6*sin(time*2)),null,'#e68e51',7);
      });
    }
    if(model.mode==='movie'){
      b.rect(0,0,480,368,'#171a4977',0);
      b.group(353,115,0,()=>{
        const cat=model.film?.startsWith('b'), dusk=model.film?.endsWith('a');
        b.rect(-4,-4,124,86,'#272640',7);
        b.rect(0,0,116,78,b.fade(0,78,'#303561',dusk?'#ffad78':'#928de2'));
        for(let j=0;j<10;j++)b.star(8+j*11,9+j*17%32,2+sin(time*2+j));
        if(cat){
          b.path('M32 62L31 26L48 39Q58 35 68 39L85 26L84 62Q60 85 32 62','#574158');
          for(const x of [47,69])b.oval(x,52,3,4+3*sin(time*2),'#ffda80');
          b.oval(58,59,3,2,'#ffbda4');
        }else{
          for(let j=0;j<6;j++)b.oval(14+j*17+3*sin(time+j),63+j%2*5,15,8,'#edeaff');
          b.rect(16,36,84,25,'#d67e63',6,b.ink);
          for(let j=0;j<5;j++)b.rect(21+16*j,41,10,11,'#ffe59a',2);
          for(const x of [31,85])b.oval(x,61,6,6,b.ink);
        }
      });
    }
    character(b,model.mode,model.look,time);
  }
  function tick(now){
    if(!canvas.isConnected)return;
    if(last===null||now-last>=39){
      if(last!==null)time+=Math.min(now-last,100)/1000;
      last=now;paint();
    }
    request=requestAnimationFrame(tick);
  }
  function sync(){
    const active=!!model&&model.style!=='comic'&&model.mode!=='away';
    frame.classList.toggle('fish-live',active);
    const running=active&&visible&&!document.hidden&&!reduce.matches&&!model.still;
    canvas.hidden=!active||ready;
    gif.hidden=!running||!ready;
    poster.hidden=!active||running||!ready;
    frame.classList.toggle('painted-scene',active&&ready);
    const play=running&&!ready;
    if(!play){cancelAnimationFrame(request);request=undefined;last=null}
    else if(request===undefined)request=requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange',sync);
  reduce.addEventListener('change',sync);
  const observer=window.IntersectionObserver&&new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
  observer?.observe(frame);
  const cleanup=new MutationObserver(()=>{
    if(frame.isConnected)return;
    version++;cleanup.disconnect();
    observer?.disconnect();
    document.removeEventListener('visibilitychange',sync);
    reduce.removeEventListener('change',sync);
    cancelAnimationFrame(request);
  });
  cleanup.observe(document.body,{childList:true,subtree:true});
  return next=>{
    const id=JSON.stringify(next);
    if(key===id){if(retry&&Date.now()>=retry)updateArt();return;}
    if(model?.mode!==next?.mode)time=0;
    model=next;key=id;updateArt();
    if(model){background(base,model);paint()}
    sync();
  };
}
