import { catView } from './room-values.js';

// Original orange tabby, drawn in the same coordinate system as the room ornaments.
export function kitten(pose='sit') {
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 140 116');
  svg.setAttribute('aria-hidden','true');
  const sleeping=pose==='sleep';
  svg.classList.add('kitten','kitten-'+pose);
  svg.innerHTML=`<ellipse cx="71" cy="104" rx="58" ry="8" fill="#77574a" opacity=".18"/>
  <g stroke="#755347" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
    <g class="kit-tail"><path fill="#e4a366" d="M87 87Q116 97 115 75C108 45 129 46 130 65Q139 109 87 102Z"/>
    <path fill="none" stroke="#b97042" stroke-width="5" d="M117 70l11-2m-10 14 10 2"/></g>
    <path fill="#f4b879" d="M29 95Q20 70 50 59L83 56Q111 66 105 98Q80 109 29 95Z"/>
    <path fill="#fff5de" d="M44 99Q41 77 66 70Q91 70 90 99Z"/>
    <path fill="#fff5de" d="M30 103Q22 92 40 90Q55 89 53 103ZM71 103Q68 90 82 90Q98 90 93 103Z"/>
    <g class="kit-head"><g transform="${sleeping?'translate(0 20) rotate(-6 64 50)':pose==='play'?'rotate(10 64 50)':'translate(0 0)'}">
      <path fill="#668f9a" d="M34 64Q62 77 93 64L90 75Q60 85 35 74Z"/>
      <circle cx="64" cy="80" r="6" fill="#fbd383"/>
      <path fill="#f5b575" d="M19 40Q15 10 21 6Q26 3 45 19Q64 13 82 19Q103 3 107 7Q111 12 107 40C123 86 6 87 19 40Z"/>
      <path fill="#e98e83" stroke="none" d="M25 32L23 13L39 24ZM88 24L103 13L101 32Z"/>
      <path fill="#fff7e6" stroke="none" d="M22 53Q51 58 63 30Q74 56 105 53Q98 73 63 72Q30 71 22 53"/>
      <path fill="#bd7647" stroke="none" d="M56 18l7 14 6-14M41 22l10 9-2-12M76 19l-1 12 10-9"/>
      ${sleeping||pose==='eat'?'<path fill="none" d="M34 45q7 7 14 0m30 0q7 7 14 0"/>':'<g class="kit-eyes"><g fill="#483c39"><ellipse cx="42" cy="44" rx="4" ry="6"/><ellipse cx="84" cy="44" rx="4" ry="6"/></g><g fill="white" stroke="none"><circle cx="41" cy="42" r="2"/><circle cx="83" cy="42" r="2"/></g></g>'}
      <path d="M60 51h6l-3 3Z" fill="#cb8075"/><path fill="none" d="M63 54q-4 7-9 2m9-2q4 7 9 2M29 53L9 50m21 7L12 60m85-7 20-3m-21 7 18 3"/>
      <path stroke="#eea093" stroke-width="5" d="M33 52h6m48 0h6"/>
    </g></g>
    ${pose==='play'?'<circle cx="27" cy="91" r="18" fill="#a8cdd0"/><path fill="none" d="M12 84q15 2 21 23m-14-32q15 6 21 26M24 75q-4 21-16 21"/>':pose==='eat'?'<path fill="#b6ced6" d="M31 91h59l-6 16H37Z"/><ellipse fill="#bc8356" cx="60" cy="91" rx="29" ry="5"/>':sleeping?'<path fill="#edb475" d="M111 84Q90 101 41 94Q18 101 43 108Q118 115 111 84Z"/>':''}
  </g>`;
  return svg;
}

export function catPanel(grid,pet,now,act,draft) {
  const cat=catView(pet,now);
  function node(tag,text,cls='') {
    const el=document.createElement(tag);
    el.textContent=text; el.className=cls;
    if(tag==='button') el.type='button';
    return el;
  }
  const card=node('section','','cat-card'), portrait=node('div','','cat-portrait');
  portrait.append(kitten(cat?.pose));
  const copy=node('div','','cat-copy');
  copy.append(node('small',cat?'一起生活的第 '+cat.days+' 天':'小屋的新朋友'),
    node('strong',cat?cat.name:'门口来了一只橘白猫'),
    node('p',cat?cat.text:'小家伙伸出爪子，轻轻碰了碰你的鞋尖。给它取个名字，一起养它吧。'));
  card.append(portrait,copy);
  if(cat){
    copy.append(node('span','♡ 好感 '+cat.bond+' · '+cat.trust));
    const actions=node('div','','cat-actions');
    for(const [action,label,wait] of [['feed_cat','喂点心',cat.feed],['play_cat','玩毛线球',cat.play]]){
      const button=node('button',label+(wait?' · '+wait+' 分钟后':'  +1'));
      button.disabled=wait>0;
      button.onclick=()=>act(action,cat.name);
      actions.append(button);
    }
    card.append(actions);
  }
  const form=node('form','','cat-name'), input=node('input','');
  input.placeholder='1～8 个汉字、字母或数字'; input.maxLength=8; input.required=true;
  input.pattern='[A-Za-z0-9一-鿿]{1,8}'; input.title=input.placeholder;
  input.setAttribute('aria-label','猫咪名字'); input.autocomplete='off';
  input.value=draft.value??cat?.name??'';
  input.oninput=()=>{draft.value=input.value;};
  const submit=node('button',cat?'改名':'接回家');
  submit.type='submit';
  form.append(input,submit);
  form.onsubmit=e=>{e.preventDefault();if(input.value!==cat?.name)act(cat?'rename_cat':'adopt',input.value);};
  card.append(form,node('small','免费入住。她会照顾小猫的早晚餐，喂点心和陪玩各每小时一次。好感不会下降。','cat-help'));
  grid.append(card);
}
