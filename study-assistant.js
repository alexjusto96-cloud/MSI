import {primaryConflict,retestConflict,conflictCount} from './consistency.js';
/* Bibliographic map and local consultation draft. No generative model or network call.
   Only titles/roles and original structured summaries; no book contents distributed. */
import {editionSection,englishLumbarPatterns} from './editions.js';
import {moduleFor} from './modules.js';
import {validTrial,getRetests,symptoms,retests,retestQualities,historyResponses} from './protocol.js';
import {lumbarSource,patternPages} from './lumbar-source.js';
import {guidedPlan,examMode} from './guided.js';
import {bookCueOptions,canCompare,comparisonKinds,contrasts,canMeasure,validDegrees} from './record-extras.js';
export const studyIntents={
 next:{label:'Siguiente prueba',question:'Revisa qué hipótesis compiten y propone un máximo de tres comprobaciones pendientes que aporten información diferencial; explica qué hallazgo esperaría cada hipótesis, qué lo debilitaría y cómo decidir si parar.'},
 interpret:{label:'Interpretación',question:'Contrasta la hipótesis del motor con los hallazgos, retests y alternativas. Explica qué apoya y qué debilita cada hipótesis; no fuerces una etiqueta.'},
 anatomy:{label:'Anatomía y biomecánica',question:'Explica los mecanismos biomecánicos y las estructuras plausiblemente implicadas: contribuciones musculares, movilidad relativa, coordinación y cargas. Distingue mecanismos plausibles de lesiones demostradas; señala cómo contrastarlos.'},
 source:{label:'Fidelidad a Sahrmann',question:'Contrasta los criterios y pruebas registrados con la edición original de Sahrmann (2002), identifica desacuerdos con el motor, distingue adaptación de criterios publicados y cita solo pasajes recuperados.'}
};
const PROJECT_KEY='msilab-private-chatgpt-project-v1';
export function normalizeProjectUrl(value){
 const v=String(value||'').trim();if(!v)return '';
 let u;try{u=new URL(v)}catch{throw Error('Pega el enlace de tu proyecto MSI Lab.')}
 if(u.origin!=='https://chatgpt.com'||u.username||u.password||!/^\/g\/g-p-[A-Za-z0-9_-]+\/project\/?$/.test(u.pathname))throw Error('Copia la dirección de la página principal de tu proyecto en ChatGPT (termina en /project), no la de un chat.');
 return u.origin+u.pathname.replace(/\/$/,'');
}
export function readProjectUrl(storage=globalThis.localStorage){try{return normalizeProjectUrl(storage?.getItem(PROJECT_KEY))}catch{return ''}}
export function saveProjectUrl(url,storage=globalThis.localStorage){const v=normalizeProjectUrl(url);if(!storage)throw Error('No se pudo acceder al almacenamiento local.');if(v)storage.setItem(PROJECT_KEY,v);else storage.removeItem(PROJECT_KEY);return v;}
const labels=(map,v)=>Object.hasOwn(map,v)?map[v]:undefined;
const distribution={same:'Sin cambio de zona',proximal:'Más proximal',distal:'Más distal',different:'Síntoma distinto',unknown:'No determinado'};
const after={baseline:'Regresa a basal',persistent:'Persiste el cambio',gone:'Desaparece',unknown:'No determinado'};
const timing={early:'Inicio',mid:'Mitad',late:'Final',unknown:'No interpretable'};

