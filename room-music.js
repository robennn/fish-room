// Stable score format: arrangement, response variation, then 4–8 beats (0 = rest).
export const styles=['晚安摇篮曲','晴天小步舞','雨窗回声'];
export const rate=24000;
const scales=[[0,2,4,5,7,9,11,12],[0,2,4,5,7,9,11,12],[0,2,3,5,7,8,10,12]];
const roots=[493.883,587.33,523.251];
const beats=[.56,.34,.46];
export function score(id){
  if(typeof id!=='string'||!/^duet-[0-2][0-2][0-8]{4,8}$/.test(id))return null;
  const [style,variant,...lead]=[...id.slice(5)].map(Number);
  if(!lead.some(Boolean))return null;
  const order=variant===0?lead:[...lead].reverse();
  const answer=order.map((n,i)=>{
    if(!n)return 0;
    const step=variant===0?2:variant===1?-2:(i%2?1:-1);
    return variant===2?Math.max(1,Math.min(8,9-n+step)):n+step>8||n+step<1?n-step:n+step;
  });
  answer[answer.length-2]=[3,5,2][variant];
  answer[answer.length-1]=variant===1?8:1;
  return {id,style,variant,lead,answer,beat:beats[style],
    title:styles[style]+' · '+['星光','风铃','纸船'][variant],
    text:'你弹　'+lead.join(' ')+'　她接　'+answer.join(' ')};
}

function tone(samples,time,hz,gain,decay){
  const base=Math.round(rate*time);
  const end=Math.min(samples.length-base,Math.ceil(rate*decay*6));
  for(let i=0;i<end;i++){
    const t=i/rate, phase=t*hz*2*Math.PI;
    const env=gain*Math.min(1,t/.009)*Math.exp(-t/decay);
    samples[base+i]+=env*(Math.sin(phase)+.24*Math.sin(phase*2.003)*Math.exp(-t*5)+.09*Math.sin(phase*3.99)*Math.exp(-t*10));
  }
}
export function renderMusic(song,single=false){
  const {lead,answer,beat,style}=song;
  const notes=single?lead:lead.concat(answer);
  const pcm=new Float32Array(Math.ceil(rate*(notes.length*beat+(single?.54:1.9))));
  const frequency=n=>roots[style]*2**(scales[style][n-1]/12);
  notes.forEach((n,i)=>{
    const time=i*beat, second=i>=lead.length, j=i%lead.length;
    if(n)tone(pcm,time,frequency(n),.32,style===1?.25:.39);
    if(single)return;
    if(n && style===2)tone(pcm,time+beat*.75,frequency(n),.062,.3);
    if(j%2===0 || i===notes.length-1){
      const bass=i===notes.length-1?1:[1,Math.max(1,(n||3)-2),4,5][Math.floor(j/2)%4];
      tone(pcm,time,frequency(bass)/4,.12,.55);
      tone(pcm,time+beat*.4,frequency(bass)*.75,.065,.38);
    }
    if(second && n)tone(pcm,time+.016,frequency(n)/2,.075,.3);
  });
  for(let i=0;i<pcm.length;i++)pcm[i]=Math.tanh(pcm[i]*1.35)*Math.min(1,(pcm.length-i)/(rate*.06));
  return pcm;
}
export function wave(pcm){
  const out=new Uint8Array(44+pcm.length*2), v=new DataView(out.buffer);
  const str=(pos,s)=>out.set(new TextEncoder().encode(s),pos);
  str(0,'RIFF');str(8,'WAVEfmt ');str(36,'data');
  for(const [pos,n] of [[4,out.length-8],[16,16],[24,rate],[28,rate*2],[40,out.length-44]])v.setUint32(pos,n,true);
  for(const [pos,n] of [[20,1],[22,1],[32,2],[34,16]])v.setUint16(pos,n,true);
  pcm.forEach((x,i)=>v.setInt16(44+2*i,Math.round(x*32767),true));
  return out;
}
export function musicPrompt(shop){
  const recent=Object.entries(shop?.relationship?.stars||{}).filter(([id])=>score(id)).sort((a,b)=>b[1]-a[1])[0];
  if(!recent)return '';
  const song=score(recent[0]);
  return '仅在问起双人八音盒时参考：最近收藏的器乐短曲「'+song.title+'」，'+song.text+'。数字是简谱，0 为休止。小屋可试听，不是录音，不声称唱过或发送过。';
}
