import {editionSection,englishLumbarPatterns,englishEdition} from './editions.js';
import {guidedPlan,examMode,examModes} from './guided.js';
import {readConfig,saveConfig,prepareGoogle,requestGoogleToken,selectGoogleFile,createDirectoryApi} from './drive-registry.js';
import {searchPatients,patientIndex,matchingPatient,patientIndexCsv,patientCode,newPatientCode} from './patients.js';
import {bibliography,studyPrompt} from './study-assistant.js';
import {lumbarDifferential} from './differential.js';
import {exportClinicalCsv} from './export-csv.js';
import {summarizeTests,primaryGroups,retestGroups} from './report.js';
import {lumbarSource,publication} from './lumbar-source.js';
import {contrasts,comparisonKinds,canCompare,canMeasure,validDegrees,validComparisons,validPhotos,validPhoto,encodePhoto,allPhotos,MAX_PHOTOS,MAX_PER_TRIAL,comparisonText,bookCueOptions,validCues} from './record-extras.js';
import {biomechanics} from './biomechanics.js';
import {mediaControl,catalogPanel,loadMedia,setupMedia,handleMediaAction} from './media-ui.js';
import {VERSION,symptoms,symptomExamples,retests,historyResponses,retestQualities,symptomHasRetest,validTrial,getRetests,observationBases as lumbarObservationBases} from './protocol.js';
import {generalRetest} from './guide.js';
import {modules,moduleFor,evaluateCase as evaluate,getCaseSafety as safety,caseRegion,sideLabel} from './modules.js';
let mod=modules.lumbar,directions=mod.directions,patterns=mod.patterns,flags=mod.flags,tests=mod.tests,trials=mod.trials,guides=mod.guides,historyItems=mod.historyItems,observationBases=lumbarObservationBases;
function selectModule(c){
 mod=moduleFor(c);({directions,patterns,flags,tests,trials,guides,historyItems}=mod);trials=mod.trialsFor?mod.trialsFor(c):trials;
 observationBases=mod.region==='lumbar'?lumbarObservationBases:{direct:'Movimiento fisiológico observado en la región y el lado explorado',proxy:'Indicio indirecto / compensación o hallazgo accesorio (no mide traslación)',unknown:'Base de observación no determinada'};
}
const patternMatrix=c=>moduleFor(c).patternMatrix(c);
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons={home:'<path d="M3 11 12 3l9 8v9h-6v-6H9v6H3z"/>',new:'<path d="M12 5v14M5 12h14"/>',history:'<path d="M3 12a9 9 0 1 0 3-7M3 4v5h5m4-2v5l3 2"/>',protocol:'<path d="M4 5h16v16H4zM8 3v4m8-4v4M8 11h8m-8 4h6"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>'};
const ic=name=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
let draftMod={dirs:[],outcome:'',quality:'',note:'',pain:''};
const resetDraft=()=>{draftMod={dirs:[],outcome:'',quality:'',note:'',pain:''}};
let records=[],active=null,step=0,trialIndex=0,db=null,loadError=false,toastTimer,writeChain=Promise.resolve();
let patientQuery='',selectedPatient='',pendingPatient='',studyPreview=false;
const drive={config:readConfig(),ready:false,busy:false,token:'',expires:0,timer:null,registry:null,error:'',epoch:0};
const remoteCodes=()=>driveAlive()?(drive.registry?.codes||[]):[];
const knownPatient=code=>!!code&&(remoteCodes().includes(code)||matchingPatient(records,code).length>0);
function disconnectDrive(){
 const previous=drive.registry?.codes||[];drive.epoch++;clearTimeout(drive.timer);drive.timer=null;drive.token='';drive.expires=0;drive.registry=null;drive.busy=false;drive.error='';
 patientQuery='';if(!matchingPatient(records,selectedPatient).length)selectedPatient='';
 if(previous.includes(pendingPatient)&&!matchingPatient(records,pendingPatient).length)pendingPatient='';
}
function driveFailure(message){drive.busy=false;drive.error=message;render()}
function driveAlive(){return !!drive.token&&Date.now()<drive.expires}
async function loadDriveDirectory(){
 if(!driveAlive()){disconnectDrive();drive.error='Conecta de nuevo con Google.';render();return}
 const epoch=drive.epoch;drive.busy=true;drive.registry=null;drive.error='';render();
 try{
  const result=await createDirectoryApi(drive.token).read(drive.config);
  if(epoch!==drive.epoch||!driveAlive())return;
  drive.registry=result;drive.busy=false;render();
 }catch(err){
  if(epoch!==drive.epoch)return;
  if(err.status===401){disconnectDrive();drive.error='Sesión caducada. Conecta de nuevo.';render();return}
  driveFailure(err.message&&err.status?err.message:err.message==='No se encuentra la pestaña indicada en el enlace.'?err.message:'No se pudo leer el registro. Comprueba el enlace, permisos y conexión.');
 }
}
function drivePanel(){
 const c=drive.config||{},disabled=drive.busy?' disabled':'',btn=(label,action,cl='')=>'<button class="'+cl+'" data-act="'+action+'"'+disabled+'>'+label+'</button>';
 const configFields='<details class="optional-details drive-config" data-extra="drive-config"><summary>Configurar conexión</summary><p class="note">Una sola vez: crea una aplicación OAuth en Google Cloud y restringe su clave de navegador. Consulta GOOGLE_DRIVE.md en el repositorio. No introduzcas contraseñas ni secretos.</p><label for="drive-url">Enlace al spreadsheet (incluye la pestaña)</label><input id="drive-url" type="url" autocomplete="off" value="'+esc(c.url||'')+'" placeholder="https://docs.google.com/spreadsheets/d/…/edit?gid=…"><label for="drive-client">ID de cliente OAuth web</label><input id="drive-client" autocomplete="off" value="'+esc(c.client||'')+'" placeholder="…apps.googleusercontent.com"><div class="grid"><div><label for="drive-project">Número del proyecto</label><input id="drive-project" inputmode="numeric" autocomplete="off" value="'+esc(c.project||'')+'"></div><div><label for="drive-key">Clave API de navegador</label><input id="drive-key" type="password" autocomplete="off" value="'+esc(c.key||'')+'"></div></div><div class="row wrap">'+btn('Guardar configuración','drive-config-save')+'</div></details>';
 let status=!drive.config?'Sin configurar':!driveAlive()?'Desconectado':driveAlive()&&drive.registry?'Conectado · '+drive.registry.codes.length+' clientes':'Sesión de Google activa';
 let controls=!drive.config?'':driveAlive()?btn('Seleccionar archivo en Drive','drive-pick')+btn(drive.registry?'Actualizar registro':'Cargar registro','drive-load','primary')+btn('Desconectar','drive-disconnect'):btn(drive.ready?'Conectar con Google':'Preparar conexión',drive.ready?'drive-connect':'drive-prepare','primary');
 return '<div class="drive-panel"><div class="row between wrap"><strong>Registro de Google Sheets</strong><span class="pill '+(driveAlive()&&drive.registry?'':'neutral')+'">'+esc(status)+'</span></div><p class="note">Solo lectura de la columna A desde A2; tus valoraciones y fotografías siguen en este dispositivo.</p>'+(drive.busy?'<p role="status" class="note">Conectando con Google…</p>':'')+(drive.error?'<p role="alert" class="banner warn">'+esc(drive.error)+'</p>':'')+(driveAlive()&&drive.registry?'<p class="note">Pestaña: '+esc(drive.registry.tab)+' · '+drive.registry.codes.length+' IDs disponibles'+(drive.registry.duplicates||drive.registry.invalid?' · '+drive.registry.duplicates+' ID(s) repetido(s); '+drive.registry.invalid+' fila(s) no válida(s), excluidos del registro':'')+'.</p>':'')+'<div class="row wrap">'+controls+'</div>'+configFields+'</div>';
}
const dbp=new Promise((resolve,reject)=>{let r=indexedDB.open('msi-lab-local',1);r.onupgradeneeded=()=>r.result.createObjectStore('state');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
const read=()=>new Promise((resolve,reject)=>{let req=db.transaction('state').objectStore('state').get('records');req.onsuccess=()=>resolve(req.result||[]);req.onerror=()=>reject(req.error)});
function save(){
 if(!db){toast('No se puede guardar. Exporta una copia.');return Promise.resolve()}
 const snapshot=structuredClone(records);
 writeChain=writeChain.catch(()=>{}).then(()=>new Promise((resolve,reject)=>{let tx=db.transaction('state','readwrite');tx.objectStore('state').put(snapshot,'records');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})).catch(e=>{console.error(e);toast('Error de almacenamiento: exporta una copia inmediatamente.')});
 return writeChain;
}
function toast(s){const el=$('#toast');el.textContent=s;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),3500)}
function go(page){location.hash=page;render()}
function setCase(k,v){if(!active||(k==='code'&&active.directoryCode))return;active[k]=v;save()}
function openCase(id){active=records.find(c=>c.id===id);if(!active)return;step=0;trialIndex=0;studyPreview=false;resetDraft();go('case')}
function create(region='lumbar'){active=(modules[region]||modules.lumbar).create();active.code=pendingPatient||newPatientCode(records,remoteCodes());if(pendingPatient&&remoteCodes().includes(pendingPatient))active.directoryCode=true;selectedPatient=active.code;pendingPatient='';if(region==='lumbar')active.examMode='guided';records.unshift(active);step=0;trialIndex=0;studyPreview=false;resetDraft();save();go('case')}
function sel(label,value,choices){return '<label>'+esc(label)+'</label><select data-field="'+esc(value)+'"><option value="">Selecciona…</option>'+Object.entries(choices).map(([v,n])=>'<option value="'+esc(v)+'">'+esc(n)+'</option>').join('')+'</select>'}
function button(label,act,cl=''){return '<button class="'+esc(cl)+'" data-act="'+esc(act)+'">'+esc(label)+'</button>'}
function title(eyebrow,h,sub,action=''){return '<div class="hero"><div><div class="eyebrow">'+esc(eyebrow)+'</div><h1>'+esc(h)+'</h1><p>'+esc(sub)+'</p></div>'+action+'</div>'}
function caseLabel(c){return c.code||'Sin código'}
function tag(r){let cls=r.kind==='candidate'?'':r.kind==='emergency'||r.kind==='review'?'bad':['ambiguous','suggestive'].includes(r.kind)?'warn':'neutral';return '<span class="pill '+cls+'">'+esc(r.kind==='candidate'?'Hipótesis provisional':r.kind==='descriptive'?'Descriptivo':r.kind==='suggestive'?'Orientativo':r.kind==='ambiguous'?'Revisar':r.kind==='emergency'||r.kind==='review'?'Detener':'Sin clasificar')+'</span>'}
function listCards(list){return list.length?list.map(c=>{let e=evaluate(c);return '<div class="record row between"><div><strong>'+esc(caseLabel(c))+'</strong> <span class="muted"> · '+esc(c.date)+'</span><div class="muted">'+esc(caseRegion(c))+' · '+esc(e.label)+'</div></div><div class="row">'+tag(e)+button('Abrir','open:'+c.id)+'</div></div>'}).join(''):'<div class="empty">Todavía no hay valoraciones. Crea una para comenzar.</div>'}
function moduleCards(){
 return '<div class="module-grid">'+Object.values(modules).map(m=>'<section class="card module-card '+(m.region==='lumbar'?'dark':'')+'"><div class="eyebrow">'+esc(m.refs)+'</div><h2>'+esc(m.name)+'</h2><p>'+esc(m.description)+'</p><div class="row between"><small class="muted">'+m.tests.filter(t=>!t.legacy).length+' maniobras · '+Object.keys(m.patterns).length+' hipótesis</small>'+button('Empezar','create:'+m.region,'primary')+'</div></section>').join('')+'</div>';
}
function patientsResults(){
 const groups=searchPatients(records,patientQuery,remoteCodes()),selected=matchingPatient(records,selectedPatient);
 if(knownPatient(selectedPatient)){
  return '<div class="patient-selected"><div class="row between wrap"><div><h3>'+esc(selectedPatient)+'</h3><span class="note">'+selected.length+' valoraciones en este dispositivo'+(remoteCodes().includes(selectedPatient)?' · Google Sheets':'')+'</span></div>'+button('Cambiar paciente','patient-clear')+button('+ Nueva para este paciente','patient-new:'+encodeURIComponent(selectedPatient),'primary')+'</div>'+listCards([...selected].sort((a,b)=>String(b.date).localeCompare(String(a.date))))+'</div>';
 }
 return groups.length?'<div class="patient-results">'+groups.slice(0,12).map(g=>'<div class="record row between"><div><strong>'+esc(g.code)+'</strong><div class="note">'+g.records.length+' valoraciones locales'+(g.remote?' · Google Sheets':'')+(g.last?' · última '+esc(g.last):'')+'</div></div>'+button(g.records.length?'Ver historial':'Seleccionar','patient-open:'+encodeURIComponent(g.code))+'</div>').join('')+(groups.length>12?'<p class="note">Mostrando 12 de '+groups.length+'. Escribe un código para filtrar.</p>':'')+'</div>':'<p class="muted">'+(patientQuery?'No se ha encontrado ese código.':'Todavía no existen expedientes con código.')+'</p>';
}
function patientsPanel(){
 return '<section class="card patient-panel"><div class="row between wrap"><h2>Pacientes</h2>'+button('+ Nuevo paciente local','patient-new','primary')+'</div>'+drivePanel()+'<label for="patient-search">Buscar por código</label><input id="patient-search" data-patient-search type="search" value="'+esc(patientQuery)+'" placeholder="Ej. DEP-018" autocomplete="off"><div id="patient-results">'+patientsResults()+'</div><div class="row wrap noprint">'+button('Excel / registro de pacientes','patient-csv')+'</div><p class="note">El código exacto vincula las valoraciones de este dispositivo con el ID del registro. Comprueba que pertenece al cliente correcto. Las altas locales no modifican Google Sheets; añade los IDs nuevos en tu spreadsheet y actualiza el registro.</p></section>';
}
function home(){
 let withData=records.filter(c=>Object.values(c.results||{}).some(r=>r.status==='done')).length;
 return title('CUADERNO DE VALORACIÓN','Exploración del movimiento','Selecciona un expediente o crea una primera valoración.')+patientsPanel()+moduleCards()+
 '<div class="stats"><div class="card"><div class="muted">Valoraciones</div><div class="stat">'+records.length+'</div></div><div class="card"><div class="muted">Con pruebas registradas</div><div class="stat">'+withData+'</div></div><div class="card"><div class="muted">Pacientes con código</div><div class="stat">'+patientIndex(records).length+'</div></div></div><div class="card"><div class="row between"><h2>Últimas valoraciones</h2>'+button('Ver historial','history')+'</div>'+listCards(records.slice(0,5))+'</div>';
}
function newPage(){return title('NUEVA VALORACIÓN','Selecciona la región',pendingPatient?'Paciente seleccionado: '+pendingPatient:'Cada cadera y cada hombro se valoran por separado.',pendingPatient?button('Cambiar paciente','patient-back'):'')+moduleCards();}
function safetyBanner(gate){return gate==='emergency'?'<div class="banner bad"><strong>Detener la exploración.</strong> Solicitar atención médica urgente inmediata. Ante una posible emergencia, llama al 112 (España). No continuar con pruebas.</div>':gate==='review'?'<div class="banner bad"><strong>Detener la exploración.</strong> '+(active?.flags?.hipacute==='yes'||active?.flags?.shoulderacute==='yes'?'Solicitar valoración sanitaria urgente hoy.':'Solicitar valoración sanitaria y determinar la urgencia según el cuadro.')+' No continuar con pruebas.</div>':gate==='pending'?'<div class="banner warn">Completa todas las comprobaciones; ante duda, no se habilita el algoritmo.</div>':'<div class="banner">Comprobación registrada. No descarta patología: el profesional debe valorar seguridad y competencia antes de cada prueba.</div>'}
function casePage(){
 if(!active)return home();const gate=safety(active);
 let a=evaluate(active);
 let steps=['01 · Anamnesis','02 · Seguridad','03 · Exploración','04 · Resultados'];
 let bar='<div class="steps noprint">'+steps.map((s,i)=>'<button class="step '+(step===i?'current':'')+'" data-act="step:'+i+'" '+(i===2&&gate!=='clear'?'disabled':'')+'>'+s+'</button>').join('')+'</div>';
 const h=title('VALORACIÓN · '+caseRegion(active).toUpperCase(),caseLabel(active),active.date+' · '+(examMode(active)==='full'?a.complete+'/'+trials.length+' registros documentados':(a.done||0)+' pruebas realizadas'),button('Historial','history'));
 return h+bar+[contextPage,safetyPage,examPage,summaryPage][step]();
}
function historyFields(c){
 const select=(key,label)=>'<label class="history-field"><span>'+esc(label)+'</span><select data-history="'+esc(key)+'"><option value="">Sin registrar</option>'+Object.entries(historyResponses).map(([v,n])=>'<option value="'+esc(v)+'" '+(c.history?.[key]===v?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>';
 return '<section class="history-block"><h3>Comportamiento de los síntomas</h3><p class="note">Según lo que refiere la persona, no hagas pruebas para rellenar este apartado. Deja en blanco lo no preguntado. Una actividad no demuestra por sí sola una alteración direccional.</p><div class="history-grid">'+historyItems.slice(0,7).map(([k,v])=>select(k,v)).join('')+'</div><h3>Asociación direccional referida</h3><p class="note">Solo si la dirección de la región explorada es reconocible en la actividad descrita. Si solo conoces la posición general, deja estas respuestas sin registrar. La anamnesis no confirma por sí sola el patrón.</p><div class="history-grid">'+historyItems.slice(7).map(([k,v])=>select(k,v)).join('')+'</div></section>';
}
function contextPage(){
 const c=active;
 return '<div class="card"><h2>Anamnesis y motivo de consulta</h2><p>El código agrupa el historial. Conserva el mismo código en una nueva sesión de esa persona; no introduzcas nombres ni identificadores personales.</p><div class="grid"><div><label>Código</label><input data-case="code" maxlength="40" '+(c.directoryCode?'readonly title="Código del registro de Google Sheets"':'')+' value="'+esc(c.code)+'" placeholder="Ej. DEP-018"></div><div><label>Fecha</label><input type="date" data-case="date" value="'+esc(c.date)+'"></div></div>'+(mod.region!=='lumbar'?'<label>Lado explorado</label><div class="choices">'+['D','I'].map(k=>'<button class="choice '+(c.side===k?'selected':'')+'" data-act="side:'+k+'">'+(k==='D'?'Derecha':'Izquierda')+'</button>').join('')+'</div><p class="note">Una valoración por lado. Para el contralateral crea otra valoración; no se mezclan sus hallazgos.</p>':'')+'<label>Tipo de registro</label><div class="choices">'+['symptomatic','asymptomatic'].map(m=>'<button class="choice '+(c.mode===m?'selected':'')+'" data-act="mode:'+m+'">'+(m==='symptomatic'?'Con síntomas':'Sin síntomas')+'</button>').join('')+'</div><label>Motivo, actividades y antecedentes relevantes (sin identificar)</label><textarea data-case="context" placeholder="Actividad desencadenante, comportamiento de los síntomas…">'+esc(c.context)+'</textarea><label>Síntomas habituales / localización y comportamiento</label><textarea data-case="baseline" placeholder="Describe el síntoma familiar y su evolución…">'+esc(c.baseline)+'</textarea>'+(c.mode==='symptomatic'?'<details class="optional-details" data-extra="context-history"><summary>Añadir anamnesis detallada</summary>'+historyFields(c)+'</details>':'')+'<div class="footer-actions">'+button('Volver','history')+button('Continuar a seguridad','step:1','primary')+'</div></div>';
}
function safetyPage(){
 const c=active, gate=safety(c);
 return '<div class="card"><h2>Comprobación previa de seguridad</h2><p>Registro orientativo, no exhaustivo. Un resultado negativo no descarta enfermedad.</p>'+(mod.region!=='lumbar'&&!['D','I'].includes(c.side)?'<div class="banner warn">Selecciona primero el lado explorado en Anamnesis.</div>':'')+(c.paused?'<div class="banner warn">Exploración interrumpida. Reevalúa los criterios de seguridad antes de reanudar. '+button('Reiniciar revisión de seguridad','resume')+'</div>':'')+flags.map(f=>'<div class="flagrow"><strong>'+esc(f.label)+'</strong><div class="choices">'+Object.entries({no:'No referido / observado',yes:'Sí',unknown:'Duda / no comprobado'}).map(([k,v])=>'<button class="choice '+(c.flags[f.id]===k?'selected':'')+'" data-act="flag:'+f.id+':'+k+'">'+esc(v)+'</button>').join('')+'</div></div>').join('')+'<label class="check"><input type="checkbox" data-authorized '+(c.authorized?'checked':'')+'>He comprobado que es apropiado continuar dentro de mi competencia y que no existe una contraindicación conocida.</label>'+safetyBanner(gate)+'<div class="footer-actions">'+button('Anterior','step:0')+(gate==='clear'?button('Ir a exploración','step:2','primary'):button('Ver resumen','step:3','primary'))+'</div></div>';
}
function resultFor(t){return active.results[t.key]||{status:'',obs:[],symptom:'',correct:[],retest:'skip',notes:''}}
function patchTrial(p){const t=trials[trialIndex];active.results[t.key]={...resultFor(t),...p};save();render()}
function info(t,mode='primary',directionsChosen=[],m=mod){
 const g=m.guides[t.id];if(!g)return '';
 const isMod=mode==='mod';
 const infoTitle=isMod?'Modificación y retest':'Protocolo de la prueba';
 const modContent=(directionsChosen.length?directionsChosen:t.dirs).filter(d=>g.changes[d]).map(d=>'<div class="info-part"><strong>'+esc(m.directions[d])+'</strong><p>'+esc(g.changes[d][0])+'</p><small>Referencia: '+esc(g.changes[d][1])+'</small></div>').join('');
 const sharedRotationVideo=!isMod&&m.region==='lumbar'&&['pronerotIR','pronerotER'].includes(t.id)?'<div class="note">Referencia anterior conjunta, sentido sin verificar:'+mediaControl(m.tests.find(x=>x.id==='pronerot'),'primary',[],m)+'</div>':'';
 const content=isMod?'<p>'+esc(generalRetest)+'</p>'+modContent:'<div class="info-part"><strong>Posición inicial</strong><p>'+esc(g.position)+'</p></div><div class="info-part"><strong>Ejecución</strong><p>'+esc(g.steps)+'</p></div><div class="info-part"><strong>Qué registrar</strong><p>'+esc(g.look)+'</p></div><p class="source">Sahrmann (ed. española, 2005), pp. '+esc(g.refs)+'. En la edición inglesa de 2002: cap. 6, pp. '+esc(editionSection(m.region).exam)+' (sección; correspondencia de esta prueba pendiente). Páginas impresas.</p>';
 return '<div class="info-wrap"><button type="button" class="info-button" data-info aria-label="'+esc(infoTitle+': '+t.name)+'" aria-expanded="false">i</button><div class="info-pop" role="region" aria-label="'+esc(infoTitle)+'"><strong class="info-heading">'+esc(infoTitle)+'</strong>'+mediaControl(t,mode,directionsChosen,m)+sharedRotationVideo+content+'</div></div>';
}
function symptomInfo(){
 return '<div class="info-wrap"><button type="button" class="info-button" data-info aria-label="Cómo elegir la respuesta del síntoma" aria-expanded="false">i</button><div class="info-pop" role="region" aria-label="Cómo elegir la respuesta del síntoma"><strong class="info-heading">Compara con el momento anterior a la prueba</strong><p>El síntoma habitual puede ser dolor u otra molestia conocida. No lo confundas con una sensación nueva o diferente.</p>'+Object.entries(symptoms).map(([k,v])=>'<div class="info-part"><strong>'+esc(v)+'</strong><p>'+esc(symptomExamples[k])+'</p></div>').join('')+'<p class="note">Si el síntoma estaba presente y desaparece (p. ej., 4 → 0), marca disminuye o desaparece, no 0 → 0. Si aparece un síntoma nuevo preocupante o hay inseguridad, interrumpe la exploración.</p></div></div>';
}
function detailBox(t,name,html,label='Añadir detalles'){
 const id=active.id+'|'+t.key+'|'+name;
 return '<details class="optional-details" data-extra="'+esc(id)+'"><summary>'+esc(label)+'</summary>'+html+'</details>';
}
function comparisonPanel(t){
 if(!canCompare(mod.region,t))return '';
 const kinds=comparisonKinds(t),group=active.comparisons?.[t.id]||{};
 const input=(key,k,r)=>'<div><label>'+ (key==='D'?'Derecha':'Izquierda')+' (°)</label><input type="number" min="0" max="360" step="0.1" inputmode="decimal" data-contrast-field="'+key+'" data-contrast-kind="'+esc(k)+'" value="'+esc(r[key]??'')+'" placeholder="—"></div>';
 const body='<p class="note">Compara el mismo gesto en condiciones equivalentes. Derecha/izquierda indica el lado anatómico o el sentido del giro, no el lado del dolor. No se convierte en evidencia diagnóstica.</p>'+Object.entries(kinds).map(([k,label])=>{
  const r=group[k]||{};
  return '<div class="comparison-item">'+(Object.keys(kinds).length>1?'<h4>'+esc(label)+'</h4>':'')+'<label>Comparación cualitativa (opcional)</label><div class="choices">'+Object.entries(contrasts).map(([v,n])=>'<button class="choice '+(r.contrast===v?'selected':'')+'" data-act="contrast:'+k+':'+v+'">'+esc(n)+'</button>').join('')+'</div>'+(canMeasure(t)?'<div class="grid">'+input('D',k,r)+input('I',k,r)+'</div><p class="note" data-difference="'+esc(k)+'">'+(r.D!==undefined&&r.D!==''&&r.I!==undefined&&r.I!==''?'D − I: '+esc(Math.round((Number(r.D)-Number(r.I))*10)/10)+'°':'Mide grados solo si procede y con la misma técnica.')+'</p>':'')+'<label>Notas de asimetría / segmento (opcional)</label><textarea maxlength="1000" data-contrast-field="note" data-contrast-kind="'+esc(k)+'" placeholder="Ej. mayor movilidad torácica a la derecha; pelvis rota antes a la izquierda">'+esc(r.note||'')+'</textarea></div>';
 }).join('');
 const n=Object.values(group).filter(r=>comparisonText(r)).length;
 return detailBox(t,'comparison',body,'Comparar derecha / izquierda'+(n?' · registrado':''));
}
function sourceCues(t,r){
 const spec=bookCueOptions(mod.region,t);if(!spec)return '';
 return '<label>Hallazgos concretos del libro (opcional)</label><div class="choices">'+spec.items.map(item=>{const [key,label]=item.split('|');return '<button class="choice '+(r.bookCues?.includes(key)?'selected':'')+'" data-act="bookcue:'+key+'">'+esc(label)+'</button>'}).join('')+'</div><p class="source">Sahrmann (2005), pp. '+esc(spec.ref)+'. Registro descriptivo: no se pondera automáticamente.</p>';
}
function photoPanel(t,r){
 const photos=(r.photos||[]).filter(validPhoto);
 return detailBox(t,'photo','<p class="note">Fotos locales, sin envío a GitHub ni a YouTube. Evita caras y datos identificativos; utiliza imágenes con autorización. No hay cifrado propio. Las copias JSON incluyen estas fotos.</p><div class="case-photo-grid">'+photos.map((src,i)=>'<figure><img src="'+esc(src)+'" alt="Foto de valoración '+(i+1)+'">'+button('Quitar','removephoto:'+i,'danger')+'</figure>').join('')+'</div>'+(photos.length<MAX_PER_TRIAL&&allPhotos(active)<MAX_PHOTOS?'<label class="photo-upload">Añadir foto<input type="file" accept="image/jpeg,image/png,image/webp" data-case-photo="'+esc(t.key)+'"></label>':'<p class="note">Límite de fotografías alcanzado.</p>')+'<p class="note">'+photos.length+'/'+MAX_PER_TRIAL+' en esta prueba · '+allPhotos(active)+'/'+MAX_PHOTOS+' en la valoración</p>','Fotos de la prueba'+(photos.length?' · '+photos.length:''));
}
function comparisonSummary(c){
 const items=Object.entries(c.comparisons||{}).flatMap(([id,group])=>{const t=tests.find(t=>t.id===id);if(!t)return [];return Object.entries(group).filter(([,r])=>comparisonText(r)).map(([k,r])=>'<div class="record"><strong>'+esc(t.name)+(k==='general'?'':' · '+esc(comparisonKinds(t)[k]||k))+'</strong><p>'+esc(comparisonText(r))+'</p></div>')});
 if(!items.length)return '';
 return '<div class="card"><h3>Asimetrías y amplitudes registradas</h3><p class="note">Descripción independiente, no modifica la clasificación.</p>'+items.join('')+'</div>';
}
function anatomyFor(key){
 const item=biomechanics[mod.region]?.[key];if(!item)return '';
 return '<details class="optional-details"><summary>Posibles estructuras y razonamiento biomecánico</summary><p><strong>Estructuras a considerar:</strong> '+esc(item.structures)+'</p><p>'+esc(item.mechanism)+'</p><p><strong>Qué contrastar:</strong> '+esc(item.check)+'</p><p class="source">Sahrmann (2005), pp. '+esc(item.ref)+'. Explicación funcional original, no identificación de una lesión. '+(mod.region==='hip'?'<a href="https://doi.org/10.2519/jospt.2010.3025" target="_blank" rel="noopener noreferrer">Neumann (2010), función muscular de cadera</a>.':mod.region==='shoulder'?'<a href="https://www.sciencedirect.com/science/article/pii/S1413355518310827" target="_blank" rel="noopener noreferrer">Camargo y Neumann, biomecánica escapular</a>.':'')+'</p></details>';
}
function allTestsCard(){
 return '<div class="card"><h3>Todas las pruebas en orden</h3><p class="note">Realizadas, omitidas y pendientes. El orden no depende de la hipótesis.</p><div class="full-test-list">'+trials.map((t,i)=>{const r=active.results[t.key];return '<div class="record row between"><span>'+esc(t.group+' · '+t.name+(t.side?' · '+t.side:''))+' <small class="note">'+(r?.status==='skip'?'Omitida':validTrial(t,r)?'Documentada':'Pendiente')+'</small></span>'+button('Abrir','trial:'+i)+'</div>'}).join('')+'</div></div>';
}
const isGuided=c=>examMode(c)!=='full';
function modeSelector(c){
 if(mod.region!=='lumbar')return '';
 return '<div class="row wrap exam-modes noprint" aria-label="Modo de exploración">'+Object.entries(examModes).map(([k,n])=>button(n,'exam-mode:'+k,'choice '+(examMode(c)===k?'selected':''))).join('')+'</div>';
}
function trialIndexList(){
 return trials.map((x,i)=>'<button class="test-index '+(trialIndex===i?'active':'')+'" data-act="trial:'+i+'"><span class="listname"><span>'+esc(x.name)+(x.side?' · '+x.side:'')+'</span><span class="status">'+(active.results[x.key]?.status==='skip'?'Omitida':validTrial(x,active.results[x.key])?'✓':'—')+'</span></span></button>').join('');
}
function guidedSidebar(plan){
 const done=trials.filter(t=>active.results[t.key]?.status);
 return '<aside class="guide-aside"><section class="card guide-card"><div class="row between"><h3>'+(plan.review?'Revisar resultados':'Siguientes pruebas sugeridas')+'</h3><span class="pill neutral">'+plan.performed+' realizadas</span></div><p>'+esc(plan.reason)+'</p>'+(plan.hypothesis?'<p class="note">Orientación del motor: <strong>'+esc(plan.hypothesis)+'</strong></p>':'')+(plan.retestOpportunity?'<div class="banner">Hay un hallazgo directo con síntoma habitual; si es pertinente, registra una modificación antes de avanzar. No es obligatorio.</div>':'')+(plan.review?button('Ir a resultados','step:3','primary'):suggestionRows(plan.next))+'<p class="note">Sugerencias orientativas; no son una secuencia validada. Puedes resolver la valoración en cualquier momento.</p></section>'+(done.length?'<details class="card guide-catalog" data-extra="'+esc(active.id+'|exam-done')+'"><summary>Pruebas registradas · '+done.length+'</summary>'+done.map(t=>button(reportNames(t),'trial:'+trials.indexOf(t),'test-index')).join('')+'</details>':'')+'<details class="card guide-catalog" data-extra="'+esc(active.id+'|full-catalog')+'"><summary>Índice de pruebas · catálogo completo</summary>'+trialIndexList()+'</details></aside>';
}
function examPage(){
 if(safety(active)!=='clear')return safetyBanner(safety(active))+button('Revisar seguridad','step:1');
 const t=trials[trialIndex],r=resultFor(t),a=evaluate(active),count=a.complete;
 const guided=isGuided(active),plan=guided?guidedPlan(active,{currentKey:t.key,evaluateResult:a}):null;
 const differential=mod.region==='lumbar'&&!guided?lumbarDifferential(active,a):null;
 const nav='<div class="testnav noprint">'+trials.map((x,i)=>'<button class="'+(validTrial(x,active.results[x.key])?'done ':'')+(i===trialIndex?'active':'')+'" data-act="trial:'+i+'" title="'+esc(x.name+(x.side?' · '+x.side:''))+'">'+(i+1)+'</button>').join('')+'</div>';
 const choice=(v,field,val)=>'<button class="choice '+(field==='obs'?(r.obs?.includes(val)?'selected':''):(r[field]===val?'selected':''))+'" data-act="test:'+field+':'+val+'">'+esc(v)+'</button>';
 const baseChooser='<label>Base de la observación (opcional)</label><div class="choices">'+Object.entries(guided?{direct:'Observado directamente',proxy:'Indicio indirecto',unknown:'No interpretable'}:observationBases).map(([k,v])=>choice(v,'obsBasis',k)).join('')+'</div>';
 const canRetest=active.mode==='symptomatic'&&symptomHasRetest(r)&&r.obs?.some(d=>directions[d]);
 const mods=getRetests(r);
 const painInput=(label,key)=>'<div><label>'+label+' (0–10, opcional)</label><input type="number" min="0" max="10" step="1" inputmode="numeric" data-trial-field="'+key+'" value="'+esc(r[key]??'')+'" placeholder="—"></div>';
 const log=mods.length?'<div class="retest-log">'+mods.map((m,i)=>'<div class="mod-record"><div><strong>'+esc(m.dirs.map(d=>directions[d]).join(' + '))+'</strong><div>'+esc(retests[m.outcome])+'<div class="note">'+esc(retestQualities[m.quality||'unknown'])+'</div>'+(m.pain!==''&&m.pain!==undefined?' · '+esc(m.pain)+'/10':'')+'</div>'+(m.note?'<div class="note">'+esc(m.note)+'</div>':'')+'</div>'+button('Quitar','removemod:'+i,'danger')+'</div>').join('')+'</div>':'<p class="muted">No hay modificaciones registradas. Puede quedar así si no procede.</p>';
 const draftChoice=(k,v,chosen)=>'<button class="choice '+(chosen?'selected':'')+'" data-act="draft:'+k+':'+esc(v)+'">'+esc(k==='dirs'?directions[v]:k==='quality'?retestQualities[v]:retests[v])+'</button>';
 const modForm=canRetest?'<div class="retest-area"><div class="row between"><h3>Modificaciones y retests</h3>'+info(t,'mod',draftMod.dirs)+'</div><p class="muted">Registra cada modificación por separado. Una conjunta no demuestra cuál de sus componentes explica la respuesta.</p>'+log+'<label>Dirección(es) modificada(s)</label><div class="choices">'+Object.entries(directions).filter(([d])=>r.obs.includes(d)).map(([d,v])=>'<div class="row mod-choice">'+draftChoice('dirs',d,draftMod.dirs.includes(d))+info(t,'mod',[d])+'</div>').join('')+'</div><label>Respuesta tras la modificación (respecto a la prueba primaria)</label><p class="note">Ejemplo: si la prueba primaria provocó 5/10 y con el retest baja a 1/10 o 0/10, marca «Disminuye o desaparece».</p><div class="choices">'+Object.keys(retests).filter(k=>k!=='skip').map(k=>draftChoice('outcome',k,draftMod.outcome===k)).join('')+'</div>'+detailBox(t,'mod-details','<label>Calidad de la comparación (opcional)</label><p class="note">Si la corrección y las condiciones son comparables, indícalo expresamente. Si no consta, el retest se registra sin corroborar la dirección.</p><div class="choices">'+Object.keys(retestQualities).map(k=>draftChoice('quality',k,draftMod.quality===k)).join('')+'</div><label>Intensidad tras modificar (0–10, opcional)</label><input type="number" min="0" max="10" step="1" inputmode="numeric" data-draft-field="pain" value="'+esc(draftMod.pain)+'" placeholder="—"><label>Notas de modificación (opcional)</label><textarea data-draft-field="note" placeholder="Qué cambió en el retest…">'+esc(draftMod.note)+'</textarea>','Añadir detalles del retest')+'<div class="row wrap">'+button('Guardar modificación','addmod','primary')+button('Limpiar borrador','clearmod')+'</div><div class="note">Si la prueba no es tolerable, detén la exploración. No repitas síntomas intensos.</div></div>':(mods.length?'<div class="banner warn">El registro conserva modificaciones previas; revisa si son coherentes con el contexto actual.</div>'+log:'<div class="note">El retest requiere un síntoma habitual presente y una dirección observable. Si permanece igual, confirma explícitamente que seguía presente. Cuando el cambio basal es desconocido, utiliza la opción de síntoma presente.</div>');
 let fields=r.status==='done'?'<label>'+(mod.region==='lumbar'?'Patrón lumbopélvico observado':'Hallazgo observado en '+esc(mod.name.toLowerCase()))+'</label><p class="note">Marca la dirección precoz, predominante o excesiva que merece contraste; no marques un movimiento normal solo porque está presente.</p><div class="choices">'+Object.entries(directions).filter(([d])=>t.dirs.includes(d)).map(([d,v])=>choice(v,'obs',d)).join('')+choice('Sin alteración aparente','obs','N')+choice('No interpretable','obs','U')+'</div>'+(guided&&r.obs?.some(d=>directions[d])?baseChooser:'')+'<div class="row between"><label>Respuesta del síntoma habitual en la prueba primaria</label>'+symptomInfo()+'</div><div class="symptom-choices">'+Object.entries(symptoms).map(([k,v])=>'<button class="choice symptom-choice '+k+(r.symptom===k?' selected':'')+'" data-act="test:symptom:'+k+'"><span class="symptom-dot" aria-hidden="true"></span><span><strong>'+esc(v)+'</strong></span></button>').join('')+'</div>'+(r.symptom==='same'?'<label class="check"><input type="checkbox" data-symptom-present '+(r.symptomPresent?'checked':'')+'>Confirmo que el síntoma habitual sigue presente tras la prueba (no es 0 → 0).</label>':'')+modForm+detailBox(t,'details',sourceCues(t,r)+(!guided&&r.obs?.some(d=>directions[d])?'<label>Base de la observación</label><p class="note">Distingue un movimiento fisiológico observado de indicios indirectos. Las traslaciones accesorias no se miden por observación superficial; nunca se corroboran como directas.</p><div class="choices">'+Object.entries(observationBases).map(([k,v])=>choice(v,'obsBasis',k)).join('')+'</div>':'')+'<div class="grid">'+painInput('Justo antes de la prueba','baselinePain')+painInput('Durante la prueba primaria','primaryPain')+'</div><label>Momento del movimiento observado (opcional)</label><div class="choices">'+Object.entries({early:'Inicio',mid:'Mitad',late:'Final',unknown:'No interpretable'}).map(([v,n])=>choice(n,'timing',v)).join('')+'</div><label>Distribución del síntoma durante la prueba (opcional)</label><div class="choices">'+Object.entries({same:'Sin cambio de zona',proximal:'Más proximal',distal:'Más distal',different:'Síntoma nuevo / distinto',unknown:'No determinado'}).map(([v,n])=>choice(n,'distribution',v)).join('')+'</div><label>Respuesta al terminar el gesto (opcional)</label><div class="choices">'+Object.entries({baseline:'Regresa a basal',persistent:'Persiste el cambio',gone:'Desaparece',unknown:'No determinado'}).map(([v,n])=>choice(n,'after',v)).join('')+'</div><p class="note">Estos campos describen el comportamiento; todavía no ponderan la clasificación. Si aparece un síntoma preocupante, interrumpe y revisa seguridad.</p>','Añadir detalles de la prueba')+comparisonPanel(t):'';
 return modeSelector(active)+(guided?'<div class="row between wrap guide-progress"><strong>'+esc(examModes[plan.mode])+'</strong><small>'+plan.performed+' realizadas · '+plan.omitted+' omitidas</small></div>':'<div class="row between"><strong>Prueba '+(trialIndex+1)+' de '+trials.length+'</strong><small>'+count+' documentadas</small></div><div class="bar"><span style="width:'+Math.round(count/trials.length*100)+'%"></span></div>'+nav)+'<div class="test-layout"><div><div class="card"><div class="eyebrow">'+esc(t.group)+(t.side?' · '+(t.side==='D'?'Derecha':'Izquierda'):(mod.region!=='lumbar'?' · '+sideLabel(active):''))+'</div><div class="row between"><h2>'+esc(t.name)+'</h2>'+info(t)+'</div><p>'+esc(t.description)+'</p><div class="banner"><strong>Qué observar:</strong> '+esc(t.observe)+'</div><label>Estado de la prueba</label><div class="choices">'+choice('Realizada','status','done')+choice('No realizada / no procede','status','skip')+'</div>'+fields+(r.status?detailBox(t,'notes','<textarea data-trial-notes placeholder="Detalles, lateralidad, rango, respuesta…">'+esc(r.notes)+'</textarea>',r.status==='skip'?'Motivo de omisión (opcional)':'Añadir observaciones'):'')+photoPanel(t,r)+(t.legacy?'<p class="note">Registro anterior: no se asigna a un sentido. Si hay una prueba nueva válida del mismo lado, se conserva sin volver a contar el hallazgo en la clasificación.</p>':'')+'<div class="note">Fuente: Sahrmann, ed. española 2005, pp. '+esc(t.ref)+'. Ed. inglesa 2002: cap. 6, pp. '+esc(editionSection(mod.region).exam)+' (sección general, no página exacta). Instrucción abreviada.</div><div class="footer-actions noprint">'+(guided?(plan.review?button('Revisar resultados','step:3','primary'):plan.next.length?button('Siguiente sugerida','guided-next','primary'):''):(button('Anterior',trialIndex===0?'step:1':'trial:'+(trialIndex-1))+(trialIndex===trials.length-1?button('Ver resultados','step:3','primary'):button('Siguiente en orden','trial:'+(trialIndex+1)))))+'</div><div class="note">'+(validTrial(t,r)?'✓ Registro completo':'Registro pendiente o incompleto; puedes volver después.')+'</div></div>' +'<div class="row wrap noprint">'+button('Ver resultados','step:3','primary')+button('Interrumpir valoración','pause','danger')+'</div></div>'+(guided?guidedSidebar(plan):'<aside class="card test-list"><h3>Índice de pruebas</h3>'+trialIndexList()+'</aside>')+'</div>' +(differential?.next.length?'<details class="card report-technical" data-extra="suggestions"><summary>Pruebas pendientes para contrastar</summary>'+suggestionRows(differential.next)+'</details>':'');
}
function reportAnamnesis(c){
 const groups={worse:'Actividades o movimientos que agravan',better:'Actividades o movimientos que alivian',same:'Sin cambio referido',unclear:'Respuesta dudosa'};
 const history=Object.entries(groups).map(([v,label])=>{
  const items=historyItems.filter(([k])=>c.history?.[k]===v);
  return items.length?'<div class="report-history-group"><h3>'+esc(label)+'</h3><ul>'+items.map(([k,n])=>'<li>'+esc(n+': '+historyResponses[c.history[k]])+'</li>').join('')+'</ul></div>':'';
 }).join('');
 const details=[['Motivo y antecedentes',c.context],['Síntoma habitual, localización y comportamiento',c.baseline]].filter(([,v])=>String(v||'').trim()).map(([label,v])=>'<div class="report-history-group"><h3>'+esc(label)+'</h3><p class="report-text">'+esc(v)+'</p></div>').join('');
 return '<section class="card report-section" id="report-anamnesis"><div class="row between wrap"><h2>Anamnesis</h2>'+button('Editar anamnesis','step:0','noprint')+'</div><p class="note">'+(c.mode==='asymptomatic'?'Valoración sin síntomas habituales.':'Valoración con síntomas habituales.')+'</p>'+(details||history?details+(history?'<div class="report-history-grid">'+history+'</div>':''):'<p class="muted">No hay información adicional registrada.</p>')+'</section>';
}
const reportNames=t=>t.name+(t.side?' · '+(t.side==='D'?'Derecha':'Izquierda'):'');
const reportObservation=r=>(r.obs||[]).map(d=>directions[d]||({N:'Sin alteración aparente',U:'Movimiento no interpretable'}[d]||d)).join(' + ');
function reportPrimaryEntry(e){
 const {t,r,index,note}=e;
 const obs=reportObservation(r);
 const basis=r.obs?.some(d=>directions[d])?(r.obsBasis==='proxy'?' · Indicio indirecto':r.obsBasis==='direct'?' · Base marcada como directa':' · Base de observación sin verificar'):'';
 const scores=r.baselinePain!==''&&r.baselinePain!==undefined&&r.primaryPain!==''&&r.primaryPain!==undefined?' · '+r.baselinePain+' → '+r.primaryPain+'/10':r.primaryPain!==''&&r.primaryPain!==undefined?' · Durante: '+r.primaryPain+'/10':'';
 return '<div class="report-entry"><div><strong>'+esc(reportNames(t))+'</strong><p>'+esc(symptoms[r.symptom]||'Respuesta no registrada')+esc(scores)+'</p><p class="note">'+esc(obs+basis)+'</p>'+(note?'<p class="report-warning">'+esc(note)+'</p>':'')+'</div>'+button('Abrir','trial:'+index,'noprint')+'</div>';
}
const qualityText={comparable:'Comparación registrada como comparable',cointervention:'También cambió otra variable',not_comparable:'Comparación no comparable',unknown:'Calidad de comparación no registrada'};
function reportRetestEntry(e){
 const {t,index,m,note}=e;
 return '<div class="report-entry"><div><strong>'+esc(reportNames(t))+'</strong><p>'+esc(m.dirs.map(d=>directions[d]||d).join(' + '))+ (m.pain!==undefined&&m.pain!==''?' · '+esc(m.pain)+'/10':'')+'</p><p class="'+(m.quality==='comparable'?'note':'report-warning')+'">'+esc(qualityText[m.quality||'unknown'])+(m.dirs.length>1?' · Corrección conjunta':'')+'</p>'+(note?'<p class="report-warning">'+esc(note)+'</p>':'')+(m.note?'<p class="note report-text">'+esc(m.note)+'</p>':'')+'</div>'+button('Abrir','trial:'+index,'noprint')+'</div>';
}
function reportPendingEntry(e){
 const {t,index,r}=e;
 return '<div class="report-entry"><div><strong>'+esc(reportNames(t))+'</strong>'+(r?.notes?'<p class="note report-text">'+esc(r.notes)+'</p>':'')+'</div>'+button('Abrir','trial:'+index,'noprint')+'</div>';
}
function reportGroup(key,label,description,entries,renderEntry,tone='neutral'){
 // A zero is explicitly displayed; all detail panels remain closed on arrival.
 return '<details class="report-group" data-extra="'+esc(active.id+'|report|'+key)+'" '+(entries.length?'data-report-print':'')+'><summary><span class="report-group-label">'+esc(label)+'</span><span class="report-count '+tone+'" aria-label="'+entries.length+' registros">'+entries.length+'</span></summary><p class="note">'+esc(description)+'</p>'+(entries.length?'<div class="report-items">'+entries.map(renderEntry).join('')+'</div>':'<p class="muted">Ningún registro en esta categoría.</p>')+'</details>';
}
function reportPrimary(report){
 const tones={symAltered:'symptomatic',symNormal:'symptomatic',asymAltered:'asymptomatic',asymNormal:'asymptomatic',relief:'improved',uncertain:'neutral'};
 const other=[['omitted','Tests omitidos','Se decidió no realizar estas pruebas; no cuentan como negativas.'],['incomplete','Tests incompletos','Falta algún dato necesario para interpretar el registro.'],['pending','Tests pendientes','Todavía no se registró la prueba.']];
 return '<section class="card report-section" id="report-primary"><div class="row between wrap"><h2>Resultados de los tests primarios</h2><span class="pill neutral">'+report.totalDone+(isGuided(active)?' realizadas':' de '+report.total+' realizados')+'</span></div><p class="note">Cada prueba y lado se cuentan una sola vez. Un hallazgo observado o indirecto no equivale a una causa del dolor.</p><div class="report-groups">'+primaryGroups.map(([k,n,d])=>reportGroup('primary-'+k,n,d,report.primary[k],reportPrimaryEntry,tones[k])).join('')+'</div><details class="report-other" data-extra="'+esc(active.id+'|report|other')+'"><summary>Omitidos, incompletos y pendientes <span class="note">· '+report.omitted.length+' omitidos · '+report.incomplete.length+' incompletos · '+report.pending.length+' pendientes</span></summary>'+other.map(([k,n,d])=>reportGroup(k,n,d,report[k],reportPendingEntry)).join('')+'</details></section>';
}
function reportRetests(report){
 const tones={better:'asymptomatic',same:'neutral',worse:'symptomatic',unclear:'neutral'};
 return '<section class="card report-section" id="report-retests"><div class="row between wrap"><h2>Resultados de los retests</h2><span class="pill neutral">'+report.totalRetests+' modificaciones</span></div><p class="note">Una prueba puede tener varios retests. '+report.comparableRetests+' de '+report.totalRetests+' están registrados como comparables; una respuesta favorable por sí sola no confirma la dirección.</p><div class="report-groups">'+retestGroups.map(([k,n,d])=>reportGroup('retest-'+k,n,d,report.retest[k],reportRetestEntry,tones[k])).join('')+'</div>'+(report.withoutRetest.length?reportGroup('without-retest','Sin retest registrado','Pruebas con un síntoma habitual presente y un hallazgo seleccionado; no se registró modificación. No implica que fuese obligatorio realizarla.',report.withoutRetest,reportPendingEntry):'')+'</section>';
}

function suggestionRows(items){
 return '<p class="note">Sugerencias para documentar dudas, no indicaciones de provocación. Valora seguridad y pertinencia; ninguna prueba es obligatoria.</p>'+items.map(x=>'<div class="report-entry"><div><strong>'+esc(x.name)+'</strong><p>'+esc(x.reason)+'</p><p class="source">Sahrmann, pp. '+esc(x.ref)+'</p></div>'+button('Abrir','trial:'+trials.findIndex(t=>t.key===x.key),'noprint')+'</div>').join('');
}
function differentialCard(d){
 const list=items=>items.length?'<ul>'+items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'<p class="muted">No documentado.</p>';
 const guess=(x,main=false)=>'<details class="report-group" data-extra="'+esc(active.id+'|diff|'+x.key)+'" '+(main?'open':'')+'><summary><span class="report-group-label">'+esc(x.name)+'</span><span class="pill neutral">'+(main?'Hipótesis actual':'Contrastar')+'</span></summary><h4>Relación con el síntoma</h4>'+list(x.support)+'<h4>Hallazgos observados</h4>'+list(x.signs)+'<h4>Discordancias</h4>'+list(x.contrary)+'<h4>Qué falta</h4>'+list(x.missing)+'<p class="note">'+esc(x.source)+'</p></details>';
 return '<section class="card report-section"><h2>Razonamiento diferencial lumbar</h2><p class="note">Las alternativas se derivan de los componentes registrados, no son probabilidades ni diagnósticos.</p>'+(d.main?guess(d.main,true):'<p class="muted">No hay una hipótesis principal suficientemente documentada.</p>')+(d.alternatives.length?'<h3>Alternativas a contrastar</h3>'+d.alternatives.map(x=>guess(x)).join(''):'')+(d.factors.length?'<h3>Factores biomecánicos a contrastar</h3>'+d.factors.map(f=>'<details class="report-group"><summary><span class="report-group-label">'+esc(f.name)+'</span></summary>'+list(f.entries)+'<p>'+esc(f.check)+'</p></details>').join(''):'')+(d.next.length?'<h3 style="margin-top:16px">Pruebas pendientes para contrastar</h3>'+suggestionRows(d.next):'<p class="note">'+esc(d.reviewReason||'No hay pruebas pendientes priorizadas; revisa el registro y las discordancias.')+'</p>')+'</section>';
}

function summaryPage(){
 const c=active,a=evaluate(c),gate=safety(c);
 let outcome=c.mode==='asymptomatic'&&gate==='clear'?'Registro descriptivo sin síntomas':a.label;
 let kind=gate==='clear'&&c.mode==='asymptomatic'?'insufficient':a.kind;
 let list=(arr)=>arr.length?'<ul>'+arr.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>':'<p class="muted">No documentado.</p>';
 let matrix=gate==='clear'?patternMatrix(c):[];
 // Optional evidence layer: no extra input is required and no source claim is hidden.
 const sourceReview=m=>{const x=m.source;if(!x)return '';
   return '<details class="optional-details"><summary>Contraste con criterios publicados · '+esc(x.status)+'</summary><p class="note">Sahrmann, ed. española pp. '+esc(x.ref)+(englishLumbarPatterns[x.key]?' · Ed. inglesa 2002, apéndice pp. '+esc(englishLumbarPatterns[x.key].appendix):'')+' · Harris-Hayes y Van Dillen (2009), apéndice A. Comparación de mínimos sintomáticos, no clasificación validada.</p><p>Familias con provocación verificada: F '+x.counts.F+' · E '+x.counts.E+' · R '+x.counts.R+' · FR '+x.counts.FR+' · ER '+x.counts.ER+'.</p><h4>Provocación y correcciones registradas</h4>'+list(x.support)+'<h4>Signos observados por separado</h4>'+list(x.signs)+'<h4>Qué falta</h4>'+list(x.missing)+'<h4>Límites / discordancias</h4>'+list(x.alerts)+'<p class="source"><a href="'+publication+'" target="_blank" rel="noopener">Consultar las reglas publicadas</a></p></details>';
 };

 let comparison=matrix.length?'<div class="card"><h2>'+(mod.region==='lumbar'?'Contraste de las cinco hipótesis':'Contraste de '+Object.keys(patterns).length+' hipótesis')+'</h2><p>La regla, su evidencia y lo que falta se muestran por separado. Los estados no son probabilidades.</p>'+matrix.map(m=>'<details '+(['Hipótesis provisional','Patrón orientativo','Hipótesis en contraste'].includes(m.status)?'open':'')+'><summary><span class="matrix-label">'+esc(m.name)+(m.group?' <small class="note">· '+esc(m.group)+'</small>':'')+'</span><span class="pill '+(m.status==='Hipótesis provisional'?'':m.against.length?'warn':'neutral')+'">'+esc(m.status)+'</span></summary><h3>Hallazgos a favor</h3>'+list(m.support)+'<h3>Discordancias y alternativas</h3>'+list(m.against)+'<h3>Pendiente de documentar</h3>'+list(m.missing)+(m.ref?'<p class="source">Sahrmann (2005), pp. '+esc(m.ref)+'</p>':'')+anatomyFor(Object.keys(patterns).find(k=>patterns[k]===m.name))+sourceReview(m)+'</details>').join('')+'</div>':'';
 const states={corroborated:'Corroborado provisional',orientative:'Indicio orientativo',observed:'Observado · falta contraste',unrecorded:'No documentado'};
 const componentCard=gate==='clear'&&c.mode==='symptomatic'&&a.components?.some(x=>x.state!=='unrecorded')?'<div class="card"><h2>Componentes y alternativas</h2><p>Un componente observado puede acompañar al patrón principal sin quedar confirmado. No es una puntuación de enfermedad.</p>'+a.components.filter(x=>x.state!=='unrecorded').map(x=>'<div class="record row between"><div><strong>'+esc(x.label)+'</strong><div class="note">'+x.types+' familias/tipos directos · '+x.observed+' documentados'+(x.proxy?' · indicio indirecto':'')+(x.discordant?' · respuesta discordante':'')+'</div></div><span class="pill '+(x.state==='corroborated'?'':'warn')+'">'+esc(states[x.state])+'</span></div>').join('')+(a.eligible?.length>1?'<p class="note">Varias hipótesis orientativas pueden coexistir. No se asigna automáticamente una única etiqueta.</p>'+list(a.eligible.map(k=>patterns[k])):'')+'</div>':'';
 const detailsLog=gate==='clear'&&Object.keys(c.results||{}).length?'<div class="card"><details><summary>Registro detallado de pruebas y modificaciones</summary>'+trials.filter(t=>c.results[t.key]).map(t=>{
  const r=c.results[t.key],ret=getRetests(r);
  const dist={same:'Sin cambio de zona',proximal:'Más proximal',distal:'Más distal',different:'Síntoma distinto',unknown:'No determinado'};
  const after={baseline:'Regresa a basal',persistent:'Persiste el cambio',gone:'Desaparece',unknown:'No determinado'};
  return '<div class="record"><div class="row between"><strong>'+esc(t.name)+(t.side?' · '+esc(t.side):'')+'</strong><span class="noprint">'+button('Abrir','trial:'+trials.indexOf(t))+'</span></div><p class="note">'+(r.status==='skip'?'Omitida':validTrial(t,r)?'Documentada':'Incompleta')+'</p>'+
   (r.status==='skip'?'':('<p>'+esc((r.obs||[]).map(d=>directions[d]||({N:'Sin alteración aparente',U:'No interpretable'}[d]||d)).join(' · '))+'</p><p>'+esc(symptoms[r.symptom]||'Respuesta no registrada')+(r.primaryPain!==undefined&&r.primaryPain!==''?' · '+esc(r.primaryPain)+'/10':'')+'</p>'+(r.distribution?'<p class="note">Distribución: '+esc(dist[r.distribution])+'</p>':'')+(r.after?'<p class="note">Tras terminar: '+esc(after[r.after])+'</p>':'')+list(ret.map(m=>m.dirs.map(d=>directions[d]||d).join(' + ')+': '+retests[m.outcome]+' · '+retestQualities[m.quality||'unknown']+(m.note?' · '+m.note:'')))))+
   (r.bookCues?.length?'<p class="note">Hallazgos del libro: '+esc((bookCueOptions(mod.region,t)?.items||[]).filter(x=>r.bookCues.includes(x.split('|')[0])).map(x=>x.split('|')[1]).join(' · '))+'</p>':'')+(r.notes?'<p class="note">'+esc(r.notes)+'</p>':'')+(r.photos?.length?'<div class="case-photo-grid">'+r.photos.filter(validPhoto).map((s,i)=>'<img src="'+esc(s)+'" alt="Foto de valoración '+(i+1)+'">').join('')+'</div>':'')+'</div>';
 }).join('')+'</details></div>':'';
 let cards=gate==='clear'?'<div class="grid">'+Object.entries(a.details).map(([d,e])=>'<div class="card"><div class="row between"><h3>'+esc(directions[d])+'</h3><span class="pill '+(e.supported?'':'neutral')+'">'+(e.supported?'Corroboración provisional':e.suggested?'Indicio orientativo':'Sin concordancia suficiente')+'</span></div><p>'+e.directDistinct+' familias/tipos con hallazgo directo / '+e.distinct+' documentados</p><details open><summary>Movimientos observados</summary>'+list(e.direct.map(x=>x.key))+'<strong>Indirectos o sin especificar</strong>'+list([...e.indirect,...e.unverified].map(x=>x.key))+'</details><details><summary>Síntoma habitual que aparece o aumenta con una sola dirección</summary>'+list(e.provoked)+'</details><details><summary>Mejora al corregir una sola dirección</summary>'+list(e.relieved)+'<strong>Mejoría no atribuible a la dirección</strong>'+list(e.qualifiedRelief)+'</details><details><summary>Relación con los síntomas y la anamnesis</summary>'+list([...e.association,...e.history,...e.historyAgainst])+'</details><details><summary>Retest: sin mejora o empeora</summary>'+list([...e.notRelieved,...e.adverse])+'</details><details><summary>Hallazgos combinados o por confirmar</summary>'+list([...e.mixed,...e.unclear])+'</details></div>').join('')+'</div>'+(Object.keys(a.combined).length?'<div class="card"><h3>Modificación de dos direcciones</h3><p>Una mejora con corrección conjunta no demuestra cuál de las dos direcciones explica la respuesta.</p>'+Object.entries(a.combined).map(([k,v])=>'<details><summary>'+esc(patterns[k])+'</summary>'+list(v)+'<strong>Mejora no comparable o no atribuible</strong>'+list(a.combinedQualified[k]||[])+'<strong>Sin mejora o empeoramiento conjunto</strong>'+list(a.combinedAgainst[k]||[])+'</details>').join('')+'</div>':''):'';

 const resultCard='<section class="card report-section '+(gate==='clear'?'dark':'')+'" id="report-interpretation"><h2>Interpretación de los resultados</h2><h3 class="report-outcome">'+esc(outcome)+'</h3><p>'+(kind==='candidate'?'Patrón compatible según las reglas experimentales. Requiere contraste profesional y revisión de diagnósticos alternativos.':kind==='suggestive'?'Orientación funcional, no confirmada. Puede faltar una provocación familiar bien documentada, una corrección comparable o un contraste de direcciones. Requiere contraste profesional.':kind==='ambiguous'?'No se fuerza una etiqueta única. Revisa hallazgos discordantes y pruebas pendientes.':c.mode==='asymptomatic'&&gate==='clear'?'Sin síntomas habituales no se asigna un síndrome doloroso.':'No se puede establecer una hipótesis funcional suficientemente documentada.')+'</p>'+(gate==='clear'&&a.reasons?.length?list(a.reasons):'')+'<small class="muted">'+(a.done??0)+'/'+trials.length+' pruebas realizadas · '+a.complete+' documentadas · '+esc(c.version)+' · reglas actuales '+VERSION+'</small></section>';
 const report=gate==='clear'?summarizeTests(trials,c.results):null;
 let differential=gate==='clear'&&mod.region==='lumbar'?lumbarDifferential(c,a):null;
 const guide=gate==='clear'&&isGuided(c)?guidedPlan(c,{evaluateResult:a}):null;
 if(differential&&guide)differential={...differential,next:guide.next,reviewReason:guide.review?guide.reason:''};
 const anatomy=gate==='clear'&&a.pattern?'<div class="card"><h3>Interpretación anatómica de la hipótesis</h3>'+anatomyFor(a.pattern)+'</div>':'';
 const reasoning=gate==='clear'?'<details class="card report-technical" data-extra="'+esc(c.id+'|report|reasoning')+'"><summary>Razonamiento del algoritmo</summary><p class="note">Hipótesis, direcciones observadas, correcciones comparables y alternativas. Estos recuentos agrupan familias de maniobras, no pruebas individuales.</p>'+componentCard+comparison+cards+'</details>':'';
 const log=gate==='clear'?'<details class="card report-technical" data-extra="'+esc(c.id+'|report|full')+'"><summary>Registro completo de la valoración</summary>'+detailsLog+allTestsCard()+'</details>':'';
 const notes='<div class="card"><h3>Interpretación personal y siguientes pasos</h3><textarea data-case="notes" placeholder="Hipótesis propia, factores contribuyentes, pruebas pendientes, derivación…">'+esc(c.notes)+'</textarea><div class="footer-actions noprint">'+button('Revisar seguridad','step:1')+(gate==='clear'?button('Volver a pruebas','step:2'):'')+button('Excel / CSV','csv:single')+button('Imprimir / PDF','print')+button('Guardar y salir','history','primary')+'</div></div>';
 // Safety has priority when the review is blocked, but no clinical results are displayed.
 if(gate!=='clear')return safetyBanner(gate)+reportAnamnesis(c)+resultCard+notes;
 return reportAnamnesis(c)+safetyBanner(gate)+reportPrimary(report)+reportRetests(report)+resultCard+(differential?differentialCard(differential):'')+anatomy+comparisonSummary(c)+reasoning+log+studyPanel(c)+notes;
}
function studyPanel(c){
 const prompt=studyPreview?studyPrompt(c):null;
 return '<section class="card noprint"><h2>Asistente de estudio</h2><p>Prepara una consulta para contrastar la hipótesis con las fuentes. No hay IA generativa conectada: el borrador se genera en este dispositivo.</p>'+button(studyPreview?'Ocultar consulta':'Preparar consulta para IA','study-preview')+(prompt?'<div class="banner warn">Solo comparte información ficticia o irreversiblemente anonimizada. El borrador omite códigos, fechas, notas, fotos e identificadores, pero una combinación de hallazgos puede seguir siendo identificable. No se envía nada automáticamente.</div><label>Consulta didáctica revisable</label><textarea rows="12" readonly aria-label="Consulta didáctica">'+esc(prompt)+'</textarea>'+button('Descargar borrador local','study-download'):'')+'<details data-extra="'+esc(c.id+'|bibliography')+'"><summary>Fuentes de la futura biblioteca</summary>'+bibliography.map(x=>'<div class="record"><strong>'+esc(x.title)+'</strong><p>'+esc(x.role)+'</p><small>'+esc(x.status)+'</small></div>').join('')+'</details></section>';
}
function historyPage(){return title('REGISTROS','Historial','Busca un expediente o consulta las valoraciones de este dispositivo.',button('+ Nueva valoración','patient-new','primary'))+patientsPanel()+'<details class="card" data-extra="all-history"><summary>Todas las valoraciones · '+records.length+'</summary>'+listCards(records)+'</details>'+(records.length?'<details class="card" data-extra="manage-history"><summary>Gestión de registros</summary>'+records.map(c=>'<div class="record row between"><span>'+esc(caseLabel(c))+' · '+esc(c.date)+'</span>'+button('Eliminar','delete:'+c.id,'danger')+'</div>').join('')+'</details>':'');}

let protocolRegion='lumbar';
function editionCard(m){
 const en=editionSection(m.region);
 return '<div class="card"><h2>Edición original inglesa · 2002</h2><p>'+esc(englishEdition.author)+' · <em>'+esc(englishEdition.title)+'</em> · '+esc(englishEdition.edition)+'.</p><p>Capítulo '+en.chapter+' (pp. '+esc(en.pages)+') · Apéndice pp. '+esc(en.appendix)+' · Examen del cap. 6, pp. '+esc(en.exam)+'. Páginas impresas verificadas en el índice del ejemplar aportado.</p>'+(m.region==='lumbar'?'<div class="grid">'+Object.entries(englishLumbarPatterns).map(([k,x])=>'<div class="banner"><strong>'+esc(m.patterns[k])+'</strong><p class="note">Texto desde p. '+esc(x.mainStart)+' · Caso(s) desde p. '+esc(x.caseStart)+' · Apéndice pp. '+esc(x.appendix)+' · páginas del archivo PDF '+esc(x.pdf)+'</p></div>').join('')+'</div>':'')+'<p class="note">Las páginas de cada maniobra de esta versión siguen referidas a la edición española de 2005. No se ha supuesto una equivalencia fija entre las ediciones.</p></div>';
}
function protocolPage(){
 const m=modules[protocolRegion]||modules.lumbar;
 return title('DOCUMENTACIÓN','Protocolos por región','Adaptación experimental; consulta el libro y las páginas de referencia.')+
 '<div class="choices protocol-tabs">'+Object.values(modules).map(q=>'<button class="choice '+(q.region===m.region?'selected':'')+'" data-act="protocolregion:'+q.region+'">'+esc(q.name)+'</button>').join('')+'</div>'+
 '<div class="card"><h2>'+esc(m.name)+'</h2><p>'+esc(m.description)+' · '+esc(m.refs)+'</p><div class="grid">'+Object.entries(m.patterns).map(([k,v])=>'<div class="banner"><strong>'+esc(v)+'</strong>'+(m.patternSpecs?.[k]?'<p class="note">pp. '+esc(m.patternSpecs[k].ref)+'</p>':'')+'</div>').join('')+'</div><p>Se separa movimiento observado, síntoma habitual y respuesta al retest; no se reproduce el formulario editorial.</p></div>'+
 '<div class="card"><h2>Reglas experimentales (no reproducen un criterio validado)</h2><ul><li>Seguridad incompleta, duda o alerta positiva: se bloquea la exploración.</li><li>Dos tipos o familias independientes con hallazgo directo y alivio tras corrección comparable sustentan una orientación. En lumbar, una hipótesis provisional exige además contraste parcial con mínimos sintomáticos publicados y una corrección comparable en un movimiento pertinente. Un único hallazgo o síntoma aislado no confirma un patrón.</li><li>Un componente observado repetidamente que aún no está corroborado se muestra como pendiente, aunque exista una hipótesis principal.</li><li>Las correcciones conjuntas no identifican un componente causal por sí solas. Las discordancias no se ocultan y no se fuerzan etiquetas.</li><li>Los indicios de movilidad accesoria y la restricción de amplitud se mantienen como hipótesis indirectas. No se miden deslizamientos articulares ni se enseñan técnicas manuales.</li><li>Las familias evitan contar varias variantes del mismo movimiento como evidencia independiente. Cadera y hombro se registran por lado. Los hallazgos escapulares y humerales pueden coexistir.</li><li>Distribución sintomática y persistencia se registran, pero no se incorporan a una puntuación no validada.</li><li>En personas sin síntomas, solo se registra descripción de hallazgos.</li></ul><div class="banner warn">Los umbrales de agrupación proceden de una adaptación informática propia, no de una puntuación publicada por Sahrmann. Consulta la revisión de fidelidad en el repositorio. No son criterios validados ni probabilidades clínicas. No sustituye una valoración sanitaria.</div></div>'+
 catalogPanel()+
 '<div class="card"><h2>Maniobras incluidas</h2>'+m.tests.filter(t=>!t.legacy).map(t=>'<details data-protocol-test="'+esc(m.region+'|'+t.id)+'"><summary>'+esc(t.group)+' · '+esc(t.name)+'</summary><div class="row wrap noprint">Protocolo '+info(t,'primary',[],m)+' · Modificación general '+info(t,'mod',[],m)+'</div><div class="row wrap noprint media-direction-list">'+t.dirs.map(d=>'<span class="row">'+esc(m.directions[d])+info(t,'mod',[d],m)+'</span>').join('')+'</div><p>'+esc(t.description)+'</p><p>'+esc(t.observe)+'</p><span class="source">Referencia: '+esc(t.ref)+'</span>'+(m.region==='lumbar'&&lumbarSource[t.id]?'<details class="optional-details"><summary>Fidelidad de la maniobra</summary><p>'+esc(lumbarSource[t.id].note)+'</p><p class="source">Sahrmann, pp. '+esc(lumbarSource[t.id].pages)+'</p></details>':'')+'</details>').join('')+'</div>'+
 editionCard(m)+'<div class="card"><h2>Referencias</h2><p class="source">Sahrmann, S. (2005). <i>Diagnóstico y tratamiento de las alteraciones del movimiento</i>. Paidotribo. Cap. 3, 4 y 5 y cap. 6. Ed. original 2002. Consultar el ejemplar proporcionado, no redistribuido.</p><p class="source"><a href="https://doi.org/10.1016/j.bjpt.2017.08.001" target="_blank" rel="noopener">Sahrmann, Azevedo &amp; Van Dillen (2017), marco MSI.</a></p><p class="source">Seguridad: <a href="https://www.nice.org.uk/guidance/ng59/chapter/recommendations" target="_blank" rel="noopener">NICE NG59</a> · <a href="https://www.nhs.uk/symptoms/hip-pain/" target="_blank" rel="noopener">NHS cadera</a> · <a href="https://www.nhs.uk/symptoms/shoulder-pain/" target="_blank" rel="noopener">NHS hombro</a> · <a href="https://www.nhs.uk/conditions/heart-attack/" target="_blank" rel="noopener">NHS urgencia cardiaca</a>. Cribado abreviado, no exhaustivo.</p><p class="source"><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC2752279/" target="_blank" rel="noopener">Harris-Hayes y Van Dillen (2009), apéndice A</a>. Auditoría externa lumbar: Maluf et al. (2000), tabla 2; Van Dillen et al. (2005), tabla 5; Harris-Hayes et al. (2005), tabla 2; Spoto &amp; Dixon (2015), tabla 1.</p></div>';
}
function settingsPage(){return title('DISPOSITIVO','Datos y privacidad','Los registros clínicos se almacenan en IndexedDB local. Google Sheets solo aporta el directorio de códigos.')+'<div class="card"><h2>Copias de seguridad</h2><p>Exporta regularmente y guarda el archivo en un lugar privado. El JSON constituye la copia recuperable e incluye fotos. El CSV sirve para analizar datos estructurados en Excel: excluye fotos y texto libre y no permite restaurar valoraciones. Ambos archivos no están cifrados. No subas valoraciones a GitHub ni a una nube sin la protección adecuada.</p><div class="row wrap">'+button('Exportar JSON (copia completa)','export','primary')+button('Exportar Excel / CSV','csv:all')+button('Exportar registro de pacientes','patient-csv')+button('Importar JSON','import')+button('Solicitar almacenamiento persistente','persist')+'</div><input id="importfile" type="file" accept=".json,application/json" hidden></div><div class="card"><h2>Instalación</h2><p>En Android abre la PWA desde Chrome y utiliza el menú «Instalar aplicación» o «Añadir a pantalla de inicio». Requiere HTTPS o localhost. Tras la primera carga completa puede funcionar sin conexión.</p><p>Para datos reales, utiliza un dispositivo protegido, un código pseudónimo y copias seguras. La conexión a Google solo autoriza la lectura del directorio; no protege el contenido de IndexedDB. Esta versión no tiene autenticación clínica, cifrado de la base ni sincronización de valoraciones; úsala con datos ficticios hasta revisar privacidad.</p></div>'}
function render(){
 let page=location.hash.slice(1)||'home';if(!['home','new','case','history','protocol','settings'].includes(page))page='home';selectModule(active);if(page!=='new')pendingPatient='';
 $('#nav').innerHTML=[['home','Inicio'],['new','Nueva'],['history','Historial'],['protocol','Protocolo'],['settings','Datos']].map(([k,n])=>'<a class="navitem '+((page===k||page==='case'&&k==='new')?'active':'')+'" '+(k==='new'?'href="#new"':'href="#'+k+'"')+'>'+ic(k)+'<span>'+n+'</span></a>').join('');
 $('#crumb').textContent=page==='case'&&active?'Valoración / '+caseRegion(active):{new:'MSI Lab / Nueva',case:'MSI Lab / Nueva',home:'MSI Lab / Inicio',history:'MSI Lab / Historial',protocol:'MSI Lab / Protocolo',settings:'MSI Lab / Datos'}[page];
 const expanded=Array.from(document.querySelectorAll('details[data-protocol-test][open]'),el=>el.dataset.protocolTest);
 const openExtras=Array.from(document.querySelectorAll('details[data-extra][open]'),el=>el.dataset.extra);
 $('#app').innerHTML=(loadError?'<div class="banner bad">No se pudo acceder al almacenamiento local. No utilices datos reales; exporta antes de cerrar.</div>':'')+({home,new:newPage,case:casePage,history:historyPage,protocol:protocolPage,settings:settingsPage}[page]());
 for(const el of document.querySelectorAll('details[data-protocol-test]'))if(expanded.includes(el.dataset.protocolTest))el.open=true;
 for(const el of document.querySelectorAll('details[data-extra]'))if(openExtras.includes(el.dataset.extra))el.open=true;
}
function downloadText(content,filename,type){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function download(){let blob=new Blob([JSON.stringify({schema:1,version:VERSION,records},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='msilab-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function validateImport(data){
 if(!data||data.schema!==1||!Array.isArray(data.records)||data.records.length>1000)return false;
 return data.records.every(c=>{
  if(!c||typeof c.id!=='string'||!/^[a-zA-Z0-9-]{1,80}$/.test(c.id)||typeof c.code!=='string'||typeof c.date!=='string'||!['symptomatic','asymptomatic'].includes(c.mode)||!c.flags||typeof c.flags!=='object'||Array.isArray(c.flags)||typeof c.authorized!=='boolean'||(c.region!==undefined&&!Object.hasOwn(modules,c.region))||!c.results||typeof c.results!=='object'||Array.isArray(c.results))return false;
  const m=moduleFor(c);
  if(c.examMode!==undefined&&!Object.hasOwn(examModes,c.examMode))return false;
  if(c.directoryCode!==undefined&&typeof c.directoryCode!=='boolean')return false;
  if(!validComparisons(c,m)||!validPhotos(c))return false;
  if(m.region!=='lumbar'&& !['','D','I'].includes(c.side))return false;
  if(Object.keys(c.results).length&&m.region!=='lumbar'&&!['D','I'].includes(c.side))return false;
  if(Object.entries(c.flags).some(([k,v])=>!m.flags.some(f=>f.id===k)||!['no','yes','unknown',''].includes(v)))return false;
  if(c.history!==undefined&&(!c.history||typeof c.history!=='object'||Array.isArray(c.history)||Object.entries(c.history).some(([k,v])=>!m.historyItems.some(([id])=>id===k)||(v!==''&&!Object.hasOwn(historyResponses,v)))))return false;
  return Object.entries(c.results).every(([key,r])=>{
   const t=m.trials.find(t=>t.key===key);
   if(!t||!r||typeof r!=='object'||!validCues(m.region,t,r.bookCues)||!Array.isArray(r.obs)||!Array.isArray(r.correct)||typeof r.notes!=='string'||!r.obs.every(d=>['N','U',...t.dirs].includes(d))||!r.correct.every(d=>t.dirs.includes(d))||(!['','done','skip'].includes(r.status))||(r.symptom&&!Object.hasOwn(symptoms,r.symptom))||(!r.obsBasis?false:!Object.hasOwn(lumbarObservationBases,r.obsBasis)))return false;
   if(Object.hasOwn(r,'retestRecords')&&(!Array.isArray(r.retestRecords)||r.retestRecords.length>7||!r.retestRecords.every(a=>a&&Array.isArray(a.dirs)&&a.dirs.every(d=>t.dirs.includes(d))&&Object.hasOwn(retests,a.outcome)&&(!Object.hasOwn(a,'quality')||Object.hasOwn(retestQualities,a.quality)))))return false;
   return true; // allow incomplete drafts; the engine independently validates before scoring
  });
 });
}
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-act]');if(!el)return;e.preventDefault();
 const [act,x,y]=el.dataset.act.split(':');
 if(handleMediaAction(act,x,render,toast))return;
 if(act.startsWith('drive-')){
  if(drive.busy)return;
  if(act==='drive-config-save'){
   try{
    const c=saveConfig({url:$('#drive-url').value,client:$('#drive-client').value,project:$('#drive-project').value,key:$('#drive-key').value});
    disconnectDrive();drive.config=c;render();toast('Configuración guardada en este navegador.');
   }catch(err){toast(err.message||'No se pudo guardar la configuración.')}
   return;
  }
  if(act==='drive-disconnect'){disconnectDrive();render();return}
  if(!drive.config)return;
  if(act==='drive-prepare'){
   drive.busy=true;drive.error='';render();
   try{await prepareGoogle();drive.ready=true;drive.busy=false;render()}catch(err){driveFailure(err.message)}
   return;
  }
  if(act==='drive-connect'){
   disconnectDrive();const epoch=drive.epoch;drive.busy=true;render();
   try{requestGoogleToken(drive.config,(token,expires)=>{
    if(epoch!==drive.epoch)return;
    drive.token=token;drive.expires=Date.now()+expires*1000;drive.timer=setTimeout(()=>{disconnectDrive();drive.error='Sesión de Google caducada.';render()},Math.min(expires*1000,2147483647));drive.timer.unref?.();
    drive.busy=false;render();
   },msg=>{if(epoch===drive.epoch)driveFailure(msg)})}catch(err){driveFailure(err.message)}return;
  }
  if(act==='drive-load'){await loadDriveDirectory();return}
  if(act==='drive-pick'){
   if(!driveAlive()){disconnectDrive();render();return}
   const epoch=drive.epoch;drive.busy=true;drive.error='';render();
   try{selectGoogleFile(drive.config,drive.token,()=>{if(epoch===drive.epoch)loadDriveDirectory()},()=>{if(epoch===drive.epoch){drive.busy=false;render()}},msg=>{if(epoch===drive.epoch)driveFailure(msg)})}
   catch(err){driveFailure(err.message||'No se pudo abrir el selector de Drive.')}return;
  }
  return;
 }
 if(act==='patient-open'){
  let code;try{code=decodeURIComponent(x||'')}catch{return}
  if(!knownPatient(code))return;selectedPatient=code;render();return;
 }
 if(act==='patient-clear'){selectedPatient='';patientQuery='';render();return}
 if(act==='patient-back'){pendingPatient='';go('home');return}
 if(act==='patient-new'){
  let code='';try{code=decodeURIComponent(x||'')}catch{return}
  if(code&&!knownPatient(code))return;
  if(code&&remoteCodes().includes(code)&&!confirm('¿Confirmas que el ID seleccionado corresponde a la persona que vas a valorar?'))return;
  pendingPatient=code||newPatientCode(records,remoteCodes());go('new');return;
 }
 if(act==='patient-csv'){
  if(!patientIndex(records).length){toast('No hay expedientes con código.');return}
  if(!confirm('El fichero contiene códigos y fechas de valoraciones. Es una copia privada sin cifrar. ¿Exportar?'))return;
  downloadText(patientIndexCsv(records),'msilab-pacientes.csv','text/csv;charset=utf-8');return;
 }
 if(act==='study-preview'){
  if(!active||safety(active)!=='clear'||step!==3)return;
  studyPreview=!studyPreview;render();return;
 }
 if(act==='study-download'){
  if(!active||!studyPreview||safety(active)!=='clear'||step!==3)return;
  const prompt=studyPrompt(active);
  if(!prompt||!confirm('Guarda este borrador solo para estudio local. No compartas datos personales ni clínicos identificables. ¿Continuar?'))return;
  downloadText(prompt,'consulta-didactica-msilab.txt','text/plain;charset=utf-8');return;
 }
 if(act==='exam-mode'){
  if(!active||mod.region!=='lumbar'||safety(active)!=='clear'||!Object.hasOwn(examModes,x)||step!==2)return;
  if((draftMod.dirs.length||draftMod.outcome||draftMod.quality||draftMod.note||draftMod.pain)&&!confirm('Hay una modificación sin guardar. ¿Descartar el borrador?'))return;
  resetDraft();setCase('examMode',x);render();return;
 }
 if(act==='guided-next'){
  if(!active||safety(active)!=='clear'||!isGuided(active)||step!==2)return;
  const plan=guidedPlan(active,{currentKey:trials[trialIndex].key});if(plan.review||!plan.next.length)return;
  if((draftMod.dirs.length||draftMod.outcome||draftMod.quality||draftMod.note||draftMod.pain)&&!confirm('Hay una modificación sin guardar. ¿Descartar el borrador?'))return;
  trialIndex=trials.findIndex(t=>t.key===plan.next[0].key);resetDraft();render();window.scrollTo(0,0);return;
 }
 if(act==='create')return create(x);if(act==='protocolregion'&&Object.hasOwn(modules,x)){protocolRegion=x;render();return}if(act==='open')return openCase(x);
 if(['home','new','history','protocol','settings'].includes(act)){if(act==='history'&&location.hash==='#case'&&active){selectedPatient=patientCode(active);patientQuery='';}pendingPatient='';return go(act);}
 if(act==='step'){if(step===2&&Number(x)!==2&&(draftMod.dirs.length||draftMod.outcome||draftMod.quality||draftMod.note||draftMod.pain)){if(!confirm('Hay una modificación sin guardar. ¿Descartar el borrador?'))return;resetDraft()}const previous=step;step=Number(x);if(step===2&&safety(active)!=='clear')step=1;else if(step===2&&previous!==2&&isGuided(active)&&!Object.values(active.results||{}).some(r=>r.status)){const p=guidedPlan(active);if(p.next.length)trialIndex=trials.findIndex(t=>t.key===p.next[0].key);}render();window.scrollTo(0,0);return}
 if(act==='side'){if(!active||mod.region==='lumbar'||!['D','I'].includes(x)||active.side===x)return;if(Object.keys(active.results).length){toast('Crea una nueva valoración para explorar el otro lado.');return}active.side=x;active.authorized=false;active.flags={};save();render();return}
 if(act==='mode'){if(active.mode!==x&&Object.keys(active.results).length&&!confirm('Cambiar el contexto puede modificar la interpretación de hallazgos ya registrados. ¿Continuar?'))return;setCase('mode',x);resetDraft();render();return}
 if(act==='flag'){if(!active||!flags.some(f=>f.id===x)||!['no','yes','unknown'].includes(y))return;active.flags[x]=y;save();render();return}
 if(act==='trial'){if(!active||safety(active)!=='clear'||!trials[Number(x)])return;if((draftMod.dirs.length||draftMod.outcome||draftMod.quality||draftMod.note||draftMod.pain)&&!confirm('Hay una modificación sin guardar. ¿Descartar el borrador y cambiar de prueba?'))return;trialIndex=Number(x);step=2;resetDraft();render();window.scrollTo(0,0);return}
 if(act==='bookcue'){if(!active||step!==2||safety(active)!=='clear')return;const t=trials[trialIndex],r=resultFor(t);if(r.status!=='done'||!validCues(mod.region,t,[x]))return;const v=r.bookCues||[];patchTrial({bookCues:v.includes(x)?v.filter(k=>k!==x):[...v,x]});return}
 if(act==='contrast'){
  if(!active||safety(active)!=='clear'||step!==2)return;const t=trials[trialIndex];
  if(!canCompare(mod.region,t)||!Object.hasOwn(comparisonKinds(t),x)||!Object.hasOwn(contrasts,y))return;
  const group=active.comparisons?.[t.id]||{},r=group[x]||{};
  active.comparisons={...active.comparisons,[t.id]:{...group,[x]:{...r,contrast:r.contrast===y?'':y}}};save();render();return;
 }
 if(act==='removephoto'){
  if(!active||step!==2||safety(active)!=='clear')return;
  const t=trials[trialIndex],r=resultFor(t);
  if(!r.photos?.[Number(x)]||!confirm('¿Quitar esta foto de la valoración local?'))return;
  patchTrial({photos:r.photos.filter((_,i)=>i!==Number(x))});return;
 }
 if(act==='pause'){active.paused=true;active.authorized=false;active.flags.other='unknown';save();step=1;resetDraft();render();return}
 if(act==='resume'){active.paused=false;active.authorized=false;active.flags={};save();step=1;render();return}
 if(act==='draft'){if(x==='dirs')draftMod.dirs=draftMod.dirs.includes(y)?draftMod.dirs.filter(d=>d!==y):[...draftMod.dirs,y];else if(x==='quality'&&Object.hasOwn(retestQualities,y))draftMod.quality=y;else if(x==='outcome')draftMod.outcome=y;render();return}
 if(act==='clearmod'){resetDraft();render();return}
 if(act==='addmod'){
  const t=trials[trialIndex],r=resultFor(t);
  if(safety(active)!=='clear'||active.mode!=='symptomatic'||!symptomHasRetest(r)||!draftMod.dirs.length||!draftMod.outcome||!draftMod.dirs.every(d=>r.obs.includes(d)&&t.dirs.includes(d))){toast('Selecciona dirección modificada y respuesta.');return}
  if(draftMod.pain!==''&&(!Number.isInteger(Number(draftMod.pain))||Number(draftMod.pain)<0||Number(draftMod.pain)>10)){toast('La intensidad debe ser un entero de 0 a 10.');return}
  const mods=getRetests(r),key=[...draftMod.dirs].sort().join('|'),idx=mods.findIndex(m=>[...m.dirs].sort().join('|')===key);
  if(idx>=0&&!confirm('Ya existe una modificación con esas direcciones. ¿Actualizar ese registro?'))return;
  const entry={dirs:[...draftMod.dirs],outcome:draftMod.outcome,quality:draftMod.quality||'unknown',note:draftMod.note,pain:draftMod.pain};
  if(idx<0&&mods.length>=7){toast('Máximo de siete modificaciones por prueba; revisa las existentes.');return}
  const next=idx<0?[...mods,entry]:mods.map((m,i)=>i===idx?entry:m);resetDraft();patchTrial({retestRecords:next,correct:[],retest:'skip'});return;
 }
 if(act==='removemod'){if(!confirm('¿Quitar esta modificación del registro?'))return;let r=resultFor(trials[trialIndex]);patchTrial({retestRecords:getRetests(r).filter((_,i)=>i!==Number(x)),correct:[],retest:'skip'});return}
 if(act==='test'){
  if(!active||safety(active)!=='clear')return;
  let r=resultFor(trials[trialIndex]),p={};
  if(['obs','symptom','status'].includes(x)&&getRetests(r).length&&((x==='obs')||(x==='symptom'&&r.symptom!==y)||(x==='status'&&r.status!==y))){if(!confirm('Este cambio invalida los retests guardados de esta prueba. ¿Continuar?'))return;p.retestRecords=[];resetDraft()}
  if(x==='obs'){let obs=r.obs.includes(y)?r.obs.filter(d=>d!==y):['N','U'].includes(y)?[y]:[...r.obs.filter(d=>!['N','U'].includes(d)),y];p={...p,obs,obsBasis:'',correct:[],retest:'skip',retestRecords:[]};resetDraft()}
  else if(x==='symptom'){if(r.symptom!==y){p={...p,symptom:y,symptomPresent:false,correct:[],retest:'skip',retestRecords:[]};resetDraft()}else return}
  else if(x==='status'){if(r.status===y)return;p=y==='skip'?{...p,status:y,obs:[],obsBasis:'',symptom:'',symptomPresent:false,correct:[],retest:'skip',retestRecords:[],bookCues:[]}:{...p,status:y};resetDraft()}
  else if(x==='obsBasis'&&Object.hasOwn(observationBases,y)){p={obsBasis:y}}
  else if(['timing','distribution','after'].includes(x)){p={[x]:y}}
  return patchTrial(p);
 }
 if(act==='print'){const opened=Array.from(document.querySelectorAll('details.report-group[data-report-print]:not([open])'));for(const d of opened)d.open=true;try{return window.print()}finally{for(const d of opened)d.open=false}}
 if(act==='delete'&&confirm('¿Eliminar esta valoración local? No se podrá recuperar salvo desde una copia.')){records=records.filter(c=>c.id!==x);await save();render();toast('Registro eliminado');return}
 if(act==='export')return download();
 if(act==='csv'){
   const selected=x==='single'&&active?[active]:records;
   if(!selected.length){toast('No hay valoraciones para exportar.');return}
   if(!confirm('El CSV contiene datos de valoración y códigos registrados, sin fotos ni notas. No está cifrado. ¿Guardar una copia local?'))return;
   const blob=new Blob([exportClinicalCsv(selected)],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
   a.href=url;a.download='msilab-valoraciones-'+new Date().toISOString().slice(0,10)+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);return;
 }
 if(act==='import')return $('#importfile').click();
 if(act==='persist'){try{toast(await navigator.storage.persist()?'Almacenamiento persistente concedido.':'El navegador no ha concedido persistencia. Conserva copias.')}catch{toast('No disponible en este navegador')}}
});
document.addEventListener('input',e=>{const el=e.target;if(el.hasAttribute('data-patient-search')){patientQuery=el.value;selectedPatient='';$('#patient-results').innerHTML=patientsResults();return;}if(el.dataset.contrastField&&active&&step===2&&safety(active)==='clear'){const t=trials[trialIndex],k=el.dataset.contrastKind,f=el.dataset.contrastField,v=el.value;if(!canCompare(mod.region,t)||!Object.hasOwn(comparisonKinds(t),k)||!['D','I','note'].includes(f)||(f==='note'?v.length>1000:!canMeasure(t)||!validDegrees(v)))return;const group=active.comparisons?.[t.id]||{},r={...group[k],[f]:v};active.comparisons={...active.comparisons,[t.id]:{...group,[k]:r}};const diff=document.querySelector('[data-difference="'+k+'"]');if(diff)diff.textContent=r.D!==undefined&&r.D!==''&&r.I!==undefined&&r.I!==''?'D − I: '+Math.round((Number(r.D)-Number(r.I))*10)/10+'°':'Mide grados solo si procede y con la misma técnica.';save();return}if(el.dataset.draftField){draftMod[el.dataset.draftField]=el.value;return}if(el.dataset.trialField&&active){let t=trials[trialIndex],v=el.value;if(v!==''&&(!Number.isInteger(Number(v))||Number(v)<0||Number(v)>10))return;active.results[t.key]={...resultFor(t),[el.dataset.trialField]:v};save();return}if(el.dataset.case&&active){setCase(el.dataset.case,el.value)}if(el.hasAttribute('data-trial-notes')&&active){const t=trials[trialIndex];active.results[t.key]={...resultFor(t),notes:el.value};save()}});
document.addEventListener('change',async e=>{const el=e.target;if(el.dataset?.casePhoto&&el.files?.[0]){const c=active,key=el.dataset.casePhoto;if(!c||step!==2||safety(c)!=='clear'||trials[trialIndex].key!==key)return;const file=el.files[0];el.value='';try{const src=await encodePhoto(file);if(!records.includes(c)||safety(c)!=='clear')return;const t=moduleFor(c).trials.find(x=>x.key===key);if(!t)return;const r=c.results[key]||{status:'',obs:[],symptom:'',correct:[],retest:'skip',notes:''};if((r.photos||[]).length>=MAX_PER_TRIAL||allPhotos(c)>=MAX_PHOTOS){toast('Límite de fotografías alcanzado.');return}c.results[key]={...r,photos:[...(r.photos||[]),src]};await save();if(active===c&&step===2&&trials[trialIndex]?.key===key)render();toast('Foto añadida al registro local.')}catch(err){toast(err.message||'No se pudo abrir la imagen.')}return}if(el.dataset?.history&&active&&historyItems.some(([k])=>k===el.dataset.history)&&(el.value===''||Object.hasOwn(historyResponses,el.value))){active.history={...(active.history||{}),[el.dataset.history]:el.value};save();return}if(el.hasAttribute('data-symptom-present')&&active){let r=resultFor(trials[trialIndex]);if(!el.checked&&getRetests(r).length){if(!confirm('Este cambio deja sin validez las modificaciones registradas. ¿Eliminarlas?')){render();return}patchTrial({symptomPresent:false,retestRecords:[],correct:[],retest:'skip'});return}patchTrial({symptomPresent:el.checked});return}if(el.hasAttribute('data-authorized')){setCase('authorized',el.checked);render()}if(el.id==='importfile'&&el.files[0]){try{const data=JSON.parse(await el.files[0].text());if(!validateImport(data))throw Error('Formato inválido');if(confirm('¿Añadir los registros de la copia? Los IDs existentes se conservarán sin cambios.')){let known=new Set(records.map(c=>c.id));for(let c of data.records)if(!known.has(c.id)){records.push(c);known.add(c.id)}await save();render();toast('Copia importada')}}catch{toast('Archivo no válido o incompatible')}}});
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0)});
try{db=await dbp;records=await read()}catch(e){loadError=true;console.error(e)}
render();
setupMedia();
loadMedia(render);
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(console.warn);

