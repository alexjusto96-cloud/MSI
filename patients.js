/* Local pseudonymous grouping, not a separately authenticated clinical database. */
import {csvCell} from './export-csv.js';
export const patientCode=c=>typeof c?.code==='string'?c.code.trim():'';
export const matchingPatient=(records,code)=>!!code?records.filter(c=>patientCode(c)===code):[];
export function patientIndex(records){
 const groups=new Map();
 for(const c of records){
  const code=patientCode(c);if(!code)continue;
  if(!groups.has(code))groups.set(code,{code,records:[],last:''});
  const g=groups.get(code);g.records.push(c);if(typeof c.date==='string'&&c.date>g.last)g.last=c.date;
 }
 return [...groups.values()].sort((a,b)=>b.last.localeCompare(a.last)||a.code.localeCompare(b.code,'es'));
}
export function combinedPatientIndex(records,remoteCodes=[]){
 const groups=new Map(patientIndex(records).map(g=>[g.code,{...g,remote:false}]));
 for(const code of remoteCodes){
  if(typeof code!=='string'||!code)continue;
  if(groups.has(code))groups.get(code).remote=true;else groups.set(code,{code,records:[],last:'',remote:true});
 }
 return [...groups.values()].sort((a,b)=>b.last.localeCompare(a.last)||a.code.localeCompare(b.code,'es',{numeric:true}));
}
export function searchPatients(records,q='',remoteCodes=[]){
 const query=String(q).trim().toLocaleLowerCase('es');
 return combinedPatientIndex(records,remoteCodes).filter(p=>!query||p.code.toLocaleLowerCase('es').includes(query));
}
export function patientIndexCsv(records){
 const rows=[['Código pseudónimo','Valoraciones','Última valoración'],...patientIndex(records).map(p=>[p.code,p.records.length,p.last])];
 return '\uFEFF'+rows.map(r=>r.map(csvCell).join(';')).join('\r\n')+'\r\n';
}
export function newPatientCode(records,remoteCodes=[]){
 const codes=new Set(combinedPatientIndex(records,remoteCodes).map(p=>p.code));let code;
 do{code='P-'+crypto.randomUUID().slice(0,8).toUpperCase();}while(codes.has(code));
 return code;
}
