import {evidenceCase,conflictCount} from './consistency.js';
/* Adaptación original; no es una transcripción ni un algoritmo MSI validado. */
import {collectSourceEvidence,publicationContrast,sourceFamily} from './lumbar-source.js';
export const VERSION='0.14.0';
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
test('forward','Bipedestación','Flexión del tronco','Registrar una flexión del tronco tolerada, sin forzar el final de recorrido.','Observar la contribución relativa de la zona lumbar y la cadera, así como posibles asimetrías.',['F','R'],'118, 124; cap. 6'),
test('return','Bipedestación','Retorno a posición erguida desde posición de flexión','Registrar el retorno desde una posición de flexión tolerada.','Observar el inicio de la extensión lumbar frente a la extensión de cadera y posibles asimetrías.',['E','R'],'120, 126; cap. 6'),
test('sidebend','Bipedestación','Flexión lateral del tronco','Registrar cada lado por separado en un recorrido tolerado.','Observar asimetría y reproducción de síntomas familiares; no inferir automáticamente la dirección patológica.',['R'],'122, 126; cap. 6',true),
test('sitting','Sedestación','Alineación y posición lumbar','Comparar, cuando proceda, la postura habitual y una postura modificada tolerada.','Registrar flexión, extensión o asimetría y cambios de síntomas.',['F','E','R'],'118, 120, 124, 126; cap. 6'),
test('knee','Sedestación','Extensión de rodilla','Valorar el movimiento de una pierna en sedestación.','Registrar si el movimiento de la pierna se acompaña de flexión o rotación lumbopélvica.',['F','R'],'118, 124, 328; cap. 6',true),
test('supine','Decúbito supino','Flexión de cadera','Registrar la flexión de cadera con rodilla flexionada, en un recorrido tolerado.','Observar flexión, extensión lumbar o rotación pélvica durante el movimiento.',['F','E','R'],'118, 122, 124; cap. 6',true),
test('fallout','Decúbito supino','Abducción y rotación externa de cadera (rodilla flexionada)','Valorar abducción y rotación externa de cadera partiendo de flexión.','Observar cuándo aparece la rotación lumbopélvica en relación con el movimiento de la cadera.',['R'],'122, 124, 126; cap. 6',true),
test('sidehip','Decúbito lateral','Rotación externa de cadera','Registrar el movimiento en decúbito lateral si es tolerado.','Observar rotación de la pelvis acompañando a la cadera.',['R'],'122, 124, 126; cap. 6',true),
test('proneknee','Decúbito prono','Flexión de rodilla','Registrar una flexión de rodilla tolerada.','Observar extensión o rotación lumbopélvica durante el movimiento.',['E','R'],'126, 316; cap. 6',true),
test('pronehip','Decúbito prono','Extensión de cadera','Registrar el movimiento de la cadera con rodilla extendida, sin forzar.','Observar si la extensión de cadera se acompaña de extensión o rotación lumbopélvica.',['E','R'],'120, 122, 126, 320; cap. 6',true),
{...test('pronerot','Decúbito prono','Rotación de cadera (registro anterior: sentido no separado)','Registro conservado de versiones previas. No se asigna a un sentido sin información.','Presenta los hallazgos originales; valora medial y lateral por separado si procede.',['E','R'],'122, 124, 126, 316–319',true),legacy:true},
test('pronerotIR','Decúbito prono','Rotación medial de cadera','Registrar la rotación medial de cadera con rodilla flexionada, sin forzar.','Observar inicio de giro pélvico y extensión acompañante; comparar ambos lados.',['E','R'],'122–127, 316–319',true),
test('pronerotER','Decúbito prono','Rotación lateral de cadera','Registrar la rotación lateral de cadera con rodilla flexionada, sin forzar.','Observar inicio de giro pélvico y extensión acompañante; comparar ambos lados.',['E','R'],'122–127, 318–319',true),
test('pronehipflex','Decúbito prono','Extensión de cadera con rodilla flexionada','Registrar extensión de cadera tolerada con rodilla flexionada.','Comparar la secuencia lumbopélvica respecto al movimiento de cadera; distinguir la variante con rodilla extendida.',['E','R'],'320–321',true),
test('sidealign','Decúbito lateral','Alineación en decúbito lateral','Registrar la postura cómoda inicial y, si procede, el cambio con apoyo de cintura.','Observar asimetría lumbar real y distinguir el efecto de descarga del cambio direccional.',['R'],'122–127',true),
test('standhip','Bipedestación','Flexión unilateral de cadera y rodilla','Solo con equilibrio y apoyo seguros, registrar la flexión unilateral tolerada.','Observar giro lumbar durante el apoyo, no deducirlo solo por el movimiento de pelvis.',['R'],'84–85',true),
test('supineshoulder','Decúbito supino','Flexión unilateral de hombro','Registrar flexión de hombro tolerada, sin forzar el final.','Observar si aumenta la extensión lumbar durante el movimiento del brazo.',['E','R'],'84, 95',true),
{...test('quadflex','Cuadrupedia','Flexión lumbar activa','Registrar movimiento lumbar activo tolerado, sin exigir final de rango.','Separar el comportamiento del síntoma durante flexión de los hallazgos de alineación y de Rock back.',['F','R'],'95, 326–327'),documentary:true},
{...test('quadext','Cuadrupedia','Extensión lumbar activa','Registrar movimiento lumbar activo tolerado, sin exigir final de rango.','Separar el comportamiento del síntoma durante extensión de la postura inicial y Rock forward.',['E','R'],'95, 326–327'),documentary:true},
{...test('kneedf','Sedestación','Extensión de rodilla con dorsiflexión añadida','Registrar solo la variante cualificada si está indicada y se tolera.','Distinguir la respuesta con dorsiflexión de la extensión aislada; no inferir lesión neural.',['F','R'],'328–331',true),documentary:true},
{...test('sithipflex','Sedestación','Flexión de cadera','Registrar el movimiento en sedestación si procede, sin resistencia forzada.','Observar rango y compensaciones; no inferir debilidad muscular por el gesto.',['F','E','R'],'332–333',true),documentary:true},
{...test('sithipIR','Sedestación','Rotación medial de cadera','Registrar la rotación medial tolerada; diferenciar pelvis, fémur y tibia.','Documentar rango y diferencias entre lados sin atribuir una causa estructural.',['R'],'332–333',true),documentary:true},
{...test('sithipER','Sedestación','Rotación lateral de cadera','Registrar la rotación lateral tolerada; diferenciar pelvis, fémur y tibia.','Documentar rango y diferencias entre lados sin atribuir una causa estructural.',['R'],'332–333',true),documentary:true},
test('rockback','Cuadrupedia','Rock back','Valorar el desplazamiento del peso hacia las caderas en un rango tolerado.','Observar si aparece flexión lumbar relativa o movimiento asimétrico.',['F','R'],'118, 124; cap. 6'),
test('arm','Cuadrupedia','Flexión unilateral de hombro','Registrar la flexión de hombro del lado explorado, si procede.','Observar rotación lumbar o asimetría que acompaña el gesto.',['R'],'122, 124, 328–329; cap. 6',true),
test('stance','Bipedestación','Apoyo monopodal','Registrar el apoyo sobre una pierna con asistencia si es necesaria y segura.','Observar flexión lateral del tronco, rotación e inclinación de pelvis; no confundir hallazgos de cadera con hallazgos lumbares.',['R'],'288–289',true),
test('trunkrot','Bipedestación','Rotación del tronco','Registrar el giro tolerado hacia cada lado.','Distinguir la contribución torácica, lumbar y pélvica; registrar la asimetría si se observa.',['R'],'292–293',true),
test('doublehip','Decúbito supino','Flexión bilateral activa de caderas','Registrar flexión simultánea de caderas con rodillas flexionadas, sin presión adicional ni forzar.','Observar si la zona lumbar entra en flexión y cuándo cambia la posición del sacro.',['F'],'292–293'),
test('doublehippassive','Decúbito supino','Flexión bilateral pasiva de caderas','Solo si el profesional está cualificado y la movilización pasiva es apropiada, sin presión adicional ni forzar.','Distinguir flexión lumbar observada de dolor durante flexión de cadera. No equiparar al gesto activo.',['F','R'],'292–293; Van Dillen et al. 2005, tabla 5'),
test('supinelegs','Decúbito supino','Posición de las piernas en supino','Observar la alineación lumbar con piernas apoyadas en una postura tolerada. Comparar posiciones solo si procede.','Diferenciar flexión y extensión lumbar de cambios de posición de las piernas.',['F','E'],'296–297, 339–340'),
test('hipflexlength','Decúbito supino','Longitud de flexores de cadera','Documentar la valoración de longitud que proceda, con apoyos y tolerancia.','Registrar posición de muslo y pelvis; no inferir acortamiento ni causa lumbar solo por la postura.',['E'],'294–297',true),
test('sideadd','Decúbito lateral','Aducción de cadera','Registrar la aducción tolerada de cadera en decúbito lateral.','Distinguir inclinación de pelvis de un movimiento lumbar comprobado.',['R'],'314–315',true),
test('sideabd','Decúbito lateral','Abducción de cadera','Registrar una elevación lateral tolerada de la pierna superior.','Observar inclinación lateral y rotación de la pelvis durante el gesto.',['R'],'312–313',true),
test('rockforward','Cuadrupedia','Rock forward','Registrar un desplazamiento anterior suave desde cuadrupedia.','Observar cambios lumbares, especialmente extensión localizada durante el gesto.',['E'],'326–327'),
test('standalign','Bipedestación','Alineación de pie y comparación apoyada','Registrar la postura habitual y, si procede, una posición tolerada con apoyo.','Distinguir lordosis, flexión o asimetría observadas de la respuesta al cambio de alineación; el apoyo también cambia la carga.',['F','E','R'],'90–94; 118–127; cap. 6'),
test('pronealign','Decúbito prono','Alineación en prono y apoyo','Registrar la postura inicial y, si es seguro, comparar con apoyo bajo el abdomen.','Observar la alineación lumbar; una mejoría con apoyo no implica necesariamente que la extensión sea la causa.',['F','E','R'],'91, 94, 98, 113; 118–127'),
test('quadalign','Cuadrupedia','Alineación inicial en cuadrupedia','Registrar la postura cómoda inicial, separada del desplazamiento anterior o posterior.','Flexión, extensión o asimetría presentes en reposo y su relación con el síntoma habitual.',['F','E','R'],'91, 108, 114; 326–327')
];
// Orden de exploración por posición: observar alineación inicial antes del movimiento.
const order=['standalign','forward','return','sidebend','trunkrot','stance','standhip','sitting','knee','kneedf','sithipflex','sithipIR','sithipER','supinelegs','supine','fallout','doublehip','doublehippassive','hipflexlength','supineshoulder','sidealign','sidehip','sideabd','sideadd','pronealign','proneknee','pronehip','pronehipflex','pronerot','pronerotIR','pronerotER','quadalign','quadflex','quadext','rockback','rockforward','arm'];
tests.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
export const trials=tests.flatMap(t=>t.side?['D','I'].map(side=>({...t,key:t.id+side,side})): [{...t,key:t.id,side:''}]);
export function trialsFor(c){
 return trials.filter(t=>!t.legacy||Object.hasOwn(c?.results||{},t.key));
}
export function legacySuperseded(t,c){
 return !!t.legacy&&['pronerotIR','pronerotER'].some(id=>{
   const newer=trials.find(q=>q.key===id+t.side),r=c?.results?.[id+t.side];
   return r?.status==='done'&&validTrial(newer,r);
 });
}
export const symptoms={worse:'Aparece o aumenta el síntoma habitual',same:'El síntoma habitual permanece igual',none:'No aparece el síntoma habitual (0 → 0)',better:'Disminuye o desaparece el síntoma habitual',present:'Síntoma habitual presente; cambio basal desconocido',unclear:'Respuesta dudosa o diferente'};
export const symptomExamples={
 worse:'0 → 4, o 2 → 5: aparece o aumenta la molestia que ya conoce.',
 same:'3 → 3: existía antes y no cambia.',
 none:'0 → 0: no estaba presente justo antes y tampoco aparece.',
 better:'4 → 1, o 4 → 0: existía antes y se reduce o desaparece.',
 present:'Hay síntoma habitual durante la posición o gesto, pero no se midió cómo estaba justo antes; permite comparar una modificación, no afirmar provocación.',
 unclear:'No puede compararse, no se identifica o aparece una molestia diferente.'
};
export const historyItems=[
 ['standing','Permanecer de pie'],['walking','Caminar'],['sitting','Permanecer sentado'],['bend','Flexionar el tronco hacia delante'],['return','Retornar a posición erguida desde flexión'],['turn','Girar o flexionar lateralmente el tronco'],['rest','Descansar / posición de alivio'],
 ['F','Flexión lumbar reconocible'],['E','Extensión lumbar reconocible'],['R','Rotación o inclinación lumbar reconocible']
];
export const historyResponses={worse:'Aparece / aumenta',better:'Disminuye / desaparece',same:'No cambia',unclear:'No consta / duda'};
export const observationBases={direct:'Observado directamente en región lumbar o lumbopélvica',proxy:'Indicio indirecto (p. ej., inclinación de pelvis sin verificar lumbar)',unknown:'No se pudo determinar'};
export const retestQualities={comparable:'Mismo gesto / posición comparable; se verificó la corrección',cointervention:'También cambió apoyo, carga, rango u otra variable',not_comparable:'No comparable: no pudo repetirse o no se verificó la corrección',unknown:'No consta la calidad de la comparación'};
export const retests={better:'Disminuye o desaparece el síntoma habitual',same:'El síntoma habitual permanece igual',worse:'Aumenta el síntoma habitual',unclear:'Respuesta dudosa o diferente',skip:'No realizado'};
export function safety(c){
 if(c.flags?.ces==='yes'||c.flags?.neu==='yes')return 'emergency';
 if(flags.some(f=>c.flags?.[f.id]==='yes'))return 'review';
 if(c.paused)return 'pending';
 if(c.screeningOnly===true)return 'clear'; // workflow available; not medical clearance
 if(flags.some(f=>c.flags?.[f.id]!=='no')||!c.authorized)return 'pending';
 return 'clear';
}
export function getRetests(r){
 if(!r)return [];
 if(Array.isArray(r.retestRecords))return r.retestRecords;
 return r.retest&&r.retest!=='skip'?[{dirs:r.correct||[],outcome:r.retest,note:'',pain:'',quality:'unknown'}]:[];
}
const validDirs=(t,r,d)=>Array.isArray(d)&&d.length>0&&new Set(d).size===d.length&&d.every(x=>t.dirs.includes(x)&&r.obs.includes(x));
export function symptomHasRetest(r){return r?.symptom==='worse'||((r?.symptom==='present'||(r?.symptom==='same'&&r.symptomPresent===true))&&!(r.primaryPain!==undefined&&r.primaryPain!==''&&Number(r.primaryPain)===0));}
export function validTrial(t,r){
 if(!r||!['done','skip'].includes(r.status))return false;
 if(r.status==='skip')return true; // explicitly omitted is documented, never evidence
 if(!Array.isArray(r.obs)||!r.obs.length||new Set(r.obs).size!==r.obs.length||!r.obs.every(d=>['N','U',...t.dirs].includes(d))||(r.obs.some(d=>d==='N'||d==='U')&&r.obs.length!==1)||!Object.hasOwn(symptoms,r.symptom))return false;
 if(r.symptom==='present'&&r.primaryPain!==undefined&&r.primaryPain!==''&&Number(r.primaryPain)===0)return false;
 if(r.obsBasis!==undefined&&r.obsBasis!==''&&!Object.hasOwn(observationBases,r.obsBasis))return false;
 const rs=getRetests(r);
 if(rs.length&&!symptomHasRetest(r))return false;
 return rs.length<=7&&rs.every(x=>x&&validDirs(t,r,x.dirs)&&Object.hasOwn(retests,x.outcome)&&x.outcome!=='skip'&&(x.quality===undefined||Object.hasOwn(retestQualities,x.quality)))&&new Set(rs.map(x=>[...x.dirs].sort().join('|'))).size===rs.length;
}
// Las reglas siguientes son heurísticas de documentación propias, NO una escala clínica validada.
// Una etiqueta orientativa exige un patrón observado más alguna relación sintomática.
// La anamnesis contextualiza; nunca convierte por sí sola una postura en una dirección patológica.
export function evaluate(c){
 const gate=safety(c);
 if(gate!=='clear')return {kind:gate,label:gate==='emergency'?'Detener · evaluación urgente':gate==='review'?'Detener · valoración sanitaria':'Completar comprobación de seguridad',details:{},complete:0};
 const conflicts=conflictCount(c);c=evidenceCase(c);
 const catalog=trialsFor(c);
 const details=Object.fromEntries(['F','E','R'].map(d=>[d,{observed:[],direct:[],indirect:[],unverified:[],provoked:[],provokedDirect:[],provocationTypes:[],relieved:[],qualifiedRelief:[],qualifiedReliefUsable:[],notRelieved:[],adverse:[],unclear:[],mixed:[],association:[],history:[],historyAgainst:[]}]));
 let complete=0,done=0,omitted=[],combined={FR:[],ER:[]},combinedAgainst={FR:[],ER:[]},combinedQualified={FR:[],ER:[]};
 const result=(key)=>{const t=catalog.find(x=>x.key===key),r=c.results?.[key];return t&&validTrial(t,r)&&r.status==='done'?r:null};
 for(const t of catalog){
   const r=c.results?.[t.key];if(!validTrial(t,r))continue;
   complete++;if(r.status!=='done'){omitted.push({key:t.key,name:t.name,reason:r.notes});continue;}done++;
   // La valoración de longitud se conserva como registro descriptivo, no como criterio de síndrome.
   if(t.id==='hipflexlength'||t.documentary||legacySuperseded(t,c))continue;
   const key=t.name+(t.side?' · '+t.side:'');const family=sourceFamily(t);
   const obs=r.obs.filter(d=>details[d]),mods=getRetests(r);
   const basis=r.obsBasis||'unknown';
   for(const d of obs){
     const x=details[d],entry={id:family,key};x.observed.push(entry);
     if(basis==='direct')x.direct.push(entry);
     else if(basis==='proxy')x.indirect.push(entry);
     else x.unverified.push(entry);
     if(!symptomHasRetest(r))continue;
     // Los indicios pélvicos indirectos no constituyen una provocación lumbar atribuible.
     if(basis!=='proxy'&&r.symptom==='worse'){
       if(obs.length===1){x.provoked.push(key);x.provocationTypes.push(family);if(basis==='direct')x.provokedDirect.push(key);}
       else x.mixed.push(key);
     }
     const single=mods.filter(m=>m.dirs.length===1&&m.dirs[0]===d);
     for(const m of single){
       if(m.outcome==='better'){
         if(m.quality==='comparable'&&basis==='direct')x.relieved.push(key);
         else {x.qualifiedRelief.push(key+' · '+retestQualities[m.quality||'unknown']);if(basis!=='proxy')x.qualifiedReliefUsable.push(key);}
       }
       if(m.quality==='comparable'&&basis==='direct'&&['same','worse'].includes(m.outcome))x.notRelieved.push(key);
       if(m.outcome==='worse')x.adverse.push(key+' · '+retestQualities[m.quality||'unknown']);
     }
     if(!single.some(m=>m.quality==='comparable'&&m.outcome!=='unclear'&&basis==='direct'))x.unclear.push(key);
   }
   if(symptomHasRetest(r))for(const m of mods.filter(x=>x.dirs.length===2)){
     const label=['F','E','R'].filter(d=>m.dirs.includes(d)).join('');
     if(!combined[label])continue;
     if(m.outcome==='better'){
       if(m.quality==='comparable'&&basis==='direct')combined[label].push(key);
       else combinedQualified[label].push(key+' · '+retestQualities[m.quality||'unknown']);
     }
     if((m.quality==='comparable'&&m.outcome==='same')||m.outcome==='worse')combinedAgainst[label].push(key);
   }
 }
 // Contraste sintomático de dos tareas opuestas. El gesto no demuestra por sí solo
 // exceso lumbar. Solo se usa cuando existe una observación direccional directa.
 for(const [d,prov,relief] of [['F','forward','return'],['E','return','forward']]){
   const p=result(prov),r=result(relief);
   if(p?.symptom==='worse'&&r?.symptom==='better'&&p.obs.some(x=>[d,'N','U'].includes(x)))
     details[d].association.push('Síntomas aumentan con '+(d==='F'?'flexión del tronco':'retorno desde flexión')+' y disminuyen en el gesto opuesto; asociación, no prueba causal.');
 }
 const supported=[],suggested=[],tentative=[];
 for(const d of Object.keys(details)){
   const x=details[d];
   x.distinct=new Set(x.observed.map(o=>o.id)).size;
   x.directDistinct=new Set(x.direct.map(o=>o.id)).size;
   x.usableDistinct=new Set([...x.direct,...x.unverified].map(o=>o.id)).size;
   const h=c.history?.[d];
   if(h==='worse')x.history.push('La persona refiere agravación con '+directions[d].toLowerCase()+' lumbar reconocible.');
   if(h==='better')x.historyAgainst.push('La persona refiere alivio en '+directions[d].toLowerCase()+' lumbar; revisar el contexto.');
   x.supported=x.directDistinct>=2&&x.relieved.length>0;
   // Dos tareas con hallazgo y al menos una provocación aislada, o contraste
   // sintomático complementario + observación directa. Sin retest, solo orientativo.
   const observedProvocation=x.usableDistinct>=2&&(x.provoked.length>0||x.relieved.length>0||x.qualifiedReliefUsable.length>0);
   const directionalContrast=x.directDistinct>=1&&x.association.length>0;
   const reportedContrast=x.directDistinct>=1&&x.provokedDirect.length>0&&x.history.length>0;
   x.suggested=x.supported||observedProvocation||directionalContrast||reportedContrast;
   if(x.supported)supported.push(d);
   if(x.suggested)suggested.push(d);
   else if(x.observed.length||x.mixed.length||x.association.length||x.history.length)tentative.push(d);
 }
 // Un retest conjunto comparable aporta apoyo al patrón combinado, no a cada dirección.
 const joint=[];
 for(const k of ['FR','ER'])if(combined[k].length&&k.split('').every(d=>details[d].directDistinct>=2))joint.push(k);
 const eligible=new Set([...suggested,...joint.flatMap(k=>k.split(''))]);
 let kind='insufficient',pattern=null,label='Sin evidencia suficiente para clasificar',reasons=[];
 const conflict=eligible.has('F')&&eligible.has('E');
 if(conflict){kind='ambiguous';label='Flexión y extensión con evidencia competidora';reasons.push('No se selecciona una dirección dominante cuando ambas están sustentadas.');}
 else if(eligible.size){
   pattern=['F','E','R'].filter(d=>eligible.has(d)).join('');
   if(!Object.hasOwn(patterns,pattern)){pattern=null;kind='ambiguous';label='Hallazgos mixtos: revisar hipótesis';}
   else {
     const ds=pattern.split('');
     const corroborated=ds.every(d=>details[d].supported)||joint.includes(pattern);
     const discordant=ds.some(d=>details[d].notRelieved.length||details[d].adverse.length||details[d].historyAgainst.length)||!!combinedAgainst[pattern]?.length;
     const competitor=tentative.some(d=>!ds.includes(d)&&(details[d].provoked.length||details[d].mixed.length));
     if(!corroborated)reasons.push('Falta confirmación comparable e independiente de al menos un componente.');
     if(discordant)reasons.push('Hay una respuesta discordante o adversa: revisar el contexto y la tolerancia; no repetir una maniobra no tolerada.');
     if(competitor)reasons.push('Hay otra dirección sintomática pendiente de contraste.');
     if(competitor){kind='ambiguous';label='Hipótesis en contraste: '+patterns[pattern];}
     else if(corroborated&&!discordant){kind='candidate';label=patterns[pattern];}
     else {kind='suggestive';label='Orientativo · '+patterns[pattern]+(discordant?' (discordancia)':'');}
   }
 }
 const source=collectSourceEvidence(catalog.filter(t=>!legacySuperseded(t,c)),c.results,validTrial,getRetests);
 const sourceComparison=Object.fromEntries(Object.keys(patterns).map(k=>[k,publicationContrast(source,k)]));
 // The old engine proposes hypotheses; published symptom minimums are a separate
 // corroboration gate. Never promote merely because this partial comparison agrees.
 if(kind==='candidate'&&pattern&&!sourceComparison[pattern].compatible){
   kind='suggestive';label='Orientativo · '+patterns[pattern];
   reasons.push('El contraste parcial con las reglas publicadas todavía no documenta el mínimo sintomático y una corrección comparable en un movimiento pertinente.');
 }
 const repeatedCompetitor=pattern&&tentative.some(d=>!pattern.includes(d)&&details[d].directDistinct>=2);
 if(repeatedCompetitor){
   if(kind==='candidate'){kind='suggestive';label='Orientativo · '+patterns[pattern];}
   const alternatives=['FR','ER'].filter(k=>pattern.length===1&&k.includes(pattern)&&k.split('').some(d=>!pattern.includes(d)&&details[d].directDistinct>=2));
   reasons.push('Otro componente aparece en al menos dos familias directas y precisa contraste; no se fuerza una etiqueta pura.'+(alternatives.length?' Contrastar también '+alternatives.map(k=>patterns[k]).join(' y ')+'.':''));
 }
 const components=Object.entries(details).map(([key,x])=>({key,label:directions[key],state:x.supported?'corroborated':x.suggested?'orientative':x.observed.length?'observed':'unrecorded',types:x.directDistinct,observed:x.distinct,discordant:!!(x.notRelieved.length||x.adverse.length||x.historyAgainst.length),relief:x.relieved.length,provocation:x.provoked.length}));
 if(pattern&&components.some(x=>x.state==='observed'&&x.types>=2&&!pattern.includes(x.key)))reasons.push('Hay un componente observado repetidamente que aún no está corroborado. Contrástalo; no lo conviertas automáticamente en un patrón combinado.');
 if(c.mode==='asymptomatic'){kind='descriptive';label='Registro descriptivo sin síntomas';pattern=null;reasons=[];}
 if(conflicts)reasons.push(conflicts+' registro(s) con contradicciones excluidas del razonamiento.');
 return {kind,label,pattern,components,details,combined,combinedAgainst,combinedQualified,supported,suggested,tentative,complete,done,omitted,total:catalog.length,reasons,sourceComparison:c.mode==='asymptomatic'?null:sourceComparison};
}
export function newCase(mode='symptomatic'){
 return {region:'lumbar',id:crypto.randomUUID(),date:new Date().toISOString().slice(0,10),code:'',mode,context:'',baseline:'',history:{},flags:{},authorized:false,results:{},notes:'',version:VERSION};
}

