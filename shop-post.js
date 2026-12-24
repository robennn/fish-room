import { scenery } from './shop-travel.js';
import { scenes, stamps, lines, postcard, postLocks, mailView } from './room-post.js';

export function picture(post,width=1440) {
  const {scene,stamp}=post;
  const paper=document.createElement('canvas');
  paper.className='post-paper';
  paper.width=width; paper.height=width*2/3;
  paper.setAttribute('role','img');
  paper.setAttribute('aria-label',post.title+'。'+post.text);
  let c=paper.getContext('2d');
  c.scale(width/720,width/720);
  function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function disc(x,y,r,color){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
  }
  function poly(color,...points){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.closePath();c.fillStyle=color;c.fill();
  }
  function label(text,x,y,font,color){
    c.fillStyle=color;c.font=font;c.fillText(text,x,y);
  }
  const cream='#fff7e5',ink='#374a53';
  box(0,0,720,480,cream);
  c.save();
  c.beginPath();c.rect(16,16,688,316);c.clip();
  const sky=c.createLinearGradient(0,16,0,325);
  sky.addColorStop(0,['#645983','#71bad2','#b9dec7','#202750'][scene]);
  sky.addColorStop(1,['#ffb598','#fff1b5','#ffe1ac','#bda3cf'][scene]);
  box(16,16,688,316,sky);
  disc(203,121,scene===3?38:54,'#fff1bc');
  if(scene===3||scene===0)for(let i=0;i<68;i++)disc((i*137)%693,30+(i*i*19)%190,i%3?1:2,cream);
  if(scene===1){
    box(0,206,720,130,'#469ca8');
    for(let i=0;i<50;i++)box((i*131)%700,210+(i*i*13)%118,10+i%31,2,'#c4eddd');
    for(let i=0;i<14;i++)box(150+i*17%52,209+i*8,40-i*2,3,'#ffdfa6');
    poly('#ae5648',[369,260],[484,260],[461,275],[390,275]);
    poly(cream,[425,151],[425,254],[373,254]);
    poly('#ffca95',[432,180],[432,254],[477,254]);
    poly('#efd1a3',[0,280],[180,317],[720,340],[0,340]);
  } else {
    const hues=scene===2?['#9bb69a','#668e7e','#295658']:['#8d789d','#59577e','#303854'];
    for(let j=0;j<3;j++){
      const ridge=[];
      for(let i=0;i<12;i++)ridge.push([i*72,142+58*j+Math.sin(i*2+j*3)*31]);
      poly(hues[j],[0,340],...ridge,[750,340]);
    }
    for(let i=0;i<28;i++){
      const x=i*29-18,y=286+Math.cos(i)*28,h=(scene===2?85:23)+i*13%49;
      for(let k=0;k<3;k++)poly(hues[2],[x,y-h+k*21],[x-13-k*5,y-h+55+k*21],[x+13+k*5,y-h+55+k*21]);
    }
    if(scene===0){
      box(416,142,23,65,'#653f4e');
      box(289,218,185,105,'#e3a07c');
      poly('#643e52',[261,227],[373,134],[501,227]);
      poly('#aa594e',[253,226],[373,125],[508,226],[491,226],[373,143],[271,226]);
      for(const x of [308,422])for(let i=0;i<4;i++)box(x+i%2*16,245+Math.floor(i/2)*22,13,19,'#fff0ab');
      box(361,248,40,75,'#804552');disc(392,286,3,'#ffd572');
      disc(373,186,14,'#ffdb90');
    } else if(scene===3){
      for(let i=0;i<20;i++)disc(50+i*33,298+Math.sin(i*.65)*18,3,'#ffce82');
      poly('#fff2cf',[310,89],[457,34],[314,94]);disc(310,92,5,cream);
    } else {
      poly('#e4ba82',[312,332],[366,258],[388,258],[462,332]);
      for(const x of [109,200,540,600]){box(x,294,8,24,cream);disc(x+4,294,13,'#c86245');disc(x,290,3,cream);}
    }
  }
  c.restore();
  // Cache the transparent stamp separately so late art never covers the postmark.
  const stampLayer=document.createElement('canvas');
  stampLayer.width=paper.width; stampLayer.height=paper.height;
  const front=stampLayer.getContext('2d');
  const background=c;
  c=front;c.scale(width/720,width/720);
  c.save(); c.translate(624,91); c.rotate(.105);
  box(-47,-55,94,110,cream);
  box(-41,-49,82,98,['#9bcee2','#ffd58a','#f5bbb2','#c8bce8','#6b679c','#efc49e'][stamp]);
  c.textAlign='center';
  if(!stamp) {
    poly('#fffdf7',[-33,-6],[34,-30],[-9,15]);
    poly('#537e9d',[-9,15],[34,-30],[10,22]);
    poly('#d6edf1',[-16,3],[34,-30],[6,14]);
  } else if(stamp<=3) {
    box(-2,-6,4,35,'#447358');
    poly('#447358',[0,22],[-19,7],[-7,9]);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      disc(Math.cos(a)*16,Math.sin(a)*16-10,10,['','#ffe451','#d94b67','#6655b7'][stamp]);
    }
    disc(0,-10,11,stamp===1?'#88512c':'#ffde8d');
  } else label(stamp===4?'✦':'🍰',0,12,'44px sans-serif',cream);
  label(stamps[stamp],0,42,'bold 12px sans-serif',stamp===4?cream:ink);
  c.restore();
  label('大鱼仆的小屋   /   '+scenes[scene],34,369,'bold 17px sans-serif','#955849');
  label(post.text,34,426,'bold 26px serif',ink);
  label('NO. '+post.id.slice(5),594,371,'16px monospace','#955849');
  box(34,448,652,1,'#d1bca1');
  background.drawImage(stampLayer,0,0,720,480);
  paper.ready=scenery().then(art=>{
    if(!art)return;
    const tile=[4,0,1,2][scene];
    background.drawImage(art,512*(tile%3)+2,512*Math.floor(tile/3)+140,508,233,16,16,688,316);
    background.drawImage(stampLayer,0,0,720,480);
  });
  return paper;
}

