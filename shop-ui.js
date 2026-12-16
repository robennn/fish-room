import { items } from './room-values.js';

const labels = {energy:'精力',fullness:'饱腹',hygiene:'清洁',inspiration:'灵感',mood:'心情'};
const catalog = {tea:['🧋',6],cake:['🍰',8],soap:['🫧',8],pencils:['🖍️',12],flowers:['💐',12],whale:['🐳',24]};
const errors = { busy:'小屋正在同步，稍后再试。', stale:'背包刚有变化，已更新，请重新选择。', claimed:'今天已经领过了。', poor:'贝壳不够啦。', empty:'背包里没有这件礼物。', full:'这件礼物已经有 99 件啦。' };
function el(tag, cls, text='') {
  const node=document.createElement(tag);
  node.className=cls; node.textContent=text;
  if(tag==='button') node.type='button';
  return node;
}
export function createShop(root, submit) {
  let state, bag=false, busy=false, rendered;
  const top=el('div','shell-top'), wallet=el('strong',''), claim=el('button','shell-claim');
  const tabs=el('div','shell-tabs'), store=el('button','','礼物商店'), pack=el('button','');
  const grid=el('div','shell-grid'), note=el('div','shell-note'), feedback=el('div','shell-msg');
  feedback.setAttribute('role','status');
  const help=el('details','shell-help');
  help.append(el('summary','','贝壳和礼物怎么用？'),el('p','','初始 30 枚，每天可领 12 枚。每天前 3 次有效摸头各得 2 枚，北京时间零点重置。购买后从背包送出，亲密度永久增加，其他加成在两小时内逐渐消退，同一属性取最高值，上限 100。'));
  top.append(wallet,claim); tabs.append(store,pack); root.append(top,note,tabs,feedback,grid,help);
  root.hidden=true;
  store.onclick=()=>switchTab(false); pack.onclick=()=>switchTab(true);
  function switchTab(value) { bag=value; feedback.textContent=''; draw(); }
  claim.onclick=()=>act('claim','');
  async function act(action,item) {
    if (busy || !state) return;
    busy=true; root.inert=true;
    feedback.textContent='正在确认…';
    try {
      const status=await submit({action,item,expected:state.revision});
      if (status!=='ok') feedback.textContent=errors[status] || '操作未完成，请刷新。';
      else if(action==='claim') feedback.textContent='今天的 12 枚贝壳收好啦。';
      else if(action==='buy') feedback.textContent=items[item][0]+'已装进背包。';
      else feedback.textContent='「'+items[item][3]+'」  ♡ +'+bond(item);
    } catch { feedback.textContent='暂时无法确认结果，请刷新后查看背包。'; }
    finally { busy=false; root.inert=false; }
  }
  function bond(id) { return catalog[id][1]===24 ? 3 : catalog[id][1]===12 ? 2 : 1; }
  function draw() {
    if(!state) return;
    const key=JSON.stringify([bag,state]);
    if(key===rendered) return;
    rendered=key;
    wallet.textContent='🐚  '+state.shells+' 枚贝壳';
    claim.textContent=state.claimed ? '今日已领' : '领取今日 +12';
    claim.disabled=state.claimed;
    note.textContent='今日摸头奖励  '+state.pats+' / 3';
    store.setAttribute('aria-pressed',String(!bag)); pack.setAttribute('aria-pressed',String(bag));
    const count=Object.values(state.bag).reduce((a,b)=>a+b,0);
    pack.textContent='我的背包 · '+count;
    grid.replaceChildren();
    if (bag && !count) grid.append(el('p','shell-empty','背包空空的，去商店挑件礼物吧。'));
    for(const [id,[icon,cost]] of Object.entries(catalog)) {
      const qty=state.bag[id]||0;
      if(bag && !qty) continue;
      const [name,stat,amount]=items[id];
      const cell=el('div','shell-item'), btn=el('button','',bag?'送给她':'购买 · '+cost+' 贝壳');
      btn.disabled=!bag && (cost>state.shells || qty>=99);
      btn.setAttribute('aria-label',name+' '+btn.textContent);
      btn.onclick=()=>act(bag?'give':'buy',id);
      cell.append(el('span','shell-icon',icon),el('strong','',name+(qty?' ×'+qty:'')),
        el('small','',labels[stat]+' +'+amount+'  ·  亲密 +'+bond(id)),btn);
      grid.append(cell);
    }
  }
  return stateValue=>{ state=stateValue; root.hidden=!state; draw(); };
}
