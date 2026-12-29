import {errand,chapter,goods,stockText,personalLine} from './room-personal.js';
import {stamp} from './room-studio.js';

function el(tag,text='',cls=''){
  const n=document.createElement(tag);n.textContent=text;n.className=cls;return n;
}
function button(text,action){
  const b=el('button',text);b.type='button';b.onclick=action;return b;
}
export function drawPersonal(container,shop,now,act,view){
  const p=shop.relationship?.personal;
  if(!p)return;
  const box=el('section','','personal-book'),nav=el('div','','personal-nav'),body=el('div','','personal-body');
  const pages=['连载','物品','收支','书架'];
  const send=item=>act('personal',item);
  const controls=pages.map((name,i)=>button(name,()=>{view.personal=i;paint();}));
  nav.append(...controls);
  const b=p.serial,c=chapter(b);
  box.append(nav,body);container.append(box);
  function paint(){
    const page=view.personal||0;
    controls.forEach((v,i)=>v.setAttribute('aria-pressed',String(i===page)));
    body.replaceChildren();
    if(page===0){
      if(!c){body.append(el('p','等她白天回到家，就可以翻开第一本故事了。'));return;}
      const progress=el('progress');
      progress.max=c.total;progress.value=c.page;progress.setAttribute('aria-label','阅读进度');
      body.append(el('small',(b.owned?'自己买的':'借阅')+'　·　第 '+(b.stage+1)+' / 5 天　·　'+c.page+' / '+c.total+' 页'),
        el('strong','《'+c.name+'》'),progress,el('p',c.text));
      if(b.stage===1&&b.pick==null){
        const choices=el('div','','personal-choices');
        c.choices.forEach((v,i)=>choices.append(button(v,()=>send(b.start+':'+i))));
        body.append(choices,el('small','下一章开始前都能选。错过了，她会自己决定。'));
      }
      if(b.pick!=null)body.append(el('small',(b.together?'你选的':'她选的')+' · '+c.choices[b.pick]));
      if(c.token)body.append(el('b','已收藏书签 · '+c.token));
      body.append(el('small',b.stage===4?'歇一天再开新书。':'每天 08:00–22:00 在家有空时推进一章，错过的日子不跳读。'));
    }else if(page===1){
      const entries=Object.entries(p.bag||{}).filter(([k])=>Object.hasOwn(goods,k)).sort((a,b)=>b[1].at-a[1].at);
      if(!entries.length)body.append(el('p','抽屉还是空的。下次收到你的礼物或在小镇买了东西，就会放进来。'));
      for(const [k,o] of entries){
        const row=el('article');
        row.append(el('b',goods[k][0]),el('span',stockText(k,o)),el('small',stamp(o.at).slice(5)+' · '+(o.source==='gift'?'来自你':'小镇购入')+' · 累计 '+o.count+' 次'));
        body.append(row);
      }
      body.append(el('small','消耗品用完后保留记录。花束会凋谢，已解锁的家具和花瓶一直保留。'));
      for(const row of (p.log||[]).filter(x=>x[1]==='use').slice(-5).reverse())body.append(el('small',stamp(row[0]).slice(5)+'　'+personalLine(row)));
    }else if(page===2){
      body.append(el('strong','她的小钱包　'+(shop.studio?.wallet||0)+' 枚贝壳'),
        el('p','小镇每天最多买一件，花 1 枚自己的贝壳，至少留 3 枚。有存货就不买。兴趣用品和惊喜沿用原规则。'),
        button(p.saving?'允许小镇购物':'暂停小镇购物',()=>send(p.saving?'spend':'save')),
        el('p','每天最多一次，咖啡馆新一场净赚至少 10 店金、余额至少 730 时，拿 10 店金换 1 枚零花贝壳。'),
        button(p.noShare?'开启咖啡馆分成':'暂停咖啡馆分成',()=>send(p.noShare?'share':'hold')));
      const wish=errand(shop,now);
      if(wish)body.append(el('b','想买 · '+wish.name),el('small',wish.reason+' 得碰上出门的空档才行。'));
      const rows=(p.log||[]).filter(x=>['buy','share'].includes(x[1])).slice(-12).reverse();
      body.append(el('b','近期小镇购物与分成'));
      if(!rows.length)body.append(el('small','还没有新收支。'));
      for(const row of rows)body.append(el('small',stamp(row[0]).slice(5)+'　'+personalLine(row)));
    }else{
      if(!p.shelf?.length)body.append(el('p','读到第 5 天，她会把书签和读后小记一起留在这里。'));
      for(const story of [...(p.shelf||[])].reverse()){
        const last=chapter(story);if(!last)continue;
        const item=el('details');
        item.append(el('summary',stamp(story.at).slice(0,10)+' · '+last.token+'　《'+last.name+'》'));
        for(let stage=0;stage<=4;stage++)item.append(el('p','第 '+(stage+1)+' 天　'+chapter({...story,stage}).text));
        body.append(item);
      }
    }
  }
  paint();
}
