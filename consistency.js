/* A single clinical-data consistency rule shared by summaries, engines and study export.
   Numerical scales are optional. Never manufacture a measurement or erase a raw record. */
const supplied=v=>v!==undefined&&v!==null&&v!=='';
const number=v=>v!==undefined&&v!==null&&v!==''&&Number.isFinite(Number(v))?Number(v):null;
export function primaryConflict(r){
 if(!r||r.status!=='done')return '';
 const b=number(r.baselinePain),p=number(r.primaryPain),s=r.symptom;
 if((supplied(r.baselinePain)&&b===null)||(supplied(r.primaryPain)&&p===null))return 'Intensidad no válida.';
 if((b!==null&&(b<0||b>10||!Number.isInteger(b)))||(p!==null&&(p<0||p>10||!Number.isInteger(p))))return 'Intensidad fuera de la escala 0–10.';
 if((s==='none'&&((b!==null&&b!==0)||(p!==null&&p!==0)))||
   (['same','present','worse'].includes(s)&&p===0)||
   (['same','better'].includes(s)&&b===0)||
   (b!==null&&p!==null&&((s==='worse'&&p<=b)||(s==='better'&&p>=b)||(s==='same'&&p!==b))))
  return 'La respuesta seleccionada y las intensidades no coinciden. Revisa el registro.';
 return '';
}
export function retestConflict(r,m){
 const issue=primaryConflict(r);if(issue)return issue;
 const p=number(r?.primaryPain),q=number(m?.pain);
 if(supplied(m?.pain)&&q===null)return 'Intensidad del retest no válida.';
 if(q!==null&&(q<0||q>10||!Number.isInteger(q)))return 'Intensidad del retest fuera de la escala 0–10.';
 if(p!==null&&q!==null&&((m.outcome==='better'&&q>=p)||(m.outcome==='same'&&q!==p)||(m.outcome==='worse'&&q<=p)))return 'La respuesta del retest y las intensidades no coinciden. Revisa el registro.';
 return '';
}
export function evidenceCase(c){
 const results={};
 for(const [key,r] of Object.entries(c.results||{})){
  if(primaryConflict(r)){results[key]={...r,status:''};continue;}
  if(Array.isArray(r?.retestRecords))results[key]={...r,retestRecords:r.retestRecords.filter(m=>!retestConflict(r,m))};
  else results[key]=r;
 }
 return {...c,results};
}
export function conflictCount(c){
 return Object.values(c.results||{}).filter(r=>primaryConflict(r)||(r?.retestRecords||[]).some(m=>retestConflict(r,m))).length;
}
export function hasAdverseResponse(c){
 return Object.values(c.results||{}).some(r=>r?.status==='done'&&((r.retestRecords||[]).some(m=>m.outcome==='worse')||r.retest==='worse'||r.symptom==='worse'&&r.after==='persistent'||['distal','different'].includes(r.distribution)));
}
