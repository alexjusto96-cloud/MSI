/* Directory only: no write methods, no clinical payloads, no credentials in the repo.
   Google OAuth per-file scope + Picker authorizes an existing spreadsheet. */
export const DRIVE_SCOPE='https://www.googleapis.com/auth/drive.file';
const SHEETS='https://sheets.googleapis.com/v4/spreadsheets/';
export const CONFIG_KEY='msilab-drive-directory-config-v1';
export function parseSheetUrl(value){
 let u;try{u=new URL(String(value).trim())}catch{throw Error('Pega el enlace de Google Sheets.') }
 const m=u.pathname.match(/^\/spreadsheets\/d\/([A-Za-z0-9_-]{10,})\/(?:edit|view)\/?$/);
 if(u.origin!=='https://docs.google.com'||u.username||u.password||!m)throw Error('Pega un enlace válido de Google Sheets.');
 const raw=new URLSearchParams(u.hash.slice(1)).get('gid')??u.searchParams.get('gid');
 if(raw!==null&&(!/^\d{1,10}$/.test(raw)||Number(raw)>2147483647))throw Error('Identificador de hoja no válido.');
 return {id:m[1],gid:raw===null?null:Number(raw)};
}
export function normalizeConfig(c){
 const client=String(c.client||'').trim(),key=String(c.key||'').trim(),project=String(c.project||'').trim(),url=String(c.url||'').trim();
 if(!/^[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(client))throw Error('ID de cliente OAuth no válido.');
 if(!/^[A-Za-z0-9_-]{20,100}$/.test(key))throw Error('Clave API de navegador no válida.');
 if(!/^\d{5,20}$/.test(project))throw Error('Introduce el número del proyecto de Google Cloud, no su nombre.');
 parseSheetUrl(url);
 return {client,key,project,url};
}
export function readConfig(storage=globalThis.localStorage){
 try{const c=JSON.parse(storage?.getItem(CONFIG_KEY)||'null');return c?normalizeConfig(c):null}catch{return null}
}
export function saveConfig(c,storage=globalThis.localStorage){
 const val=normalizeConfig(c);
 if(!storage)throw Error('El navegador no permite guardar la configuración.');
 storage.setItem(CONFIG_KEY,JSON.stringify(val));return val;
}
export function parseCodes(values){
 if(!Array.isArray(values))throw Error('No se puede interpretar la columna A.');
 if(values.length>20000)throw Error('El registro supera el límite de 20.000 filas.');
 const counts=new Map();let invalid=0,blank=0;
 for(const row of values){
  if(!Array.isArray(row)||(row[0]!=null&&!['string','number'].includes(typeof row[0]))){invalid++;continue}
  const c=String(row[0]??'').trim();
  if(!c){blank++;continue}
  // IDs internal only. Prevent undesirable formulas, controls, excessive lengths or likely contact data.
  if(c.length>40||/[\x00-\x1f\x7f@]/.test(c)||/^[=+\-]/.test(c)){invalid++;continue}
  counts.set(c,(counts.get(c)||0)+1);
 }
 const duplicates=[...counts.values()].filter(n=>n>1).length;
 return {codes:[...counts].filter(([,n])=>n===1).map(([c])=>c).sort((a,b)=>a.localeCompare(b,'es',{numeric:true})),duplicates,invalid,blank};
}
export function createDirectoryApi(token,fetcher=globalThis.fetch){
 if(!token)throw Error('Conecta tu cuenta de Google.');
 async function get(url){
  const response=await fetcher(url,{method:'GET',headers:{Authorization:'Bearer '+token},cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok){const e=Error(response.status===401?'La sesión de Google ha caducado. Reconecta.':response.status===403||response.status===404?'Google no concede acceso a esa hoja. Selecciónala con el selector de Drive.':'Google Sheets no está disponible. Inténtalo de nuevo.');e.status=response.status;throw e}
  return response.json();
 }
 return {async read(config){
  const {id,gid}=parseSheetUrl(config.url),base=SHEETS+encodeURIComponent(id);
  const meta=await get(base+'?'+new URLSearchParams({fields:'sheets(properties(sheetId,title,index))'}));
  const tabs=Array.isArray(meta.sheets)?meta.sheets.map(s=>s.properties):[];
  // Explicit gid must match. Only use the first tab when the URL has no gid.
  const sheet=gid===null?tabs.find(s=>s?.index===0):tabs.find(s=>s?.sheetId===gid);
  if(!sheet||typeof sheet.title!=='string')throw Error('No se encuentra la pestaña indicada en el enlace.');
  const range="'"+sheet.title.replace(/'/g,"''")+"'!A2:A";
  const data=await get(base+'/values/'+encodeURIComponent(range)+'?'+new URLSearchParams({majorDimension:'ROWS',valueRenderOption:'FORMATTED_VALUE'}));
  return {...parseCodes(data.values??[]),tab:sheet.title};
 }};
}
let libraries;
function loadScript(src){
 return new Promise((resolve,reject)=>{
  const s=document.createElement('script');s.src=src;s.async=true;s.referrerPolicy='strict-origin-when-cross-origin';let timer;
  const finish=err=>{clearTimeout(timer);s.onload=s.onerror=null;if(err){s.remove();reject(err)}else resolve()};
  s.onload=()=>finish();s.onerror=()=>finish(Error('No se pudo cargar Google. Comprueba tu conexión.'));timer=setTimeout(()=>finish(Error('Google tardó demasiado en responder.')),20000);document.head.appendChild(s);
 });
}
export async function prepareGoogle(){
 if(globalThis.google?.accounts?.oauth2&&globalThis.google?.picker)return;
 if(!libraries)libraries=(async()=>{
  if(!globalThis.google?.accounts?.oauth2)await loadScript('https://accounts.google.com/gsi/client');
  if(!globalThis.gapi)await loadScript('https://apis.google.com/js/api.js');
  if(!globalThis.google?.picker)await new Promise((resolve,reject)=>gapi.load('picker',{callback:resolve,onerror:()=>reject(Error('No se pudo cargar el selector de Drive.')),timeout:20000,ontimeout:()=>reject(Error('El selector de Drive no responde.'))}));
 })().catch(e=>{libraries=null;throw e});
 return libraries;
}
export function requestGoogleToken(config,onSuccess,onFailure){
 const oauth=globalThis.google?.accounts?.oauth2;
 if(!oauth)throw Error('Prepara la conexión primero.');
 const client=oauth.initTokenClient({client_id:config.client,scope:DRIVE_SCOPE,include_granted_scopes:false,
  callback:res=>{
   if(res.error||!res.access_token||!oauth.hasGrantedAllScopes(res,DRIVE_SCOPE)){onFailure('No se concedió el permiso de archivo.');return}
   const expires=Number(res.expires_in);
   if(!Number.isFinite(expires)||expires<=0){onFailure('Google no proporcionó una sesión válida.');return}
   onSuccess(res.access_token,expires);
  },
  error_callback:()=>onFailure('Se cerró o bloqueó la ventana de Google.')
 });
 client.requestAccessToken({prompt:'select_account'});
}
export function selectGoogleFile(config,token,onSelected,onCancel,onFailure){
 const p=globalThis.google?.picker;
 if(!p)throw Error('Prepara el selector primero.');
 const expected=parseSheetUrl(config.url).id;
 const view=new p.DocsView(p.ViewId.SPREADSHEETS).setMimeTypes('application/vnd.google-apps.spreadsheet');
 return new p.PickerBuilder().setAppId(config.project).setDeveloperKey(config.key).setOAuthToken(token).setOrigin(location.origin).addView(view)
  .setCallback(data=>{
   const action=data[p.Response.ACTION];
   if(action===p.Action.CANCEL){onCancel();return}
   if(action!==p.Action.PICKED)return;
   const docs=data[p.Response.DOCUMENTS];
   if(docs?.length!==1||docs[0][p.Document.ID]!==expected){onFailure('Selecciona exactamente el spreadsheet del enlace configurado.');return}
   onSelected();
  }).build().setVisible(true);
}
