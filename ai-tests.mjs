import test from 'node:test';
import assert from 'node:assert/strict';
import {studyDraft,studyPrompt,studyIntents,normalizeProjectUrl,readProjectUrl,saveProjectUrl} from './study-assistant.js';
import {compareVersions,publishedVersion,activateRelease} from './updates.js';
import {newCase} from './protocol.js';
import {newHipCase} from './hip.js';
import {newShoulderCase} from './shoulder.js';
const clear=(extra={})=>({...newCase(),flags:{ces:'no',neu:'no',trauma:'no',system:'no',other:'no'},authorized:true,...extra});
const done=(obs=['F'],symptom='worse',extra={})=>({status:'done',obs,symptom,correct:[],retest:'skip',notes:'',...extra});
test('four study questions, including before first test and prompts differ by intent',()=>{
 const c=clear(),d=studyDraft(c,{currentKey:'forward'});assert.equal(d.prueba_actual.prueba,'Flexión del tronco');assert.equal(d.pruebas_documentadas.length,0);
 assert.equal(Object.keys(studyIntents).length,4);
 for(const [k,v] of Object.entries(studyIntents)){const q=studyPrompt(c,{intent:k,currentKey:'forward'});assert.ok(q.includes(v.question));assert.ok(q.includes('hipotesis_del_motor'));}
});
test('structured only, includes categorical asymmetry without note, exact degrees, photos or identifier',()=>{
 const c=clear({code:'PRIVATE_CODE',notes:'PRIVATE_NOTE',context:'PRIVATE_CONTEXT',baseline:'PRIVATE_BASELINE',
  results:{forward:done(['F'],'worse',{obsBasis:'direct',bookCues:['lumbarFirst'],photos:['PRIVATE_PHOTO'],notes:'PRIVATE_TRIAL',primaryPain:'7',timing:'early',retestRecords:[{dirs:['F'],outcome:'better',quality:'comparable',note:'PRIVATE_RETEST'}]})},
  comparisons:{trunkrot:{general:{contrast:'right',D:'71.3',I:'38.5',note:'PRIVATE_ROM_NOTE'}}}});
 const d=studyDraft(c);assert.equal(d.pruebas_documentadas[0].momento,'Inicio');assert.ok(d.pruebas_documentadas[0].hallazgos_especificos.length);
 const s=studyPrompt(c);assert.doesNotMatch(s,/PRIVATE_|71\.3|38\.5|primaryPain/);assert.match(s,/D > I/);assert.match(s,/Mayor recorrido a la derecha/);
});
test('adverse symptoms flag review and disable suggested tests, not automatic diagnosis',()=>{
 const c=clear({results:{forward:done(['F'],'worse',{distribution:'distal'})}});const d=studyDraft(c);
 assert.equal(d.requiere_revision_por_respuesta_adversa,true);assert.equal(d.sugerencias_del_motor.propuestas.length,0);assert.match(studyPrompt(c),/no sugieras repetir/);
});
test('safety blocks assistant for all regions',()=>{
 assert.equal(studyPrompt(newCase()),null);assert.equal(studyPrompt(newHipCase()),null);assert.equal(studyPrompt(newShoulderCase()),null);
 assert.equal(studyPrompt(clear({paused:true})),null);assert.equal(studyPrompt(clear({flags:{...clear().flags,neu:'yes'}})),null);
});
test('Project local link only allows ChatGPT project home URL, strips query/hash and never embeds clinical data',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 const url='https://chatgpt.com/g/g-p-example-msi/project';
 assert.equal(saveProjectUrl(url+'?unwanted=1#test',storage),url);assert.equal(readProjectUrl(storage),url);
 for(const v of ['https://evil.example/g/g-p-foo/project','https://chatgpt.com.evil.example/g/g-p-foo/project','javascript:alert(1)','https://chatgpt.com/c/abc','https://chatgpt.com/g/g-foo','https://chatgpt.com/g/g-p-foo/c/private-chat'])assert.throws(()=>normalizeProjectUrl(v));
 assert.equal(saveProjectUrl('',storage),'');assert.equal(readProjectUrl(storage),'');
});
test('release metadata fetched without cache, comparisons numeric, invalid format rejected',async()=>{
 assert.equal(compareVersions('0.13.1','0.13.0'),1);assert.equal(compareVersions('0.9.9','0.13.0'),-1);assert.equal(compareVersions('0.13.0','0.13.0'),0);
 assert.equal(await publishedVersion(async (u,o)=>{assert.match(u,/\.\/version.json\?t=/);assert.equal(o.cache,'no-store');return {ok:true,json:async()=>({version:'0.13.1'})}}),'0.13.1');
 await assert.rejects(publishedVersion(async()=>({ok:true,json:async()=>({version:'INVALID'})})));
});
test('update waits for version reply from controlling worker; no delete storage methods or clinical arguments',async()=>{
 let registered=false,updated=false;
 const sw={controller:{postMessage(req,ports){assert.deepEqual(req,{type:'MSI_VERSION'});ports[0].postMessage({version:'0.13.1'});ports[0].close()}},
 async register(url,opt){assert.equal(url,'./sw.js');assert.equal(opt.updateViaCache,'none');registered=true;return{async update(){updated=true}}}};
 assert.equal(await activateRelease('0.13.1',sw,{waitMs:1000}),true);assert.ok(registered&&updated);
});
