/* Only the public release metadata and Service Worker are touched.
   Never clear Cache Storage, localStorage or IndexedDB from this module. */
export function compareVersions(a,b){
 if(!/^\d+\.\d+\.\d+$/.test(a)||!/^\d+\.\d+\.\d+$/.test(b))throw Error('Versión no válida.');
 const aa=a.split('.').map(Number),bb=b.split('.').map(Number);
 for(let i=0;i<3;i++){if(aa[i]>bb[i])return 1;if(aa[i]<bb[i])return -1}return 0;
}
export async function publishedVersion(fetcher=globalThis.fetch){
 const r=await fetcher('./version.json?t='+Date.now(),{cache:'no-store',credentials:'same-origin'});
 if(!r.ok)throw Error('No se pudo consultar la versión publicada.');
 const v=(await r.json()).version;
 if(typeof v!=='string'||!/^\d+\.\d+\.\d+$/.test(v))throw Error('La versión publicada no es válida.');
 return v;
}
function controllerVersion(worker){
 if(!worker||typeof MessageChannel==='undefined')return Promise.resolve(null);
 return new Promise(resolve=>{
  const channel=new MessageChannel(),finish=v=>{clearTimeout(timer);channel.port1.close();resolve(v)};
  const timer=setTimeout(()=>finish(null),650);
  channel.port1.onmessage=e=>{const version=e.data?.version;finish(typeof version==='string'&&/^\d+\.\d+\.\d+$/.test(version)?version:null)};
  try{worker.postMessage({type:'MSI_VERSION'},[channel.port2])}catch{finish(null)}
 });
}
export async function activateRelease(target,sw=globalThis.navigator?.serviceWorker,{waitMs=20000}={}){
 if(!sw)return false;
 const reg=await sw.register('./sw.js',{updateViaCache:'none'});
 await reg.update();
 // A changed worker may still be installing or waiting. Do not clear caches or reload until ready.
 const deadline=Date.now()+waitMs;
 do{
  const v=await controllerVersion(sw.controller);
  if(v&&compareVersions(v,target)>=0)return true;
  await new Promise(r=>setTimeout(r,300));
 }while(Date.now()<deadline);
 return false;
}
