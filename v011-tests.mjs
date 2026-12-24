import test from 'node:test';
import assert from 'node:assert/strict';
import {newCase,flags,evaluate,trialsFor} from './protocol.js';
import {guidedPlan,examMode} from './guided.js';
import {sourceFamily} from './lumbar-source.js';
import {patientIndex,matchingPatient,searchPatients,patientIndexCsv,newPatientCode} from './patients.js';
import {englishLumbarPatterns,englishRegions} from './editions.js';
import {studyDraft,studyPrompt,bibliography} from './study-assistant.js';
const clear=(extra={})=>({...newCase(),flags:Object.fromEntries(flags.map(x=>[x.id,'no'])),authorized:true,...extra});
const done=(obs=['N'],symptom='none',extra={})=>({status:'done',obs,obsBasis:'direct',symptom,correct:[],notes:'',retestRecords:[],...extra});
const ret=(dirs,outcome='better')=>({dirs,outcome,quality:'comparable'});
test('all regions default to guided; explicitly full remains available',()=>{
 assert.equal(examMode(newCase()),'guided');assert.equal(examMode({region:'hip',examMode:'guided'}),'guided');assert.equal(guidedPlan(clear({examMode:'full'})).status,'full');
});
test('all safety gates override guidance and study prompts',()=>{
 for(const c of [newCase(),clear({paused:true}),clear({flags:{...clear().flags,ces:'yes'}}),clear({flags:{...clear().flags,trauma:'yes'}})]){assert.equal(guidedPlan(c).status,'blocked');assert.deepEqual(guidedPlan(c).next,[]);assert.equal(studyDraft(c),null);assert.equal(studyPrompt(c),null);}
});
test('anamnesis changes initial suggestions without implying classification',()=>{
 for(const [k,key] of [['bend','forward'],['return','return'],['sitting','sitting'],['standing','standalign']]){
  const c=clear({history:{[k]:'worse'}});const p=guidedPlan(c);assert.equal(p.next[0].key,key,k);assert.equal(evaluate(c).pattern,null);
 }
});
test('suggestions max three family-distinct, no completed/omitted/current/legacy/descriptive',()=>{
 const c=clear({results:{forward:done(['F'],'worse'),return:{status:'skip'},sidebendD:done(['R'],'none')}});
 const p=guidedPlan(c,{currentKey:'sitting'});
 assert.ok(p.next.length>0&&p.next.length<=3);assert.equal(new Set(p.next.map(x=>x.family)).size,p.next.length);
 assert.ok(p.next.every(x=>!['forward','return','sidebendD','sitting'].includes(x.key)&&!trialsFor(c).find(t=>t.key===x.key).legacy&&!trialsFor(c).find(t=>t.key===x.key).documentary&&x.ref));
});
test('guided adapts to recorded movement findings and keeps original evaluation untouched',()=>{
 const c=clear({results:{forward:done(['F'],'worse'),standalign:done(['N'],'none'),return:done(['E'],'worse')}});
 const orig=structuredClone(c),e=evaluate(c),p=guidedPlan(c);
 assert.equal(p.status,'contrast');assert.ok(p.next.length>0);assert.ok(p.next.some(x=>x.reason.includes('flexión')||x.reason.includes('extensión')||x.reason.includes('observado')));
 assert.deepEqual(c,orig);assert.deepEqual(evaluate(c),e);
});
test('adverse retest or new distal/persistent symptom prompts review rather than more maneuvers',()=>{
 for(const r of [done(['F'],'worse',{retestRecords:[ret(['F'],'worse')]}),done(['F'],'worse',{after:'persistent'}),done(['F'],'unclear',{distribution:'different'})]){
  const p=guidedPlan(clear({results:{forward:r}}));assert.equal(p.status,'review');assert.deepEqual(p.next,[]);assert.match(p.reason,/seguridad/);
 }
});
test('rapid and guided points of review are organizational, not diagnostic; omitted do not consume attempt budget',()=>{
 const t=trialsFor(clear()).slice(0,15);
 const results=Object.fromEntries(t.map(x=>[x.key,done()]));const c=clear({examMode:'quick',results});
 assert.equal(guidedPlan(c).status,'review');assert.equal(guidedPlan(c).attempted,15);assert.equal(evaluate(c).pattern,null);
 c.examMode='guided';assert.equal(guidedPlan(c).status,'review');
 c.results=Object.fromEntries(t.slice(0,7).map(x=>[x.key,done()]));c.results[t[7].key]={status:'skip'};c.examMode='quick';
 const p=guidedPlan(c);assert.equal(p.attempted,7);assert.equal(p.omitted,1);assert.notEqual(p.status,'review');assert.equal(evaluate(c).done,7);
});
test('pure sagittal candidate asks for rotational contrast before early review; classifier unchanged',()=>{
 const c=clear({results:{forward:done(['F'],'worse',{retestRecords:[ret(['F'])]}),rockback:done(['F'],'worse',{retestRecords:[ret(['F'])]}),return:done(),sidebendD:done(),sitting:done()}});
 assert.equal(evaluate(c).kind,'candidate');const p=guidedPlan(c);assert.equal(p.status,'contrast');assert.ok(p.next.length>0);c.results.trunkrotD=done();const reviewed=guidedPlan(c);assert.equal(reviewed.status,'review');assert.match(reviewed.reason,/provisional/);assert.equal(evaluate(c).kind,'candidate');
});
test('retetst opportunity conditional on documented direct familiar symptom, never required',()=>{
 const c=clear({results:{forward:done(['F'],'worse')}});
 assert.equal(guidedPlan(c,{currentKey:'forward'}).retestOpportunity,true);
 c.results.forward.obsBasis='proxy';assert.equal(guidedPlan(c,{currentKey:'forward'}).retestOpportunity,false);
});
test('asymptomatic result never receives syndrome or symptom-driven retest',()=>{
 const c=clear({mode:'asymptomatic',results:{forward:done(['F'],'none')}});assert.equal(evaluate(c).kind,'descriptive');assert.equal(guidedPlan(c,{currentKey:'forward'}).retestOpportunity,false);
});
test('patient grouping exact trimmed code; empty codes excluded, dates sort',()=>{
 const cs=[{id:'a',code:'DEP-1',date:'2026-01-01'},{id:'b',code:' DEP-1 ',date:'2026-04-01'},{id:'c',code:'dep-1',date:'2026-02-01'},{id:'d',code:'',date:'2026-12-01'}];
 const groups=patientIndex(cs);assert.equal(groups.length,2);assert.equal(groups[0].code,'DEP-1');assert.equal(groups[0].last,'2026-04-01');assert.equal(matchingPatient(cs,'DEP-1').length,2);assert.equal(searchPatients(cs,'dep').length,2);assert.equal(searchPatients(cs,'missing').length,0);
});
test('patient CSV includes only exact group code, count, last date; formula guarded',()=>{
 const csv=patientIndexCsv([{code:'=1+1',date:'2026-04-01',notes:'SECRET',id:'SECRET-ID',results:{foo:'SECRET-FINDING'}}]);assert.ok(csv.startsWith('\uFEFF'));assert.match(csv,/"'=1\+1";"1";"2026-04-01"/);assert.ok(!csv.includes('SECRET'));
});
test('local study draft excludes identifiers, photos, free text, invalid or omitted entries',()=>{
 const c=clear({code:'PRIVATE_CODE',id:'PRIVATE_ID',date:'PRIVATE_DATE',side:'PRIVATE_SIDE',context:'PRIVATE_CONTEXT',baseline:'PRIVATE_BASELINE',notes:'PRIVATE_NOTES',results:{forward:done(['F'],'worse',{photos:['PRIVATE_PHOTO'],notes:'PRIVATE_TRIAL',retestRecords:[{...ret(['F']),note:'PRIVATE_MOD'}]}),sitting:{status:'skip',notes:'PRIVATE_SKIP'},return:{status:'done',obs:[]}},history:{bend:'worse',weird:'PRIVATE_HISTORY'}});
 const d=studyDraft(c);assert.equal(d.pruebas_documentadas.length,1);assert.equal(d.omitidas,1);assert.equal(d.pendientes_o_incompletas,57);assert.match(d.pruebas_documentadas[0].referencia,/Sahrmann/);const s=studyPrompt(c);assert.ok(!s.includes('PRIVATE_'));assert.ok(s.includes('ficticios o irreversiblemente anonimizados'));assert.equal(bibliography.length,8);
});

test('new patient codes are locally generated and distinct without names or identifying information',()=>{
 const a=newPatientCode([]),b=newPatientCode([{code:a,date:'2026-01-01'}]);assert.match(a,/^P-[A-F0-9]{8}$/);assert.notEqual(a,b);
});

test('original English edition crosswalk records only verified appendix/section ranges',()=>{
 assert.deepEqual(Object.values(englishLumbarPatterns).map(x=>x.appendix),['110–111','112–113','114–115','116–117','118–119']);assert.equal(englishRegions.lumbar.exam,'264–327');assert.equal(englishRegions.shoulder.exam,'328–366');
});
