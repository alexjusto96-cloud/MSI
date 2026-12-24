import test from 'node:test';
import assert from 'node:assert/strict';
import {parseSheetUrl,parseCodes,normalizeConfig,saveConfig,readConfig,createDirectoryApi,DRIVE_SCOPE,requestGoogleToken,selectGoogleFile} from './drive-registry.js';
import {searchPatients,combinedPatientIndex,newPatientCode} from './patients.js';
const url='https://docs.google.com/spreadsheets/d/FICTITIOUS_TEST_SHEET_1/edit?gid=42#gid=42';
const config={url,client:'test-client.apps.googleusercontent.com',project:'1234567890',key:'test_api_key_for_browser_12345'};
test('sheet URL validates origin, path and exact gid; no public URL embedded',()=>{
 assert.deepEqual(parseSheetUrl(url),{id:'FICTITIOUS_TEST_SHEET_1',gid:42});
 assert.equal(parseSheetUrl(url.split('?')[0]).gid,null);
 for(const u of ['https://evil.example/spreadsheets/d/FICTITIOUS_TEST_SHEET_1/edit','javascript:alert(1)',url.replace('#gid=42','#gid=bad')])assert.throws(()=>parseSheetUrl(u));
});
test('config only locally stores public app identifiers and target URL, never tokens',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 assert.deepEqual(saveConfig({...config,access_token:'SECRET',patientCodes:['PRIVATE']},storage),config);
 assert.deepEqual(readConfig(storage),config);
 assert.doesNotMatch([...map.values()][0],/SECRET|PRIVATE|access_token/);
 assert.throws(()=>normalizeConfig({...config,client:'secret'}));
});
test('only nonempty unique codes, trim, preserve leading zero, exclude invalid and duplicate IDs',()=>{
 const r=parseCodes([['001'],['002'],[],['001'],[' 010 '],['=INVALID'],['a@b.c'],[true],['  '],['<code>']]);
 assert.deepEqual(r.codes,['<code>','002','010'].sort((a,b)=>a.localeCompare(b,'es',{numeric:true})));
 assert.equal(r.duplicates,1);assert.equal(r.invalid,3);assert.equal(r.blank,2);
});
test('GET only, authorizes exact tab and reads A2:A, excludes header and other columns',async()=>{
 const requests=[];
 const api=createDirectoryApi('FAKE_TOKEN',async(url,opts)=>{
  requests.push([new URL(url),opts]);
  if(requests.length===1)return {ok:true,json:async()=>({sheets:[{properties:{sheetId:1,index:0,title:'Other'}},{properties:{sheetId:42,index:1,title:"Client's sheet"}}]})};
  return {ok:true,json:async()=>({values:[['0007'],['0008']]})};
 });
 assert.deepEqual(await api.read(config),{codes:['0007','0008'],tab:"Client's sheet",duplicates:0,invalid:0,blank:0});
 assert.equal(requests.length,2);
 assert.equal(decodeURIComponent(requests[1][0].pathname),"/v4/spreadsheets/FICTITIOUS_TEST_SHEET_1/values/'Client''s sheet'!A2:A");
 for(const [u,o] of requests){assert.equal(u.origin,'https://sheets.googleapis.com');assert.equal(o.method,'GET');assert.equal(o.headers.Authorization,'Bearer FAKE_TOKEN');assert.equal(o.cache,'no-store');assert.equal(o.body,undefined);assert.ok(!u.href.includes('FAKE_TOKEN'))}
});
test('explicit wrong tab does not silently fall back to another sheet',async()=>{
 let calls=0;const api=createDirectoryApi('T',async()=>{calls++;return {ok:true,json:async()=>({sheets:[{properties:{sheetId:1,index:0,title:'Other'}}]})}});
 await assert.rejects(api.read(config),/No se encuentra la pestaña/);assert.equal(calls,1);
});
test('permission failure blocks reads; no widening scope or retry',async()=>{
 let calls=0;const api=createDirectoryApi('T',async()=>{calls++;return {ok:false,status:403,json:async()=>({error:'PRIVATE details'})}});
 await assert.rejects(api.read(config),e=>e.status===403&&!e.message.includes('PRIVATE'));assert.equal(calls,1);
});
test('registry joins only exact IDs; remote-only client available, local historical records preserved',()=>{
 const records=[{code:'0007',date:'2026-01-02'},{code:'LEGACY',date:'2026-01-03'}];
 const all=combinedPatientIndex(records,['0007','0008']);
 assert.equal(all.length,3);assert.equal(all.find(g=>g.code==='0007').records.length,1);assert.equal(all.find(g=>g.code==='0008').records.length,0);
 assert.equal(searchPatients(records,'0008',['0007','0008'])[0].remote,true);
 assert.equal(all.find(g=>g.code==='LEGACY').remote,false);
 assert.notEqual(newPatientCode(records,['0008']),'0008');
});
test('OAuth only requests drive.file; refuses token without requested scope',()=>{
 let requested,handler,accepted,error;
 globalThis.google={accounts:{oauth2:{initTokenClient(c){handler=c;return {requestAccessToken(o){requested=o}}},hasGrantedAllScopes:(r,s)=>r.scope===s}}};
 requestGoogleToken(config,(...v)=>accepted=v,e=>error=e);
 assert.equal(handler.scope,DRIVE_SCOPE);assert.equal(handler.include_granted_scopes,false);assert.equal(requested.prompt,'select_account');
 handler.callback({access_token:'T',scope:'not-granted',expires_in:3600});assert.equal(accepted,undefined);assert.ok(error);
 handler.callback({access_token:'T',scope:DRIVE_SCOPE,expires_in:3600});assert.deepEqual(accepted,['T',3600]);
 delete globalThis.google;
});
test('Picker scopes to Sheets and rejects a different file selected by user',()=>{
 let cb,selected=0,errors=0;
 class View{constructor(id){assert.equal(id,'sheets')}setMimeTypes(t){assert.equal(t,'application/vnd.google-apps.spreadsheet');return this}}
 class Picker{setAppId(v){assert.equal(v,config.project);return this}setDeveloperKey(){return this}setOAuthToken(){return this}setOrigin(){return this}addView(){return this}setCallback(v){cb=v;return this}build(){return this}setVisible(v){assert.equal(v,true)}}
 globalThis.location={origin:'https://example.test'};globalThis.google={picker:{DocsView:View,PickerBuilder:Picker,ViewId:{SPREADSHEETS:'sheets'},Response:{ACTION:'action',DOCUMENTS:'docs'},Action:{PICKED:'picked',CANCEL:'cancel'},Document:{ID:'id'}}};
 selectGoogleFile(config,'T',()=>selected++,()=>{},()=>errors++);
 cb({action:'picked',docs:[{id:'wrong'}]});assert.equal(errors,1);assert.equal(selected,0);
 cb({action:'picked',docs:[{id:'FICTITIOUS_TEST_SHEET_1'}]});assert.equal(selected,1);
 delete globalThis.google;delete globalThis.location;
});