export const bibliography=[
 {id:'sahrmann',title:'Shirley Sahrmann · Diagnosis and Treatment of Movement Impairment Syndromes (Mosby, 2002); traducción española 2005',role:'Edición inglesa original aportada: cap. 3, apéndice pp. 110–119; caps. 4–6. Mapeo de pruebas existente basado en la traducción española.',status:'Referencias del motor'},
 {id:'neumann',title:'Donald Neumann · Kinesiology of the Musculoskeletal System (2010)',role:'Anatomía funcional, cinemática y función muscular; consulta complementaria.',status:'Pendiente de indexación privada'},
 {id:'cook',title:'Gray Cook · Movement: Functional Movement Systems (2010)',role:'Organización de patrones funcionales y contrastes SFMA; no sustituye los criterios MSI.',status:'Pendiente de indexación privada'},
 {id:'lesmes',title:'Lesmes · Evaluación clínico-funcional del movimiento corporal humano (2007)',role:'Marco complementario de valoración clínico-funcional.',status:'Pendiente de indexación privada'},
 {id:'araujo',title:'Araújo · Flexitest (2005)',role:'Valoración de movilidad y flexibilidad; no clasifica síndromes MSI.',status:'Pendiente de indexación privada'},
 {id:'muscular',title:'Libro valoración muscular (archivo aportado)',role:'Consultar evaluación muscular; no deducir fuerza o longitud de un gesto aislado. Edición pendiente de identificación.',status:'Pendiente de indexación privada'},
 {id:'manual',title:'Manual de exploración física del aparato locomotor (archivo aportado)',role:'Exploración clínica complementaria; interpretar pruebas según sus límites.',status:'Pendiente de indexación privada'},
 {id:'hombro',title:'Presentación Hombro · Máster ULE (2018)',role:'Material complementario sobre hombro deportivo; no sustituye los criterios MSI.',status:'Pendiente de indexación privada'}
];
// Allowlist; no code, id, date, photo, text libre, notes, flags or exact measurements sent.
// This is a minimised study export, not guaranteed anonymisation.
export function studyDraft(c,{currentKey=''}={}){
 const m=moduleFor(c);
 if(m.safety(c)!=='clear')return null;
 const e=m.evaluate(c),trials=m.trialsFor?.(c)||m.trials,results=c.results||{};
 const entries=trials.flatMap(t=>{
  const r=results[t.key];if(!r||r.status!=='done'||!validTrial(t,r))return [];
  const observed=r.obs.map(d=>labels(m.directions,d)||({N:'Sin alteración aparente',U:'No interpretable'}[d]||'')).filter(Boolean);
  const cues=(bookCueOptions(m.region,t)?.items||[]).filter(x=>Array.isArray(r.bookCues)&&r.bookCues.includes(x.split('|')[0])).map(x=>x.split('|')[1]);
  return [{prueba:t.name,lado:['D','I'].includes(t.side)?t.side:['D','I'].includes(c.side)?c.side:null,observacion:observed,
   base:['direct','proxy','unknown'].includes(r.obsBasis)?r.obsBasis:'unknown',sintoma:labels(symptoms,r.symptom),
   inconsistencia:primaryConflict(r)||undefined,
   sintoma_confirmado_presente:r.symptom==='same'?r.symptomPresent===true:undefined,
   distribucion:labels(distribution,r.distribution),tras_gesto:labels(after,r.after),momento:labels(timing,r.timing),hallazgos_especificos:cues,
   retests:getRetests(r).map(x=>({correcciones:x.dirs.map(d=>labels(m.directions,d)).filter(Boolean),respuesta:labels(retests,x.outcome),comparabilidad:labels(retestQualities,x.quality||'unknown'),inconsistencia:retestConflict(r,x)||undefined})),
   referencia:'Sahrmann, ed. española 2005, pp. '+(m.region==='lumbar'?lumbarSource[t.id]?.pages||t.ref:t.ref)+'; ed. inglesa 2002, sección cap. 6 pp. '+editionSection(m.region).exam+' (sin correspondencia exacta de esta prueba)'}];
 });
 const history=m.historyItems.filter(([k])=>Object.hasOwn(historyResponses,c.history?.[k])).map(([k,n])=>({actividad:n,respuesta:labels(historyResponses,c.history[k])}));
 // Only categorical bilateral observations; avoid exact ROM values or free text.
 const asymmetries=m.tests.flatMap(t=>{
  if(!canCompare(m.region,t))return [];
  const group=c.comparisons?.[t.id];if(!group||typeof group!=='object')return [];
  return Object.entries(comparisonKinds(t)).flatMap(([k,name])=>{
   const r=group[k];if(!r)return [];
   const categorical=labels(contrasts,r.contrast);
   const measured=canMeasure(t)&&['D','I'].every(s=>r[s]!==undefined&&r[s]!==''&&validDegrees(r[s]));
   const relative=measured?(Number(r.D)>Number(r.I)?'D > I':Number(r.D)<Number(r.I)?'I > D':'D = I'):undefined;
   return categorical||relative?[{prueba:t.name,movimiento:name,contraste:categorical,comparacion_medida:relative}]:[];
  });
 });
 const hasAdverse=trials.some(t=>{const r=results[t.key];return r?.status==='done'&&(getRetests(r).some(x=>x?.outcome==='worse')||r.symptom==='worse'&&r.after==='persistent'||['distal','different'].includes(r.distribution))});
 const plan=examMode(c)!=='full'?guidedPlan(c,{currentKey,evaluateResult:e}):null;
 const current=trials.find(t=>t.key===currentKey);
 const pending=trials.filter(t=>!t.legacy&&!t.documentary&&results[t.key]?.status!=='skip'&&!validTrial(t,results[t.key])).map(t=>({prueba:t.name,lado:t.side||(['D','I'].includes(c.side)?c.side:null)}));
 return {region:m.name,lado_predominante:c.region==='lumbar'?({D:'Derecha',I:'Izquierda',B:'Central o bilateral'}[c.symptomSide]||undefined):null,modo:c.mode==='asymptomatic'?'Descriptivo sin síntomas':'Con síntomas habituales',
  control_de_seguridad:c.screeningOnly?'No existe cribado médico automatizado ni comprobación registrada.':'Comprobación histórica registrada, no descarta patología.',
  requiere_revision_por_respuesta_adversa:hasAdverse,
  registros_contradictorios:conflictCount(c),
  prueba_actual:current?{prueba:current.name,lado:current.side||(['D','I'].includes(c.side)?c.side:null)}:null,
  historia_estructurada:history,pruebas_documentadas:entries,asimetria_categorica:asymmetries,
  omitidas:trials.filter(t=>results[t.key]?.status==='skip').length,
  pendientes_o_incompletas:trials.filter(t=>!validTrial(t,results[t.key])).length,
  catalogo_pendiente:pending,
  contexto_adicional_no_exportado:'Las notas libres, las fotos y las medidas exactas no se exportan. Puedes añadir contexto estrictamente anonimizado tras revisar el borrador.',
  sugerencias_del_motor:plan?{estado:plan.status,razon:plan.reason,propuestas:hasAdverse?[]:plan.next.map(t=>({prueba:t.name,razon:t.reason,ref:t.ref}))}:null,
  hipotesis_del_motor:e.label,estado_del_motor:e.kind,hipotesis_alternativas:Array.isArray(e.eligible)?e.eligible.map(k=>labels(m.patterns,k)).filter(Boolean):[],
  referencia_hipotesis:m.region==='lumbar'&&e.pattern?'Sahrmann, ed. inglesa 2002, apéndice pp. '+englishLumbarPatterns[e.pattern]?.appendix+'; ed. española 2005 pp. '+patternPages[e.pattern]:null};
}
export function studyPrompt(c,{intent='interpret',currentKey=''}={}){
 const d=studyDraft(c,{currentKey});if(!d)return null;
 const q=studyIntents[intent]||studyIntents.interpret;
 return 'CONSULTA DIDÁCTICA MSI LAB: solo utilizar con datos ficticios o irreversiblemente anonimizados.\n'+
 'Objetivo: '+q.label+'. '+q.question+'\n'+
 'Consulta los textos a los que tengas acceso autorizado, distingue la edición inglesa 2002 y la española 2005. No inventes citas ni atribuciones. Separa observaciones registradas, hipótesis MSI, discordancias, explicaciones biomecánicas alternativas y lo que no se sabe. Si una fuente no es recuperable, dilo. La etiqueta del motor es una hipótesis experimental, no una referencia clínica ni una conclusión obligatoria. No interpretes pruebas omitidas o pendientes como negativas. Los registros marcados con inconsistencia no son evidencia interpretable; solicita revisión, no deduzcas una respuesta. Si hay una respuesta adversa, persistente, distal o diferente, prioriza revisión de seguridad/tolerancia: no sugieras repetir maniobras ni avanzar. En ausencia de síntomas no asignes un síndrome doloroso. Nunca identifiques una estructura lesionada por inferencia aislada. No modifiques el registro ni las decisiones de seguridad. Las propuestas son para revisión profesional.\n\n'+
 Object.entries(d).filter(([,v])=>v!==undefined).map(([k,v])=>k+': '+(Array.isArray(v)?(v.length?'\n'+v.map(x=>'- '+(typeof x==='object'?JSON.stringify(x):String(x))).join('\n'):'Sin registros'):typeof v==='object'?JSON.stringify(v):String(v))).join('\n')+'\n\nBibliografía a consultar (verifica la disponibilidad de cada fuente, no presupongas acceso):\n'+bibliography.map(x=>'- '+x.title+': '+x.role).join('\n');
}