// Prioriza documentación de hallazgos, no decisiones diagnósticas ni indicaciones clínicas.
export function suggestNext(c,excludeKey=''){
 if(safety(c)!=='clear'||c.paused)return [];
 const e=evaluate(c),remaining=trialsFor(c).filter(t=>!t.legacy&&t.key!==excludeKey&&!validTrial(t,c.results?.[t.key]));
 const independent=(d,t)=>!e.details[d]?.observed.some(x=>x.id===sourceFamily(t));
 const core=['standalign','forward','return','sitting','sidebend','stance'];
 return remaining.map((t,i)=>{
   let priority=0, reason='Completar cobertura de posiciones y movimientos pendientes.';
   const r=c.results?.[t.key];
   if(r?.status){priority=100;reason='Hay un registro empezado que todavía está incompleto.';}
   else if(c.mode==='asymptomatic'){priority=core.includes(t.id)?20:10;reason='Ampliar la descripción de movimiento, sin asignar síndrome doloroso.';}
   else if(e.done<3&&core.includes(t.id)){priority=35-core.indexOf(t.id);reason='Documentar la exploración inicial en carga o sedestación.';}
   else {
    for(const d of t.dirs){
     const x=e.details[d];let p=0,why='';
     if(x.notRelieved.length||x.adverse.length){p=65;why='Contrastar la respuesta discordante en '+directions[d].toLowerCase()+' sin insistir en maniobras no toleradas.';}
     else if(x.directDistinct>=2&&!x.supported&&independent(d,t)){p=54;why='Contrastar el componente repetido aún no corroborado: '+directions[d].toLowerCase()+'.';}
     else if(e.kind==='ambiguous'&&x.suggested&&independent(d,t)){p=49;why='Diferenciar direcciones sintomáticas en conflicto: '+directions[d].toLowerCase()+'.';}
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
     const x=e.details[d],n= directions[d];
     if(x.observed.length)support.push(n+': '+x.directDistinct+' tipos con observación directa de '+x.distinct+' documentados.');
     if(x.provoked.length)support.push(n+': provocación observada en '+x.provoked.join('; ')+'.');
     if(x.relieved.length)support.push(n+': mejora tras corrección comparable en '+x.relieved.join('; ')+'.');
     support.push(...x.association,...x.history);
     if(x.qualifiedRelief.length)missing.push(n+': alivio que no aísla la dirección: '+x.qualifiedRelief.join('; ')+'.');
     if(x.indirect.length||x.unverified.length)missing.push(n+': observaciones indirectas o sin verificar: '+[...x.indirect,...x.unverified].map(o=>o.key).join('; ')+'.');
     if(x.notRelieved.length)against.push(n+': retest comparable sin mejora o peor en '+x.notRelieved.join('; ')+'.');
     if(x.adverse.length)against.push(n+': empeoramiento durante modificación: '+x.adverse.join('; ')+'.');
     against.push(...x.historyAgainst);
     if(x.directDistinct<2)missing.push(n+': faltan observaciones directas en dos tipos de prueba.');
     if(!x.relieved.length&&!(k.length===2&&e.combined[k]?.length))missing.push(n+': falta mejora en corrección comparable.');
   }
   if(e.combined[k]?.length)support.push('Mejora conjunta comparable (no identifica componente causal): '+e.combined[k].join('; ')+'.');
   if(e.combinedQualified[k]?.length)missing.push('Mejora conjunta no atribuible: '+e.combinedQualified[k].join('; ')+'.');
   if(e.combinedAgainst[k]?.length)against.push('Modificación conjunta sin mejora o peor: '+e.combinedAgainst[k].join('; ')+'.');
   for(const d of Object.keys(directions).filter(d=>!ds.includes(d))){
     const x=e.details[d];if(x.suggested||x.provoked.length||x.mixed.length)against.push('Dirección competidora o componente asociado: '+directions[d]+'.');
   }
   const status=e.pattern===k&&e.kind==='candidate'?'Hipótesis provisional':e.pattern===k&&e.kind==='suggestive'?'Patrón orientativo':e.pattern===k&&e.kind==='ambiguous'?'Hipótesis en contraste':against.length?'Discordancia / alternativa':missing.length?'Evidencia insuficiente':'Requiere contraste';
   return {key:k,name,status,support,against,missing,source:e.sourceComparison?.[k]};
 });
}
