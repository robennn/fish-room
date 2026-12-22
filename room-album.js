import { score } from './room-music.js';
import { postcard } from './room-post.js';
import { workPage } from './room-studio.js';
import { chapters } from './room-bond.js';
import { blooms } from './room-values.js';
import { routes, stories } from './room-travel.js';

export const dayKey=at=>new Date(at+28800000).toISOString().slice(0,10);
export function onThisDay(at,now){
  const day=dayKey(at), today=dayKey(now);
  return day<today && day.slice(5)===today.slice(5);
}

// Only public story IDs and timestamps cross the room sync boundary.
export function roomAlbum(shop){
  const rows=[], trip=shop?.journey, stars=shop?.relationship?.stars;
  function add(id,kind,title,text,route){
    rows.push({id,kind,title,text,route,at:stars?.[id]||0,room:true});
  }
  for(const c of chapters) if(shop?.bond>=c.need)
    add('letter-'+c.id,'信件',c.title+' · '+c.gift,c.letter);
  for(const [id,b] of Object.entries(blooms)) if(shop?.garden?.collection?.[id]?.letter)
    add('flower-'+id,'花笺',b.name,b.message);
  for(const [id,r] of Object.entries(routes)){
    r.notes.slice(0,trip?.visits?.[id]||0).forEach(([name,text],i)=>
      add('trip-'+id+i,'旅行',r.name+' · '+name,text,id));
    stories[id].forEach(([question,a,b,name,result,find],i)=>{
      if(trip?.finds?.[id+i]) add('find-'+id+i,'奇遇',r.name+' · '+name,question+'\n你选了「'+b+'」\n'+find,id);
      if(trip?.events?.[id+i+'a']) add('story-'+id+i+'a','奇遇',r.name+' · '+a,question+'\n你选了「'+a+'」\n'+result,id);
    });
  }
  for(const [id,at] of Object.entries(stars||{})){
    const song=score(id);
    if(song){
      rows.push({id,at,kind:'八音盒',title:song.title,text:song.text,song,room:true});
      continue;
    }
    const post=postcard(id);
    if(post) {
      rows.push({id,at,kind:'明信片',title:post.title,text:post.text,post,room:true});
      continue;
    }
    if(!/^work-[1-9][0-9]*$/.test(id))continue;
    const i=Number(id.slice(5))-1,record=shop.studio?.works?.[i];
    if(!record)continue;
    const work=workPage(record,i);
    rows.push({id,at,kind:'作品',title:work.title,text:work.text,work,room:true});
  }
  return rows.sort((a,b)=>b.at-a.at);
}
