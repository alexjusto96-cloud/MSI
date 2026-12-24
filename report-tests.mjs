import test from 'node:test';
import assert from 'node:assert/strict';
import {trials as lumbarTrials,evaluate,newCase,flags} from './protocol.js';
import {modules} from './modules.js';
import {summarizeTests} from './report.js';
const done=(obs,symptom,extra={})=>({status:'done',obs,symptom,retestRecords:[],...extra});
const retest=(dirs,outcome,quality)=>({dirs,outcome,quality});
test('four primary categories are mutually exclusive and count each test/side once',()=>{
 const results={forward:done(['F'],'worse'),return:done(['N'],'worse'),sidebendD:done(['R'],'none'),sidebendI:done(['N'],'none'),sitting:done(['E'],'same'),kneeD:done(['R'],'present')};
 const r=summarizeTests(lumbarTrials,results);
 assert.equal(r.totalDone,6);assert.equal(r.primary.symAltered.length,3);assert.equal(r.primary.symNormal.length,1);assert.equal(r.primary.asymAltered.length,1);assert.equal(r.primary.asymNormal.length,1);
 assert.equal(Object.values(r.primary).flat().length,r.totalDone);
 assert.equal(r.totalDone+r.omitted.length+r.incomplete.length+r.pending.length,r.total);
});
test('primary relief 4→0 is not an asymptomatic test or a retest',()=>{
 const r=summarizeTests(lumbarTrials,{forward:done(['F'],'better',{baselinePain:'4',primaryPain:'0'}),return:done(['N'],'better',{baselinePain:'4',primaryPain:'1'})});
 assert.equal(r.primary.relief.length,2);assert.equal(r.primary.asymAltered.length,0);assert.equal(r.primary.asymNormal.length,0);assert.equal(r.totalRetests,0);
});
test('uncertain, omitted, incomplete and pending are not negative results',()=>{
 const r=summarizeTests(lumbarTrials,{forward:done(['F'],'unclear'),return:done(['U'],'none'),sidebendD:{status:'skip'},sidebendI:done([],'none'),sitting:{status:'done',obs:['N']}});
 assert.equal(r.primary.uncertain.length,2);assert.equal(r.omitted.length,1);assert.equal(r.incomplete.length,2);assert.equal(r.pending.length,r.total-5);assert.equal(r.primary.asymNormal.length,0);
});
test('contradictory numerical scores stay in review group without modifying the record',()=>{
 const results={forward:done(['F'],'none',{baselinePain:'4',primaryPain:'0'}),return:done(['E'],'same',{primaryPain:'0'}),sitting:done(['F'],'worse',{baselinePain:'5',primaryPain:'3',retestRecords:[retest(['F'],'better','comparable')]})};
 const original=structuredClone(results);
 const r=summarizeTests(lumbarTrials,results);
 assert.equal(r.primary.uncertain.length,3);assert.ok(r.primary.uncertain.every(e=>e.note));assert.equal(r.retest.unclear.length,1);assert.ok(r.retest.unclear[0].note);assert.equal(r.comparableRetests,0);assert.deepEqual(results,original);
});
test('retest groups count modifications separately and keep quality explicit',()=>{
 const results={forward:done(['F','R'],'worse',{retestRecords:[retest(['F'],'better','comparable'),retest(['R'],'same','cointervention'),retest(['F','R'],'worse','not_comparable')]}),return:done(['E'],'worse',{retestRecords:[retest(['E'],'unclear','unknown')]})};
 const r=summarizeTests(lumbarTrials,results);
 assert.equal(r.totalDone,2);assert.equal(r.totalRetests,4);assert.equal(r.comparableRetests,1);
 for(const k of ['better','same','worse','unclear'])assert.equal(r.retest[k].length,1);
 assert.equal(r.retest.worse[0].m.dirs.length,2);
});
test('no recorded retest does not mean negative and legacy records are preserved',()=>{
 const results={forward:done(['F'],'worse'),return:{status:'done',obs:['E'],symptom:'worse',correct:['E'],retest:'better'}};
 const r=summarizeTests(lumbarTrials,results);
 assert.equal(r.withoutRetest.length,1);assert.equal(r.retest.better.length,1);assert.equal(r.retest.better[0].m.quality,'unknown');assert.equal(r.retest.same.length,0);
});
test('skip overrides stale results; incomplete record with invalid correction is not tallied',()=>{
 const results={forward:{...done(['F'],'worse',{retestRecords:[retest(['F'],'better','comparable')]}),status:'skip'},return:done(['E'],'worse',{retestRecords:[retest(['F'],'better','comparable')]})};
 const r=summarizeTests(lumbarTrials,results);
 assert.equal(r.omitted.length,1);assert.equal(r.incomplete.length,1);assert.equal(r.totalRetests,0);assert.equal(r.totalDone,0);
});
test('same/present mean a reported familiar symptom, not provocation; 0→0 is separate',()=>{
 const r=summarizeTests(lumbarTrials,{forward:done(['F'],'same',{symptomPresent:true}),return:done(['N'],'present'),sitting:done(['F'],'none')});
 assert.equal(r.primary.symAltered.length,1);assert.equal(r.primary.symNormal.length,1);assert.equal(r.primary.asymAltered.length,1);
});
test('grouping works for every region including regional indirect hallmarks',()=>{
 for(const m of Object.values(modules)){
  const [a,b]=m.trials;
  const r=summarizeTests(m.trials,{[a.key]:done([a.dirs[0]],'worse',{obsBasis:'proxy'}),[b.key]:done(['N'],'none')});
  assert.equal(r.primary.symAltered.length,1,m.region);assert.equal(r.primary.asymNormal.length,1,m.region);assert.equal(r.totalDone,2);
 }
});
test('terminology changes keep underlying keys/directions and existing evidence behavior',()=>{
 const names=Object.fromEntries(lumbarTrials.map(t=>[t.key,t.name]));
 assert.equal(names.forward,'Flexión del tronco');
 assert.equal(names.return,'Retorno a posición erguida desde posición de flexión');
 assert.equal(names.sidebendD,'Flexión lateral del tronco');assert.equal(names.sidebendI,names.sidebendD);
 assert.equal(names.rockback,'Rock back');assert.equal(names.rockforward,'Rock forward');assert.equal(names.armD,'Flexión unilateral de hombro');
 const c={...newCase(),flags:Object.fromEntries(flags.map(x=>[x.id,'no'])),authorized:true,results:{forward:done(['F'],'worse',{obsBasis:'direct',retestRecords:[retest(['F'],'better','comparable')]}),rockback:done(['F'],'worse',{obsBasis:'direct',retestRecords:[retest(['F'],'better','comparable')]})}};
 const before=evaluate(c);summarizeTests(lumbarTrials,c.results);assert.deepEqual(evaluate(c),before);assert.equal(before.pattern,'F');
});
