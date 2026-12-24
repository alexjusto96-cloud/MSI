import test from 'node:test';
import assert from 'node:assert/strict';
import {modules} from './modules.js';
import {newCase,flags,evaluate,trialsFor,validTrial} from './protocol.js';
import {primaryConflict,retestConflict,evidenceCase,conflictCount} from './consistency.js';
import {summarizeTests} from './report.js';
import {guidedPlan} from './guided.js';
import {studyDraft,studyPrompt} from './study-assistant.js';
import {mergeRecords} from './storage-merge.js';
const done=(obs,symptom='worse',extra={})=>({status:'done',obs,obsBasis:'direct',symptom,correct:[],retest:'skip',notes:'',retestRecords:[],...extra});
const ret=(d,extra={})=>({dirs:[d],outcome:'better',quality:'comparable',...extra});
test('screening-only opens all regions without inventing negative flags, but honors former positive checks, pause and side',()=>{
 for(const m of Object.values(modules)){
  const c={...m.create(),screeningOnly:true,side:'D'};
  assert.deepEqual(c.flags,{});assert.equal(c.authorized,false);assert.equal(m.safety(c),'clear');
  assert.equal(studyDraft(c).control_de_seguridad,'No existe cribado médico automatizado ni comprobación registrada.');
  assert.equal(m.safety({...c,paused:true}),'pending');
  assert.equal(m.safety({...c,flags:{ces:'yes'}}),'emergency');
  if(m.region!=='lumbar')assert.equal(m.safety({...c,side:''}),'pending');
 }
});
test('primary numeric contradictions cannot support lumbar hypotheses, but original rows remain in report',()=>{
 const c={...newCase(),screeningOnly:true};
 for(const k of ['forward','rockback'])c.results[k]=done(['F'],'worse',{baselinePain:'6',primaryPain:'2',retestRecords:[ret('F')]});
 const original=structuredClone(c);
 assert.equal(evaluate(c).kind,'insufficient');assert.equal(conflictCount(c),2);
 const r=summarizeTests(trialsFor(c),c.results);assert.equal(r.primary.uncertain.length,2);assert.equal(r.retest.unclear.length,2);
 assert.equal(r.comparableRetests,0);assert.equal(guidedPlan(c).status,'review');assert.deepEqual(c,original);
 assert.ok(studyDraft(c).pruebas_documentadas.every(x=>x.inconsistencia));
});
test('contradictory retest excluded from favorable support but raw log remains',()=>{
 const c={...newCase(),screeningOnly:true};
 for(const k of ['forward','rockback'])c.results[k]=done(['F'],'worse',{baselinePain:'1',primaryPain:'4',retestRecords:[ret('F',{pain:'7'})]});
 assert.equal(evaluate(c).details.F.relieved.length,0);
 assert.equal(summarizeTests(trialsFor(c),c.results).retest.unclear.length,2);
 assert.equal(c.results.forward.retestRecords[0].pain,'7');
});
test('regional engines exclude contradictory primary and retest observations; no accidental direct evidence',()=>{
 for(const m of Object.values(modules).filter(x=>x.region!=='lumbar')){
  const c={...m.create(),screeningOnly:true,side:'I'};
  for(const t of m.trials.slice(0,2))c.results[t.key]=done([t.dirs[0]],'worse',{baselinePain:'5',primaryPain:'1',retestRecords:[ret(t.dirs[0])]});
  const e=m.evaluate(c);assert.equal(e.kind,'insufficient');assert.equal(e.done,0);assert.equal(summarizeTests(m.trials,c.results).primary.uncertain.length,2);
 }
});
test('regional guidance ranks history-related active tasks; no passive or accessory prompts; adverse stops suggestions',()=>{
 for(const [region,activity,id] of [['hip','walking','hgait'],['shoulder','overhead','sflex']]){
  const m=modules[region],c={...m.create(),screeningOnly:true,side:'I',history:{[activity]:'worse'}};
  const p=guidedPlan(c);assert.ok(p.next.some(x=>x.key===id));assert.ok(p.next.length<=3);assert.equal(new Set(p.next.map(x=>x.family)).size,p.next.length);
  assert.ok(p.next.every(x=>!/(pass|accessory)/i.test(x.key)));
  const t=m.trials[0];c.results[t.key]=done([t.dirs[0]],'worse',{after:'persistent'});
  assert.equal(guidedPlan(c).status,'review');assert.equal(guidedPlan(c).next.length,0);
 }
});
test('explicit symptom side can orient bilateral trial choice without adding evidence',()=>{
 const c={...newCase(),screeningOnly:true,history:{turn:'worse'},symptomSide:'I'};
 const p=guidedPlan(c);assert.ok(p.next.some(x=>x.key==='sidebendI'||x.key==='trunkrotI'));assert.equal(evaluate(c).pattern,null);
});
test('cross-tab merge preserves different case IDs and rejects conflicting changes to same case or deletion',()=>{
 const a={id:'a',notes:'old'},b={id:'b',notes:'old'},a2={...a,notes:'mine'},b2={...b,notes:'other'};
 assert.deepEqual(mergeRecords([a,b],[a2,b],[a,b2]),[a2,b2]);
 assert.deepEqual(mergeRecords([a],[a2],[a,b]),[a2,b]);
 assert.throws(()=>mergeRecords([a],[a2],[{...a,notes:'other'}]),/misma valoración/);
 assert.throws(()=>mergeRecords([a],[],[{...a,notes:'other'}]),/misma valoración/);
 assert.deepEqual(mergeRecords([a,b],[b],[a,b]),[b]);
});
