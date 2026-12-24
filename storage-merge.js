/* IndexedDB transactions merge different case IDs and refuse conflicting edits
   to the same case, rather than silently overwrite another open tab. */
const same=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b);
export function mergeRecords(previous,desired,persisted){
 const before=new Map(previous.map(c=>[c.id,c])),after=new Map(desired.map(c=>[c.id,c])),disk=new Map(persisted.map(c=>[c.id,c]));
 const ids=new Set([...before.keys(),...after.keys()]);
 for(const id of ids){
  const old=before.get(id),next=after.get(id),current=disk.get(id);
  if(same(old,next))continue;
  if(!same(old,current)&&!same(next,current))throw Error('Otro navegador o pestaña modificó la misma valoración. Exporta una copia privada antes de recargar.');
  if(next)disk.set(id,next);else disk.delete(id);
 }
 // Preserve desired display order and any independently created cases on disk.
 return [...desired.map(c=>disk.get(c.id)).filter(Boolean),...Array.from(disk).filter(([id])=>!after.has(id)).map(([,c])=>c)];
}
