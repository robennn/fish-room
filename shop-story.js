import { storyView } from './room-story.js';

function node(tag,text,cls=''){
  const el=document.createElement(tag);
  el.className=cls;
  el.textContent=text;
  return el;
}
function button(label,fn){
  const el=node('button',label);
  el.type='button';
  el.onclick=fn;
  return el;
}
export function drawStory(grid,state,now,act,open){
  const s=storyView(state,now);
  const panel=node('div','','story-panel');
  grid.append(panel);
  if(!s){panel.append(node('p','正在同步今天的小故事…'));return;}
  const times=s.times;
  const titles=['灵感','选一选','动手做','做好了','留给你'];
  panel.append(node('small','今日故事　/　北京时间'),node('strong',s.stage?s.name:'今天会做什么呢？'));
  const timeline=node('ol','');
  titles.forEach((title,i)=>{
    const step=i+1,current=Math.min(5,s.stage);
    const line=node('li','',step===current?'current':step>current?'later':'');
    line.append(node('time',times[i]),node('b',step===5&&s.stage===6?'已收下':title));
    if(step<=current){
      const text=step===2?(s.picked?'你选了'+s.label+'。':s.choose?s.ask:'我自己挑好了。'):s.lines[step];
      line.append(node('p',text));
      if(step===2&&s.choose){
        if(s.favorite)line.append(node('small','还记得你上次选了'+s.favorite+'。'));
        line.append(node('small','11 点前选一次就好，没选我就自己拿主意。'));
        s.options.forEach((opt,j)=>line.append(button(opt,()=>act('story',s.day+':'+(j?'b':'a')))));
      }
      if(step===5&&s.ready)line.append(button('收下'+s.result+' · 贝壳 +2',()=>act('story',s.day+':take')),node('small','今天结束前都能领。'));
      if(step===5&&s.stage===6)line.append(node('p',s.lines[6]));
    }
    timeline.append(line);
  });
  if(s.deferred)panel.append(node('p',s.lines[2],'duet-clue'));
  panel.append(timeline,button(s.next,()=>open(s.link)));
  const history=node('details','');
  history.append(node('summary','近七天的小故事'));
  for(let i=0;i<7;i++){
    const stamp=i?s.start-i*86400000+86399999:now;
    const entry=storyView(state,stamp);
    if(!entry?.stage)continue;
    history.append(node('p',new Date(stamp+28800000).toISOString().slice(5,10)+'　'+entry.summary));
  }
  if(history.children.length>1)panel.append(history);
}
