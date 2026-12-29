// Only the normalized, location-free observation is shared with the mobile room.
const zone=28800000;
const day=at=>Math.floor((at+zone)/86400000);
export const clockAt=at=>new Date(at+zone).toISOString().slice(11,16);
const minute=s=>/^([01]\d|2[0-3]):[0-5]\d$/.test(s)?Number(s.slice(0,2))*60+Number(s.slice(3)):null;
export function climateAt(at,w){
  const age=at-w?.at;
  const valid=Number.isSafeInteger(w?.at)&&age>=-300000&&age<=7200000
    &&Number.isFinite(w.temp)&&w.temp>=-95&&w.temp<=65&&/^[\u4e00-\u9fa5]{1,12}$/.test(w.text);
  const stamp=clockAt(at),t=minute(stamp);
  const today=valid&&day(at)===day(w.at);
  const rise=today?minute(w.rise):null,set=today?minute(w.set):null;
  const solar=rise!=null&&set!=null&&rise<set;
  const phase=solar?(t<rise||t>=set?'night':t>=set-60?'evening':t<660?'morning':'afternoon')
    :t<420||t>=1200?'night':t<660?'morning':t<1020?'afternoon':'evening';
  if(!valid)return {phase,label:'天气暂不可用',rain:false,kind:'unknown',indoors:true};
  const kind=/雷|冰雹/.test(w.text)?'storm':/雪/.test(w.text)?'snow':/雨/.test(w.text)?'rain':
    /雾|霾|沙|尘/.test(w.text)?'fog':/阴/.test(w.text)?'overcast':/云/.test(w.text)?'cloud':'sun';
  const rain=['storm','rain'].includes(kind),hot=w.temp>=32,cold=w.temp<=5;
  return {phase,kind,rain,hot,cold,solar,today,observation:w,cached:age>3600000,
    indoors:rain||hot||cold||kind==='snow'||kind==='fog',
    label:w.text+' '+w.temp+'°C'};
}

// Match the static scene to local daylight, independently of what she is doing.
export function roomLight(at,weather){
  const sky=climateAt(at,weather);
  if(sky.phase==='night')return 'night';
  if(sky.rain||['overcast','fog','snow'].includes(sky.kind))return 'rain';
  return sky.phase==='evening'?'evening':'day';
}

export function weatherDetail(sky,title){
  const w=sky.observation;
  if(!w)return '暂时没有两小时内的天气记录。光线按北京时间切换，恢复同步后自动更新。';
  const parts=[];
  if(w.feels!=null)parts.push('体感 '+w.feels+'°C');
  if(w.humidity!=null)parts.push('湿度 '+w.humidity+'%');
  if(sky.today&&w.low!=null&&w.high!=null)parts.push('今日 '+w.low+'～'+w.high+'°C');
  const sun=sky.solar?'日出 '+w.rise+'　日落 '+w.set:'日照时刻暂缺 · 按北京时间切换光线';
  const line=sky.kind==='snow'?'想把雪落下来的样子画在纸上。':sky.kind==='storm'?'今天在屋里待着更安心。':
    sky.rain?'雨点敲在窗上，像一段小鼓点。':sky.cold?'想捧一杯热茶暖暖手。':sky.hot?'好想在杯子里多放两块冰。':
    sky.kind==='fog'?'远处的轮廓像被橡皮轻轻擦过。':sky.phase==='night'?'给窗边的小灯留一点暖光。':
    sky.kind==='sun'?'阳光落在书页上，刚刚好。':'这样的光线很适合看书。';
  return [parts.join('　'),sun,title&&'此刻 · '+title,'「'+line+'」',
    w.source+' · '+(sky.today?'':'昨天 ')+clockAt(w.at)+' 观测'+(sky.cached?' · 上次记录':'')].filter(Boolean).join('\n');
}

// Clock words describe local time. Solar phases only control the illustration.
export function dayPeriod(at){
  const min=minute(clockAt(at));
  return min<300?'凌晨':min<480?'清晨':min<660?'上午':min<780?'中午':
    min<1020?'下午':min<1140?'傍晚':min<1380?'晚上':'深夜';
}
