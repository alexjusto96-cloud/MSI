import test from 'node:test';
import assert from 'node:assert/strict';
import {modules,moduleFor,evaluateCase,getCaseSafety} from './modules.js';
import {validTrial,symptomHasRetest} from './protocol.js';
import fs from 'node:fs/promises';
const {lumbar,hip,shoulder}=modules;
const clear=(m,side='D')=>({...m.create(),side,flags:Object.fromEntries(m.flags.map(f=>[f.id,'no'])),authorized:true});
const rec=(obs,symptom='worse',basis='direct',mods=[])=>({status:'done',obs,obsBasis:basis,symptom,notes:'',correct:[],retest:'skip',retestRecords:mods});
const mod=(dirs,outcome='better',quality='comparable')=>({dirs,outcome,quality});
const put=(c,key,obs,opts={})=>c.results[key]=rec(obs,opts.symptom??'worse',opts.basis??'direct',opts.mods??[mod(obs)]);
test('all three catalogues have unique test keys, protocol help and cached figures',async()=>{
 const sw=await fs.readFile(new URL('./sw.js',import.meta.url),'utf8');
 for(const m of Object.values(modules)){
  assert.equal(new Set(m.trials.map(t=>t.key)).size,m.trials.length);
  for(const t of m.tests){
   const g=m.guides[t.id];assert.ok(g,t.id);assert.ok(g.position&&g.steps&&g.look&&g.refs,t.id);
   for(const d of t.dirs)assert.ok(g.changes[d],t.id+' '+d);
   for(const name of [t.id,t.id+'-mod',...t.dirs.map(d=>t.id+'-mod-'+d)]){
    const src='./assets/'+name+'.png';assert.ok(sw.includes(src),src);assert.ok((await fs.stat(new URL(src,import.meta.url))).size>100,src);
   }
  }
 }
 for(const f of ['hip.js','shoulder.js','modules.js','regional-engine.js','regional-guides.js'])assert.ok(sw.includes('./'+f));
});
test('legacy region defaults to lumbar and keeps identifier and result',()=>{
 let c=clear(lumbar);delete c.region;put(c,'forward',['F']);assert.equal(moduleFor(c),lumbar);assert.equal(evaluateCase(c).complete,1)
});
test('hip and shoulder require explicit side and region-specific safety flags',()=>{
 for(const m of [hip,shoulder]){
  let c=clear(m,'');assert.equal(getCaseSafety(c),'pending');c.side='I';assert.equal(getCaseSafety(c),'clear');
  delete c.flags[m.flags.at(-1).id];assert.equal(getCaseSafety(c),'pending');
 }
});
test('hip loss of ability to bear weight overrides existing results',()=>{
 let c=clear(hip);put(c,'hgait',['AD']);put(c,'hstance',['AD']);c.flags.hipload='yes';assert.equal(evaluateCase(c).kind,'emergency');assert.deepEqual(hip.suggestNext(c),[]);
});
test('hip acute symptoms and shoulder acute symptoms stop for review',()=>{
 for(const [m,id] of [[hip,'hipacute'],[shoulder,'shoulderacute']]){let c=clear(m);c.flags[id]='yes';assert.equal(evaluateCase(c).kind,'review');assert.deepEqual(m.patternMatrix(c),[])}
});
test('shoulder cardiopulmonary flag overrides review',()=>{
 let c=clear(shoulder);c.flags.chest='yes';c.flags.shouldercontra='yes';assert.equal(evaluateCase(c).kind,'emergency');
});
test('hip isolated adduction corroborates only after independent families and comparable correction',()=>{
 let c=clear(hip);put(c,'hgait',['AD']);assert.equal(evaluateCase(c).kind,'insufficient');put(c,'hstance',['AD'],{symptom:'unclear',mods:[]});assert.equal(evaluateCase(c).pattern,'AD');assert.equal(evaluateCase(c).kind,'candidate');
});
test('hip combined adduction and medial rotation with joint retest',()=>{
 let c=clear(hip);put(c,'hgait',['AD','IR']);put(c,'hsitstand',['AD','IR'],{symptom:'unclear',mods:[]});let a=evaluateCase(c);assert.equal(a.kind,'candidate');assert.equal(a.pattern,'ADIR');assert.equal(a.details.AD.relieved.length,0);assert.equal(a.details.IR.relieved.length,0);
});
test('hip ADIR cannot be assembled from unrelated isolated movements',()=>{
 let c=clear(hip);put(c,'hgait',['AD']);put(c,'hstance',['AD']);put(c,'hpronerotIR',['IR']);put(c,'hknee',['IR']);let a=evaluateCase(c);assert.notEqual(a.pattern,'ADIR');assert.equal(a.status.ADIR.state,'observed');
});
test('hip active and passive flexion count as one family',()=>{
 let c=clear(hip);put(c,'hflex',['IR']);put(c,'hflexpassive',['IR']);assert.equal(evaluateCase(c).details.IR.directDistinct,1);
});
test('hip indirect anterior glide is never candidate even if entered as direct',()=>{
 let c=clear(hip);put(c,'hflex',['AG']);put(c,'hslr',['AG']);let a=evaluateCase(c);assert.equal(a.pattern,'AG');assert.equal(a.kind,'suggestive');assert.equal(a.details.AG.directDistinct,0);assert.equal(a.details.AG.relieved.length,0);
});
test('hip rotation alone does not establish a combined extension pattern',()=>{
 let c=clear(hip);put(c,'hstand',['EX']);put(c,'hproneext',['EX']);put(c,'hpronerotIR',['IR']);put(c,'hknee',['IR']);assert.notEqual(evaluateCase(c).pattern,'EXIR');
});
test('hip documented secondary component stays visible without false combination',()=>{
 let c=clear(hip);put(c,'hgait',['AD']);put(c,'hstance',['AD']);put(c,'hflex',['IR'],{symptom:'none',mods:[]});put(c,'hknee',['IR'],{symptom:'none',mods:[]});let a=evaluateCase(c);assert.equal(a.pattern,'AD');assert.equal(a.components.find(x=>x.key==='IR').state,'observed')
});
test('shoulder scapular pattern needs two independent families',()=>{
 let c=clear(shoulder);put(c,'sflex',['SD']);put(c,'ssupflex',['SD']);assert.equal(evaluateCase(c).kind,'insufficient');put(c,'sabd',['SD'],{symptom:'unclear',mods:[]});assert.equal(evaluateCase(c).pattern,'SD');assert.equal(evaluateCase(c).kind,'candidate');
});
test('shoulder glenohumeral glide remains indirect and orientative',()=>{
 let c=clear(shoulder);put(c,'sflex',['HS']);put(c,'sabd',['HS']);let a=evaluateCase(c);assert.equal(a.kind,'suggestive');assert.equal(a.pattern,'HS');assert.equal(a.details.HS.directDistinct,0)
});
test('shoulder multiple scapular and humeral hypotheses are both retained',()=>{
 let c=clear(shoulder);put(c,'sflex',['SD']);put(c,'sabd',['SD']);put(c,'srotIR',['HR']);put(c,'sext',['HR']);let a=evaluateCase(c);assert.equal(a.kind,'ambiguous');assert.equal(a.pattern,null);assert.ok(a.eligible.includes('SD')&&a.eligible.includes('HR'));
});
test('shoulder HM requires restriction of active and passive movement in two planes',()=>{
 let c=clear(shoulder);put(c,'sflex',['HM']);put(c,'sabd',['HM']);assert.notEqual(evaluateCase(c).pattern,'HM');
 put(c,'ssupflexpass',['HM']);assert.notEqual(evaluateCase(c).pattern,'HM');put(c,'sabdpass',['HM']);assert.equal(evaluateCase(c).pattern,'HM');assert.equal(evaluateCase(c).kind,'suggestive');
});
test('asymptomatic hip and shoulder cannot emit painful syndromes',()=>{
 for(const [m,keys,dir] of [[hip,['hgait','hstance'],'AD'],[shoulder,['sflex','sabd'],'SD']]){let c=clear(m);c.mode='asymptomatic';keys.forEach(k=>put(c,k,[dir]));let a=evaluateCase(c);assert.equal(a.kind,'descriptive');assert.equal(a.pattern,null);assert.deepEqual(m.patternMatrix(c),[])}
});
test('foreign region records do not score or change coverage',()=>{
 let c=clear(hip);put(c,'forward',['F']);put(c,'rockback',['F']);assert.equal(evaluateCase(c).complete,0);assert.equal(evaluateCase(c).kind,'insufficient')
});
test('present symptom allows comparison but no implicit provocation',()=>{
 let c=clear(lumbar);put(c,'standalign',['E'],{symptom:'present'});put(c,'pronealign',['E'],{symptom:'unclear',mods:[]});const e=evaluateCase(c);assert.equal(e.details.E.provoked.length,0);assert.equal(e.details.E.relieved.length,1);assert.equal(e.kind,'candidate');
 c.results.standalign.primaryPain=0;assert.equal(validTrial(lumbar.trials.find(t=>t.key==='standalign'),c.results.standalign),false);assert.equal(symptomHasRetest(c.results.standalign),false)
});
test('lumbar passive and active hip flexion are distinct records; explicit E observation is permitted',()=>{
 let t=lumbar.trials.find(t=>t.key==='doublehippassive');assert.ok(validTrial(t,rec(['F'],'worse','direct',[])));assert.ok(validTrial(lumbar.trials.find(t=>t.key==='supineD'),rec(['E','R'],'worse','direct',[])))
});
test('lumbar displays secondary repeated pattern without changing classification',()=>{
 let c=clear(lumbar);put(c,'sidebendD',['R']);put(c,'pronerotD',['R']);put(c,'forward',['F'],{symptom:'unclear',mods:[]});put(c,'quadalign',['F'],{symptom:'unclear',mods:[]});let e=evaluateCase(c);assert.equal(e.pattern,'R');assert.equal(e.components.find(x=>x.key==='F').state,'observed');assert.ok(e.reasons.length)
});
test('adaptive recommendations omit prior professional-only tests and completed ones',()=>{
 let c=clear(hip);put(c,'hstand',['AD'],{symptom:'unclear',mods:[]});let list=hip.suggestNext(c);assert.ok(list.length);assert.ok(!list.some(t=>['hstand','haccessory','hpassiverom','hflexpassive','hslrpassive'].includes(t.key)))
});
test('new fields are descriptive, no unvalidated symptom weighting',()=>{
 let c=clear(lumbar);put(c,'forward',['F']);put(c,'rockback',['F']);const result=evaluateCase(c).pattern;c.results.forward.distribution='distal';c.results.forward.after='persistent';assert.equal(evaluateCase(c).pattern,result)
});
test('lumbar bilateral active and passive flexion cannot alone corroborate two types',()=>{
 let c=clear(lumbar);put(c,'doublehip',['F']);put(c,'doublehippassive',['F']);assert.equal(evaluateCase(c).details.F.directDistinct,1);assert.equal(evaluateCase(c).kind,'insufficient')
});
test('hip hypomobility cannot be classified from active limitation alone',()=>{
 let c=clear(hip);put(c,'hflex',['HM']);put(c,'hrockback',['HM']);assert.notEqual(evaluateCase(c).pattern,'HM');
 put(c,'hflexpassive',['HM']);put(c,'hpassiverom',['HM']);assert.equal(evaluateCase(c).pattern,'HM');assert.equal(evaluateCase(c).kind,'suggestive')
});