function button(text,onclick){
  const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=onclick;return b;
}
export function downloadButton(post){
  return button('下载 PNG',async()=>{
    const dialog=document.createElement('dialog');
    dialog.className='post-export';
    const image=document.createElement('img'), save=document.createElement('a');
    image.alt=post.title;
    save.download=post.id+'.png';
    save.textContent='保存 PNG · 1440 × 960';
    const hint=document.createElement('p');
    hint.textContent='正在准备原图…';
    dialog.append(image,hint,save,button('关闭',()=>dialog.close()));
    document.body.append(dialog);
    dialog.onclose=()=>{if(image.src) URL.revokeObjectURL(image.src);dialog.remove();};
    dialog.showModal();
    const card=picture(post);
    await card.ready;
    if(!dialog.open)return;
    card.toBlob(blob=>{
      if(!dialog.open)return;
      if(!blob){hint.textContent='生成失败，请重试。';return;}
      save.href=image.src=URL.createObjectURL(blob);
      hint.textContent='若下载没有反应，可长按或右键上方图片另存。';
    },'image/png');
  });
}
export function drawPost(grid,shop,act,design){
  const locks=postLocks(shop);
  const panel=document.createElement('div');panel.className='post-desk';
  grid.append(panel);
  function draw(){
    const p=postcard('post-'+design.join(''));
    const saved=!!shop.relationship?.stars?.[p.id];
    panel.replaceChildren(picture(p));
    [scenes,stamps,lines].forEach((items,i)=>{
      const title=document.createElement('strong');
      title.textContent=['选风景','贴邮票','挑一句她的寄语'][i];
      const row=document.createElement('div');row.className='post-options';
      items.forEach((name,j)=>{
        const lock=locks[i]?.[j];
        const b=button(lock?name+' · '+lock:name,()=>{
          design[i]=j;draw();
          panel.querySelectorAll('.post-options')[i].children[j].focus({preventScroll:true});
        });
        b.disabled=!!lock;
        b.setAttribute('aria-pressed',String(design[i]===j));
        row.append(b);
      });
      panel.append(title,row);
    });
    const save=button(saved?'已收进回忆宝盒':'收藏这张明信片',()=>act('star',p.id));
    save.disabled=saved;
    const footer=document.createElement('div');footer.className='post-actions';
    footer.append(save,downloadButton(p));
    const info=document.createElement('small');
    info.textContent='免费制作，不消耗收藏。只有收藏后才会同步到另一台设备，不会寄出。';
    panel.append(footer,info);
  }
  draw();
}

const date=at=>new Date(at+28800000).toISOString().slice(0,16).replace('T',' ');
export function drawMail(grid,shop,now,act,draft,go){
  const {pending,opened,available}=mailView(shop,now);
  const desk=document.createElement('div');
  desk.className='post-desk time-mail';
  grid.append(desk);
  function put(tag,text,parent=desk){
    const n=document.createElement(tag);n.textContent=text;parent.append(n);return n;
  }
  function redraw(){grid.replaceChildren();drawMail(grid,shop,now,act,draft,go);}
  put('strong','时光信箱　·　已拆 '+opened.length+' 封');
  if(pending){
    put('p',pending.ready?'信到了，拆开看看吧。':'封存中 · '+date(pending.due)+' 可拆（北京时间）');
    desk.append(picture(pending.post,720));
    if(pending.ready)desk.append(button('拆开回信',()=>act('unseal',pending.post.id)));
    else desk.append(button('取回明信片',()=>{
      if(confirm('取回后将取消这次等待，再次封存会重新计时。'))act('withdraw',pending.post.id);
    }));
  } else if(available.length){
    const post=available.find(p=>p.id===draft.id)||available[0];
    const select=document.createElement('select');
    select.setAttribute('aria-label','选择收藏的明信片');
    for(const p of available) put('option',p.title+' · '+p.text,select).value=p.id;
    select.value=post.id;
    select.onchange=()=>{draft.id=select.value;redraw();};
    desk.append(select,picture(post,720));
    put('p','想把这张卡留给什么时候的自己？');
    const row=put('div','');row.className='post-options';
    for(const [hours,label] of [[1,'1 小时后'],[24,'1 天后'],[168,'7 天后']]){
      const b=button(label,()=>{draft.hours=hours;redraw();});
      b.setAttribute('aria-pressed',String(hours===draft.hours));row.append(b);
    }
    desk.append(button('封存这张卡',()=>act('seal',post.id+':'+draft.hours)));
  } else put('p','先收藏一张还没写过回信的明信片吧。');
  desk.append(button('去明信片工坊',()=>go('post')));
  put('small','同一时间可封存一张。每款卡只能拆一次。取消收藏不影响信箱。只在小屋里收信，不发 QQ。');
  for(const [i,letter] of opened.entries()){
    const entry=put('details','');
    entry.open=draft.open===undefined?i===0:draft.open===letter.post.id;
    put('summary',letter.post.title+' · '+date(letter.opened),entry);
    const paint=()=>{
      if(entry.open && !entry.querySelector('canvas')){
        entry.append(picture(letter.post,720));
        put('p',letter.text,entry);
        put('small','封存于 '+date(letter.at)+'　·　大鱼仆',entry);
        entry.append(downloadButton(letter.post));
      }
    };
    entry.ontoggle=()=>{draft.open=entry.open?letter.post.id:null;paint();};
    paint();desk.append(entry);
  }
}
