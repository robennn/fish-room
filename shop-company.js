import {pairs} from './room-pair.js';
import {modes,activeCompany,companyInfo,clock,companyEnd,duration,weekView} from './room-company.js';

function node(tag,cls,text=''){
  const e=document.createElement(tag);e.className=cls;e.textContent=text;return e;
}
function button(label,fn,pressed){
  const e=node('button','',label);e.type='button';e.onclick=fn;
  if(pressed!==undefined)e.setAttribute('aria-pressed',String(pressed));
  return e;
}
function clockFace(root,r,now){
  const timer=node('strong','pair-clock');
  const bar=node('progress','');bar.max=r.due-r.at;
  bar.setAttribute('aria-label','已陪伴时间');
  const offset=now-Date.now();
  function update(){
    const ms=Math.max(0,r.due-Date.now()-offset), sec=Math.ceil(ms/1000);
    timer.textContent=sec?Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'):'已到时间，等待同步';
    bar.value=bar.max-ms;
    if(ms && root.isConnected)setTimeout(update,1000);
  }
  root.append(timer,bar);update();
}
function anniversary(){
  const canvas=node('canvas','pair-print');
  canvas.width=1080;canvas.height=600;canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label','百小时纪念画 · 两杯热茶与窗外的星河');
  const c=canvas.getContext('2d');
  const grad=c.createLinearGradient(0,0,0,510);
  grad.addColorStop(0,'#262650');grad.addColorStop(1,'#db91a1');
  c.fillStyle=grad;c.fillRect(0,0,1080,600);
  function dot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
  for(let i=0;i<100;i++) dot(i*173%1080,20+i*i*41%332,1+i%3,'#fff5d3');
  dot(811,130,72,'#ffe6a9');
  for(let j=0;j<3;j++)for(let x=0;x<1080;x+=4){
    c.fillStyle=['#856591','#544a79','#303454'][j];
    c.fillRect(x,300+55*j+Math.sin(x/120+j*3)*36,4,260);
  }
  c.fillStyle='#bf805c';c.fillRect(0,451,1080,149);
  c.fillStyle='#ffcf93';c.fillRect(0,451,1080,9);
  for(const [x,color,side] of [[425,'#f5c895',-1],[655,'#91c2c1',1]]){
    c.fillStyle='#96583f';c.beginPath();c.ellipse(x,500,130,18,0,0,Math.PI*2);c.fill();
    dot(x+side*86,420,45,color);dot(x+side*86,420,26,'#373659');
    dot(x,417,84,color);c.fillStyle=color;c.fillRect(x-84,380,168,42);
    c.fillStyle='#fff2d6';c.beginPath();c.ellipse(x,380,84,19,0,0,Math.PI*2);c.fill();
    c.fillStyle='#814839';c.beginPath();c.ellipse(x,383,74,12,0,0,Math.PI*2);c.fill();
    c.strokeStyle='#fff7e5aa';c.lineWidth=6;c.beginPath();c.moveTo(x,346);c.bezierCurveTo(x+50,306,x-50,292,x,249);c.stroke();
    c.fillStyle='#fff6de';c.font='42px serif';c.fillText('♥',x-20,458);
  }
  c.fillStyle='#fff2cf';c.font='bold 48px serif';c.fillText('一起走过的 100 小时',65,107);
  c.font='28px serif';c.fillText('一颗星，记下一小时。',68,160);
  return canvas;
}
export function drawCompany(grid,shop,now,act,view){
  const data=shop.relationship?.company||{}, total=data.total||0;
  const r=activeCompany(shop,now), last=companyInfo(data.last);
  const panel=node('div','pair-panel');grid.append(panel);
  const delta=now-Date.now();
  const show=()=>{grid.replaceChildren();drawCompany(grid,shop,Date.now()+delta,act,view);};
  const title=node('strong','pair-title',r?'陪伴进行中':'一起待一会儿');
  panel.append(title);
  if(r){
    if(r.pair){
      const box=node('div','pair-note');
      box.append(node('strong','','一起'+r.user+' · '+clock(r.due)+' 结束'));
      if(r.pair.trail)box.append(node('small','',r.pair.trail));
      box.append(node('p','',r.pair.line));
      const choices=node('div','pair-picks');
      r.pair.options.forEach((opt,i)=>choices.append(button(opt,()=>act('pair_pick',r.at+':'+r.pair.step+(i?'b':'a')))));
      if(choices.children.length)box.append(choices);
      else box.append(node('small','','结局已揭晓，计时结束后会收进双人回忆。'));
      panel.append(box);
    }else panel.append(node('p','','你在'+r.user+'　·　她在'+r.activity+'　·　'+clock(r.due)+' 结束'));
    clockFace(panel,r,now);
    panel.append(button('提前结束',()=>act('end_company',String(r.at))));
  } else if(data.run) panel.append(node('p','','正在等待计时同步…'));
  else {
    const picks=node('div','pair-picks');
    const interactive=node('div','pair-picks');
    for(const [id,[name,min]] of Object.entries(modes)) (Object.hasOwn(pairs,id)?interactive:picks).append(button(name,()=>{
      view.mode=id;view.minutes=min;show();
    },view.mode===id));
    const times=node('div','pair-picks');
    for(const minutes of [10,15,20,25,30,45,60,90])times.append(button(minutes+' 分',()=>{
      view.minutes=minutes;show();
    },view.minutes===minutes));
    const start=button('一起'+modes[view.mode][0]+' '+view.minutes+' 分钟',()=>act('accompany',view.mode+':'+view.minutes));
    start.className='pair-start';
    if(shop.journey?.trip?.back>now){start.disabled=true;start.textContent='等她旅行回来再开始';}
    panel.append(node('strong','','双人互动'),interactive);
    if(Object.hasOwn(pairs,view.mode))panel.append(node('div','pair-note',pairs[view.mode].opening+' 选两次，看看会发生什么。'));
    panel.append(node('strong','','安静陪伴'),picks,node('small','','时长'),times,start);
  }
  panel.append(node('small','','计时中暂停主动闲聊。自然结束后在线时可收到 QQ 回应，安静时段跳过。'));
  if(last){
    const note=node('div','pair-note');
    note.append(node('strong','',last.pair?'上次 · 一起'+last.user:'上次 · '+last.user+' / 她在'+last.activity),node('p','',companyEnd(last)));
    panel.append(note);
  }
  if(data.pairs?.length){
    const history=node('details','pair-note');
    history.open=!!view.history;
    history.ontoggle=()=>{if(history.isConnected)view.history=history.open;};
    history.append(node('summary','','双人回忆 · 最近 '+data.pairs.length+' 次'));
    for(const row of data.pairs){
      const run=companyInfo(row);
      if(!run?.pair)continue;
      const date=new Date(run.ended+28800000).toISOString().slice(5,10);
      history.append(node('strong','',date+' '+clock(run.ended)+'　一起'+run.user),
        node('p','',[run.pair.trail,run.early?'提前结束 · '+duration(run.ended-run.at):run.result].filter(Boolean).join('　')));
    }
    panel.append(history);
  }
  const week=weekView(data,now,view.offset);
  const nav=node('div','pair-nav');
  const next=button('下周',()=>{view.offset++;show();});next.disabled=view.offset>=0;
  nav.append(button('上周',()=>{view.offset--;show();}),button(view.offset?'回本周':'陪伴日历',()=>{view.offset=0;show();}),next);
  panel.append(nav,node('small','',week.days[0].key+' — '+week.days[6].key+'　北京时间'));
  const chart=node('div','pair-chart');
  const max=Math.max(1,...week.days.map(d=>d.total));
  week.days.forEach((day,i)=>{
    const col=node('div','');
    col.title=day.key+' 专注 '+duration(day.focus)+' · 休息 '+duration(day.rest);
    const bars=node('div','pair-bars');
    for(const field of ['focus','rest']){
      const bar=node('i',field);bar.style.height=day[field]*100/max+'%';bars.append(bar);
    }
    col.append(node('span','',day.total>0&&day.total<60000?'<1':String(Math.floor(day.total/60000))),bars,node('span','','一二三四五六日'[i]));
    chart.append(col);
  });
  panel.append(chart,node('small','','分钟　🟢 专注　🟠 休息　结束后计入'),node('p','',week.summary));
  panel.append(node('strong','','累计陪伴 · '+duration(total)));
  const awards=[[1,'流星书签','🔖 读到这里，刚好想起你。'],[5,'双人马克杯','☕  你一杯，暖手。　☕  我一杯，碰杯。'],
    [10,'陪伴纪念信','你忙你的，我做我的。偶尔一抬头，知道你也在，就觉得今天过得很踏实。谢谢你把这些零零碎碎的时间留给我。——大鱼仆'],
    [30,'窗边星灯','这串星灯会挂在小屋的标签栏上方。'],[100,'百小时纪念画','']];
  for(const [hours,name,text] of awards){
    const unlocked=total>=hours*3600000;
    if(!unlocked){panel.append(node('small','pair-lock',hours+' 小时 · '+name+'　尚未解锁'));continue;}
    const item=node('details','pair-note');
    item.open=!!view.awards?.[hours];
    item.ontoggle=()=>{if(item.isConnected)(view.awards||={})[hours]=item.open;};
    item.append(node('summary','',hours+' 小时 · '+name));
    if(hours===100)item.append(anniversary());
    else if(hours===1){
      const bookmark=node('div','pair-bookmark','✧　流星书签');
      bookmark.append(node('p','',text.slice(3)));
      item.append(bookmark);
    } else if(hours===5){
      const mugs=node('div','pair-mugs');
      mugs.append(node('span','','你'),node('span','','我'));
      item.append(mugs,node('p','pair-gift','你一杯，暖手。我一杯，碰杯。'));
    } else item.append(node('p','',text));
    panel.append(item);
  }
}
