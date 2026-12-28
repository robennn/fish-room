import {rate,score} from './room-music.js';

const programs=[
  ['暮色来信','0013536025'],['灯下翻书','0156032153'],['枕边月牙','0235186053'],
  ['橘子汽水','1012356532'],['午后散步','1130568053'],['纸鸢起风','1258321305'],
  ['玻璃上的雨','2060532103'],['沿海慢车','2135216032'],['雾中小路','2210356285'],
].map(([title,code])=>({...score('duet-'+code),title}));

export function playlist(channel,stars={}){
  if(channel==='saved')return Object.entries(stars).filter(([id])=>score(id))
    .sort((a,b)=>b[1]-a[1]).map(([id])=>score(id));
  if(channel==='ambient')return [];
  const first=({sleep:0,sun:3,rain:6})[channel]??0;
  return programs.slice(first,first+3);
}

export function suggestion(sky,session){
  const mode=session?.mode;
  if(mode==='nap')return ['sleep','none'];
  if(mode==='rain'||sky.rain)return ['rain','rain'];
  if(['work','study','extra'].includes(mode))return ['ambient','sea'];
  if(sky.cold||sky.kind==='snow')return ['sleep','fire'];
  return sky.phase==='night'?['sleep','fire']:['sun','sea'];
}

// Filtered noise, with long swells and short, decaying crackles. No recorded sounds.
export function atmosphere(kind,seconds=16){
  const pcm=new Float32Array(rate*seconds);
  let slow=0,mid=0,crackle=0;
  for(let i=0;i<pcm.length;i++){
    const noise=2*Math.random()-1;
    slow+=.024*(noise-slow);
    mid+=.27*(noise-mid);
    const phase=2*Math.PI*i/pcm.length;
    const swell=.5+.5*Math.sin(phase*3+.6*Math.sin(phase*2));
    if(kind==='rain')pcm[i]=(.17*mid+.038*noise)*(.8+.2*swell);
    if(kind==='sea')pcm[i]=(.68*slow+.075*mid)*(.25+.75*swell);
    if(kind==='fire'){
      if(Math.random()<.00022)crackle=.12+Math.random()*.25;
      crackle*=.991;
      pcm[i]=slow*.44+(noise-mid)*crackle;
    }
    pcm[i]*=Math.min(1,i/480,(pcm.length-1-i)/480);
  }
  return pcm;
}

export function remaining(timer,now,session){
  if(!timer)return Infinity;
  if(timer.session!=null && timer.session!==session?.at)return 0;
  return Math.max(0,timer.due-now);
}