function closeInfo(except=null){document.querySelectorAll('.info-wrap[data-open="true"]').forEach(w=>{if(w!==except){w.dataset.open='false';w.querySelector('[data-info]').setAttribute('aria-expanded','false')}})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-info]');if(b){const w=b.closest('.info-wrap'),open=w.dataset.open!=='true';closeInfo(w);w.dataset.open=String(open);b.setAttribute('aria-expanded',String(open));if(!open)b.blur();return}if(!e.target.closest('.info-wrap'))closeInfo()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeInfo();if(document.activeElement?.matches('[data-info]'))document.activeElement.blur()}});

function positionInfo(w){
 if(!w||!window.matchMedia('(hover: hover) and (pointer: fine)').matches||window.innerWidth<=630)return;
 const b=w.querySelector('[data-info]'),pop=w.querySelector('.info-pop');if(!b||!pop)return;
 const r=b.getBoundingClientRect(),width=Math.min(390,window.innerWidth-24),left=Math.min(Math.max(12,r.right-width),window.innerWidth-width-12);
 const availableDown=window.innerHeight-r.bottom-12,availableUp=r.top-12;
 pop.style.position='fixed';pop.style.width=width+'px';pop.style.left=left+'px';pop.style.right='auto';
 if(availableDown<300&&availableUp>availableDown){pop.style.top='auto';pop.style.bottom=(window.innerHeight-r.top)+'px';pop.style.maxHeight=Math.min(570,availableUp)+'px'}
 else{pop.style.top=r.bottom+'px';pop.style.bottom='auto';pop.style.maxHeight=Math.min(570,Math.max(100,availableDown))+'px'}
}
document.addEventListener('pointerover',e=>{const w=e.target.closest('.info-wrap');if(w)positionInfo(w)});
document.addEventListener('focusin',e=>{const w=e.target.closest('.info-wrap');if(w)positionInfo(w)});
