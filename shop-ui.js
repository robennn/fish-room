import {weekReview} from './room-log.js';
import {momentPanel} from './shop-moments.js';
import { navigation,drawLog } from './shop-log.js';
import {dayLog} from './room-log.js';
import { storyView,storyDay } from './room-story.js';
import { drawStory } from './shop-story.js';
import { growth } from './room-growth.js';
import { drawGrowth } from './shop-growth.js';
import { drawSpaces,spaceLayer } from './shop-spaces.js';
import { unlocked } from './room-spaces.js';
import { drawCafe } from './shop-cafe.js';
import { shift } from './room-cafe.js';
import { festival,stories } from './room-festival.js';
import { drawFestival,bunting } from './shop-festival.js';
import { outfit } from './room-wardrobe.js';
import { drawWardrobe,todayLook } from './shop-wardrobe.js';
import { parcel } from './room-surprise.js';
import { drawSurprise } from './shop-surprise.js';
import { hall } from './room-awards.js';
import { drawAwards } from './shop-awards.js';
import { radioPanel } from './shop-radio.js';
import { drawMusic } from './shop-music.js';
import { drawCompany } from './shop-company.js';
import { activeCompany } from './room-company.js';
import { mailView } from './room-post.js';
import { drawPost, drawMail } from './shop-post.js';
import { drawKitchen } from './shop-kitchen.js';
import { drawStars } from './shop-stars.js';
import {weatherDetail} from './room-weather.js';
import { roomSky } from './room-routine.js';
import { drawStudio } from './shop-studio.js';
import { drawAlbum } from './shop-album.js';
import { drawBond } from './shop-bond.js';
import { catPanel } from './shop-cat.js';
import { catView } from './room-values.js';
import {drawTown,residentBook,townLayer} from './shop-town.js';
import {whereabouts,townErrors} from './room-town.js';
import { drawTravel } from './shop-travel.js';
import { drawGarden } from './shop-garden.js';
import { miniature, renderDecor } from './shop-decor.js';
import { items, decorCatalog, placedDecor } from './room-values.js';

