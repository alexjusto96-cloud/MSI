import {evidenceCase,hasAdverseResponse} from './consistency.js';
/* Documentation priorities, not validated diagnostic ranking. No signs or diagnoses
   are inferred from range asymmetry, pain alone or missing tests. */
import {safety,evaluate,trialsFor,patterns,directions,validTrial,getRetests,legacySuperseded} from './protocol.js';
import {lumbarSource,sourceFamily} from './lumbar-source.js';
const labels={F:'flexión lumbar',E:'extensión lumbar',R:'rotación / asimetría lumbar'};
const unique=a=>[...new Set(a)];
const names=(t)=>t.name+(t.side?' · '+(t.side==='D'?'Derecha':'Izquierda'):'');
const neededFor=(key,counts)=>{
 if(key==='R')return [...(counts.R<1?['R']:[]),...(counts.F<2?['F']:[]),...(counts.E<1?['E']:[])];
 if(key==='FR'&&counts.FR<1)return [...(counts.F<2?['F']:[]),...(counts.R<1?['R']:[])];
 if(key==='ER'&&counts.ER<1)return [...(counts.E<1?['E']:[]),...(counts.R<1?['R']:[])];
 if(key==='F'&&counts.F<1)return ['F'];
 if(key==='E'&&counts.E<1)return ['E'];
 return [];
};
export function lumbarDifferential(c,e=evaluate(c)){
 c=evidenceCase(c);
 if(safety(c)!=='clear'||c.mode==='asymptomatic')return null;
 const catalog=trialsFor(c),observed=Object.keys(labels).filter(d=>e.details[d].observed.length||e.details[d].provoked.length||e.details[d].history.length||e.details[d].association.length);
 const verified=Object.keys(labels).filter(d=>e.details[d].directDistinct>0);
 const competing=Object.keys(labels).filter(d=>e.details[d].suggested||e.details[d].provoked.length||e.details[d].mixed.length);
 const pattern=e.pattern;
 let alternativeKeys=[];
 if(pattern){
  if(pattern.length===2)alternativeKeys=[...pattern]; // separate components before presuming both causal
  else alternativeKeys=['FR','ER'].filter(k=>k.includes(pattern)&&k.split('').some(d=>d!==pattern&&observed.includes(d)));
  // R is a published differential when both directional symptom contexts compete.
  if(pattern!=='R'&&competing.includes('R')&&(competing.includes('F')||competing.includes('E')))alternativeKeys.push('R');
  if(pattern==='R'&&observed.includes('F'))alternativeKeys.push('FR');
  if(pattern==='R'&&observed.includes('E'))alternativeKeys.push('ER');
 }else if(observed.length){
  alternativeKeys=['F','E','R','FR','ER'].filter(k=>k.split('').every(d=>observed.includes(d)));
 }
 alternativeKeys=unique(alternativeKeys).filter(k=>k!==pattern);
 const describe=k=>{
  const ds=k.split(''),source=e.sourceComparison?.[k];
  const support=unique([...ds.flatMap(d=>e.details[d].provokedDirect.map(n=>n+' · aumento del síntoma con '+labels[d])),...ds.flatMap(d=>e.details[d].relieved.map(n=>n+' · mejoría al corregir '+labels[d])),...(e.combined[k]||[]).map(n=>n+' · corrección conjunta; no individualiza componentes')]);
  const signs=unique(ds.flatMap(d=>e.details[d].direct.map(x=>x.key+' · '+labels[d])));
  const contrary=unique([...ds.flatMap(d=>[...e.details[d].notRelieved,...e.details[d].adverse].map(n=>n+' · respuesta sin mejora o adversa')), ...Object.keys(labels).filter(d=>!ds.includes(d)&&competing.includes(d)).map(d=>'Dirección sintomática competidora: '+labels[d]),...(source?.opposing?['El contraste parcial de la publicación señala direcciones competidoras.']:[])]);
  const missing=unique([...(source?.missing||[]), ...ds.filter(d=>!e.details[d].directDistinct).map(d=>'Falta observación directa de '+labels[d]+'.'),...ds.filter(d=>!e.details[d].relieved.length&&!(e.combined[k]?.length)).map(d=>'Falta una comparación favorable de '+labels[d]+'.')]);
  return {key:k,name:patterns[k],source:source?.status||'',support,signs,contrary,missing};
 };
 // Missing clinical information; never interpret an omitted test as negative.
 const relevantKeys=unique([...(pattern?[pattern]:[]),...alternativeKeys]);
 const targets=unique(relevantKeys.flatMap(k=>neededFor(k,e.sourceComparison[k].counts)));
 const needingCorrection=unique(relevantKeys.flatMap(k=>k.split('').filter(d=>!e.details[d].relieved.length&&!(e.combined[k]?.length))));
 const focus=unique([...targets,...needingCorrection,...(e.kind==='ambiguous'?competing:[]),...verified.filter(d=>!e.details[d].supported)]);
 const blockedFamilies=new Set(catalog.filter(t=>getRetests(c.results?.[t.key]).some(m=>m.outcome==='worse')).map(sourceFamily));
 const candidates=catalog.filter(t=>!t.legacy&&!t.documentary&&!validTrial(t,c.results?.[t.key])&&c.results?.[t.key]?.status!=='skip'&&!blockedFamilies.has(sourceFamily(t))&&lumbarSource[t.id]?.dirs.length).map((t,index)=>{
  const src=lumbarSource[t.id],ds=focus.filter(d=>src.dirs.includes(d));
  if(focus.length&&!ds.length)return null;
  const independent=ds.some(d=>!e.details[d].direct.some(x=>x.id===sourceFamily(t)));
  const target=ds.find(d=>targets.includes(d));
  const score=(c.results?.[t.key]?.status==='done'?100:0)+(target?30:0)+(independent?12:0)+(src.scope==='movement'?8:0)+(ds.length?2:0);
  return {key:t.key,name:names(t),ref:src.pages,reason:target?'Pendiente de documentar el comportamiento del síntoma con '+labels[target]+'.':ds.length?'Contrastar '+ds.map(d=>labels[d]).join(' y ')+(independent?' en otra familia de maniobras.':'; mismo tipo de prueba, no cuenta como familia independiente.'):'Completar cobertura de posiciones y movimientos.',family:sourceFamily(t),score,index};
 }).filter(Boolean).sort((a,b)=>b.score-a.score||a.index-b.index);
 const seen=new Set(),next=[];
 for(const a of candidates){if(seen.has(a.family))continue;seen.add(a.family);next.push(a);if(next.length===4)break;}
 // Factors are triggered by actual selected source cues, not by the label of the syndrome.
 const cueFactors=[
  {ids:['forward','supine','rockback','doublehippassive'],cues:['lumbarFirst','earlyFlex','endFlex','hipLimited','lumbar'],name:'Relación de movilidad cadera–lumbar',check:'Contrastar rango y secuencia de ambas regiones. El hallazgo no demuestra rigidez muscular ni lesión.'},
  {ids:['return','pronehip','pronehipflex'],cues:['lumbarFirst','extension'],name:'Coordinación de extensión de cadera y lumbar',check:'Contrastar la secuencia extensora y el efecto de modificarla. No se deduce debilidad glútea ni abdominal.'},
  {ids:['knee','supine','fallout','sidehip','proneknee','pronerot','pronerotIR','pronerotER','rockback','arm'],cues:['rotation','earlyRotation','pelvis'],name:'Control relativo de rotación lumbopélvica',check:'Comparar lados y sentidos, y observar si cambia el síntoma al limitar el giro. No se identifica un músculo causal.'}
 ];
 const factors=cueFactors.flatMap(f=>{
  const entries=catalog.filter(t=>!legacySuperseded(t,c)&&validTrial(t,c.results?.[t.key])&&c.results[t.key].status==='done'&&f.ids.includes(t.id)&&c.results[t.key].bookCues?.some(k=>f.cues.includes(k))).map(names);
  return entries.length?[{name:f.name,entries:unique(entries),check:f.check}]:[];
 });
 return {main:pattern?describe(pattern):null,alternatives:alternativeKeys.map(describe),next,factors};
}
