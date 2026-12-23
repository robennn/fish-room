import {dateOfDay} from './room-growth.js';
function el(tag,cls,text=''){
  const n=document.createElement(tag);n.className=cls;n.textContent=text;
  if(tag==='button')n.type='button';
  return n;
}
export function drawGrowth(grid,g,act,go){
  const box=el('section','growth-book'),header=el('div','growth-header');
  grid.append(box);
  header.append(el('strong','',g.top?'最近偏爱 · '+g.top.name:g.enabled?'一起生活的痕迹':'已关闭偏好影响'),
    el('p','',g.top?g.top.thought:g.enabled?'有些小事，做着做着就喜欢上了。':'仍记录小屋经历，暂时不影响聊天、独白和日常活动。'));
  const toggle=el('button','',g.enabled?'关闭偏好影响':'恢复偏好影响');
  toggle.onclick=()=>act('growth',g.enabled?'off':'on');
  header.append(toggle);
  box.append(header,el('small','growth-rules','同类经历每天只计一次。近 28 天有 3 天就会影响偏好，累计 7 天养成习惯。新经历次日起影响空闲安排，近期常做的事更容易被选中。'));
  for(const r of g.rows){
    const card=el('article','growth-card'),title=el('div','growth-title');
    title.append(el('strong','',r.name),el('span','',r.stage));
    const track=el('div','growth-track');
    track.setAttribute('aria-hidden','true');
    for(let i=0;i<7;i++)track.append(el('i',i<r.count?'filled':''));
    const link=el('button','','去看看 ›');link.onclick=()=>go(r.tab);
    link.setAttribute('aria-label',r.name+' · '+r.source);
    card.append(title,track,el('small','','习惯 '+r.count+'/7　近 28 天 '+r.recent+' 天'),
      el('p','',r.source),el('small','',r.last?'最近一次 '+dateOfDay(r.last):'还没有日期记录'),
      el('small','',r.score?'偏好活动 · '+r.title:'培养后 · '+r.title),link);
    box.append(card);
  }
}
