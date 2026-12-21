import { starDay, starBoard, skyPages } from './room-stars.js';

function make(tag,cls,text='') {
  const e=document.createElement(tag);
  e.className=cls;
  e.textContent=text;
  return e;
}
function button(label,fn) {
  const e=make('button','',label);
  e.type='button';
  e.onclick=fn;
  return e;
}
export function drawStars(grid,state,now,act,game) {
  const day=starDay(now), stars=state.stars||{}, paid=stars.day===day;
  if(game.day!==day) Object.assign(game,{day,taps:0,history:[],hint:false,replay:false});
  const panel=make('div','star-night');
  const [name,line]=skyPages[day%7];
  const head=make('div','star-head');
  head.append(make('strong','',name),make('span','','累计点亮 '+(stars.total||0)+' 夜'));
  const board=make('div','star-lights'), actions=make('div','star-actions');
  const speech=make('div','star-speech');
  speech.setAttribute('role','status');
  const desc=make('p','','点一下，自己和上下左右的星星都会亮暗翻转。让九颗星同时亮起来吧。');
  const album=make('div','star-album');
  skyPages.forEach(([title,note],i)=>{
    const found=!!(stars.mask & (1<<i));
    const tab=button(found?'✦ '+title:'☆ '+title,()=>{speech.textContent=note;});
    tab.disabled=!found;
    album.append(tab);
  });
  panel.append(head,desc,board,speech,actions,make('small','','星图册 · 点已收集的名字重读她的留言'),album,
    make('small','','每天零点换图 · 首次收录 +2 贝壳、+1 亲密度。通关记录双端同步，未完成的步骤只在本页保留。'));
  grid.append(panel);
  function redraw(focus) {
    const {lights,hint,done}=starBoard(day,game.taps);
    const won=done || (paid&&!game.replay);
    board.replaceChildren();
    actions.replaceChildren();
    for(let i=0;i<9;i++) {
      const on=won || !!(lights & (1<<i)), suggest=game.hint && i===hint;
      const tile=button(on?'✦':'✧',()=>{
        game.taps^=1<<i;
        game.history.push(i);
        game.hint=false;
        redraw(i);
      });
      tile.className=(on?'lit ':'')+(suggest?'suggest':'');
      tile.disabled=won;
      tile.setAttribute('aria-pressed',String(on));
      tile.setAttribute('aria-label',('上中下'[Math.floor(i/3)])+'排'+'左中右'[i%3]+'，'+(on?'亮':'暗')+(suggest?'，提示位置':''));
      board.append(tile);
    }
    if(won) {
      speech.textContent=paid?line+' 今日奖励已领取。':'亮起来了！一起把它贴到星图册里吧。';
      if(!paid) actions.append(button('收录星图并领奖',()=>act('starlight',day+'-'+game.taps)));
      else actions.append(button('再玩一次',()=>{game.replay=true;reset();}));
    } else {
      speech.textContent=game.hint?'我选第'+(hint+1)+'颗，从左上角横着数。看金色圈圈！':
        game.history.length?'已经走了 '+game.history.length+' 步。想一想，哪几颗能一起亮？':'我来帮你看着角落，卡住就叫我呀。';
      const undo=button('撤一步',()=>{ game.taps^=1<<game.history.pop();game.hint=false;redraw(); });
      undo.disabled=!game.history.length;
      actions.append(undo,button('让她提示',()=>{game.hint=true;redraw(hint);}),button('重来',reset));
    }
    if(focus!==undefined) (won?actions.firstChild:board.children[focus]).focus({preventScroll:true});
  }
  function reset() {
    Object.assign(game,{taps:0,history:[],hint:false});
    redraw();
  }
  redraw();
}
