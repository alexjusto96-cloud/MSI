import test from 'node:test';
import assert from 'node:assert/strict';
import {newCase,flags,trials,safety,evaluate,validTrial} from './protocol.js';
const fixture=()=>({...newCase(),flags:Object.fromEntries(flags.map(f=>[f.id,'no'])),authorized:true});
const add=(c,key,d,ret='better')=>c.results[key]={status:'done',obs:[d],symptom:'worse',correct:[d],retest:ret,notes:''};
test('missing safety blocks evaluation',()=>{let c=newCase();assert.equal(safety(c),'pending');assert.equal(evaluate(c).kind,'pending')});
test('urgent safety overrides existing results',()=>{let c=fixture();add(c,'forward','F');add(c,'rockback','F');c.flags.ces='yes';assert.equal(evaluate(c).kind,'emergency')});
test('review flag blocks',()=>{let c=fixture();c.flags.trauma='yes';assert.equal(evaluate(c).kind,'review')});
test('one finding insufficient',()=>{let c=fixture();add(c,'forward','F');assert.equal(evaluate(c).kind,'insufficient')});
test('two sides of same maneuver not two types',()=>{let c=fixture();add(c,'kneeD','F');add(c,'kneeI','F');assert.equal(evaluate(c).kind,'insufficient')});
test('flexion pattern candidate',()=>{let c=fixture();add(c,'forward','F');add(c,'rockback','F');assert.equal(evaluate(c).pattern,'F');assert.equal(evaluate(c).kind,'candidate')});
test('rotation-extension pattern candidate',()=>{let c=fixture();add(c,'return','E');add(c,'pronehipD','E');add(c,'pronerotD','R');add(c,'falloutD','R');assert.equal(evaluate(c).pattern,'ER')});
test('flexion and extension conflict',()=>{let c=fixture();add(c,'forward','F');add(c,'rockback','F');add(c,'return','E');add(c,'pronehipD','E');assert.equal(evaluate(c).kind,'ambiguous')});
test('discordant retest remains ambiguous',()=>{let c=fixture();add(c,'forward','F');add(c,'rockback','F','same');assert.equal(evaluate(c).kind,'ambiguous')});
test('observation alone is insufficient',()=>{let c=fixture();c.results.forward={status:'done',obs:['F'],symptom:'none',correct:[],retest:'skip',notes:''};c.results.rockback={...c.results.forward};assert.equal(evaluate(c).kind,'insufficient')});
test('combined retest does not identify an isolated direction',()=>{let c=fixture();c.results.forward={status:'done',obs:['F','R'],symptom:'worse',correct:['F','R'],retest:'better',notes:''};c.results.rockback={...c.results.forward};let a=evaluate(c);assert.equal(a.pattern,'FR');assert.equal(a.details.F.relieved.length,0);assert.equal(a.details.R.relieved.length,0)});
test('skipped trial with no explanation incomplete',()=>{assert.equal(validTrial(trials[0],{status:'skip',notes:''}),false)});
test('invalid correction direction rejected',()=>{assert.equal(validTrial(trials[0],{status:'done',obs:['F'],symptom:'worse',correct:['R'],retest:'better',notes:''}),false)});
test('asymptomatic mode never assigns syndrome',()=>{let c=fixture();c.mode='asymptomatic';add(c,'forward','F');add(c,'rockback','F');assert.equal(evaluate(c).kind,'descriptive');assert.equal(evaluate(c).pattern,null)});

import {suggestNext,patternMatrix,getRetests,tests} from './protocol.js';
import {guides} from './guide.js';
test('all maniobras have primary guide and one modification per allowed direction',()=>{
 for(const t of tests){assert.ok(guides[t.id],t.id);for(const d of t.dirs)assert.ok(guides[t.id].changes[d],t.id+' '+d)}
});
test('adaptive prioritization refuses unsafe context and skips completed tests',()=>{
 let c=fixture();assert.equal(suggestNext(c)[0].key,'forward');add(c,'forward','F');
 assert.ok(!suggestNext(c).find(x=>x.key==='forward'));assert.ok(suggestNext(c).length);
 c.flags.other='unknown';assert.deepEqual(suggestNext(c),[]);
});
test('pause blocks exploration and matrix',()=>{
 let c=fixture();c.paused=true;assert.equal(safety(c),'pending');assert.deepEqual(suggestNext(c),[]);assert.deepEqual(patternMatrix(c),[]);
});
test('multiple isolated retests retained independently',()=>{
 let c=fixture();c.results.forward={status:'done',obs:['F','R'],symptom:'worse',correct:[],retest:'skip',notes:'',retestRecords:[{dirs:['F'],outcome:'better'},{dirs:['R'],outcome:'same'},{dirs:['F','R'],outcome:'better'}]};
 assert.equal(getRetests(c.results.forward).length,3);let e=evaluate(c);
 assert.equal(e.details.F.relieved.length,1);assert.equal(e.details.R.notRelieved.length,1);assert.equal(e.combined.FR.length,1);
});
test('combined discordant retest makes combined candidate ambiguous',()=>{
 let c=fixture();add(c,'forward','F');add(c,'rockback','F');add(c,'pronerotD','R');add(c,'falloutD','R');
 c.results.sitting={status:'done',obs:['F','R'],symptom:'worse',correct:[],retest:'skip',notes:'',retestRecords:[{dirs:['F','R'],outcome:'same'}]};
 let e=evaluate(c);assert.equal(e.kind,'ambiguous');assert.equal(e.combinedAgainst.FR.length,1);
});
test('retained v0.1 data is readable',()=>{let c=fixture();add(c,'forward','F');assert.equal(getRetests(c.results.forward)[0].outcome,'better');});
test('matrix describes all five provisional hypotheses, not numerical risk',()=>{
 let c=fixture();add(c,'forward','F');add(c,'rockback','F');let m=patternMatrix(c);assert.equal(m.length,5);assert.equal(m.find(x=>x.key==='F').status,'Hipótesis provisional');assert.ok(m.find(x=>x.key==='ER').missing.length);
});
test('duplicate correction sets are invalid',()=>{let t=trials[0],r={status:'done',obs:['F','R'],symptom:'worse',retestRecords:[{dirs:['F','R'],outcome:'better'},{dirs:['R','F'],outcome:'same'}]};assert.equal(validTrial(t,r),false)});
test('asymptomatic matrix not emitted',()=>{let c=fixture();c.mode='asymptomatic';assert.deepEqual(patternMatrix(c),[])});
