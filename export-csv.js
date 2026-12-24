import {primaryConflict,retestConflict} from './consistency.js';
/* Local spreadsheet export. No network, photos, free text, direct identifiers or credentials.
   A case code is pseudonymous only if the user uses a pseudonym. The file is not encrypted. */
import {moduleFor} from './modules.js';
import {validTrial,getRetests,symptoms,retests,retestQualities,historyResponses} from './protocol.js';
import {comparisonKinds,contrasts} from './record-extras.js';
export const csvHeader=['Tipo de registro','ID valoración','Código','Fecha','Región','Lado valoración','Modo','Estado seguridad','Hipótesis orientativa','Versión valoración','Prueba / actividad','Lado prueba','Estado prueba','Hallazgo','Base observación','Respuesta primaria','Basal 0–10','Durante 0–10','Corrección','Respuesta retest','Comparabilidad','Tras retest 0–10','Asimetría','Derecha grados','Izquierda grados'];
// Prefix formula-like strings, normalize line breaks and escape quote delimiters.
export function csvCell(value){
 let v=String(value??'').replace(/[\r\n\t\u0000-\u001f]/g,' ').replace(/^\uFEFF/,'');
 if(typeof value==='string'&&/^\s*[=+\-@]/.test(v))v="'"+v;
 return '"'+v.replace(/"/g,'""')+'"';
}
const rowCSV=row=>row.map(csvCell).join(';');
export function exportClinicalCsv(cases){
 const rows=[csvHeader];
 for(const c of cases){
  const m=moduleFor(c),gate=m.safety(c),e=m.evaluate(c);
  const base=[c.id,c.code,c.date,m.name,c.side||'',c.mode,c.screeningOnly&&gate==='clear'?'Sin cribado automatizado':gate,gate==='clear'?e.label:'No clasificada',c.version||''];
  const write=(kind,...v)=>{const a=[kind,...base,...v];while(a.length<csvHeader.length)a.push('');rows.push(a.slice(0,csvHeader.length))};
  write('Valoración');
  for(const [k,n] of m.historyItems)if(c.history?.[k])write('Anamnesis',n,'','','','',historyResponses[c.history[k]]||'');
  for(const t of m.trialsFor?.(c)||m.trials){
   const r=c.results?.[t.key];if(!r?.status)continue;
   const state=r.status==='skip'?'Omitida':primaryConflict(r)?'Contradictoria · revisar':validTrial(t,r)?'Documentada':'Incompleta';
   const finding=(r.obs||[]).map(d=>m.directions[d]||({N:'Sin alteración aparente',U:'No interpretable'}[d]||'')).join(' + ');
   const common=[t.name,t.side||c.side||'',state,r.status==='skip'?'':finding,r.status==='skip'?'':r.obsBasis||'',r.status==='skip'?'':symptoms[r.symptom]||'',r.status==='skip'?'':r.baselinePain??'',r.status==='skip'?'':r.primaryPain??''];
   write('Prueba primaria',...common);
   if(r.status==='done'&&validTrial(t,r))for(const mod of getRetests(r))write('Retest',...common,mod.dirs.map(d=>m.directions[d]||'').join(' + '),retestConflict(r,mod)?'Contradictorio · revisar':retests[mod.outcome]||'',retestQualities[mod.quality||'unknown']||'',mod.pain??'');
  }
  for(const [id,groups] of Object.entries(c.comparisons||{})){
   const t=m.tests.find(x=>x.id===id);if(!t)continue;
   for(const [key,r] of Object.entries(groups||{})){
    if(!r||(!r.contrast&&!r.D&&!r.I))continue;
    write('Asimetría',t.name+' · '+(comparisonKinds(t)[key]||key),c.side||'','','','','','','','','','','',contrasts[r.contrast]||'',r.D??'',r.I??'');
   }
  }
 }
 return '\uFEFF'+rows.map(rowCSV).join('\r\n')+'\r\n';
}
