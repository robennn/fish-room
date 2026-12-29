// A manual action may wait behind one read. Never replay a write after a network error.
export function visitQueue(run,setPending){
  let read=null,writing=false;
  return async function visit(pat=false,order=null){
    if(!order&&!pat){
      if(writing)return 'busy';
      if(!read)read=Promise.resolve().then(()=>run(false,null)).finally(()=>{read=null;});
      return read;
    }
    if(writing)return 'busy';
    writing=true;setPending(true);
    try{
      if(read)await read;
      return await run(pat,order);
    }finally{writing=false;setPending(false);}
  };
}
