import {validateCatalog,clipKey,keyDetails,clipFromInputs,timeLabel,embedUrl,watchUrl,sameCatalog} from './media.js';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(label,action,cl='')=>'<button type="button" class="'+esc(cl)+'" data-act="'+esc(action)+'">'+esc(label)+'</button>';
let published=null,draft=null,status='loading',exported=false,currentKey=null;
const working=()=>draft||published;
const changed=()=>!!draft&&!!published&&!sameCatalog(draft,published);
const closing=()=>{currentKey=null;const d=$('#media-dialog');if(d.open)d.close();$('#media-body').innerHTML=''};
export async function loadMedia(onUpdate){
 status='loading';onUpdate();
 try{
  const r=await fetch('./videos.json',{cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);
  const next=validateCatalog(await r.json());published=next;draft=null;exported=false;status=r.headers?.get('X-MSI-Catalog-Cache')==='offline'?'cached':'ready';
 }catch(e){status='error';console.warn('No se pudo cargar el catálogo de vídeos.',e)}
 onUpdate();
}
export function catalogPanel(){
 const n=Object.keys(working()?.clips||{}).length;
 return '<div class="card noprint media-catalog"><div class="row between wrap"><div><h2>Vídeos de referencia</h2><p>'+ (status==='loading'?'Cargando catálogo…':status==='error'?'No se ha podido actualizar el catálogo. Reintenta con conexión.':status==='cached'?'Última copia disponible sin conexión; conecta para editar.':n+' fragmento'+(n===1?'':'s')+' en el catálogo'+(changed()?' de trabajo':' publicado'))+'</p></div><div class="row wrap">'+btn('Recargar catálogo','media-reload')+(changed()?btn('Descargar videos.json','media-export','primary'):'')+'</div></div><p>En cada maniobra abre la i de la prueba o de la modificación para añadir, editar o reproducir un fragmento. Los cambios son un borrador de esta sesión hasta que publiques el archivo en GitHub.</p>'+(changed()?' <div class="banner warn"><strong>'+ (exported?'Archivo preparado. Aún no publicado.':'Cambios pendientes de publicar.')+'</strong> Descarga videos.json y reemplázalo en la raíz de <a href="https://github.com/alexjusto96-cloud/MSI" target="_blank" rel="noopener noreferrer">tu repositorio MSI</a>. Cuando GitHub Pages actualice el sitio, todos verán el nuevo catálogo. No subas copias de valoraciones.</div>':'')+'<p class="note">Solo el propietario o un colaborador con permisos en GitHub puede publicar cambios. Los vídeos requieren conexión y permiso de inserción del autor.</p></div>';
}
export function mediaControl(t,mode,dirs,m){
 const key=clipKey(m.region,t.id,mode,dirs);if(!key)return '';
 const clip=working()?.clips[key],old=published?.clips[key],isDraft=JSON.stringify(clip)!==JSON.stringify(old);
 return '<div class="media-reference"><strong>Vídeo de referencia</strong>'+
 (clip?'<p>'+esc(timeLabel(clip.start)+' – '+timeLabel(clip.end))+(isDraft?' · Borrador, no publicado':'')+'</p><div class="row wrap">'+btn('▶ Reproducir fragmento','media-play:'+key,'primary')+btn('Editar vídeo','media-edit:'+key)+'</div>':
 '<p>'+(status==='loading'?'Cargando catálogo…':status==='error'&&!published?'Catálogo no disponible.':'Sin vídeo asignado'+(isDraft?' (eliminación pendiente de publicar)':'')+'.')+'</p>'+btn('Añadir vídeo','media-edit:'+key))+'</div>';
}
function showDialog(html){
 const d=$('#media-dialog');$('#media-body').innerHTML=html;if(!d.open)d.showModal();
}
const head=label=>'<div class="row between"><h2 id="media-title">'+esc(label)+'</h2>'+btn('Cerrar','media-close')+'</div>';
function editor(key,error=''){
 const spec=keyDetails(key);if(!spec)return;
 currentKey=key;
 if(status!=='ready'||!published){showDialog(head('Catálogo no disponible')+'<p>Recarga el catálogo publicado desde Protocolo antes de editar. Así no se sobrescriben referencias existentes.</p>');return}
 const clip=working().clips[key],{m,t,mode,dirs}=spec;
 showDialog(head(clip?'Editar vídeo':'Añadir vídeo')+'<p class="muted">'+esc(spec.label)+'</p>'+
 (mode==='mod'?'<fieldset class="media-variants"><legend>Variante de modificación</legend><p class="note">Sin seleccionar: modificación general. Selecciona una o varias direcciones para asignar un clip distinto.</p>'+t.dirs.map(d=>'<label class="check"><input type="checkbox" data-media-dir value="'+esc(d)+'" '+(dirs.includes(d)?'checked':'')+'>'+esc(m.directions[d])+'</label>').join('')+btn('Abrir variante seleccionada','media-variant')+'</fieldset>':'')+
 '<label for="media-url">Enlace de YouTube</label><input id="media-url" type="url" autocomplete="off" placeholder="https://youtu.be/…" value="'+esc(clip?watchUrl(clip):'')+'">'+
 '<div class="grid"><div><label for="media-start">Inicio (mm:ss)</label><input id="media-start" type="text" inputmode="text" autocomplete="off" placeholder="0:15" value="'+esc(clip?timeLabel(clip.start):'')+'"></div><div><label for="media-end">Fin (mm:ss)</label><input id="media-end" type="text" inputmode="text" autocomplete="off" placeholder="0:30" value="'+esc(clip?timeLabel(clip.end):'')+'"></div></div><p class="note">También puedes usar segundos o hh:mm:ss. Comprueba visualmente que el fragmento corresponde al test.</p><div id="media-error" role="alert" class="media-error">'+esc(error)+'</div><div class="row wrap">'+btn('Guardar en borrador','media-save','primary')+(clip?btn('Eliminar vídeo','media-delete','danger'):'')+'</div><p class="note media-note">El borrador no se publica automáticamente. Descarga el catálogo desde Protocolo y súbelo a GitHub.</p>');
}
function player(key){
 const spec=keyDetails(key),clip=working()?.clips[key];if(!spec||!clip)return;
 currentKey=key;
 showDialog(head('Vídeo de referencia')+'<p>'+esc(spec.label)+' · '+esc(timeLabel(clip.start)+' – '+timeLabel(clip.end))+'</p>'+
 '<div class="video-frame"><iframe title="Ejemplo de '+esc(spec.t.name)+'" src="'+esc(embedUrl(clip))+'" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>'+
 '<p class="note">Fragmento de YouTube. El inicio puede variar ligeramente; si no se reproduce, abre el vídeo original. El enlace externo no limita el final.</p><div class="row wrap"><a class="btn" target="_blank" rel="noopener noreferrer" href="'+esc(watchUrl(clip))+'">Abrir en YouTube</a>'+btn('Editar vídeo','media-edit:'+key)+'</div>');
}
function updateClip(key,clip,render,toast){
 if(!published||status!=='ready'||!keyDetails(key))return;
 draft=structuredClone(working());if(clip)draft.clips[key]=clip;else delete draft.clips[key];exported=false;
 closing();render();toast(clip?'Vídeo preparado. Publica el catálogo desde Protocolo.':'Vídeo eliminado del borrador. Publica el catálogo para aplicar el cambio.');
}
function downloadCatalog(render,toast){
 if(!changed())return;
 // Never read or export patient records here.
 const validated=validateCatalog(working());
 const data={schema:1,clips:Object.fromEntries(Object.entries(validated.clips).sort(([a],[b])=>a.localeCompare(b)))};
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='videos.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
 exported=true;render();toast('Catálogo descargado. Falta subir videos.json a GitHub.');
}
export function setupMedia(){
 const d=$('#media-dialog');
 d.addEventListener('close',()=>{$('#media-body').innerHTML='';currentKey=null});
 window.addEventListener('beforeunload',event=>{if(changed()&&!exported){event.preventDefault();event.returnValue=''}});
}
export function handleMediaAction(act,key,render,toast){
 if(!act.startsWith('media-'))return false;
 if(act==='media-edit')editor(key);
 else if(act==='media-play')player(key);
 else if(act==='media-close')closing();
 else if(act==='media-variant'&&currentKey){
  const spec=keyDetails(currentKey),dirs=Array.from(document.querySelectorAll('[data-media-dir]:checked'),el=>el.value);const next=clipKey(spec.m.region,spec.t.id,'mod',dirs);
  if(next&&next!==currentKey&&confirm('¿Abrir otra variante? Los cambios de los campos que no hayas guardado se perderán.'))editor(next);
 }else if(act==='media-save'&&currentKey){
  try{const clip=clipFromInputs($('#media-url').value,$('#media-start').value,$('#media-end').value);updateClip(currentKey,clip,render,toast)}
  catch(e){$('#media-error').textContent=e.message}
 }else if(act==='media-delete'&&currentKey&&confirm('¿Eliminar este vídeo del catálogo de trabajo? Se aplicará a todos cuando publiques el archivo.'))updateClip(currentKey,null,render,toast);
 else if(act==='media-export')downloadCatalog(render,toast);
 else if(act==='media-reload'&&(!changed()||confirm('¿Descartar cambios del borrador y recargar los vídeos publicados?')))loadMedia(render);
 return true;
}
