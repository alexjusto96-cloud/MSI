import {evidenceCase,conflictCount,hasAdverseResponse} from './consistency.js';
import {validTrial,getRetests,symptomHasRetest,retestQualities} from './protocol.js';
export function createRegionalEngine({directions,flags,trials,patternSpecs,patterns,proxy,regionLabel,documentary=new Set(),passiveTests=new Set(),initialTests=new Set(),jointAllowed=()=>true}){
function safety(c){
 if(flags.some(f=>f.urgency==='emergency'&&c.flags?.[f.id]==='yes'))return 'emergency';
 if(flags.some(f=>c.flags?.[f.id]==='yes'))return 'review';
 if(c.paused||!['D','I'].includes(c.side))return 'pending';
 if(c.screeningOnly===true)return 'clear';
 if(!c.authorized||flags.some(f=>c.flags?.[f.id]!=='no'))return 'pending';
 return 'clear';
}
const entry=()=>({observed:[],direct:[],indirect:[],unverified:[],provoked:[],provokedDirect:[],provocationTypes:[],relieved:[],qualifiedRelief:[],qualifiedReliefUsable:[],notRelieved:[],adverse:[],unclear:[],mixed:[],association:[],history:[],historyAgainst:[],accessoryRelief:[],symptomAssoc:[]});
const familyCount=obs=>new Set(obs.map(x=>x.id)).size;
const noteName=t=>t.name;
function evaluate(c){
 const gate=safety(c);
 if(gate!=='clear')return {kind:gate,label:gate==='emergency'?'Detener · evaluación urgente':gate==='review'?'Detener · valoración sanitaria':'Completar lado y comprobación de seguridad',details:{},complete:0};
 const conflicts=conflictCount(c);c=evidenceCase(c);
 const details=Object.fromEntries(Object.keys(directions).map(d=>[d,entry()]));
 const pair=Object.fromEntries(Object.entries(patternSpecs).filter(([,p])=>p.joint).map(([k])=>[k,{observed:[],retest:[],against:[],qualified:[]}]));
 let complete=0,done=0,omitted=[];
 for(const t of trials){
  const r=c.results?.[t.key];if(!validTrial(t,r))continue;
  complete++;if(r.status==='skip'){omitted.push({key:t.key,name:t.name,reason:r.notes});continue}
  done++;
  const obs=r.obs.filter(d=>details[d]),m=getRetests(r),has=symptomHasRetest(r),id=t.family,key=noteName(t);
  const direct=d=>r.obsBasis==='direct'&&!proxy.has(d)&&!documentary.has(t.id);
  for(const d of obs){
   const x=details[d],o={id,key};x.observed.push(o);
   if(direct(d))x.direct.push(o);else if(proxy.has(d)||r.obsBasis==='proxy'||documentary.has(t.id))x.indirect.push(o);else x.unverified.push(o);
   if(!has)continue;
   if(r.symptom==='worse'){x.symptomAssoc.push(key);if(obs.length===1){x.provoked.push(key);if(direct(d))x.provokedDirect.push(key)}else x.mixed.push(key)}
   for(const a of m.filter(m=>m.dirs.length===1&&m.dirs[0]===d)){
    if(a.outcome==='better'){
     if(direct(d)&&a.quality==='comparable')x.relieved.push(key);
     else{x.qualifiedRelief.push(key+' · '+retestQualities[a.quality||'unknown']);if(direct(d))x.qualifiedReliefUsable.push(key);if(proxy.has(d)&&a.quality==='comparable')x.accessoryRelief.push(key)}
    }
    if(a.outcome==='worse')x.adverse.push(key);
    if(a.outcome==='same'&&a.quality==='comparable')x.notRelieved.push(key);
   }
   if(!m.some(a=>a.quality==='comparable'&&a.dirs.includes(d)))x.unclear.push(key);
  }
  for(const [k,p] of Object.entries(pair)){
   const spec=patternSpecs[k];if(!spec.dirs.every(d=>obs.includes(d)))continue;
   // Combined components must be observed in a pertinent task.
   if(!jointAllowed(k,t))continue;
   p.observed.push({id,key});
   if(!has)continue;
   for(const a of m.filter(a=>a.dirs.length===spec.dirs.length&&spec.dirs.every(d=>a.dirs.includes(d)))){
    if(a.outcome==='better'&&a.quality==='comparable'&&spec.dirs.every(d=>direct(d)))p.retest.push(key);
    else if(a.outcome==='better')p.qualified.push(key);
    if(a.outcome==='worse'||(a.outcome==='same'&&a.quality==='comparable'))p.against.push(key);
   }
  }
 }
 for(const [d,x] of Object.entries(details)){
  x.distinct=familyCount(x.observed);x.directDistinct=familyCount(x.direct);x.usableDistinct=x.directDistinct;
  if(c.history?.[d]==='worse')x.history.push('Se refiere agravación en '+directions[d].toLowerCase()+'.');
  if(c.history?.[d]==='better')x.historyAgainst.push('Se refiere alivio en '+directions[d].toLowerCase()+'.');
  x.supported=!proxy.has(d)&&x.directDistinct>=2&&x.relieved.length>0;
  // Do not attribute a mixed symptomatic movement to a single direction without isolated correction.
  x.suggested=x.supported||(!proxy.has(d)&&x.directDistinct>=2&&(x.provokedDirect.length>0||x.qualifiedReliefUsable.length>0));
  x.accessoryHint=proxy.has(d)&&x.distinct>=2&&x.symptomAssoc.length>0&&x.accessoryRelief.length>0;
 }
 const status={},reasons=[];
 for(const [k,p] of Object.entries(patternSpecs)){
  const ds=p.dirs.map(d=>details[d]),joint=pair[k];
  const directAll=ds.every(x=>x.directDistinct>=2);
  const adverse=ds.some(x=>x.notRelieved.length||x.adverse.length||x.historyAgainst.length)||!!joint?.against.length;
  const jointSeen=(!p.joint||joint.observed.length>0)&&(!p.eligible||p.eligible(c));
  const corroborated=!p.accessory&&jointSeen&&directAll&&(ds.every(x=>x.supported)||!!joint?.retest.length);
  const oriented=p.accessory?jointSeen&&ds.every((x,i)=>proxy.has(p.dirs[i])?x.accessoryHint:x.suggested):jointSeen&&(corroborated||ds.every(x=>x.suggested));
  status[k]={state:corroborated&&!adverse?'candidate':oriented?'suggestive':ds.some(x=>x.distinct)?'observed':'insufficient',adverse};
 }
 let eligible=Object.keys(status).filter(k=>['candidate','suggestive'].includes(status[k].state));
 // A supported specific variant supersedes the corresponding base as an alternative,
 // not evidence for the base being wrong. Other competing hypotheses remain visible.
 const specific=eligible.filter(k=>patternSpecs[k].base);
 eligible=eligible.filter(k=>!specific.some(v=>patternSpecs[v].base===k));
 // Potentially coexisting patterns remain visible without forcing a single label.
 let kind='insufficient',pattern=null,label='Sin evidencia suficiente para clasificar '+regionLabel;
 if(eligible.length===1){pattern=eligible[0];kind=status[pattern].state;label=(kind==='suggestive'?'Orientativo · ':'')+patterns[pattern];}
 else if(eligible.length>1){kind='ambiguous';label='Hipótesis en contraste · '+regionLabel;reasons.push('Más de una hipótesis reúne indicios; no se fuerza una etiqueta única.');}
 if(pattern&&status[pattern].adverse)reasons.push('Existen respuestas discordantes: revisar tolerancia y contexto.');
 if(pattern&&patternSpecs[pattern].accessory)reasons.push('La observación no mide el movimiento accesorio intraarticular. Este patrón es un indicio que requiere evaluación especializada.');
 if(c.mode==='asymptomatic'){kind='descriptive';pattern=null;label='Registro descriptivo · '+regionLabel+' · sin síntomas';reasons.length=0}
 const components=Object.entries(details).map(([key,x])=>({key,label:directions[key],state:x.supported?'corroborated':x.suggested||x.accessoryHint?'orientative':x.distinct?'observed':'unrecorded',types:x.directDistinct,observed:x.distinct,discordant:!!(x.notRelieved.length||x.adverse.length||x.historyAgainst.length),relief:x.relieved.length,provocation:x.provokedDirect.length,proxy:proxy.has(key)}));
 if(conflicts)reasons.push(conflicts+' registro(s) con contradicciones excluidas del razonamiento.');
 return {kind,pattern,label,details,components,status,eligible:c.mode==='asymptomatic'?[]:eligible,combined:Object.fromEntries(Object.entries(pair).map(([k,p])=>[k,p.retest])),combinedQualified:Object.fromEntries(Object.entries(pair).map(([k,p])=>[k,p.qualified])),combinedAgainst:Object.fromEntries(Object.entries(pair).map(([k,p])=>[k,p.against])),pair,complete,done,total:trials.length,omitted,reasons};
}
function patternMatrix(c){
 c=evidenceCase(c);
 if(safety(c)!=='clear'||c.mode==='asymptomatic')return [];
 const a=evaluate(c);
 return Object.entries(patternSpecs).map(([k,p])=>{
  const support=[],against=[],missing=[];
  for(const d of p.dirs){const x=a.details[d],n=directions[d];
   if(x.distinct)support.push(n+': '+x.directDistinct+' familias directas / '+x.distinct+' documentadas.');
   if(x.provokedDirect.length)support.push('Provocación familiar aislada: '+x.provokedDirect.join('; '));
   if(x.relieved.length)support.push('Alivio con corrección comparable: '+x.relieved.join('; '));
   if(x.accessoryRelief.length)support.push('Indicio indirecto acompañado de alivio: '+x.accessoryRelief.join('; '));
   if(x.qualifiedRelief.length)missing.push('Mejora no atribuible: '+x.qualifiedRelief.join('; '));
   if(x.notRelieved.length||x.adverse.length)against.push(n+': '+[...x.notRelieved,...x.adverse].join('; '));
   against.push(...x.historyAgainst);
   if(proxy.has(d))missing.push('No se mide movimiento accesorio; requiere contraste especializado.');
   else if(!x.supported&&!a.pair?.[k]?.retest.length)missing.push(n+': falta observación independiente o corrección comparable.');
  }
  if(p.eligible&&!p.eligible(c))missing.push(p.requirement||'Faltan criterios específicos.');
  if(p.joint&&!a.pair?.[k]?.observed.length)missing.push('Falta observar los componentes en la misma tarea pertinente.');
  if(a.pair?.[k]?.retest.length)support.push('Corrección conjunta comparable: '+a.pair[k].retest.join('; '));
  if(a.pair?.[k]?.against.length)against.push('Corrección conjunta discordante: '+a.pair[k].against.join('; '));
  const state=a.status[k].state;
  return {key:k,name:p.n,group:p.group,status:state==='candidate'?'Hipótesis provisional':state==='suggestive'?'Patrón orientativo':state==='observed'?'Hallazgos pendientes':'Evidencia insuficiente',support,against,missing,ref:p.ref};
 });
}
function suggestNext(c,excludeKey=''){
 if(safety(c)!=='clear'||hasAdverseResponse(c))return [];
 const a=evaluate(c);
 return trials.filter(t=>t.key!==excludeKey&&!validTrial(t,c.results?.[t.key])).map((t,i)=>{
  let priority=10,reason='Completar documentación de tareas pendientes.';
  if(documentary.has(t.id)||passiveTests.has(t.id))return {...t,priority:-100,i,reason:'Solo documentar si existe evaluación cualificada previa o indicada; de lo contrario omitir.'};
  if(a.done<3&&initialTests.has(t.id)){priority=32-i;reason='Documentar tareas iniciales en rango tolerado.'}
  else if(c.mode==='symptomatic')for(const d of t.dirs){
   const x=a.details[d];let score=0,why='';
   if(x.adverse.length||x.notRelieved.length){score=64;why='Revisar discordancia sin repetir un gesto no tolerado.'}
   else if(x.distinct&& !x.observed.some(o=>o.id===t.family)&&!x.supported){score=45;why='Contrastar en otra familia de tareas: '+directions[d].toLowerCase()+'.'}
   if(score>priority){priority=score;reason=why}
  }
  return {...t,priority,i,reason};
 }).sort((a,b)=>b.priority-a.priority||a.i-b.i).filter(t=>t.priority>=0);
}

return {safety,evaluate,patternMatrix,suggestNext};
}
