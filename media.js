/* Public catalogue only: contains no assessment data, credentials or patient information. */
import {modules} from './modules.js';
const ID=/^[A-Za-z0-9_-]{11}$/;
const HOSTS=new Set(['youtube.com','www.youtube.com','m.youtube.com','youtu.be','www.youtube-nocookie.com','youtube-nocookie.com']);
export const emptyCatalog=()=>({schema:1,clips:{}});
export function youtubeId(input){
 const raw=String(input??'').trim();
 if(ID.test(raw))return raw;
 try{
  const u=new URL(raw);
  if(u.protocol!=='https:'||!HOSTS.has(u.hostname)||u.username||u.password||u.port)return null;
  let id;
  if(u.hostname==='youtu.be')id=u.pathname.split('/')[1];
  else if(u.pathname==='/watch')id=u.searchParams.get('v');
  else if(/^\/(shorts|embed|live)\/[^/]+\/?$/.test(u.pathname))id=u.pathname.split('/')[2];
  return ID.test(id??'')?id:null;
 }catch{return null}
}
export function parseTime(value){
 const s=String(value??'').trim();if(!/^\d+(?::\d{1,2}){0,2}$/.test(s)||s.length>12)return null;
 const n=s.split(':').map(Number);
 if(n.slice(1).some(x=>x>=60))return null;
 const seconds=n.reduce((acc,x)=>acc*60+x,0);
 return Number.isSafeInteger(seconds)&&seconds>=0&&seconds<=86400?seconds:null;
}
export function timeLabel(seconds){
 const h=Math.floor(seconds/3600),m=Math.floor(seconds%3600/60),s=String(seconds%60).padStart(2,'0');
 return h?h+':'+String(m).padStart(2,'0')+':'+s:m+':'+s;
}
export function clipFromInputs(url,from,to){
 const id=youtubeId(url),start=parseTime(from),end=parseTime(to);
 if(!id)throw Error('Introduce un enlace HTTPS válido de YouTube (vídeo normal, Short o enlace compartido).');
 if(start===null||end===null||end<=start)throw Error('Indica inicio y fin válidos; el final debe ser posterior al inicio.');
 return {id,start,end};
}
export function clipKey(region,testId,mode='primary',dirs=[]){
 const m=Object.hasOwn(modules,region)?modules[region]:null,t=m?.tests.find(t=>t.id===testId);
 if(!t||!['primary','mod'].includes(mode)||!Array.isArray(dirs)||dirs.some(d=>!t.dirs.includes(d))||(mode==='primary'&&dirs.length))return null;
 return [region,testId,mode,mode==='mod'?[...new Set(dirs)].sort().join('+'):''].join('|');
}
export function keyDetails(key){
 const parts=String(key).split('|');if(parts.length!==4)return null;
 const [region,id,mode,ds]=parts,dirs=ds?ds.split('+'):[];
 if(clipKey(region,id,mode,dirs)!==key)return null;
 const m=modules[region],t=m.tests.find(x=>x.id===id);
 return {m,t,mode,dirs,label:m.name+' · '+t.name+' · '+(mode==='primary'?'Prueba primaria':dirs.length?dirs.map(d=>m.directions[d]).join(' + '):'Modificación general')};
}
export function validateCatalog(data){
 if(!data||data.schema!==1||!data.clips||typeof data.clips!=='object'||Array.isArray(data.clips))throw Error('Formato de catálogo no reconocido.');
 const clips={};
 const entries=Object.entries(data.clips);
 if(entries.length>10000)throw Error('Catálogo demasiado grande.');
 for(const [key,c] of entries){
  if(!keyDetails(key)||!c||typeof c.id!=='string'||!ID.test(c.id)||!Number.isInteger(c.start)||!Number.isInteger(c.end)||c.start<0||c.end>86400||c.end<=c.start)throw Error('Entrada de vídeo no válida: '+key);
  clips[key]={id:c.id,start:c.start,end:c.end};
  if(typeof c.note==='string'&&c.note.trim())clips[key].note=c.note.trim().slice(0,350);
 }
 return {schema:1,clips};
}
export function embedUrl(c){return 'https://www.youtube-nocookie.com/embed/'+c.id+'?start='+c.start+'&end='+c.end+'&autoplay=1&rel=0'}
export function watchUrl(c){return 'https://www.youtube.com/watch?v='+c.id+'&t='+c.start+'s'}
export const sameCatalog=(a,b)=>JSON.stringify(Object.entries(a.clips).sort())===JSON.stringify(Object.entries(b.clips).sort());
