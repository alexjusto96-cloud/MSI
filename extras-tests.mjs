import test from 'node:test';
import assert from 'node:assert/strict';
import {modules} from './modules.js';
import {biomechanics} from './biomechanics.js';
import {validDegrees,validComparisons,validCues,bookCueOptions,validPhoto,validPhotos,encodePhoto,comparisonText,MAX_PHOTOS,MAX_PER_TRIAL} from './record-extras.js';
import {photoGroups} from './photos.js';
const jpg=photoGroups['lumbar|standalign|primary|'].images[0].src;
test('range and side comparison are descriptive, validated and shared by movement',()=>{
 const c=modules.lumbar.create(); c.comparisons={trunkrot:{general:{contrast:'right',D:'45.5',I:'30',note:'giro total'}}};
 assert.ok(validComparisons(c,modules.lumbar));
 assert.match(comparisonText(c.comparisons.trunkrot.general),/D − I: 15.5°/);
 assert.equal(validDegrees('-1'),false);assert.equal(validDegrees('361'),false);assert.equal(validDegrees(''),true);
 c.comparisons.trunkrot.general.D='999';assert.ok(!validComparisons(c,modules.lumbar));
});
test('separate medial/lateral comparisons for combined hip rotation tests',()=>{
 const c=modules.lumbar.create(); c.comparisons={pronerot:{IR:{D:'30',I:'40'},ER:{D:'50',I:'45'}}};
 assert.ok(validComparisons(c,modules.lumbar));c.comparisons.pronerot.general={D:'5'};assert.ok(!validComparisons(c,modules.lumbar));
});
test('only audited source cues accepted; all explanatory hypotheses have traceable references',()=>{
 for(const [region,m] of Object.entries(modules)){
  for(const key of Object.keys(m.patterns))assert.ok(biomechanics[region][key]?.ref,key);
  for(const t of m.trials){const opts=bookCueOptions(region,t);if(opts){const keys=opts.items.map(x=>x.split('|')[0]);assert.ok(validCues(region,t,keys));assert.ok(!validCues(region,t,['invented']));assert.ok(!validCues(region,t,[keys[0],keys[0]]));}}
 }
});
test('photo limits and backup content reject external URLs or other types',()=>{
 assert.ok(validPhoto(jpg));assert.ok(!validPhoto('https://example.com/image.jpg'));assert.ok(!validPhoto('data:image/svg+xml;base64,abc'));
 assert.ok(validPhotos({results:{x:{photos:[jpg]}}}));
 assert.ok(!validPhotos({results:{x:{photos:Array(MAX_PER_TRIAL+1).fill(jpg)}}}));
 assert.ok(!validPhotos({results:Object.fromEntries(Array.from({length:MAX_PHOTOS+1},(_,i)=>['x'+i,{photos:[jpg]}]))}));
});
test('image processing checks MIME and draws a resized JPEG; bitmap is closed',async()=>{
 let closed=false;
 globalThis.createImageBitmap=async()=>({width:2000,height:1000,close(){closed=true}});
 const canvas={getContext:()=>({fillRect(){},drawImage(){}}),toDataURL:()=>jpg};
 globalThis.document={createElement:k=>{assert.equal(k,'canvas');return canvas}};
 await assert.rejects(encodePhoto({type:'image/svg+xml',size:10}));
 assert.equal(await encodePhoto({type:'image/jpeg',size:500}),jpg);assert.equal(canvas.width,1000);assert.equal(canvas.height,500);assert.ok(closed);
});
test('omission without justification and new descriptive annotations do not create clinical support',()=>{
 const m=modules.lumbar,c=m.create();c.flags=Object.fromEntries(m.flags.map(f=>[f.id,'no']));c.authorized=true;
 const before=m.evaluate(c);
 c.results.standalign={status:'skip',notes:''};c.comparisons={trunkrot:{general:{contrast:'right',D:'45',I:'20'}}};
 const after=m.evaluate(c);assert.equal(after.kind,before.kind);assert.equal(after.pattern,before.pattern);assert.equal(after.done,0);assert.equal(after.complete,1);
 c.results.trunkrotD={status:'done',obs:['N'],symptom:'none',correct:[],retest:'skip',notes:'',bookCues:['asym'],photos:[jpg]};
 assert.equal(m.evaluate(c).kind,before.kind);
});
