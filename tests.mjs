import test from 'node:test';
import assert from 'node:assert/strict';
import {newCase,flags,trials,safety,evaluate,validTrial} from './protocol.js';
const fixture=()=>({...newCase(),flags:Object.fromEntries(flags.map(f=>[f.id,'no'])),authorized:true});
const add=(c,key,d,ret='better',quality='comparable')=>c.results[key]={status:'done',obs:[d],obsBasis:'direct',symptom:'worse',correct:[],retest:'skip',notes:'',retestRecords:[{dirs:[d],outcome:ret,quality}]};
test('missing safety blocks evaluation',()=>{let c=newCase();assert.equal(safety(c),'pending');assert.equal(evaluate(c).kind,'pending')});
test('urgent safety overrides existing results',()=>{let c=fixture();add(c,'forward','F');add(c,'rockback','F');c.flags.ces='yes';assert.equal(evaluate(c).kind,'emergency')});
test('review flag blocks',()=>{let c=fixture();c.flags.trauma='yes';assert.equal(evaluate(c).kind,'review')});
test('one finding insufficient',()=>{let c=fixture();add(c,'forward','F');assert.equal(evaluate(c).kind,'insufficient')});
test('two sides of same maneuver not two types',()=>{let c=fixture();add(c,'kneeD','F');add(c,'kneeI','F');assert.equal(evaluate(c).kind,'insufficient')});
test('flexion pattern candidate',()=>{let c=fixture();add(c,'forward','F');add(c,'rockback','F');assert.equal(evaluate(c).pattern,'F');assert.equal(evaluate(c).kind,'candidate')});
test('rotation-extension pattern candidate',()=>{let c=fixture();add(c,'return','E');add(c,'pronehipD','E');add(c,'pronerotD','R');add(c,'falloutD','R');assert.equal(evaluate(c).pattern,'ER')});
test('flexion and extension conflict',()=>{let c=fixture();add(c,'forward','F');add(c,'rockback','F');add(c,'return','E');add(c,'pronehipD','E');assert.equal(evaluate(c).kind,'ambiguous')});
test('discordant retest degrades to orientative',()=>{let c=fixture();add(c,'forward','F');add(c,'rockback','F','same');assert.equal(evaluate(c).kind,'suggestive')});
test('observation alone is insufficient',()=>{let c=fixture();c.results.forward={status:'done',obs:['F'],symptom:'none',correct:[],retest:'skip',notes:''};c.results.rockback={...c.results.forward};assert.equal(evaluate(c).kind,'insufficient')});
test('combined retest does not identify an isolated direction',()=>{let c=fixture();c.results.forward={status:'done',obs:['F','R'],obsBasis:'direct',symptom:'worse',correct:[],retest:'skip',notes:'',retestRecords:[{dirs:['F','R'],outcome:'better',quality:'comparable'}]};c.results.rockback={...c.results.forward};let a=evaluate(c);assert.equal(a.pattern,'FR');assert.equal(a.details.F.relieved.length,0);assert.equal(a.details.R.relieved.length,0)});
test('skipped trial with no explanation documented, not negative',()=>{assert.equal(validTrial(trials[0],{status:'skip',notes:''}),true)});
test('invalid correction direction rejected',()=>{assert.equal(validTrial(trials[0],{status:'done',obs:['F'],symptom:'worse',correct:['R'],retest:'better',notes:''}),false)});
test('asymptomatic mode never assigns syndrome',()=>{let c=fixture();c.mode='asymptomatic';add(c,'forward','F');add(c,'rockback','F');assert.equal(evaluate(c).kind,'descriptive');assert.equal(evaluate(c).pattern,null)});

