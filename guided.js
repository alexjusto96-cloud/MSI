/* Heuristic prioritisation of documentation, not a validated abbreviated MSI exam.
   A review checkpoint never changes the classifier or treats missing tests as negative. */
import {safety,evaluate,trialsFor,validTrial,getRetests,symptomHasRetest,directions} from './protocol.js';
import {lumbarSource,sourceFamily} from './lumbar-source.js';
import {lumbarDifferential} from './differential.js';
export const examModes={quick:'Screening rápido',guided:'Valoración guiada',full:'Catálogo completo'};
export const examMode=c=>c?.region&&c.region!=='lumbar'?'full':Object.hasOwn(examModes,c?.examMode)?c.examMode:'guided';
export const reviewTargets={quick:8,guided:15};
const names=t=>t.name+(t.side?' · '+(t.side==='D'?'Derecha':'Izquierda'):'');
const core=['standalign','forward','return','sidebend','sitting','knee','rockback'];
const activity={standing:['standalign'],sitting:['sitting'],bend:['forward'],return:['return'],turn:['sidebend','trunkrot']};
const focused=['forward','return','sidebend','trunkrot','sitting','knee','supine','fallout','proneknee','pronehip','pronerotIR','pronerotER','rockback','arm','standalign','pronealign','quadalign','doublehip','supinelegs','sidehip','sidealign','standhip','supineshoulder','sideabd','sideadd'];
export function guidedPlan(c,{currentKey='',evaluateResult}={}){
 const mode=examMode(c),catalog=trialsFor(c),results=c.results||{},valid=catalog.filter(t=>validTrial(t,results[t.key])),performed=valid.filter(t=>results[t.key].status==='done');
 const attempted=catalog.filter(t=>results[t.key]?.status==='done').length,omitted=valid.length-performed.length;
 const base={mode,performed:performed.length,attempted,omitted,target:reviewTargets[mode]||null,next:[],review:false,reason:'',status:'blocked'};
 if(safety(c)!=='clear'||c.region&&c.region!=='lumbar')return {...base,reason:'No se proponen pruebas sin comprobación de seguridad de esta región.'};
 if(mode==='full')return {...base,status:'full',reason:'Exploración libre.'};
 const e=evaluateResult||evaluate(c);
 if(['candidate','suggestive','ambiguous'].includes(e.kind))base.hypothesis=e.label;
 const completedFamilies=new Set(performed.map(sourceFamily)),visitedPositions=new Set(performed.map(t=>t.group));
 const blocked=new Set(catalog.filter(t=>getRetests(results[t.key]).some(m=>m.outcome==='worse')||(results[t.key]?.symptom==='worse'&&['persistent'].includes(results[t.key]?.after))||['distal','different'].includes(results[t.key]?.distribution)).map(sourceFamily));
 const recordNeedsReview=catalog.some(t=>results[t.key]?.status==='done'&&(getRetests(results[t.key]).some(m=>m.outcome==='worse')||results[t.key]?.symptom==='worse'&&results[t.key]?.after==='persistent'||['distal','different'].includes(results[t.key]?.distribution)));
 const hasCandidate=e.kind==='candidate'&&e.pattern&&e.sourceComparison?.[e.pattern]?.compatible&&performed.length>=5&&visitedPositions.size>=2;
 if(recordNeedsReview)return {...base,status:'review',review:true,reason:'Hay una respuesta adversa, persistente o de distribución diferente. Revisa la tolerancia y seguridad antes de plantear más exploración; no se sugiere repetir la familia.'};
 if(attempted>=base.target)return {...base,status:'review',review:true,reason:'Has alcanzado el punto de revisión de esta modalidad. Revisa los resultados; si faltan datos, amplía la exploración de forma selectiva. Este límite es organizativo, no diagnóstico.'};
 if(hasCandidate)return {...base,status:'review',review:true,reason:'El motor tiene una hipótesis provisional compatible con su contraste parcial. Revisa las alternativas y los datos ausentes; puedes terminar la documentación o ampliar el contraste. No equivale a diagnóstico.'};
 const history=c.history||{},historyTasks=new Set(Object.entries(activity).flatMap(([k,ids])=>history[k]==='worse'||history[k]==='better'?ids:[]));
 const initial=performed.length<3;
 const differential=c.mode==='asymptomatic'?null:lumbarDifferential(c,e);
 const hypotheses=[differential?.main,...(differential?.alternatives||[])].filter(Boolean).slice(0,3).map(x=>x.name);
 const differentialTargets=new Map((differential?.next||[]).map((x,i)=>[x.family,{...x,rank:i}]));
 const observed=c.mode==='asymptomatic'?[]:['F','E','R'].filter(d=>e.details[d]?.observed.length||e.details[d]?.provoked.length||e.details[d]?.association.length);
 const reported=c.mode==='asymptomatic'?[]:['F','E','R'].filter(d=>history[d]==='worse'||history[d]==='better');
 const ranks=catalog.filter(t=>t.key!==currentKey&&!t.legacy&&!t.documentary&&focused.includes(t.id)&&lumbarSource[t.id]?.dirs.length&&!validTrial(t,results[t.key])&&results[t.key]?.status!=='skip'&&!blocked.has(sourceFamily(t))).map(t=>{
  const fam=sourceFamily(t),src=lumbarSource[t.id],sameFamily=completedFamilies.has(fam),started=results[t.key]?.status==='done';
  const contextual=historyTasks.has(t.id),target=differentialTargets.get(fam),hits=observed.filter(d=>src.dirs.includes(d)),reportedHits=reported.filter(d=>src.dirs.includes(d));
  let score=0,reason='';
  if(started){score+=90;reason='Completar el registro ya empezado.';}
  if(initial&&core.includes(t.id)){score+=32-core.indexOf(t.id);if(!reason)reason='Contexto inicial de alineación o movimiento; no es una batería obligatoria.';}
  if(contextual){score+=initial?44:16;if(!started)reason='Relacionado con una actividad descrita en la anamnesis; no implica una causa.';}
  if(reportedHits.length){score+=initial?20:8;if(!reason)reason='Contrastar la dirección referida ('+reportedHits.map(d=>directions[d].toLowerCase()).join(' y ')+').';}
  if(!initial&&target&&observed.length){score+=44-target.rank*4;if(!started)reason=target.reason+(hypotheses.length>=2?' Contraste: '+hypotheses.join(' frente a ')+'.':'');}
  if(hits.length){score+=14*hits.length;if(!reason)reason='Contrastar el movimiento observado en otro contexto.';}
  if(src.scope==='movement')score+=6;
  if(!sameFamily)score+=14;else score-=25;
  if(!visitedPositions.has(t.group))score+=8;
  // Respect efficient transitions without allowing them to dominate differential relevance.
  if(t.group===catalog.find(x=>x.key===currentKey)?.group&&performed.length)score+=3;
  return {key:t.key,name:names(t),family:fam,reason:reason||(sameFamily?'Contraste de lado o variante, si es pertinente; no es evidencia independiente.':'Ampliar la observación en una familia aún no documentada.'),ref:src.pages,score,index:catalog.indexOf(t)};
 }).sort((a,b)=>b.score-a.score||a.index-b.index);
 // At most one suggested trial from each family. No automatic selection of both sides.
 const seen=new Set(),next=[];
 for(const a of ranks){if(seen.has(a.family))continue;seen.add(a.family);next.push(a);if(next.length===3)break;}
 if(!next.length)return {...base,status:'review',review:true,reason:'No hay más pruebas priorizadas. Revisa la información disponible; las no realizadas no cuentan como negativas.'};
 const current=catalog.find(t=>t.key===currentKey),r=results[currentKey];
 const retestOpportunity=current&&c.mode==='symptomatic'&&validTrial(current,r)&&r.status==='done'&&symptomHasRetest(r)&&r.obsBasis==='direct'&&r.obs.some(d=>current.dirs.includes(d))&&!getRetests(r).length;
 return {...base,status:initial?'initial':'contrast',next,reason:initial?'Exploración inicial selectiva':'Contraste de hallazgos y dudas',retestOpportunity:!!retestOpportunity};
}
