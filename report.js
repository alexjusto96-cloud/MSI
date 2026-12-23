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
const number=v=>v!==undefined&&v!==null&&v!==''&&Number.isFinite(Number(v))?Number(v):null;
function primaryCategory(r){
 // A conflict between optional numeric values and their selected categorical
 // response is displayed for review rather than silently treating it as 0 → 0.
 const basal=number(r.baselinePain),during=number(r.primaryPain);
 const conflict=(r.symptom==='none'&&((basal!==null&&basal!==0)||(during!==null&&during!==0)))||
   (['same','present','worse'].includes(r.symptom)&&during===0)||
   (['same','better'].includes(r.symptom)&&basal===0)||
   (basal!==null&&during!==null&&(
     (r.symptom==='worse'&&during<=basal)||
     (r.symptom==='better'&&during>=basal)||
     (r.symptom==='same'&&during!==basal)));
 if(conflict)return {category:'uncertain',note:'La respuesta seleccionada y las intensidades registradas no coinciden: revisar.'};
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
     retest[m.outcome].push({...entry,m,modIndex,note});
     totalRetests++;
     if(m.quality==='comparable')comparableRetests++;
   }
   if(!modifications.length&&r.obs.some(d=>t.dirs.includes(d))&&symptomHasRetest(r))withoutRetest.push(entry);
 }
 return {primary,retest,omitted,pending,incomplete,withoutRetest,totalDone,totalRetests,comparableRetests,total:trials.length};
}
