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

test('published catalogue imports all 20 lumbar dynamic tests and the supported standing modification',async()=>{
 const fs=await import('node:fs/promises');
 const v=validateCatalog(JSON.parse(await fs.readFile(new URL('./videos.json',import.meta.url))));
 const photos=(await import('./photos.js')).photoGroups;
 const newIds=new Set(['pronerotIR','pronerotER','pronehipflex','sidealign','standhip','supineshoulder','quadflex','quadext','kneedf','sithipflex','sithipIR','sithipER']);
 const lumbar=modules.lumbar.tests.filter(t=>!newIds.has(t.id)&&!photos[clipKey('lumbar',t.id,'primary')]);
 assert.equal(lumbar.length,20);
 for(const t of lumbar)assert.ok(v.clips[clipKey('lumbar',t.id,'primary')],t.id);
 assert.equal(Object.keys(v.clips).length,35);
 assert.deepEqual(v.clips['lumbar|forward|primary|'],{id:'JX9PnwibEGg',start:71,end:83});
 assert.deepEqual(v.clips['lumbar|return|primary|'],{id:'JX9PnwibEGg',start:83,end:89});
 assert.equal(v.clips['lumbar|doublehip|primary|'].id,'jBSStZydLn8');
 assert.equal(v.clips['lumbar|doublehippassive|primary|'].id,'JB9CODYnFVE');
 assert.equal(v.clips['lumbar|pronerot|primary|'].start,215);
 assert.equal(v.clips['lumbar|rockforward|primary|'].start,6);
 assert.equal(v.clips['lumbar|rockforward|primary|'].end,7);
 assert.match(v.clips['lumbar|rockforward|primary|'].note,/0,25/);
 assert.equal(v.clips['lumbar|standalign|mod|'].end,6);
 const {extras}=await import('./extra-videos.js');
 assert.equal(extras.length,0);
 assert.deepEqual(v.clips['lumbar|hipflexlength|primary|'],{id:'72g66eJzRKs',start:30,end:35});
 assert.deepEqual(v.clips['lumbar|sideadd|primary|'],{id:'Amjv6FzDeLE',start:49,end:63});
 assert.equal(new Set([...Object.values(v.clips),...extras].map(x=>[x.id,x.start,x.end].join('|'))).size,23);
 assert.equal(Math.max(...Object.values(v.clips).map(x=>x.end)),230);
});
test('embedded photo assets are valid, credited, and served without auxiliary directory',async()=>{
 const fs=await import('node:fs/promises');
 const {photoGroups,photoFiles}=await import('./photos.js');
 const sw=await fs.readFile(new URL('./sw.js',import.meta.url),'utf8');
 for(const [key,g] of Object.entries(photoGroups)){
  assert.ok(keyDetails(key));assert.equal(g.source.license,'CC BY 4.0');assert.match(g.source.url,/^https:\/\/doi\.org\//);assert.ok(g.source.credit);
  for(const image of g.images){
   assert.ok(image.caption);
   assert.match(image.src,/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/);
   const bytes=Buffer.from(image.src.split(',')[1],'base64');
   assert.ok(bytes.length>1000);
   if(image.file.endsWith('.jpg'))assert.equal(bytes.subarray(0,3).toString('hex'),'ffd8ff');
   else assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  }
 }
 assert.equal(photoFiles.length,10);
 assert.ok(!sw.includes('./photos/')); assert.match(sw,/cache:"reload"/);
 assert.ok(sw.includes('./photos.js'));assert.ok(sw.includes('./extra-videos.js'));assert.ok(!sw.includes('./assets/'));
});