import {suggestNext,patternMatrix,getRetests,tests} from './protocol.js';
import {guides} from './guide.js';
test('all maniobras have primary guide and one modification per allowed direction',()=>{
 for(const t of tests){assert.ok(guides[t.id],t.id);for(const d of t.dirs)assert.ok(guides[t.id].changes[d],t.id+' '+d)}
});
test('adaptive prioritization refuses unsafe context and skips completed tests',()=>{
 let c=fixture();assert.equal(suggestNext(c)[0].key,'standalign');add(c,'forward','F');
 assert.ok(!suggestNext(c).find(x=>x.key==='forward'));assert.ok(suggestNext(c).length);
 c.flags.other='unknown';assert.deepEqual(suggestNext(c),[]);
});
test('pause blocks exploration and matrix',()=>{
 let c=fixture();c.paused=true;assert.equal(safety(c),'pending');assert.deepEqual(suggestNext(c),[]);assert.deepEqual(patternMatrix(c),[]);
});
test('multiple isolated retests retained independently',()=>{
 let c=fixture();c.results.forward={status:'done',obs:['F','R'],obsBasis:'direct',symptom:'worse',correct:[],retest:'skip',notes:'',retestRecords:[{dirs:['F'],outcome:'better',quality:'comparable'},{dirs:['R'],outcome:'same',quality:'comparable'},{dirs:['F','R'],outcome:'better',quality:'comparable'}]};
 assert.equal(getRetests(c.results.forward).length,3);let e=evaluate(c);
 assert.equal(e.details.F.relieved.length,1);assert.equal(e.details.R.notRelieved.length,1);assert.equal(e.combined.FR.length,1);
});
test('combined discordant retest makes combined candidate orientative',()=>{
 let c=fixture();add(c,'forward','F');add(c,'rockback','F');add(c,'pronerotD','R');add(c,'falloutD','R');
 c.results.sitting={status:'done',obs:['F','R'],obsBasis:'direct',symptom:'worse',correct:[],retest:'skip',notes:'',retestRecords:[{dirs:['F','R'],outcome:'same',quality:'comparable'}]};
 let e=evaluate(c);assert.equal(e.kind,'suggestive');assert.equal(e.combinedAgainst.FR.length,1);
});
test('retained v0.1 data is readable',()=>{let c=fixture();c.results.forward={status:'done',obs:['F'],symptom:'worse',correct:['F'],retest:'better',notes:''};assert.equal(getRetests(c.results.forward)[0].outcome,'better');assert.equal(getRetests(c.results.forward)[0].quality,'unknown');});
test('matrix describes all five provisional hypotheses, not numerical risk',()=>{
 let c=fixture();add(c,'forward','F');add(c,'rockback','F');let m=patternMatrix(c);assert.equal(m.length,5);assert.equal(m.find(x=>x.key==='F').status,'Hipótesis provisional');assert.ok(m.find(x=>x.key==='ER').missing.length);
});
test('duplicate correction sets are invalid',()=>{let t=trials[0],r={status:'done',obs:['F','R'],symptom:'worse',retestRecords:[{dirs:['F','R'],outcome:'better'},{dirs:['R','F'],outcome:'same'}]};assert.equal(validTrial(t,r),false)});
test('asymptomatic matrix not emitted',()=>{let c=fixture();c.mode='asymptomatic';assert.deepEqual(patternMatrix(c),[])});

