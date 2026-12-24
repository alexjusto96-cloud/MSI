import {primaryConflict,retestConflict} from './consistency.js';
/* Descriptive report only. No inputs or scores are added to the hypothesis engines. */
import {validTrial,getRetests,symptomHasRetest} from './protocol.js';

export const primaryGroups=[
 ['symAltered','Tests sintomáticos con alteración del movimiento','Síntoma habitual presente y hallazgo de movimiento registrado.'],
 ['symNormal','Tests sintomáticos sin alteración del movimiento aparente','Síntoma habitual presente; se marcó sin alteración aparente.'],
 ['asymAltered','Tests asintomáticos con alteración del movimiento','Sin síntoma habitual antes ni durante (0 → 0); hay un hallazgo registrado.'],
 ['asymNormal','Tests asintomáticos sin alteración del movimiento aparente','Sin síntoma habitual antes ni durante (0 → 0); sin alteración aparente.'],
 ['relief','Tests que alivian los síntomas sin corrección','El síntoma existía antes y disminuye o desaparece durante la prueba primaria.'],
 ['uncertain','Tests no interpretables o con respuesta dudosa','No se puede determinar la categoría con los datos registrados.']
];
export const retestGroups=[
 ['better','Retest: mejora','Disminuye o desaparece el síntoma respecto a la prueba primaria.'],
 ['same','Retest: sin cambios','El síntoma habitual no cambia respecto a la prueba primaria.'],
 ['worse','Retest: empeora','El síntoma habitual aumenta respecto a la prueba primaria.'],
 ['unclear','Retest: respuesta dudosa','No puede compararse o aparece una molestia diferente.']
];
const blank=(defs)=>Object.fromEntries(defs.map(([k])=>[k,[]]));
function primaryCategory(r){
 const conflict=primaryConflict(r);
 if(conflict)return {category:'uncertain',note:conflict};
 if(r.symptom==='better')return {category:'relief'};
 if(r.symptom==='unclear'||r.obs.includes('U'))return {category:'uncertain'};
 const altered=!r.obs.includes('N');
 if(r.symptom==='none')return {category:altered?'asymAltered':'asymNormal'};
 if(['worse','same','present'].includes(r.symptom))return {category:altered?'symAltered':'symNormal'};
 return {category:'uncertain'};
}
export function summarizeTests(trials,results={}){
 const primary=blank(primaryGroups),retest=blank(retestGroups),omitted=[],pending=[],incomplete=[],withoutRetest=[];
 let totalDone=0,totalRetests=0,comparableRetests=0;
 for(const [index,t] of trials.entries()){
   const r=results?.[t.key],entry={t,index,r};
   if(!r||!r.status){pending.push(entry);continue}
   if(r.status==='skip'){omitted.push(entry);continue}
   if(!validTrial(t,r)){incomplete.push(entry);continue}
   totalDone++;
   const {category,note}=primaryCategory(r);
   primary[category].push({...entry,note});
   const modifications=getRetests(r);
   for(const [modIndex,m] of modifications.entries()){
     if(!Object.hasOwn(retest,m.outcome))continue;
     const issue=retestConflict(r,m);
     retest[issue?'unclear':m.outcome].push({...entry,m,modIndex,note:issue||note});
     totalRetests++;
     if(m.quality==='comparable'&&!issue)comparableRetests++;
   }
   if(!modifications.length&&r.obs.some(d=>t.dirs.includes(d))&&symptomHasRetest(r))withoutRetest.push(entry);
 }
 return {primary,retest,omitted,pending,incomplete,withoutRetest,totalDone,totalRetests,comparableRetests,total:trials.length};
}
