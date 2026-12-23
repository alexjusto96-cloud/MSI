/* Adaptación original; no es una transcripción ni un algoritmo MSI validado. */
export const VERSION='0.1.0';
export const directions={F:'Flexión',E:'Extensión',R:'Rotación / componente asimétrico'};
export const patterns={F:'Flexión lumbar',E:'Extensión lumbar',R:'Rotación lumbar',FR:'Rotación–flexión lumbar',ER:'Rotación–extensión lumbar'};
export const flags=[
{id:'ces',label:'Alteración nueva del control vesical o intestinal, o de la sensibilidad perineal / en silla de montar',urgency:'emergency'},
{id:'neu',label:'Déficit neurológico nuevo importante o progresivo (p. ej., pérdida de fuerza)',urgency:'emergency'},
{id:'trauma',label:'Traumatismo relevante o sospecha de fractura',urgency:'review'},
{id:'system',label:'Sospecha de infección, malignidad o enfermedad sistémica/inflamatoria',urgency:'review'},
{id:'other',label:'Otros síntomas preocupantes, contraindicación o dudas sobre la seguridad de la exploración',urgency:'review'}
];
const test=(id,group,name,description,observe,dirs,ref,side=false)=>({id,group,name,description,observe,dirs,ref,side});
export const tests=[
test('forward','Bipedestación','Inclinación del tronco','Registrar una inclinación anterior tolerada, sin forzar el final de recorrido.','Observar la contribución relativa de la zona lumbar y la cadera, así como posibles asimetrías.',['F','R'],'118, 124; cap. 6'),
test('return','Bipedestación','Retorno a posición erguida','Registrar el retorno desde una inclinación tolerada.','Observar el inicio de la extensión lumbar frente a la extensión de cadera y posibles asimetrías.',['E','R'],'120, 126; cap. 6'),
test('sidebend','Bipedestación','Inclinación lateral','Registrar cada lado por separado en un recorrido tolerado.','Observar asimetría y reproducción de síntomas familiares; no inferir automáticamente la dirección patológica.',['R'],'122, 126; cap. 6',true),
test('sitting','Sedestación','Alineación y posición lumbar','Comparar, cuando proceda, la postura habitual y una postura modificada tolerada.','Registrar flexión, extensión o asimetría y cambios de síntomas.',['F','E','R'],'118, 120, 124, 126; cap. 6'),
test('knee','Sedestación','Extensión de rodilla','Valorar el movimiento de una pierna en sedestación.','Registrar si el movimiento de la pierna se acompaña de flexión o rotación lumbopélvica.',['F','R'],'118, 124, 328; cap. 6',true),
test('supine','Decúbito supino','Flexión de cadera','Registrar la flexión de cadera con rodilla flexionada, en un recorrido tolerado.','Observar aparición de flexión lumbar o rotación pélvica durante el movimiento.',['F','R'],'118, 122, 124; cap. 6',true),
test('fallout','Decúbito supino','Apertura de cadera con rodilla flexionada','Valorar abducción y rotación externa de cadera partiendo de flexión.','Observar cuándo aparece la rotación lumbopélvica en relación con el movimiento de la cadera.',['R'],'122, 124, 126; cap. 6',true),
test('sidehip','Decúbito lateral','Rotación externa de cadera','Registrar el movimiento en decúbito lateral si es tolerado.','Observar rotación de la pelvis acompañando a la cadera.',['R'],'122, 124, 126; cap. 6',true),
test('proneknee','Decúbito prono','Flexión de rodilla','Registrar una flexión de rodilla tolerada.','Observar extensión o rotación lumbopélvica durante el movimiento.',['E','R'],'126, 316; cap. 6',true),
test('pronehip','Decúbito prono','Extensión de cadera','Registrar el movimiento de la cadera con rodilla extendida, sin forzar.','Observar si la extensión de cadera se acompaña de extensión o rotación lumbopélvica.',['E','R'],'120, 122, 126, 320; cap. 6',true),
test('pronerot','Decúbito prono','Rotación de cadera','Registrar rotación de cadera, distinguiendo sentido y lado en las notas.','Observar el inicio de la rotación pélvica en relación con la rotación de cadera.',['R'],'122, 124, 126, 316; cap. 6',true),
test('rockback','Cuadrupedia','Desplazamiento hacia atrás','Valorar el desplazamiento del peso hacia las caderas en un rango tolerado.','Observar si aparece flexión lumbar relativa o movimiento asimétrico.',['F','R'],'118, 124; cap. 6'),
test('arm','Cuadrupedia','Elevación de un brazo','Registrar la elevación unilateral, si procede.','Observar rotación lumbar o asimetría que acompaña el gesto.',['R'],'122, 124, 328; cap. 6',true)
];
export const trials=tests.flatMap(t=>t.side?['D','I'].map(side=>({...t,key:t.id+side,side})): [{...t,key:t.id,side:''}]);
export const symptoms={worse:'Reproduce / aumenta síntoma habitual',same:'Sin cambio',none:'Sin síntomas habituales',better:'Disminuye síntoma habitual',unclear:'No interpretable'};
export const retests={better:'Disminuye / desaparece síntoma habitual',same:'Sin cambio',worse:'Empeora',unclear:'No interpretable',skip:'No realizado'};
export function safety(c){
 if(c.flags?.ces==='yes'||c.flags?.neu==='yes')return 'emergency';
 if(flags.some(f=>c.flags?.[f.id]==='yes'))return 'review';
 if(flags.some(f=>c.flags?.[f.id]!=='no')||!c.authorized)return 'pending';
 return 'clear';
}
export function validTrial(t,r){
 if(!r||!['done','skip'].includes(r.status))return false;
 if(r.status==='skip')return !!r.notes?.trim();
 return Array.isArray(r.obs)&&r.obs.length>0&&r.obs.every(d=>['N','U',...t.dirs].includes(d))&&(!r.obs.some(d=>d==='N'||d==='U')||r.obs.length===1)&&Object.hasOwn(symptoms,r.symptom)&&Object.hasOwn(retests,r.retest)&&((r.retest==='skip')||(r.symptom==='worse'&&Array.isArray(r.correct)&&r.correct.length>0&&r.correct.every(d=>r.obs.includes(d))));
}
export function evaluate(c){
 const gate=safety(c);
 if(gate!=='clear')return {kind:gate,label:gate==='emergency'?'Detener · evaluación urgente':gate==='review'?'Detener · valoración sanitaria':'Completar comprobación de seguridad',details:{},complete:0};
 const details=Object.fromEntries(['F','E','R'].map(d=>[d,{observed:[],provoked:[],relieved:[],notRelieved:[],unclear:[],mixed:[]}]));
 let complete=0,combined={FR:[],ER:[]},done=0;
 for(const t of trials){
   const r=c.results?.[t.key]; if(!validTrial(t,r))continue;
   complete++;if(r.status!=='done')continue;done++;
   const key=t.name+(t.side?' · '+t.side:'');
   const obs=r.obs.filter(d=>details[d]);
   for(const d of obs){
    const e=details[d];e.observed.push({id:t.id,key});
    if(r.symptom==='worse'){
      if(obs.length===1)e.provoked.push(key);else e.mixed.push(key);
      if(r.correct?.includes(d)&&r.retest==='better'&&r.correct.length===1)e.relieved.push(key);
      if(r.correct?.includes(d)&&['same','worse'].includes(r.retest)&&r.correct.length===1)e.notRelieved.push(key);
      if(r.retest==='skip'||r.retest==='unclear')e.unclear.push(key);
    }
   }
   if(r.symptom==='worse'&&r.retest==='better'&&r.correct?.length===2){
    let label=['F','E','R'].filter(d=>r.correct.includes(d)).join('');
    if(combined[label])combined[label].push(key);
   }
 }
 // Salvaguarda de diseño, NO umbral validado: concordancia de dos tipos de prueba,
 // provocación familiar y respuesta favorable a corrección de una dirección.
 let supported=[],tentative=[];
 for(const d of Object.keys(details)){
  const e=details[d],distinct=new Set(e.observed.map(x=>x.id)).size;
  e.distinct=distinct;
  e.supported=distinct>=2&&e.relieved.length>0;
  if(e.supported)supported.push(d);
  else if(e.observed.length||e.mixed.length)tentative.push(d);
 }
 let candidates=[];
 for(const k of ['FR','ER']){
  if(k.split('').every(d=>supported.includes(d))|| (combined[k].length>0&&k.split('').every(d=>details[d].distinct>=2))) candidates.push(k);
 }
 const conflict= (supported.includes('F')&&supported.includes('E'))||candidates.length>1;
 let kind='insufficient',label='Sin evidencia suficiente para clasificar',pattern=null;
 if(conflict){kind='ambiguous';label='Hallazgos mixtos: revisar hipótesis';}
 else if(candidates.length===1){pattern=candidates[0];kind='candidate';label=patterns[pattern];}
 else if(supported.length===1){
  pattern=supported[0];const competing=tentative.some(d=>details[d].provoked.length||details[d].mixed.length);
  kind=competing?'ambiguous':'candidate';label=competing?'Patrón mixto: completar contraste':patterns[pattern];
 }
 else if(supported.length>1){kind='ambiguous';label='Hallazgos mixtos: revisar hipótesis';}
 if(kind==='candidate'&&pattern.length===2&&tentative.some(d=>!pattern.includes(d)&&(details[d].provoked.length||details[d].mixed.length))){
   kind='ambiguous';label='Patrón combinado con hallazgos competidores';
 }
 if(kind==='candidate'){
  const contradicted=pattern.split('').some(d=>details[d].notRelieved.length>0);
  if(contradicted){kind='ambiguous';label='Respuesta a la modificación discordante';}
 }
 if(c.mode==='asymptomatic'){kind='descriptive';label='Registro descriptivo sin síntomas';pattern=null;}
 return {kind,label,pattern,details,combined,supported,tentative,complete,done,total:trials.length};
}
export function newCase(mode='symptomatic'){
 return {id:crypto.randomUUID(),date:new Date().toISOString().slice(0,10),code:'',mode,context:'',baseline:'',flags:{},authorized:false,results:{},notes:'',version:VERSION};
}
