import test from 'node:test';
import assert from 'node:assert/strict';
import {modules} from './modules.js';
import {youtubeId,parseTime,timeLabel,clipFromInputs,clipKey,keyDetails,validateCatalog,embedUrl,watchUrl,sameCatalog,emptyCatalog} from './media.js';
const id='abcdefghijk';
test('valid YouTube URL forms, host validation and XSS rejection',()=>{
 for(const url of ['https://youtu.be/'+id+'?si=xyz','https://www.youtube.com/watch?v='+id+'&t=12','https://youtube.com/shorts/'+id,'https://www.youtube.com/live/'+id,'https://www.youtube-nocookie.com/embed/'+id])assert.equal(youtubeId(url),id);
 for(const url of ['https://youtube.com.evil.example/watch?v='+id,'https://evil.example/?v='+id,'https://youtube.com@evil.example/watch?v='+id,'javascript:alert(1)','http://youtu.be/'+id,'https://youtu.be/a"onload="x'])assert.equal(youtubeId(url),null);
});
test('time parsing and interval validation',()=>{
 for(const [s,n] of [['0',0],['0:12',12],['62',62],['1:02',62],['1:02:03',3723]])assert.equal(parseTime(s),n);
 for(const s of ['','-1','1:60','1.2','abc','Infinity','100000'])assert.equal(parseTime(s),null);
 assert.equal(timeLabel(3723),'1:02:03');
 assert.throws(()=>clipFromInputs(id,'0:15','0:15'));assert.throws(()=>clipFromInputs(id,'0:15','0:10'));
 assert.deepEqual(clipFromInputs(id,'0:12','0:28'),{id,start:12,end:28});
});
test('all primary and modification keys are unique and canonical per module and test',()=>{
 const keys=new Set();
 for(const m of Object.values(modules))for(const t of m.tests){
  for(const [mode,dirs] of [['primary',[]],['mod',[]],...t.dirs.map(d=>['mod',[d]])]){
   const k=clipKey(m.region,t.id,mode,dirs);assert.ok(k);assert.ok(keyDetails(k));assert.ok(!keys.has(k));keys.add(k);
  }
  if(t.dirs.length>1)assert.equal(clipKey(m.region,t.id,'mod',t.dirs),clipKey(m.region,t.id,'mod',[...t.dirs].reverse()));
 }
});
test('catalog rejects invalid keys and unsafe clips, canonicalizes data and keeps no patient records',()=>{
 const k=clipKey('lumbar','forward','primary'),clip={id,start:1,end:20};
 assert.throws(()=>validateCatalog({schema:1,clips:{['lumbar|forward|mod|bogus']:clip}}));
 assert.throws(()=>validateCatalog({schema:1,clips:{[k]:{...clip,id:'"evil'}}}));
 assert.throws(()=>validateCatalog({schema:1,clips:{[k]:{...clip,end:0}}}));
 assert.deepEqual(validateCatalog({schema:1,records:[{name:'patient'}],clips:{[k]:{...clip,notes:'clinical'}}}),{schema:1,clips:{[k]:clip}});
 assert.ok(sameCatalog(emptyCatalog(),emptyCatalog()));
 assert.match(embedUrl(clip),/youtube-nocookie.com\/embed\/abcdefghijk\?start=1&end=20/);
 assert.equal(watchUrl(clip),'https://www.youtube.com/watch?v=abcdefghijk&t=1s');
});
