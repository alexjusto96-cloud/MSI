/* Original traceability and partial rule comparison.
   Sahrmann (Spanish ed., 2005), pp. 118–127, ch. 6.
   Harris-Hayes & Van Dillen (2009), Appendix A:
   https://pmc.ncbi.nlm.nih.gov/articles/PMC2752279/
   Not a reproduction of the examination or validated clinical decision tool. */
export const publication='https://pmc.ncbi.nlm.nih.gov/articles/PMC2752279/';
export const patternPages={F:'118–119',E:'120–121',R:'122–123',FR:'124–125',ER:'126–127'};
// Directly relevant contexts, not a claim that the listed movement always provokes symptoms.
// Empty directions: useful descriptive record, but not a source-specific criterion.
const row=(pages,dirs,scope,note)=>({pages,dirs,scope,note});
export const lumbarSource={
 standalign:row('90–94; 118–127; 282–287; 334–335','ER','position','La observación de lordosis o asimetría y la comparación con pared son distintas; el apoyo cambia la carga.'),
 forward:row('118–119; 124–125; 288–291','F','movement','Flexión lumbar relativa durante la inclinación y alivio al reducirla mediante movimiento de cadera.'),
 return:row('120–121; 126–127; 290–291','ER','movement','Extensión lumbar precoz o asimetría durante el retorno; comparar con contribución de cadera.'),
 sidebend:row('122–123; 126–127; 290–291','R','movement','Comparar amplitud, curvatura, asimetría y síntomas de ambos lados; el giro lumbar no se deduce del gesto.'),
 trunkrot:row('126–127; 292–293','R','movement','Distinguir giro torácico, lumbar y pélvico; el rango global no es un signo lumbar.'),
 stance:row('84–85; 288–289; cap. 4','','adapted','La figura 3-35 incluye flexión de cadera/rodilla contralateral; el apoyo monopodal simple de la app es una adaptación, no el mismo examen.'),
 sitting:row('111–112; 118–127; 328–329','FER','position','Comparar alineaciones y síntomas reales; la redacción de la tabla de flexión no es suficiente para inferir la respuesta.'),
 knee:row('118–119; 122–125; 328–331','FR','movement','Flexión o giro lumbopélvico al extender la rodilla. La dorsiflexión adicional queda como una variante descriptiva.'),
 supinelegs:row('118–121; 124–127; 296–297; 339–340','FE','position','Comparar configuración de piernas y alineación real; no asumir que dolor con piernas estiradas demuestra extensión.'),
 supine:row('95; 118–119; 122–127; 308–311','FER','movement','Flexión unilateral de cadera; observar flexión lumbar, giro pélvico o extensión acompañante verificada (p. 95).'),
 fallout:row('122–127; 306–309','R','movement','Giro lumbopélvico temprano en apertura de cadera; registrar lado y corrección.'),
 doublehip:row('118–119; 292–293','F','movement','Aproximación bilateral de rodillas al pecho; variante activa en la app.'),
 doublehippassive:row('292–293','F','movement','Variante de documentación pasiva; misma familia, no dos criterios independientes.'),
 hipflexlength:row('294–297','','descriptive','Longitud de flexores y posición de pelvis/lumbar; hallazgo complementario, no identifica un síndrome por sí mismo.'),
 sidehip:row('122–127; 310–313','R','movement','Rotación externa de cadera en lateral; distinguir movimiento pélvico del femoral.'),
 sideabd:row('84; 312–313','R','movement','Abducción lateral con inclinación pélvica. La p. 84 la relaciona con rotación/inclinación; exigir observación lumbar directa. No sustituye la aducción.'),
 sideadd:row('122–127; 314–315','R','movement','Aducción en decúbito lateral: observar la pelvis; el signo lumbar requiere verificación directa.'),
 pronealign:row('91, 94, 98, 113; 118–127','ER','position','Postura en prono y cambios con apoyo; posible efecto de descarga independiente de la dirección.'),
 proneknee:row('84; 95; 122–123; 126–127; 316–317','ER','movement','Flexión de rodilla con giro o extensión lumbar asociada a inclinación anterior (pp. 84, 95); verificar el movimiento.'),
 pronehip:row('120–123; 126–127; 320–321','ER','movement','Extensión de cadera con rodilla estirada, extensión lumbar o movimiento asimétrico; consta otra variante con rodilla flexionada, de la misma familia.'),
 pronerot:row('122–127; 316–319','R','movement','Registro anterior; el sentido no está determinado. No se duplica con los registros nuevos por sentido.'),
 pronerotIR:row('122–127; 316–319','R','movement','Giro lumbopélvico durante rotación medial; documentar el síntoma y la corrección por lado.'),
 pronerotER:row('122–127; 318–319','R','movement','Giro lumbopélvico durante rotación lateral; misma familia, distinto sentido.'),
 pronehipflex:row('320–321','ER','movement','Variante con rodilla flexionada; misma familia que extensión de cadera con rodilla extendida. No es un criterio independiente.'),
 sidealign:row('122–127','R','position','Postura lateral y apoyo bajo cintura; si el apoyo cambia la carga, documentarlo como cointervención.'),
 standhip:row('84–85','R','movement','Flexión de cadera/rodilla contralateral durante apoyo; la observación lumbar es distinta del apoyo monopodal simple.'),
 supineshoulder:row('84, 95','E','movement','Flexión de hombro puede acompañarse de extensión lumbar; verificar la dirección y respuesta.'),
 quadflex:row('95; 326–327','','adapted','Contraste activo de flexión: registrar la respuesta real, sin suponer agravación ni alivio.'),
 quadext:row('95; 326–327','','adapted','Extensión activa distinta del balanceo anterior; registro descriptivo, no criterio independiente de síndrome.'),
 kneedf:row('328–331','','descriptive','Dorsiflexión añadida; variante documental, no identifica lesión neural ni patrón MSI.'),
 sithipflex:row('332–333','','descriptive','Flexión en sedestación; registro descriptivo de movimiento/rango; no reproduce medición muscular con resistencia.'),
 sithipIR:row('332–333','','descriptive','Rotación medial sentada: documentar movilidad, no deducir torsión ósea.'),
 sithipER:row('332–333','','descriptive','Rotación lateral sentada: documentar movilidad por separado.'),
 quadalign:row('95; 118–125; 326–327','FER','position','Alineación en flexión, extensión o asimetría inicial; no equivale a la prueba activa de flexión/extensión ni al balanceo.'),
 rockback:row('95; 118–120; 122–127; 326–327','FR','movement','Flexión relativa y giro observado. No se asigna extensión por la respuesta al balanceo: discrepancia p. 95/p. 120.'),
 rockforward:row('95; 120; 126–127; 326–327','','ambiguous','Discrepancia entre texto y resumen sobre el sentido de balanceo que agrava extensión. Registrar el movimiento y el síntoma sin usarlo como criterio específico.'),
 arm:row('122–125; 328–329','R','movement','Rotación lumbar asociada al movimiento de un brazo en cuadrupedia.')
};
export function sourceFamily(t){
 return ({doublehippassive:'doublehip',pronerotIR:'pronerot',pronerotER:'pronerot',pronehipflex:'pronehip',quadflex:'quadactive',quadext:'quadactive',kneedf:'knee',sithipIR:'sithiprot',sithipER:'sithiprot'})[t.id]||t.id;
}
export function collectSourceEvidence(trials,results,validTrial,getRetests){
 const single={F:[],E:[],R:[]},joint={FR:[],ER:[]},signs={F:[],E:[],R:[]},other=[];
 let completed=0,unclassifiedProvocations=0;
 for(const t of trials){
   const r=results?.[t.key],src=lumbarSource[t.id];
   if(!validTrial(t,r)||r.status!=='done')continue;
   completed++;
   const name=t.name+(t.side?' · '+t.side:''),family=sourceFamily(t);
   if(!src)continue;
   const observed=r.obs.filter(d=>'FER'.includes(d)&&d.length===1);
   const relevant=observed.filter(d=>src.dirs.includes(d));
   const entry={family,name,scope:src.scope,pages:src.pages};
   if(r.obsBasis==='direct')for(const d of relevant)signs[d].push(entry);
   if(r.symptom!=='worse')continue;
   // Only a familiar increase and a directly verified source-context sign count.
   // N/U, indirect observations, or mixed directions without a mapped joint context stay unknown.
   if(r.obsBasis!=='direct'||!relevant.length||observed.length!==relevant.length){
      unclassifiedProvocations++;other.push(name);continue;
   }
   const key=['F','E','R'].filter(d=>relevant.includes(d)).join('');
   if(!(key in single)&&!(key in joint)){unclassifiedProvocations++;other.push(name);continue;}
   const relief=getRetests(r).some(m=>m.quality==='comparable'&&m.outcome==='better'&&m.dirs.length===relevant.length&&m.dirs.every(d=>relevant.includes(d)));
   (single[key]??joint[key]).push({...entry,relief});
 }
 return {single,joint,signs,other,completed,total:trials.length,unclassifiedProvocations};
}
const distinct=a=>new Set(a.map(x=>x.family)).size;
const entryText=x=>x.name+' · pp. '+x.pages+(x.relief?' · mejora en corrección comparable':'');
export function publicationContrast(e,k){
 const {single,joint,signs}=e;
 const f=distinct(single.F),ext=distinct(single.E),r=distinct(single.R),fr=distinct(joint.FR),er=distinct(joint.ER);
 const entries={F:single.F,E:single.E,R:[...single.R,...single.F,...single.E],FR:[...single.F,...single.R,...joint.FR],ER:[...single.E,...single.R,...joint.ER]}[k];
 let minimum=false,opposing=false,missing=[],alerts=[];
 // Minimum symptom conditions, not sufficient conditions for classification.
 // Families instead of individual variants is an intentionally conservative local mapping.
 if(k==='F'){minimum=f>=1;opposing=ext+r+er>0||fr>0;if(!minimum)missing.push('Falta provocación familiar con flexión verificada.');}
 if(k==='E'){minimum=ext>=1;opposing=f>=2||r+fr+er>0;if(!minimum)missing.push('Falta provocación familiar con extensión verificada.');}
 if(k==='FR'){minimum=(f>=2&&r>=1)||fr>=1;opposing=ext+er>0;if(!minimum)missing.push('Faltan dos familias de flexión y una de rotación con provocación, o una provocación combinada FR.');}
 if(k==='ER'){minimum=(ext>=1&&r>=1)||er>=1;opposing=f>=2||fr>0;if(!minimum)missing.push('Falta provocación en extensión y rotación, o una provocación combinada ER.');}
 if(k==='R'){minimum=f>=2&&ext>=1&&r>=1;if(!minimum)missing.push('Falta documentar el comportamiento en rotación, extensión y al menos dos familias de flexión sintomáticas.');alerts.push('El predominio rotatorio y la simetría de signos requieren contraste clínico; no se han operacionalizado todos los signos.');}
 if(['FR','ER'].includes(k))alerts.push('La excepción publicada por múltiples signos rotatorios sin incremento sintomático no se automatiza: faltan definiciones operativas completas y comparables del conjunto de signos.');
 if(['E','ER'].includes(k)&&f===1)alerts.push('Hay una familia de flexión sintomática. La excepción publicada requiere valorar si el mecanismo no es la flexión en sí; la app no puede atribuirlo a cizalla.');
 if(opposing)alerts.push('Hay provocación verificada en una dirección competidora; el criterio de predominio necesita revisión.');
 const comparable=entries.some(x=>x.relief);
 if(!comparable)missing.push('Falta mejora comparable en una prueba primaria con aumento del síntoma habitual.');
 const movement=entries.some(x=>x.scope==='movement'&&x.relief);
 if(!movement)missing.push('Salvaguarda propia: falta una modificación comparable de un movimiento, no solo de postura.');
 if(e.unclassifiedProvocations)alerts.push(e.unclassifiedProvocations+' provocaciones no asignadas con suficiente precisión direccional.');
 if(e.completed<e.total)alerts.push('Exploración incompleta: las pruebas no realizadas no demuestran ausencia de síntomas competidores.');
 const compatible=minimum&&comparable&&movement&&!opposing;
 return {key:k,ref:patternPages[k],compatible,minimum,opposing,comparable,movement,counts:{F:f,E:ext,R:r,FR:fr,ER:er},support:entries.map(entryText),signs:[...new Set(k.split('').flatMap(d=>signs[d].map(x=>x.name+' · pp. '+x.pages)))],missing,alerts,
 status:compatible?'Mínimo documentado · contraste parcial':opposing?'Direcciones competidoras':'Criterios no documentados por completo'};
}
