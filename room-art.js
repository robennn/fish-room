// Public metadata only. Private images are fetched separately after login.
export const scenes=['reading','tea','rest','chat','voice','diary'];
export const lights=['day','evening','night','rain'];
const grids={atlas:[3,2],rooms:[2,2],town:[3,3],travel:[3,2]};
export function layout(sheet){
  if(!Object.hasOwn(grids,sheet))throw Error('Unknown room sheet');
  return grids[sheet];
}
export function artKey(sheet,light){
  if(['town','travel','residents','wardrobe'].includes(sheet))return sheet;
  if(!['atlas','rooms'].includes(sheet)||!lights.includes(light))throw Error('Unknown room art');
  return sheet+'-'+light;
}
export const artwork=Object.fromEntries([
  ...['atlas','rooms'].flatMap(sheet=>lights.map(light=>artKey(sheet,light))),
  'town','travel','residents','wardrobe'
].map(key=>[key,key+(key.includes('-')?'.webp':'.png')]));
export function artFile(key){
  if(!Object.hasOwn(artwork,key))throw Error('Unknown room art');
  return artwork[key];
}
