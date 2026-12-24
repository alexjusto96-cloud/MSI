/* Bibliographic map and local consultation draft. No generative model or network call.
   Only titles/roles and original structured summaries; no book contents distributed. */
import {editionSection,englishLumbarPatterns} from './editions.js';
import {moduleFor} from './modules.js';
import {validTrial,getRetests,symptoms,retests,retestQualities,historyResponses} from './protocol.js';
import {lumbarSource,patternPages} from './lumbar-source.js';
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
// Data allowlist; never export date, code, id, context, notes, photos, free text, comparisons or flags.
export function studyDraft(c){
 const m=moduleFor(c);
 if(m.safety(c)!=='clear')return null;
 const e=m.evaluate(c),trials=m.trialsFor?.(c)||m.trials,results=c.results||{};
 const entries=trials.flatMap(t=>{
  const r=results[t.key];if(!r||r.status!=='done'||!validTrial(t,r))return [];
  const observed=r.obs.map(d=>m.directions[d]||({N:'Sin alteración aparente',U:'No interpretable'}[d]||'')).filter(Boolean);
  return [{prueba:t.name,lado:['D','I'].includes(t.side)?t.side:['D','I'].includes(c.side)?c.side:null,observacion:observed,base:['direct','proxy','unknown'].includes(r.obsBasis)?r.obsBasis:'unknown',sintoma:symptoms[r.symptom],retests:getRetests(r).map(x=>({correcciones:x.dirs.map(d=>m.directions[d]),respuesta:retests[x.outcome],comparabilidad:retestQualities[x.quality||'unknown']})),referencia:'Sahrmann, ed. española 2005, pp. '+(m.region==='lumbar'?lumbarSource[t.id]?.pages||t.ref:t.ref)+'; ed. inglesa 2002, sección cap. 6 pp. '+editionSection(m.region).exam+' (sin correspondencia exacta de esta prueba)'}];
 });
 const history=m.historyItems.filter(([k])=>Object.hasOwn(historyResponses,c.history?.[k])).map(([k,n])=>({actividad:n,respuesta:historyResponses[c.history[k]]}));
 return {region:m.name,modo:c.mode==='asymptomatic'?'Descriptivo sin síntomas':'Con síntomas habituales',historia_estructurada:history,pruebas_documentadas:entries,omitidas:trials.filter(t=>results[t.key]?.status==='skip').length,pendientes_o_incompletas:trials.filter(t=>!validTrial(t,results[t.key])).length,hipotesis_del_motor:e.label,referencia_hipotesis:m.region==='lumbar'&&e.pattern?'Sahrmann, ed. inglesa 2002, apéndice pp. '+englishLumbarPatterns[e.pattern]?.appendix+'; ed. española 2005 pp. '+patternPages[e.pattern]:null};
}
export function studyPrompt(c){
 const d=studyDraft(c);if(!d)return null;
 return 'CASO DIDÁCTICO: solo utilizar con datos ficticios o irreversiblemente anonimizados.\nConsulta los textos a los que tengas acceso autorizado, sin inventar citas ni atribuciones. Separa la observación, las hipótesis funcionales MSI y explicaciones biomecánicas alternativas; no identifiques una estructura lesionada sin evidencia. Contrasta qué datos faltan, propón como máximo tres cuestiones de exploración a revisar por el evaluador y explica su aportación diferencial. No interpretes pruebas omitidas o pendientes como negativas, ni cambies las conclusiones de seguridad. Las referencias de otras obras son una guía de búsqueda, no evidencias ya comprobadas.\n\n'+JSON.stringify(d,null,2)+'\n\nBibliografía a consultar (las fuentes pueden no estar disponibles en el asistente externo):\n'+bibliography.map(x=>'- '+x.title+': '+x.role).join('\n');
}
