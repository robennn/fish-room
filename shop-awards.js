import {prizes} from './room-awards.js';

function el(tag,cls,text=''){
  const node=document.createElement(tag);node.className=cls;node.textContent=text;return node;
}
function button(text,fn){
  const b=el('button','',text);b.type='button';b.onclick=fn;return b;
}
export function drawAwards(grid,book,view,go,radio){
  const {rows,total,next,reward}=book;
  const panel=el('section','medal-hall');
  const hero=el('div','medal-banner');
  hero.append(el('strong','','小屋成就馆　'+total+' / 36'),
    el('p','',reward?'再点亮 '+(reward.need-total)+' 枚，解锁《'+reward.title+'》。':'五首纪念曲都已解锁。'));
  if(next)hero.append(button(next.title+' · '+next.tip+' →',()=>go(next.tab)));
  else hero.append(el('span','','十二枚金章齐了，谢谢你和我走了这么远。'));
  panel.append(hero);
  const music=el('details','medal-music');
  music.append(el('summary','','纪念曲集　'+book.tracks.length+' / '+prizes.length));
  music.open=!!view.open;
  music.ontoggle=()=>{if(music.isConnected)view.open=music.open;};
  for(const song of prizes){
    const locked=song.need>total;
    const play=button((locked?'◇ ':'▶ ')+song.title+'　·　'+song.need+' 枚',()=>radio.playAward(song.id));
    play.disabled=locked;music.append(play);
  }
  panel.append(music);
  const tabs=el('div','medal-filter'), list=el('div','medal-list');
  function paint(){
    tabs.replaceChildren();list.replaceChildren();
    for(const [name,filter] of [['全部',()=>true],['进行中',r=>r.left],['已集齐',r=>!r.left]]){
      const matches=rows.filter(filter);
      const b=button(name+' '+matches.length,()=>{view.filter=name;paint();});
      b.setAttribute('aria-pressed',String(view.filter===name));tabs.append(b);
      if(view.filter!==name)continue;
      if(!matches.length)list.append(el('p','',name==='已集齐'?'还没有集齐三枚章的项目。':'所有项目都已集齐。'));
      for(const row of matches){
        const card=el('article','medal-card tier-'+row.level);
        const head=el('div','medal-title');
        head.append(el('span','medal-icon',row.icon),el('strong','',row.title));
        const badges=el('div','medal-ranks');
        row.goals.forEach((goal,i)=>{
          const name=['铜','银','金'][i];
          const label=el('span',row.level>i?'rank-'+i:'',name+' '+goal);
          label.setAttribute('aria-label',name+'章 '+goal+row.unit+(row.level>i?' 已点亮':' 未点亮'));
          badges.append(label);
        });
        const bar=el('progress','');bar.max=row.target;bar.value=Math.min(row.value,row.target);
        bar.setAttribute('aria-label',row.title+' '+row.tip);
        card.append(head,badges,el('small','',row.label+' '+row.value+' '+row.unit),bar,
          el('small','',row.tip),button('去'+row.link+' →',()=>go(row.tab)));
        list.append(card);
      }
    }
  }
  paint();
  panel.append(tabs,list,el('small','','按已有小屋记录自动点亮。每项铜、银、金各计一枚，无需领取。'));
  grid.append(panel);
}
