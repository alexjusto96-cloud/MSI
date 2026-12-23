import test from 'node:test';
import assert from 'node:assert/strict';
import {newCase,flags,trialsFor,trials,evaluate,legacySuperseded} from './protocol.js';
import {lumbarDifferential} from './differential.js';
import {csvHeader,exportClinicalCsv,csvCell} from './export-csv.js';
import {validComparisons} from './record-extras.js';
import {modules} from './modules.js';
import {cases} from './audit/external-inputs.mjs';
const cleared=()=>({...newCase(),flags:Object.fromEntries(flags.map(x=>[x.id,'no'])),authorized:true});
const done=(obs=['R'],symptom='worse',extra={})=>({status:'done',obs,obsBasis:'direct',symptom,retestRecords:[],...extra});
const ret=(dirs,outcome='better')=>({dirs,outcome,quality:'comparable'});
const rot=()=>done(['R'],'worse',{retestRecords:[ret(['R'])]});
test('new lumbar catalog has exactly 59 records, distinct directions and sides; no legacy blank test',()=>{
 const t=trialsFor(cleared());assert.equal(t.length,59);assert.equal(new Set(t.map(x=>x.key)).size,59);
 for(const id of ['pronerotIR','pronerotER','sithipIR','sithipER','pronehipflex'])for(const side of ['D','I'])assert.ok(t.some(x=>x.key===id+side));
 assert.ok(!t.some(x=>x.legacy));
});
test('rotations across both sides and senses count as a single family',()=>{
 const c=cleared();for(const id of ['pronerotIR','pronerotER'])for(const side of ['D','I'])c.results[id+side]=rot();
 const e=evaluate(c);assert.equal(e.details.R.directDistinct,1);assert.equal(e.sourceComparison.R.counts.R,1);assert.equal(e.details.R.direct.length,4);assert.equal(e.done,4);
});
test('legacy pruning is evidence-only and preserves records, per side',()=>{
 const c=cleared();c.results.pronerotD=rot();c.results.pronerotI=rot();
 assert.equal(trialsFor(c).length,61);
 assert.equal(evaluate(c).details.R.direct.length,2);
 c.results.pronerotIRD={status:'skip'};assert.equal(evaluate(c).details.R.direct.length,2);
 c.results.pronerotIRD=rot();const orig=structuredClone(c);
 assert.equal(trialsFor(c).length,61);assert.ok(legacySuperseded(trials.find(t=>t.key==='pronerotD'),c));
 assert.ok(!legacySuperseded(trials.find(t=>t.key==='pronerotI'),c));
 assert.equal(evaluate(c).details.R.direct.length,2);assert.equal(evaluate(c).sourceComparison.R.counts.R,1);
 assert.deepEqual(c,orig);
});
test('seated range and active lumbar contrast are descriptive, not isolated syndrome criteria',()=>{
 const c=cleared();
 c.results={sithipIRD:rot(),sithipERD:rot(),quadflex:done(['F'],'worse',{retestRecords:[ret(['F'])]}),quadext:done(['E'],'worse',{retestRecords:[ret(['E'])]})};
 const e=evaluate(c);assert.equal(e.done,4);assert.equal(e.pattern,null);for(const d of ['F','E','R'])assert.equal(e.details[d].directDistinct,0);
});
test('old and new range comparison fields remain separately valid',()=>{
 const c=cleared();c.comparisons={pronerot:{IR:{D:'45',I:'30'},ER:{D:'20',I:'40'}},pronerotIR:{general:{contrast:'right',D:'45',I:'30'}},pronerotER:{general:{contrast:'left',D:'20',I:'40'}}};
 assert.ok(validComparisons(c,modules.lumbar));assert.equal(evaluate(c).pattern,null);
});
test('differential is blocked for unknown security, pause and asymptomatic mode',()=>{
 assert.equal(lumbarDifferential(newCase()),null);const c=cleared();c.mode='asymptomatic';assert.equal(lumbarDifferential(c),null);c.mode='symptomatic';c.paused=true;assert.equal(lumbarDifferential(c),null);
});
test('A02 difficult published case retains R orientation and exposes FR differential',()=>{
 const c={...structuredClone(cases.find(x=>x.id==='A02')),flags:cleared().flags,authorized:true};
 const e=evaluate(c),d=lumbarDifferential(c,e);
 assert.equal(e.pattern,'R');assert.equal(d.main.key,'R');assert.ok(d.alternatives.some(x=>x.key==='FR'));assert.ok(d.next.length>0);assert.ok(d.next.every(x=>!c.results[x.key]));assert.ok(d.main.missing.length>0);
});
test('suggestions do not repeat families, skipped/complete slots, adverse families or descriptive variants',()=>{
 const c=cleared();c.results={forward:{status:'skip'},sidebendD:done(['R'],'worse',{retestRecords:[ret(['R'],'worse')]}),pronerotIRD:rot()};const d=lumbarDifferential(c);
 assert.equal(new Set(d.next.map(x=>x.family)).size,d.next.length);assert.ok(d.next.every(x=>!c.results[x.key]&&x.family!=='sidebend'&&!trials.find(t=>t.key===x.key).documentary));assert.ok(d.next.length<=4);
});
test('biomechanical contrast requires actual selected source cues, no automatic inference from asymmetry',()=>{
 const c=cleared();c.comparisons={pronerotIR:{general:{D:'50',I:'20'}}};
 assert.deepEqual(lumbarDifferential(c).factors,[]);
 c.results.pronerotIRD=rot();assert.deepEqual(lumbarDifferential(c).factors,[]);
 c.results.pronerotIRD.bookCues=['earlyRotation'];const original=structuredClone(c);
 assert.ok(lumbarDifferential(c).factors.some(x=>x.name.includes('rotación')));assert.deepEqual(c,original);
});
const parse=s=>s.replace(/^\uFEFF/,'').trimEnd().split('\r\n').map(l=>Array.from(l.matchAll(/"((?:""|[^"])*)"(?:;|$)/g),m=>m[1].replace(/""/g,'"')));
test('CSV is UTF8 BOM + semicolon, formula escaped, fixed width, no notes/photos/context',()=>{
 const c=cleared();c.code='=HYPERLINK("malicious")';c.context='PRIVATE_CONTEXT';c.notes='PRIVATE_NOTES';
 c.results.forward=done(['F'],'worse',{baselinePain:'0',primaryPain:'4',notes:'PRIVATE_TRIAL',photos:['PRIVATE_PHOTO'],retestRecords:[{...ret(['F']),pain:'1',note:'PRIVATE_RETEST'}]});
 c.results.return={status:'skip',notes:'PRIVATE_OMISSION'};c.history={standing:'worse'};
 c.comparisons={pronerotIR:{general:{contrast:'right',D:'42',I:'20',note:'PRIVATE_COMPARISON'}}};
 const s=exportClinicalCsv([c]);assert.ok(s.startsWith('\uFEFF'));assert.ok(!s.includes('PRIVATE_'));
 const [header,...rows]=parse(s);assert.deepEqual(header,csvHeader);assert.ok(rows.every(r=>r.length===header.length));
 assert.ok(rows.every(r=>r[2].startsWith("'=")));
 const r=rows.find(r=>r[0]==='Retest');assert.deepEqual([r[16],r[17],r[18],r[21]],['0','4','Flexión','1']);
 const a=rows.find(r=>r[0]==='Asimetría');assert.deepEqual(a.slice(22),['Mayor recorrido a la derecha','42','20']);
 const skipped=rows.find(r=>r[12]==='Omitida');assert.equal(skipped[15],'');
 assert.ok(rows.some(r=>r[0]==='Anamnesis'&&r[10]==='Permanecer de pie'&&r[15]==='Aparece / aumenta'));
 for(const v of ['=1+1','+1','-1',' @SUM(1)','\t=cmd','\uFEFF=1'])assert.ok(csvCell(v).startsWith('"\''));
});
test('CSV case row exists for empty or safety-blocked records; legacy still exported',()=>{
 const c=newCase();c.results.pronerotD=rot();
 const rows=parse(exportClinicalCsv([c,newCase()]));assert.equal(rows.filter(r=>r[0]==='Valoración').length,2);
 assert.ok(rows.some(r=>r[10].includes('registro anterior')));
 assert.ok(rows.slice(1).every(r=>r[8]==='No clasificada'));
});
