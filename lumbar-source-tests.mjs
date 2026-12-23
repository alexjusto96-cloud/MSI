import test from 'node:test';
import assert from 'node:assert/strict';
import {lumbarSource} from './lumbar-source.js';
import {newCase,flags,trials,tests,evaluate,validTrial,patternMatrix} from './protocol.js';
const fixture=()=>({...newCase(),flags:Object.fromEntries(flags.map(x=>[x.id,'no'])),authorized:true});
const add=(c,key,obs,symptom='worse',ret=true,basis='direct')=>c.results[key]={status:'done',obs,obsBasis:basis,symptom,retestRecords:ret?[{dirs:obs,outcome:'better',quality:'comparable'}]:[]};
test('each lumbar maneuver has a book trace and source scope',()=>{
 assert.equal(tests.length,37);assert.equal(trials.length,61);
 assert.deepEqual(tests.map(t=>t.id).sort(),Object.keys(lumbarSource).sort());
 for(const t of tests){const x=lumbarSource[t.id];assert.ok(x.pages&&x.note&&x.scope);assert.ok([...x.dirs].every(d=>t.dirs.includes(d)));}
});
test('published partial contrast retains directly provoked flexion and verified relief',()=>{
 let c=fixture();add(c,'forward',['F']);add(c,'rockback',['F']);
 const e=evaluate(c);assert.equal(e.kind,'candidate');assert.equal(e.sourceComparison.F.compatible,true);assert.equal(e.sourceComparison.F.counts.F,2);
 assert.ok(e.sourceComparison.F.alerts.some(x=>x.includes('incompleta')));
 assert.equal(patternMatrix(c).find(x=>x.key==='F').source.status,'Mínimo documentado · contraste parcial');
});
test('static postural improvement without movement cannot upgrade to candidate',()=>{
 let c=fixture();add(c,'standalign',['E']);add(c,'sitting',['E']);
 let e=evaluate(c);assert.equal(e.kind,'suggestive');assert.equal(e.sourceComparison.E.minimum,true);assert.equal(e.sourceComparison.E.movement,false);
});
test('familiar symptom present without baseline increase never implies provocation',()=>{
 let c=fixture();add(c,'forward',['F'],'present');add(c,'rockback',['F'],'none',false);
 let e=evaluate(c);assert.equal(e.kind,'suggestive');assert.equal(e.sourceComparison.F.counts.F,0);
});
test('opposing directions are recorded, not silently counted as absent',()=>{
 let c=fixture();add(c,'forward',['F']);add(c,'rockback',['F']);add(c,'return',['E']);
 let e=evaluate(c);assert.equal(e.sourceComparison.F.opposing,true);assert.equal(e.sourceComparison.ER.opposing,true);assert.notEqual(e.kind,'candidate');
});
test('FR minimum needs two flexion families and one rotation or a joint provocation',()=>{
 let c=fixture();add(c,'kneeD',['F']);add(c,'kneeI',['F']);add(c,'falloutD',['R']);
 let e=evaluate(c);assert.equal(e.sourceComparison.FR.counts.F,1);assert.equal(e.sourceComparison.FR.minimum,false);
 add(c,'forward',['F']);e=evaluate(c);assert.equal(e.sourceComparison.FR.minimum,true);
 let joint=fixture();add(joint,'rockback',['F','R']);assert.equal(evaluate(joint).sourceComparison.FR.minimum,true);
});
test('same active and passive family and bilateral sides cannot create independent criteria',()=>{
 let c=fixture();add(c,'doublehip',['F']);add(c,'doublehippassive',['F']);add(c,'sidebendD',['R']);add(c,'sidebendI',['R']);
 let e=evaluate(c);assert.equal(e.sourceComparison.FR.counts.F,1);assert.equal(e.sourceComparison.FR.counts.R,1);assert.equal(e.sourceComparison.FR.minimum,false);
});
test('R-specific published minimum is not equivalent to repeated rotation signs alone',()=>{
 let c=fixture();add(c,'sidebendD',['R']);add(c,'pronerotD',['R']);add(c,'forward',['F'],'unclear',false);add(c,'quadalign',['F'],'none',false);
 let e=evaluate(c);assert.equal(e.pattern,'R');assert.equal(e.kind,'suggestive');assert.equal(e.sourceComparison.R.minimum,false);assert.ok(e.reasons.some(x=>x.includes('Rotación–flexión')||x.includes('rotación–flexión')));
});
test('rotation exception is not inferred by simply counting unrelated signs',()=>{
 let c=fixture();add(c,'forward',['F']);add(c,'rockback',['F']);for(const key of ['sidebendD','sidebendI','falloutD','pronerotD','sideaddD','armI'])add(c,key,['R'],'none',false);
 let e=evaluate(c);assert.equal(e.sourceComparison.FR.minimum,false);assert.equal(e.sourceComparison.FR.counts.R,0);
});
test('conflicting rocking report is not encoded as extension criterion',()=>{
 let c=fixture();add(c,'rockforward',['E']);add(c,'return',['E'],'none',false);
 let e=evaluate(c);assert.equal(e.sourceComparison.E.counts.E,0);assert.equal(e.sourceComparison.E.compatible,false);assert.equal(e.kind,'suggestive');
});
test('hip flexor length is documentary and adduction distinguishes direct and indirect',()=>{
 let c=fixture();add(c,'hipflexlengthD',['E']);add(c,'hipflexlengthI',['E']);add(c,'sideaddD',['R'],'worse',true,'proxy');
 assert.ok(trials.filter(t=>['hipflexlength','sideadd'].includes(t.id)).length===4);
 let e=evaluate(c);assert.equal(e.complete,3);assert.equal(e.details.E.distinct,0);assert.equal(e.sourceComparison.R.counts.R,0);
 add(c,'sideaddI',['R']);assert.equal(evaluate(c).sourceComparison.R.counts.R,1);
});
test('skipped/unknown records do not become negative or positive source evidence',()=>{
 let c=fixture();c.results.forward={status:'skip'};add(c,'return',['E'],'worse',true,'unknown');const e=evaluate(c);
 assert.equal(e.sourceComparison.E.counts.E,0);assert.equal(e.sourceComparison.E.opposing,false);assert.ok(e.sourceComparison.E.alerts.some(x=>x.includes('no asignadas')));
});
test('source layer is never exposed after safety block or for asymptomatic mode',()=>{
 let c=fixture();add(c,'forward',['F']);add(c,'rockback',['F']);c.mode='asymptomatic';
 assert.equal(evaluate(c).sourceComparison,null);assert.deepEqual(patternMatrix(c),[]);c.mode='symptomatic';c.flags.neu='yes';assert.equal(evaluate(c).sourceComparison,undefined);
});