const labels = {energy:'精力',fullness:'饱腹',hygiene:'清洁',inspiration:'灵感',mood:'心情'};
const catalog = {tea:['🧋',6],cake:['🍰',8],soap:['🫧',8],pencils:['🖍️',12],flowers:['💐',12],whale:['🐳',24]};
const errors = { note_limit:'今天 8 次回笺机会用完啦。',note_full:'留言板贴满了，请先移除一张。', moment_full:'已收藏 60 条，请先取消一条再试。', ...townErrors, cafe_short:'店金不足，等下场结算后再升级吧。',cafe_max:'已升到最高级啦。',out_of_season:'这期故事已经结束，已更新日历。',recorded:'已经选过啦，纪念卡收好了。',running:'已经在陪伴中，请先结束这次陪伴。', finished:'这次陪伴已结束，请查看日历。', sealed:'已经有一封信在等你了。',written:'这张卡已经写过回信啦。',too_soon:'还没到拆信时间哦。', tasted:'这道点心已收录啦。', old_menu:'菜单已换新，请刷新再试。', lit:'今天的星图已经收录，奖励只领一次哦。', wrong_sky:'星图已变化，请刷新再试。', paid:'今天已经给过零花钱了。', bad_date:'请选择 1900 年起至今天的有效日期。', bond_locked:'亲密度还没达到这一章。', together_done:'今天已经约会过啦，明天再来吧。', bad_name:'请用 1～8 个汉字、字母或数字取名。', no_cat:'请先给小猫取名。', cat_rest:'让小猫歇一会儿吧。', early:'还没到奇遇地点。', home:'已经到家啦，可以打开行囊了。', pending:'先陪她走完这一趟，回来打开行囊吧。', limit:'今天的两趟旅行都出发了，明天再来吧。', away:'还在路上，等她回来再打开吧。', occupied:'已有一盆花在生长。', watered:'这盆花已经帮忙浇过了。', bloomed:'花已经开啦。', growing:'还没到开花的时候。', owned:'这件家具已经有了。', locked:'还没解锁这件摆设。', busy:'小屋正在同步，稍后再试。', stale:'背包刚有变化，已更新，请重新选择。', claimed:'今天已经领过了。', poor:'贝壳不够啦。', empty:'背包里没有这件礼物。', full:'这件礼物已经有 99 件啦。' };
function el(tag, cls, text='') {
  const node=document.createElement(tag);
  node.className=cls; node.textContent=text;
  if(tag==='button') node.type='button';
  return node;
}
import {drawBoard,welcome} from './shop-board.js';
export function createShop(root, submit, picture) {
  let state, tab='log', busy=false, rendered, scene, trial=null;
  const top=el('div','shell-top'), wallet=el('strong',''), claim=el('button','shell-claim');
  const tabs=el('div','home-menu'), store=el('button','','礼物商店'), pack=el('button','');
  let now;
  const radio=radioPanel(),showTown=townLayer(picture);
  let notes={};
  const storyTab=el('button','story-tab','今日故事');
  storyTab.onclick=()=>switchTab('story');
  const growthTab=el('button','growth-tab','她的成长');
  growthTab.onclick=()=>switchTab('growth');
  const mapTab=el('button','space-tab'),tour={},showSpace=spaceLayer(picture);
  let locationId,roomAtlas;
  mapTab.onclick=()=>switchTab('map');
  const cafeTab=el('button','cafe-tab'),cafeDraft={};
  cafeTab.onclick=()=>switchTab('cafe');
  const festivalTab=el('button','festival-tab'),decorateSeason=bunting(picture),storyDraft={};
  festivalTab.onclick=()=>switchTab('festival');
  const wardrobeTab=el('button','wardrobe-tab','她的衣橱'),wear=el('button','today-look'),fitting={};
  let atlas,lookKey;
  wardrobeTab.onclick=()=>switchTab('wardrobe');
  wear.onclick=()=>{switchTab('wardrobe');grid.scrollIntoView({block:'start'});};
  const surpriseTab=el('button','surprise-tab','她的惊喜'), surpriseView={};
  surpriseTab.onclick=()=>switchTab('surprises');
  const awardTab=el('button','award-tab','小屋成就馆'), awards={filter:'全部'};
  awardTab.onclick=()=>switchTab('awards');
  const musicTab=el('button','music-tab','♫ 双人八音盒'), music={lead:[],style:0,variant:0};
  musicTab.onclick=()=>switchTab('music');
  const companyTab=el('button','company-tab','陪伴模式'), company={mode:'work',minutes:30,offset:0};
  companyTab.onclick=()=>switchTab('company');
  const mailTab=el('button','mail-tab','时光信箱'), envelope={hours:1};
  mailTab.onclick=()=>switchTab('mail');
  const postTab=el('button','post-tab','明信片工坊'), design=[0,0,0];
  postTab.onclick=()=>switchTab('post');
  const kitchenTab=el('button','kitchen-tab','双人厨房'), cooking={};
  kitchenTab.onclick=()=>switchTab('kitchen');
  const starTab=el('button','star-tab','✦ 一起点星'), game={};
  starTab.onclick=()=>switchTab('stars');
  const studioTab=el('button','studio-tab','她的生活'), studio={filter:'作品集',limit:6};
  studioTab.onclick=()=>switchTab('studio');
  const albumTab=el('button','album-tab','☆ 回忆宝盒'), album={filter:'全部'};
  albumTab.onclick=()=>switchTab('album');
  const bondTab=el('button','bond-tab','♡ 我们的故事'), book={};
  bondTab.onclick=()=>switchTab('bond');
  const catTab=el('button','','一起养猫'), draft={};
  catTab.onclick=()=>switchTab('cat');
  const townTab=el('button','','潮汐小镇'),townView={},position=el('button','town-pin');
  townTab.onclick=position.onclick=()=>switchTab('town');
  const travelTab=el('button','','外出探索');
  const gardenTab=el('button','','小花园');
  const decorate=el('button','','布置小屋');
  const preview=el('div','decor-preview'), stage=el('div','decor-stage'), layer=el('div','room-decor');
  const caption=el('div','decor-caption'), previewText=el('span',''), reset=el('button','','取消试摆');
  preview.hidden=true;
  const copy=picture.cloneNode(false);
  copy.removeAttribute('id');
  copy.setAttribute('aria-hidden','true');
  stage.append(copy,layer); caption.append(previewText,reset); preview.append(stage,caption);
  const grid=el('div','shell-grid'), note=el('div','shell-note'), feedback=el('div','shell-msg');
  feedback.setAttribute('role','status');
  const help=el('details','shell-help');
  help.append(el('summary','','贝壳和礼物怎么用？'),el('p','','初始 30 枚，每天可领 12 枚。每天前 3 次有效摸头各得 2 枚，北京时间零点重置。购买后从背包送出，亲密度永久增加，其他加成在两小时内逐渐消退，同一属性取最高值，上限 100。'));
  const climate=el('div','room-climate'), weather=el('summary','');
  const forecast=el('details','room-forecast'),detail=el('div','weather-detail');
  let activityTitle='',routine,shopTag;
  forecast.append(weather,detail);
  climate.append(forecast,position);
  const lights=el('div','pair-lights','✧ ︶ ☆ ︶ ✧ ︶ ☾ ︶ ✧ ︶ ☆ ︶ ✧');
  lights.setAttribute('aria-label','陪伴三十小时 · 窗边星灯');
  const log=el('button','','生活记录'),logView={};
  const timeline={},boardDraft={};let voices;
  function openTimeline(mode,filter='全部'){
    Object.assign(timeline,{mode,focus:null,respond:null,page:0,filter});
    switchTab('log');
  }
  log.onclick=()=>openTimeline(null);
  const menu=navigation(tabs,{log,store,story:storyTab,bag:pack,decor:decorate,garden:gardenTab,
    town:townTab,travel:travelTab,cat:catTab,bond:bondTab,album:albumTab,studio:studioTab,stars:starTab,kitchen:kitchenTab,
    post:postTab,mail:mailTab,company:companyTab,music:musicTab,awards:awardTab,surprises:surpriseTab,
    wardrobe:wardrobeTab,festival:festivalTab,cafe:cafeTab,map:mapTab,growth:growthTab},switchTab);
  const quickStore=el('button','quick-store','礼物商店');
  quickStore.onclick=()=>switchTab('store');
  top.append(wallet,quickStore,claim);
  root.append(top,note,climate,tabs,feedback,preview,grid,help,wear,radio.root,lights);
  root.hidden=true;
  travelTab.onclick=()=>switchTab('travel');
  gardenTab.onclick=()=>switchTab('garden');
  store.onclick=()=>switchTab('store'); pack.onclick=()=>switchTab('bag'); decorate.onclick=()=>switchTab('decor');
  function switchTab(value) { if(value!=='wardrobe')delete fitting.mode; tab=value; trial=null; feedback.textContent=''; draw(); }
  reset.onclick=()=>{ trial=null; draw(); };
  function showPreview() {
    preview.hidden=tab!=='decor';
    if(preview.hidden) return;
    if(picture.tagName==='IMG') {
      copy.hidden=picture.hidden;
      if(picture.src && copy.src!==picture.src) copy.src=picture.src;
      copy.style.transform=picture.style.transform;
    } else {copy.className=picture.className;copy.style.backgroundImage=picture.style.backgroundImage;}
    const layout={...state.decor};
    if(trial) layout[trial]=true;
    renderDecor(layer,scene,layout,state.garden,now,state.cat,state.relationship?.weather);
    reset.hidden=!trial;
    previewText.textContent=trial ? '试摆 · '+decorCatalog[trial][0]+'（未保存）' : '当前布置 · 已摆放 '+placedDecor(layout,scene).length+' 件';
  }
  function drawDecor() {
    for(const [id,[name,spot,price]] of Object.entries(decorCatalog)) {
      const owned=Object.hasOwn(state.decor||{},id), active=state.decor?.[id]===true;
      const cell=el('div','shell-item decor-item');
      const action=active?'store':owned?'place':'furnish';
      const label=active?'收起来':owned?'摆出来':price===null?'去送礼':'购买 · '+price+' 贝壳';
      const button=el('button','',label);
      button.disabled=!owned && price!==null && price>state.shells;
      button.setAttribute('aria-label',name+' '+label);
      button.onclick=()=>!owned && price===null ? switchTab(state.bag[id]?'bag':'store') : act(action,id);
      const where=placedDecor({[id]:true},scene)[0].spot;
      const icon=miniature(id);
      const detail=!owned && price===null?'送出'+items[id][0]+'解锁':where+' · '+(active?'已摆放':owned?'已收藏':'永久拥有');
      cell.append(icon,el('strong','',name),el('small','',detail),button);
      if(!active) {
        const test=el('button','decor-test',trial===id?'取消试摆':'试摆看看');
        test.setAttribute('aria-label',name+' '+test.textContent);
        test.onclick=()=>{ trial=trial===id?null:id; draw(); preview.scrollIntoView({block:'center'}); };
        cell.append(test);
      }
      grid.append(cell);
    }
  }
  claim.onclick=()=>act('claim','');
  async function act(action,item) {
    if (busy || !state) return 'busy';
    busy=true; root.inert=true;
    feedback.setAttribute('role','status');
    feedback.textContent='正在确认…';
    const waiting=setTimeout(()=>{feedback.textContent='网络响应较慢，正在确认，请勿重复操作。';},3500);
    try {
      if(action==='anniversary') delete book.date;
      const status=await submit({action,item,expected:state.revision});
      if (status!=='ok') feedback.textContent=errors[status] || '操作未完成，请刷新。';
      else if(['place','store','furnish'].includes(action)) {
        trial=null; draw();
        feedback.textContent=decorCatalog[item][0]+(action==='store'?'已收好，随时可以再摆出来。':'已摆好啦。');
        preview.scrollIntoView({block:'center'});
      }
      else if(action==='adopt'||action==='rename_cat') {
        delete draft.value;
        feedback.textContent=action==='adopt'?item+'，欢迎回家！':'以后就叫你'+item+'啦。';
      }
      else if(action==='personal')feedback.textContent=({save:'小镇购物已暂停。',spend:'她会按需要挑选小物。',hold:'咖啡馆分成已暂停。',share:'从下次符合条件的营业起分成。'})[item]||'你选的那一页，她已经夹好啦。';
      else if(action==='note_add'){boardDraft.value='';rendered=null;draw();feedback.textContent='贴好啦，等她有空来读。';}
      else if(action.startsWith('note_')||action==='share_mode')feedback.textContent='留言板已更新。';
      else if(action==='moment_read')feedback.textContent='已读状态已同步。';
      else if(action==='moment'){
        if(item[13]==='+'){
          const id=item.slice(0,13);
          timeline.drafts?.delete(id);
          if(timeline.respond===id)timeline.respond=null;
          rendered=null;draw();
        }
        feedback.textContent='已同步到私人小屋。';
      }
      else if(action==='town')feedback.textContent=({pause:'已暂停自主外出。',resume:'已恢复自主外出。',home:'已经回家啦。'})[item]||'出发啦，逛二十分钟。';
      else if(action==='growth')feedback.textContent=item==='off'?'已关闭偏好对聊天和日常的影响。':'已恢复偏好影响。';
      else if(action==='cafe'){
        feedback.textContent=({rest:'门牌已经翻到休息中。',resume:'重新开门啦！',upgrade:'升级完成，下一场开始生效。'})[item]||
          (item.startsWith('open')?'开张啦，第一笔收入已记账。':'菜单和定价已经更新。');
      }
      else if(action==='festival') feedback.textContent='纪念卡收好啦，随时都能回来读。';
      else if(action==='festoon') feedback.textContent=item==='off'?'已收起挂饰。':'小屋挂饰已更新。';
      else if(action==='dress') {delete fitting.mode; feedback.textContent='换好啦，今天就穿这套！';}
      else if(action==='unwrap') feedback.textContent='已经拆开啦，随时可以回来翻看。';
      else if(action==='surprise_pause'||action==='surprise_resume') feedback.textContent=action==='surprise_pause'?'已暂停新惊喜。':'她又可以准备惊喜啦。';
      else if(action==='story')feedback.textContent=item.endsWith(':take')?'收好啦，贝壳 +2。':'记下啦，做好了给你留一份。';
      else if(action==='cook') feedback.textContent='点心做好啦，食谱已更新。';
      else if(action==='starlight') feedback.textContent='星图已收录，贝壳 +2，亲密度 +1。';
      else if(action==='allowance') feedback.textContent='已把 '+item+' 枚贝壳放进她的小钱包。';
      else if(action==='pair_pick') feedback.textContent='选好啦，看看接下来会发生什么。';
      else if(action==='accompany') feedback.textContent='开始啦，计时中随时可以结束。';
      else if(action==='end_company') feedback.textContent='今天先到这里，实际陪伴时间已记下。';
      else if(action==='seal') feedback.textContent='明信片已经封好啦。';
      else if(action==='unseal') feedback.textContent='已拆开，回信留在信箱里。';
      else if(action==='withdraw') feedback.textContent='已取消这次封存。';
      else if(action==='star'||action==='unstar') feedback.textContent=action==='star'?'已放进回忆宝盒。':'已取消收藏，原件仍在。';
      else if(action==='address') feedback.textContent=item==='lamp'?'已恢复默认称呼。':'专属称呼已记住啦。';
      else if(action==='together') feedback.textContent='今天的约会已记下，亲密度 +1。';
      else if(action==='anniversary') feedback.textContent=item?'纪念日已记下。':'纪念日已清除。';
      else if(action==='feed_cat') feedback.textContent=item+'舔了舔爪子。猫咪好感 +1';
      else if(action==='play_cat') feedback.textContent=item+'扑住了毛线球！猫咪好感 +1';
      else if(action==='encounter') feedback.textContent='好呀，听你的！回来一起打开行囊。';
      else if(action==='depart') feedback.textContent='出发啦！回来给你带件小东西。';
      else if(action==='unpack') feedback.textContent='贝壳已收好，游记也写进手账了。亲密度 +1';
      else if(tab==='garden') feedback.textContent=({
        sow:'种下啦，我先给它浇一点水。',water:'谢谢你来帮忙，花会早点开啦！',
        pluck:'花笺已收进花册。亲密度 +2',arrange:'花瓶摆好啦。亲密度 +2',
        display:'花瓶摆好啦。',shelve:'这枝花收进花册啦。'
      })[action];
      else if(action==='claim') feedback.textContent='今天的 12 枚贝壳收好啦。';
      else if(action==='buy') feedback.textContent=items[item][0]+'已装进背包。';
      else feedback.textContent='「'+items[item][3]+'」  ♡ +'+bond(item);
      return status;
    } catch { feedback.textContent=(action.startsWith('moment')||action.startsWith('note_'))?'未确认是否已同步，请先刷新查看。':'暂时无法确认结果，请刷新后查看背包。'; }
    finally { clearTimeout(waiting);busy=false; root.inert=false; }
  }
  function bond(id) { return catalog[id][1]===24 ? 3 : catalog[id][1]===12 ? 2 : 1; }
  function draw() {
    if(!state) return;
    mapTab.textContent='⌂ 小屋地图 · '+unlocked(state.bond).length+' / 4';
    const cafe=state.relationship?.cafe;
    cafeTab.textContent='☕ 潮汐咖啡馆 · '+(!cafe?'一起开店':cafe.paused?'休店中':cafe.cash+' 店金');
    const story=storyView(state,now);
    storyTab.textContent='今日故事'+(story?.choose?' · 等你选':story?.ready?' · 可领取':'');
    const calendar=festival(state,now);
    decorateSeason(calendar.theme);
    const feature=stories[calendar.current[0].key];
    festivalTab.textContent=feature[1]+' 四季与节日 · '+feature[0]+(calendar.current.some(r=>!calendar.book[r.id])?'　有新故事':'');
    const sky=roomSky(now,state.relationship?.weather);
    forecast.dataset.sky=sky.kind;
    weather.textContent=calendar.label+' · '+sky.label+(sky.cached?' · 上次记录':'');
    detail.textContent=weatherDetail(sky,activityTitle);
    showPreview();
    const bag=tab==='bag';
    const trip=state.journey?.trip;
    const cat=tab==='cat' ? catView(state.cat,now) : null;
    showTown(state,now);
    const location=whereabouts(state,now,routine);
    position.textContent='⌖ '+location.name;
    const timeKey=tab==='town'?Math.floor(now/60000):(tab==='kitchen'||tab==='stars'||tab==='bond'||tab==='album'||tab==='studio')?Math.floor((now+28800000)/86400000):tab==='cat' ? cat : tab==='travel' ? [Math.floor(now/30000),trip && now>=trip.back,trip && now>=trip.at+(trip.back-trip.at)/3] : tab==='garden'&&state.garden?.pot ? [Math.floor(now/60000),now>=state.garden.pot.ready] : null;
    const ready=mailView(state,now).pending?.ready;
    mailTab.textContent=ready?'✉ 有信可拆':'时光信箱';
    lights.hidden=!(state.relationship?.company?.total>=108000000);
    const run=activeCompany(state,now);
    const badges=hall(state);
    radio.sync(state,now,sky,run,badges.tracks);
    const packageInfo=parcel(state,now);
    surpriseTab.textContent=packageInfo?.ready?'🎁 有礼物可拆':packageInfo?'她的惊喜 · 有线索':'她的惊喜';
    awardTab.textContent='✦ 小屋成就馆　'+badges.total+' / 36';
    companyTab.textContent=run?(run.pair?'一起'+run.user:'陪伴中')+' · '+Math.ceil((run.due-now)/60000)+' 分钟':'陪伴模式 · 双人互动';
    const look=outfit(state,now),nextKey=look.code+'|'+atlas;
    if(nextKey!==lookKey){todayLook(wear,look,atlas);lookKey=nextKey;}
    if(fitting.mode===look.mode)delete fitting.mode;
    const away=trip&&now<trip.back;
    const encounter=away&&trip.event!=null&&!trip.choice&&now>=trip.at+(trip.back-trip.at)/3;
    const board=state.relationship?.board,greeting=welcome(board,now);
    const key=JSON.stringify([tab,greeting,voices?.[0]?.at,tab==='decor'&&(picture.src||picture.style.backgroundImage),tab==='log'&&timeline.mode,tab==='log'&&!!picture.src,!!away,!!encounter,story?.stage,story?.choose,locationId,roomAtlas,tab==='cafe'&&shift(now).at,nextKey,calendar.date,look.season,trial,scene,shopTag||state,packageInfo?.clue,notes,timeKey,ready,!!run,tab==='company'&&Math.floor((now+28800000)/86400000)]);
    if(key===rendered || (tab==='log' && timeline.mode && !busy && grid.querySelector('textarea:focus')) || ((tab==='cat'||tab==='bond') && !busy && grid.querySelector('input:focus'))) return;
    rendered=key;
    wallet.textContent='🐚  '+state.shells+' 枚贝壳';
    claim.textContent=state.claimed ? '今日已领' : '领取今日 +12';
    claim.disabled=state.claimed;
    note.textContent='今日摸头奖励  '+state.pats+' / 3';
    const count=Object.values(state.bag).reduce((a,b)=>a+b,0);
    pack.textContent='背包 · '+count;
    travelTab.textContent=trip?(!away?'打开行囊':encounter?'有奇遇':'旅行中'):'外出探索';
    const pending=new Map();
    const unread=Object.values(state.relationship?.moments?.posts||{}).filter(p=>p.fresh||p.comments?.some(c=>c.fresh)).length;
    const serial=state.relationship?.personal?.serial;
    if(serial?.stage===1&&serial.pick==null)pending.set('studio','帮她选下一章');
    if(unread)pending.set('log','查看 '+unread+' 条未读动态或回复');
    if(story?.choose||story?.ready)pending.set('story',story.choose?'选今日故事':'收下故事礼物');
    if(run)pending.set('company','查看陪伴进度');
    if(trip&&(!away||encounter))pending.set('travel',travelTab.textContent);
    if(packageInfo?.ready)pending.set('surprises','拆开惊喜');
    if(ready)pending.set('mail','打开来信');
    menu(tab,pending);
    help.hidden=!['store','bag'].includes(tab);
    grid.replaceChildren();
    if(tab==='log'){
      if(timeline.mode==='board')return drawBoard(grid,board,boardDraft,act,()=>openTimeline(null),voices);
      if(timeline.mode)return momentPanel(grid,state,now,timeline,act,picture,()=>openTimeline(null));
      const logBody=el('div','moment-log-body');grid.append(logBody);
      drawLog(logBody,d=>dayLog(state,now,d),storyDay(now),logView,id=>{
        if(id==='log')return openTimeline('feed','未读');
        if(id==='studio')studio.personal=0;
        switchTab(id);
      },pending);
      const week=el('details','fish-board'),summary=el('summary','','每周生活回顾');
      week.open=!!logView.weekOpen;
      const pages=el('div','');
      function showWeek(previous){
        logView.previous=previous;
        const change=el('button','',previous?'看本周':'看上周');
        change.onclick=()=>showWeek(!previous);
        pages.replaceChildren(change,...weekReview(state,now,previous).map(line=>el('p','',line)));
      }
      week.append(summary,pages);
      week.ontoggle=()=>{logView.weekOpen=week.open;if(week.open)showWeek(logView.previous);};
      if(week.open)showWeek(logView.previous);
      grid.prepend(week);
      const shortcuts=el('div','moment-shortcuts');
      const feed=el('button','','她的朋友圈'),photos=el('button','','生活相册');
      if(unread){feed.dataset.unread=String(unread);feed.setAttribute('aria-label','她的朋友圈，'+unread+' 条未读');}
      feed.onclick=()=>openTimeline('feed');photos.onclick=()=>openTimeline('photos');
      const boardBtn=el('button','','留言板');
      const fresh=board?.notes?.filter(n=>n.fresh).length;
      if(fresh)boardBtn.dataset.unread=String(fresh);
      boardBtn.onclick=()=>openTimeline('board');
      shortcuts.append(feed,photos,boardBtn);grid.prepend(shortcuts);
      if(greeting)grid.prepend(el('p','board-welcome',greeting));return;
    }
    if(tab==='story')return drawStory(grid,state,now,act,value=>{
      switchTab(value);grid.scrollIntoView({block:'start'});
    });
    if(tab==='growth')return drawGrowth(grid,growth(state,now),act,value=>{
      switchTab(value);grid.scrollIntoView({block:'start'});
    });
    if(tab==='map')return drawSpaces(grid,state,locationId,roomAtlas,tour,value=>{
      switchTab(value);grid.scrollIntoView({block:'start'});
    });
    if(tab==='cafe')return drawCafe(grid,state,now,act,cafeDraft);
    if(tab==='festival')return drawFestival(grid,calendar,act,storyDraft);
    if(tab==='wardrobe')return drawWardrobe(grid,state,now,act,fitting,atlas);
    if(tab==='surprises')return drawSurprise(grid,state,now,act,surpriseView,notes);
    if(tab==='awards') return drawAwards(grid,badges,awards,value=>{
      switchTab(value);tabs.scrollIntoView({block:'start'});
    },radio);
    if(tab==='music') return drawMusic(grid,state,act,music);
    if(tab==='company') return drawCompany(grid,state,now,act,company);
    if(tab==='mail') return drawMail(grid,state,now,act,envelope,switchTab);
    if(tab==='post') return drawPost(grid,state,act,design);
    if(tab==='kitchen') return drawKitchen(grid,state,now,act,cooking);
    if(tab==='stars') return drawStars(grid,state,now,act,game);
    if(tab==='studio') return drawStudio(grid,state,now,act,studio);
    if(tab==='album'){drawAlbum(grid,state,now,act,album);const link=el('button','moment-entry','生活相册 · 查看与收藏');
      link.onclick=()=>openTimeline('photos');
      grid.prepend(link,residentBook(state,now,album));return;}
    if(tab==='bond') return drawBond(grid,state,now,act,book);
    if(tab==='cat') return catPanel(grid,state.cat,now,act,draft);
    if(tab==='town')return drawTown(grid,state,now,townView,switchTab,act,location);
    if(tab==='travel') return drawTravel(grid,state.journey||{},now,act);
    if(tab==='garden') return drawGarden(grid,state.garden||{},now,act);
    if(tab==='decor') return drawDecor();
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
        el('small','',labels[stat]+' +'+amount+'  ·  亲密 +'+bond(id)+(decorCatalog[id]&&!Object.hasOwn(state.decor||{},id)?' · 可解锁摆设':'')),btn);
      grid.append(cell);
    }
  }
  return (stateValue,currentScene,at=Date.now(),localNotes={},wardrobeSrc='/room/wardrobe.png',space,src='/room/rooms.png',title='',scheduled,version,recordings)=>{
    voices=recordings;
    shopTag=version;
    routine=scheduled;activityTitle=title;
    locationId=space;roomAtlas=src;showSpace(space,src);
    atlas=wardrobeSrc; notes=localNotes; now=at; scene=currentScene; state=stateValue; root.hidden=!state; draw(); };
}