const observe=(c,key,d,symptom='unclear',basis='direct')=>c.results[key]={status:'done',obs:[d],obsBasis:basis,symptom,correct:[],retest:'skip',notes:'',retestRecords:[]};
test('activity and directional self-report alone never classify',()=>{
 let c=fixture();c.history={standing:'worse',walking:'worse',sitting:'better',E:'worse'};assert.equal(evaluate(c).kind,'insufficient');
});
test('generic activities cannot create a directional association',()=>{
 let c=fixture();c.history={standing:'worse',walking:'worse',sitting:'better'};observe(c,'standalign','E');assert.equal(evaluate(c).kind,'insufficient');
});
test('alignment plus opposing movement symptom contrast is orientative only',()=>{
 let c=fixture();observe(c,'standalign','E');observe(c,'forward','U','better','unknown');observe(c,'return','U','worse','unknown');
 let e=evaluate(c);assert.equal(e.pattern,'E');assert.equal(e.kind,'suggestive');assert.equal(e.details.E.relieved.length,0);
});
test('opposing movement symptom contrast without any direction observed is insufficient',()=>{
 let c=fixture();observe(c,'forward','U','better','unknown');observe(c,'return','U','worse','unknown');assert.equal(evaluate(c).kind,'insufficient');
});
test('directional history supports orientation but never confirms',()=>{
 let c=fixture();c.history={F:'worse'};observe(c,'forward','F','worse');let e=evaluate(c);assert.equal(e.pattern,'F');assert.equal(e.kind,'suggestive');assert.equal(e.details.F.history.length,1);
});
test('two directly observed tasks with symptom but no retest are orientative',()=>{
 let c=fixture();observe(c,'sidebendI','R','worse');observe(c,'falloutD','R','unclear');let e=evaluate(c);assert.equal(e.kind,'suggestive');assert.equal(e.pattern,'R');
});
test('indirect pelvic proxies cannot confirm a lumbar direction',()=>{
 let c=fixture();observe(c,'return','E','worse','proxy');observe(c,'pronehipD','E','worse','proxy');c.results.return.retestRecords=[{dirs:['E'],outcome:'better',quality:'comparable'}];assert.equal(evaluate(c).kind,'insufficient');
});
test('unverified legacy data retained without treating reported improvement as comparable',()=>{
 let c=fixture();for(const key of ['forward','rockback'])c.results[key]={status:'done',obs:['F'],symptom:'worse',correct:['F'],retest:'better',notes:''};
 let e=evaluate(c);assert.equal(e.kind,'suggestive');assert.equal(e.details.F.relieved.length,0);assert.equal(e.details.F.qualifiedRelief.length,2);
});
test('cointervention is documented, cannot confirm direction',()=>{
 let c=fixture();add(c,'forward','F','better','cointervention');observe(c,'rockback','F','worse');let e=evaluate(c);assert.equal(e.kind,'suggestive');assert.equal(e.details.F.relieved.length,0);assert.equal(e.details.F.qualifiedRelief.length,1);
});
test('failed comparison is not equivalent to a negative retest',()=>{
 let c=fixture();add(c,'forward','F','better');add(c,'rockback','F','same','not_comparable');let e=evaluate(c);assert.equal(e.kind,'candidate');assert.equal(e.details.F.notRelieved.length,0);assert.equal(e.details.F.unclear.length,1);
});
test('adverse symptom in cointervention remains visible and degrades',()=>{
 let c=fixture();add(c,'forward','F','better');add(c,'rockback','F','worse','cointervention');let e=evaluate(c);assert.equal(e.kind,'suggestive');assert.equal(e.details.F.adverse.length,1);
});
test('same as baseline permits retest only with explicit symptom presence',()=>{
 let c=fixture();let t=trials.find(x=>x.key==='sitting');observe(c,'sitting','F','same');let r=c.results.sitting;r.retestRecords=[{dirs:['F'],outcome:'better',quality:'comparable'}];
 assert.equal(validTrial(t,r),false);r.symptomPresent=true;assert.equal(validTrial(t,r),true);r.primaryPain='0';assert.equal(validTrial(t,r),false);r.primaryPain='3';assert.equal(validTrial(t,r),true);
 observe(c,'forward','F','unclear');assert.equal(evaluate(c).kind,'suggestive');assert.equal(evaluate(c).sourceComparison.F.minimum,false);
});
test('0 to 0 must never yield a directional retest',()=>{
 let c=fixture();add(c,'forward','F');c.results.forward.symptom='none';c.results.forward.symptomPresent=true;assert.equal(validTrial(trials.find(t=>t.key==='forward'),c.results.forward),false);
});
test('a direction explicitly reported to relieve symptoms downgrades confirmation',()=>{
 let c=fixture();add(c,'forward','F');add(c,'rockback','F');c.history={F:'better'};assert.equal(evaluate(c).kind,'suggestive');
});
test('suggestive flexion and extension compete: no single label',()=>{
 let c=fixture();for(const [key,d] of [['forward','F'],['rockback','F'],['return','E'],['pronehipD','E']])observe(c,key,d,'worse');
 const a=evaluate(c);assert.equal(a.kind,'ambiguous');assert.equal(a.pattern,null);
});
test('check new data never bypass emergency or asymptomatic blocks',()=>{
 let c=fixture();observe(c,'standalign','E');observe(c,'forward','U','better','unknown');observe(c,'return','U','worse','unknown');c.flags.neu='yes';assert.equal(evaluate(c).kind,'emergency');c.flags.neu='no';c.mode='asymptomatic';assert.equal(evaluate(c).kind,'descriptive');assert.equal(evaluate(c).pattern,null);
});
test('alignment protocols remain available without generated illustrations',async()=>{
 const fs=await import('node:fs/promises');
 const sw=await fs.readFile(new URL('./sw.js',import.meta.url),'utf8');
 for(const t of tests.filter(t=>t.id.endsWith('align'))){assert.ok(guides[t.id].position);for(const d of t.dirs)assert.ok(guides[t.id].changes[d]);}
 assert.ok(sw.includes('./guide.js'));assert.ok(!sw.includes('./assets/'));
});

test('proxy-associated relief cannot upgrade otherwise asymptomatic findings',()=>{
 let c=fixture();observe(c,'forward','F','none');observe(c,'rockback','F','none');observe(c,'sitting','F','worse','proxy');c.results.sitting.retestRecords=[{dirs:['F'],outcome:'better',quality:'comparable'}];assert.equal(evaluate(c).kind,'insufficient');
});
test('new test order keeps alignment before the related movements',()=>{
 for(const [a,b] of [['standalign','forward'],['pronealign','proneknee'],['quadalign','rockback']])assert.ok(tests.findIndex(t=>t.id===a)<tests.findIndex(t=>t.id===b));
});
