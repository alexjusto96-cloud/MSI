/* Adaptación original; no es una transcripción ni un algoritmo MSI validado. */
export const VERSION='0.2.1';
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
test('arm','Cuadrupedia','Elevación de un brazo','Registrar la elevación unilateral, si procede.','Observar rotación lumbar o asimetría que acompaña el gesto.',['R'],'122, 124, 328–329; cap. 6',true),
test('stance','Bipedestación','Apoyo monopodal','Registrar el apoyo sobre una pierna con asistencia si es necesaria y segura.','Observar inclinación del tronco, rotación e inclinación de pelvis; no confundir hallazgos de cadera con hallazgos lumbares.',['R'],'288–289',true),
test('trunkrot','Bipedestación','Rotación del tronco','Registrar el giro tolerado hacia cada lado.','Distinguir la contribución torácica, lumbar y pélvica; registrar la asimetría si se observa.',['R'],'292–293',true),
test('doublehip','Decúbito supino','Flexión bilateral de caderas','Registrar flexión simultánea de caderas con rodillas flexionadas, sin presión adicional ni forzar.','Observar si la zona lumbar entra en flexión y cuándo cambia la posición del sacro.',['F'],'292–293'),
test('supinelegs','Decúbito supino','Posición de las piernas en supino','Observar la alineación lumbar con piernas apoyadas en una postura tolerada. Comparar posiciones solo si procede.','Diferenciar flexión y extensión lumbar de cambios de posición de las piernas.',['F','E'],'296–297, 339–340'),
test('sideabd','Decúbito lateral','Abducción de cadera','Registrar una elevación lateral tolerada de la pierna superior.','Observar inclinación lateral y rotación de la pelvis durante el gesto.',['R'],'312–313',true),
test('rockforward','Cuadrupedia','Desplazamiento hacia delante','Registrar un desplazamiento anterior suave desde cuadrupedia.','Observar cambios lumbares, especialmente extensión localizada durante el gesto.',['E'],'326–327')
];
export const trials=tests.flatMap(t=>t.side?['D','I'].map(side=>({...t,key:t.id+side,side})): [{...t,key:t.id,side:''}]);
export const symptoms={worse:'Aparece o aumenta el síntoma habitual',same:'El síntoma habitual permanece igual',none:'No aparece el síntoma habitual (0 → 0)',better:'Disminuye o desaparece el síntoma habitual',unclear:'Respuesta dudosa o diferente'};
export const symptomExamples={
 worse:'0 → 4, o 2 → 5: aparece o aumenta la molestia que ya conoce.',
 same:'3 → 3: existía antes y no cambia.',
 none:'0 → 0: no estaba presente justo antes y tampoco aparece.',
 better:'4 → 1, o 4 → 0: existía antes y se reduce o desaparece.',
 unclear:'No puede compararse, no se identifica o aparece una molestia diferente.'
};
export const retests={better:'Disminuye o desaparece el síntoma habitual',same:'El síntoma habitual permanece igual',worse:'Aumenta el síntoma habitual',unclear:'Respuesta dudosa o diferente',skip:'No realizado'};
export function safety(c){
 if(c.flags?.ces==='yes'||c.flags?.neu==='yes')return 'emergency';
 if(flags.some(f=>c.flags?.[f.id]==='yes'))return 'review';
 if(c.paused)return 'pending';
 if(flags.some(f=>c.flags?.[f.id]!=='no')||!c.authorized)return 'pending';
 return 'clear';
}
export function getRetests(r){
 if(!r)return [];
 if(Array.isArray(r.retestRecords))return r.retestRecords;
 return r.retest&&r.retest!=='skip'?[{dirs:r.correct||[],outcome:r.retest,note:'',pain:''}]:[];
}
const validDirs=(t,r,d)=>Array.isArray(d)&&d.length>0&&new Set(d).size===d.length&&d.every(x=>t.dirs.includes(x)&&r.obs.includes(x));
export function validTrial(t,r){
 if(!r||!['done','skip'].includes(r.status))return false;
 if(r.status==='skip')return typeof r.notes==='string'&&!!r.notes.trim();
 if(!Array.isArray(r.obs)||!r.obs.length||new Set(r.obs).size!==r.obs.length||!r.obs.every(d=>['N','U',...t.dirs].includes(d))||(r.obs.some(d=>d==='N'||d==='U')&&r.obs.length!==1)||!Object.hasOwn(symptoms,r.symptom))return false;
 const rs=getRetests(r);
 if(rs.length&&r.symptom!=='worse')return false;
 return rs.length<=7&&rs.every(x=>x&&validDirs(t,r,x.dirs)&&Object.hasOwn(retests,x.outcome)&&x.outcome!=='skip')&&new Set(rs.map(x=>[...x.dirs].sort().join(''))).size===rs.length;
}
export function evaluate(c){
 const gate=safety(c);
 if(gate!=='clear')return {kind:gate,label:gate==='emergency'?'Detener · evaluación urgente':gate==='review'?'Detener · valoración sanitaria':'Completar comprobación de seguridad',details:{},complete:0};
 const details=Object.fromEntries(['F','E','R'].map(d=>[d,{observed:[],provoked:[],relieved:[],notRelieved:[],unclear:[],mixed:[]}]));
 let complete=0,combined={FR:[],ER:[]},combinedAgainst={FR:[],ER:[]},done=0,omitted=[];
 for(const t of trials){
   const r=c.results?.[t.key]; if(!validTrial(t,r))continue;
   complete++;if(r.status!=='done'){omitted.push({key:t.key,name:t.name,reason:r.notes});continue;}done++;
   const key=t.name+(t.side?' · '+t.side:'');
   const obs=r.obs.filter(d=>details[d]); const mods=getRetests(r);
   for(const d of obs){
    const e=details[d];e.observed.push({id:t.id,key});
    if(r.symptom==='worse'){
      if(obs.length===1)e.provoked.push(key);else e.mixed.push(key);
      if(mods.some(m=>m.dirs.length===1&&m.dirs[0]===d&&m.outcome==='better'))e.relieved.push(key);
      if(mods.some(m=>m.dirs.length===1&&m.dirs[0]===d&&['same','worse'].includes(m.outcome)))e.notRelieved.push(key);
      if(!mods.some(m=>m.dirs.includes(d)&&m.outcome!=='unclear'))e.unclear.push(key);
    }
   }
   if(r.symptom==='worse')for(const m of mods.filter(x=>x.dirs.length===2)){
    let label=['F','E','R'].filter(d=>m.dirs.includes(d)).join('');
    if(combined[label]&&m.outcome==='better')combined[label].push(key);
    if(combinedAgainst[label]&&['same','worse'].includes(m.outcome))combinedAgainst[label].push(key);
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
  const contradicted=pattern.split('').some(d=>details[d].notRelieved.length>0)||(combinedAgainst[pattern]?.length>0);
  if(contradicted){kind='ambiguous';label='Respuesta a la modificación discordante';}
 }
 if(c.mode==='asymptomatic'){kind='descriptive';label='Registro descriptivo sin síntomas';pattern=null;}
 return {kind,label,pattern,details,combined,combinedAgainst,supported,tentative,complete,done,omitted,total:trials.length};
}
export function newCase(mode='symptomatic'){
 return {id:crypto.randomUUID(),date:new Date().toISOString().slice(0,10),code:'',mode,context:'',baseline:'',flags:{},authorized:false,results:{},notes:'',version:VERSION};
}

// Prioriza documentación de hallazgos, no decisiones diagnósticas ni indicaciones clínicas.
export function suggestNext(c,excludeKey=''){
 if(safety(c)!=='clear'||c.paused)return [];
 const e=evaluate(c),remaining=trials.filter(t=>t.key!==excludeKey&&!validTrial(t,c.results?.[t.key]));
 const independent=(d,t)=>!e.details[d]?.observed.some(x=>x.id===t.id);
 const core=['forward','return','sitting','sidebend','stance'];
 return remaining.map((t,i)=>{
   let priority=0, reason='Completar cobertura de posiciones y movimientos pendientes.';
   const r=c.results?.[t.key];
   if(r?.status){priority=100;reason='Hay un registro empezado que todavía está incompleto.';}
   else if(c.mode==='asymptomatic'){priority=core.includes(t.id)?20:10;reason='Ampliar la descripción de movimiento, sin asignar síndrome doloroso.';}
   else if(e.done<3&&core.includes(t.id)){priority=35-core.indexOf(t.id);reason='Documentar la exploración inicial en carga o sedestación.';}
   else {
    for(const d of t.dirs){
     const x=e.details[d];let p=0,why='';
     if(x.notRelieved.length){p=55;why='Contrastar la respuesta discordante en '+directions[d].toLowerCase()+' sin insistir en maniobras no toleradas.';}
     else if(x.observed.length&&independent(d,t)&&!x.supported){p=44;why='Buscar un hallazgo independiente para contrastar '+directions[d].toLowerCase()+'.';}
     else if(x.observed.length&&!x.relieved.length){p=37;why='Documentar la respuesta sintomática en otra situación para '+directions[d].toLowerCase()+'.';}
     else if(!x.observed.length){p=24;why='Explorar una dirección todavía poco documentada: '+directions[d].toLowerCase()+'.';}
     else if(independent(d,t)){p=14;why='Contrastar la consistencia en otra tarea de '+directions[d].toLowerCase()+'.';}
     if(p>priority){priority=p;reason=why;}
    }
    if(t.side&&c.results?.[t.id+(t.side==='D'?'I':'D')]?.status==='done'){priority+=4;}
   }
   return {key:t.key,name:t.name,group:t.group,side:t.side,reason,priority,i};
 }).sort((a,b)=>b.priority-a.priority||a.i-b.i).map(({priority,i,...rest})=>rest);
}
export function patternMatrix(c){
 if(safety(c)!=='clear'||c.mode==='asymptomatic'||c.paused)return [];
 const e=evaluate(c);
 return Object.entries(patterns).map(([k,name])=>{
   const ds=k.split(''),support=[],against=[],missing=[];
   for(const d of ds){
     const x=e.details[d];
     if(x.observed.length)support.push(directions[d]+': '+x.distinct+' tipo(s) de prueba con movimiento observado.');
     if(x.relieved.length)support.push(directions[d]+': mejora con modificación aislada en '+x.relieved.join('; ')+'.');
     if(x.notRelieved.length)against.push(directions[d]+': retest sin mejora o peor en '+x.notRelieved.join('; ')+'.');
     if(x.distinct<2)missing.push(directions[d]+': falta concordancia en dos tipos de prueba.');
     if(!x.relieved.length&&!(k.length===2&&e.combined[k]?.length))missing.push(directions[d]+': falta mejora documentada en una modificación.');
   }
   if(e.combined[k]?.length)support.push('Mejora conjunta (no identifica componente causal): '+e.combined[k].join('; ')+'.');
   if(e.combinedAgainst[k]?.length)against.push('Modificación conjunta sin mejora o peor: '+e.combinedAgainst[k].join('; ')+'.');
   for(const d of Object.keys(directions).filter(d=>!ds.includes(d))){
      const x=e.details[d];
      if(x.supported||x.provoked.length||x.mixed.length)against.push('Dirección competidora: '+directions[d]+'.');
   }
   const status=e.kind==='candidate'&&e.pattern===k?'Hipótesis provisional':against.length?'Discordancia / alternativa':missing.length?'Evidencia insuficiente':'Requiere contraste';
   return {key:k,name,status,support,against,missing};
 });
}
