/* Adaptación de registro original del capítulo 4 de Sahrmann (2005), pp.129–207.
 * No medir deslizamientos accesorios con observación superficial ni diagnosticar
 * alteraciones estructurales. Las reglas son heurísticas, no validadas. */
import {flags as lumbarFlags,newCase,validTrial} from './protocol.js';
import {createRegionalEngine} from './regional-engine.js';

export const directions={
 AG:'Indicio de traslación anterior femoral',IR:'Rotación medial predominante',ER:'Rotación lateral predominante',
 AD:'Aducción predominante',EX:'Estrategia de extensión de cadera',EK:'Extensión de cadera acoplada a extensión de rodilla',
 LG:'Indicio de traslación lateral femoral',HM:'Restricción de movilidad de cadera',HY:'Indicio de movilidad accesoria excesiva'
};
const proxy=new Set(['AG','LG','HY','HM']);
export const flags=[...lumbarFlags,
 {id:'hipload',label:'Incapacidad nueva para caminar o apoyar el peso, dolor severo tras lesión, o deformidad tras traumatismo',urgency:'emergency'},
 {id:'hipacute',label:'Dolor de cadera severo de inicio súbito sin traumatismo, o cadera caliente/hinchada con fiebre o malestar',urgency:'review'},
 {id:'hipcontra',label:'Sospecha de lesión ósea por sobrecarga, cirugía reciente sin autorización, u otra contraindicación a la exploración de cadera',urgency:'review'}
];
const test=(id,family,group,name,description,observe,dirs,ref)=>({id,key:id,family,group,name,description,observe,dirs,ref,side:''});
export const trials=[
 test('hstand','standing','Bipedestación','Alineación de pie','Postura habitual y cómoda, sin provocar síntomas deliberadamente.','Observa el fémur respecto a pelvis y rodilla: aducción, rotación y extensión; la posición no demuestra lesión.', ['AD','IR','ER','EX'],'130–138, 188–200, 206'),
 test('hgait','gait','Bipedestación','Marcha','Si el apoyo es seguro, observa unos pasos a ritmo habitual.','Distingue aducción/rotación femoral, extensión acoplada a rodilla y compensaciones. No equipares pie girado a rotación femoral.', ['AD','IR','ER','EX','EK'],'164–175, 194–200, 202, 206'),
 test('hstance','stance','Bipedestación','Apoyo monopodal','Solo cuando el apoyo sea tolerado y seguro; disponer de apoyo cercano.','En el lado que soporta el peso, observar fémur respecto a pelvis, no solo caída pélvica. No aplicar perturbaciones.', ['AD','IR','ER','LG'],'190, 194, 196, 200'),
 test('hsitstand','sitstand','Bipedestación','Sentarse y levantarse','Desde silla estable, gesto habitual a rango tolerado; omitir si no es seguro.','Observa relación fémur-pelvis, aducción y rotación durante la transición; registra el síntoma habitual.', ['AD','IR','ER','EX','EK'],'166–169, 194, 198, 206'),
 test('hknee','knee','Sedestación','Extensión de rodilla sentada','Sentado con apoyo estable, extender la rodilla del lado explorado en rango tolerado.','Observar rotación o aducción femoral acompañante; no confundir con la rotación tibial o la dirección del pie.',['IR','ER','AD'],'158–167, 190–195'),
 test('hflex','flex','Decúbito supino','Flexión activa de cadera y rodilla','Eleva una rodilla flexionada dentro del rango cómodo del lado explorado.','Registra rotación, limitación aparente y posibles indicios de desplazamiento trocantérico. Un indicio no mide traslación femoral.', ['AG','IR','ER','AD','HM'],'154–163, 188–192, 202'),
 test('hflexpassive','flex','Decúbito supino','Flexión pasiva de cadera y rodilla','Registro de una evaluación pasiva realizada por profesional cualificado, si procede. Sin sobrepresión ni técnica de deslizamiento.','Distingue restricción del movimiento pasivo, síntoma y compensación pélvica; anota grados si se midieron. No infieras deslizamiento superior.', ['AG','IR','ER','AD','HM'],'154–163, 188–192, 202'),
 test('hslr','slr','Decúbito supino','Elevación activa de pierna recta','Eleva la pierna con rodilla extendida en rango tolerado, sin forzar ni insistir con síntomas irradiados.','Registra relación fémur-pelvis, rotación y posibles indicios superficiales de traslación. No es una prueba de discriminación neural por sí sola.', ['AG','IR','ER','HM'],'154–160, 188–190, 198, 204'),
 test('hslrpassive','slr','Decúbito supino','Elevación pasiva de pierna recta','Solo registro si un profesional cualificado considera indicada la evaluación pasiva; no llames a una maniobra neural desde la app.','Anota rango, compensación y síntoma familiar, sin interpretar tensión como lesión ni inferir traslación.', ['AG','HM'],'188–190, 198, 204'),
 test('hfallout','fallout','Decúbito supino','Abducción y rotación externa de cadera (rodilla flexionada)','Desde rodilla flexionada, deja abrir la cadera suavemente en rango cómodo.','Observa movimiento femoral con referencia a pelvis; identifica rotación lateral/medial predominante o restricción.', ['IR','ER','HM','AG'],'189, 192, 206'),
 test('hsidealign','sidealign','Decúbito lateral','Alineación de cadera en decúbito lateral','De lado, observar posición cómoda de la cadera explorada si se tolera.','Registrar aducción, rotación y síntomas; cambiar almohada o apoyo también modifica carga.',['AD','IR','ER','LG'],'166–168, 194–197'),
 test('hsideabd','sideabd','Decúbito lateral','Abducción activa de cadera','Con el lado explorado arriba, elevar la pierna si se tolera.','Observa si la cadera mantiene aducción relativa, gira o compensa con la pelvis; no confundir inclinación pélvica con movimiento femoral.', ['AD','IR','ER','LG'],'164–169, 194–197'),
 test('hsideer','sideer','Decúbito lateral','Rotación lateral de cadera','Con cadera y rodilla flexionadas, abrir la rodilla superior sin forzar.','Registra giro femoral y si la pelvis participa; no convertir la rotación normal solicitada en un hallazgo patológico.', ['IR','ER','AD'],'164–169, 194, 206'),
 test('hproneext','proneext','Decúbito prono','Extensión de cadera con rodilla extendida','Elevar suavemente la pierna del lado explorado, sin elevar todo el tronco.','Observar secuencia cadera/rodilla, rotación, compensación lumbar e indicios superficiales trocantéricos; la contracción muscular no se infiere solo por apariencia.', ['AG','EX','EK','IR','ER'],'156–163, 188–192, 198–200'),
 test('hproneextflex','proneext','Decúbito prono','Extensión de cadera con rodilla flexionada','Si es tolerable, elevar levemente el muslo con rodilla flexionada.','Registra estrategia extensora y si aparece rotación. Una diferencia frente a rodilla extendida no prueba músculo causal.', ['AG','EX','IR','ER'],'169–173, 198–200'),
 test('hpronerotIR','rotation','Decúbito prono','Rotación medial de cadera','Con rodilla flexionada, registrar rotación medial activa cómoda del fémur.','Observa rango y compensaciones sin forzar límites; especificar lado y sentido. Rotar a petición no equivale a predominio patológico.', ['IR','ER','HM','AG'],'192, 194, 200, 202, 206'),
 test('hpronerotER','rotation','Decúbito prono','Rotación lateral de cadera','Con rodilla flexionada, registrar rotación lateral activa cómoda del fémur.','Compara el comportamiento del fémur con pelvis; documenta limitación o predominio relativos y síntomas.', ['IR','ER','HM','AG','HY'],'174–178, 204–206'),
 test('hproneknee','proneknee','Decúbito prono','Flexión de rodilla','Flexiona la rodilla de la pierna explorada si se tolera.','Observa movimiento femoral que acompaña al gesto y posibles compensaciones; no midas traslación articular por observación.', ['IR','ER','AG','HY'],'177–178, 204'),
 test('hrockback','rockback','Cuadrupedia','Rock back','Desde cuadrupedia estable, desplaza la pelvis hacia atrás dentro de rango cómodo.','Registra limitación de flexión del lado explorado, asimetrías de pelvis y signos indirectos; la pelvis elevada no prueba un deslizamiento.', ['HM','AG','AD','IR','ER'],'188–192, 202, 206'),
 test('hpassiverom','prom','Decúbito supino','Movilidad pasiva registrada','Solo si existe evaluación pasiva ya realizada por un profesional cualificado. No se indica movilización ni una técnica para provocar hipermovilidad.','Documenta en notas flexión y rotaciones en grados, posición, dolor y limitación; no confirma hipomovilidad accesoria, ni excluye patología.', ['HM','HY'],'179–182, 202–204'),
 test('haccessory','accessory','Registro profesional','Hallazgos accesorios documentados','Registro exclusivamente de hallazgos de una valoración cualificada previa. No realizar maniobras de deslizamiento o distracción guiadas por esta app.','Anotar método, dirección, limitaciones y respuesta observada. Todos estos signos son indicios, nunca una medición directa de la cabeza femoral.', ['AG','LG','HM','HY'],'143–144, 177–184, 196, 202–205')
];
export const tests=trials;
export const historyItems=[
 ['standing','Permanecer de pie'],['walking','Caminar'],['stairs','Escaleras'],['sitting','Permanecer sentado'],['sitstand','Sentarse / levantarse'],['running','Correr o saltar (si lo refiere)'],['side','Tumbarse de lado'],
 ['IR','Rotación medial reconocible'],['ER','Rotación lateral reconocible'],['AD','Aducción reconocible'],['EX','Extensión reconocible'],['EK','Extensión simultánea de cadera y rodilla']
];
export const patternSpecs={
 AG:{n:'Deslizamiento femoral anterior (hipótesis indirecta)',dirs:['AG'],accessory:true,ref:'154–160; 188–189'},
 AGIR:{n:'Deslizamiento femoral anterior con rotación medial (hipótesis indirecta)',dirs:['AG','IR'],accessory:true,ref:'160; 190–191',joint:true,base:'AG'},
 AGER:{n:'Deslizamiento femoral anterior con rotación lateral (hipótesis indirecta)',dirs:['AG','ER'],accessory:true,ref:'161–163; 192–193',joint:true,base:'AG'},
 AD:{n:'Aducción de cadera',dirs:['AD'],ref:'164–168; 192–193'},
 ADIR:{n:'Aducción con rotación medial',dirs:['AD','IR'],joint:true,ref:'164–168; 194–195',base:'AD'},
 EK:{n:'Extensión de cadera con extensión de rodilla',dirs:['EK'],ref:'169–173; 198–199'},
 EXIR:{n:'Extensión de cadera con rotación medial',dirs:['EX','IR'],joint:true,ref:'169–173; 200–201'},
 ER:{n:'Rotación lateral de cadera',dirs:['ER'],ref:'174–176; 206–207'},
 LG:{n:'Deslizamiento femoral lateral (hipótesis indirecta)',dirs:['LG'],accessory:true,ref:'182–184; 196–197'},
 HM:{n:'Hipomovilidad femoral con deslizamiento superior (hipótesis indirecta)',dirs:['HM'],accessory:true,ref:'179–182; 202–203',eligible:c=>['hflexpassive','hpassiverom'].every(key=>{const r=c.results?.[key],t=trials.find(x=>x.key===key);return validTrial(t,r)&&r.status==='done'&&r.obs.includes('HM');}),requirement:'Falta constancia de limitación pasiva en una evaluación cualificada, además de la observación funcional. No se mide el deslizamiento superior.'},
 HY:{n:'Hipermovilidad femoral accesoria (hipótesis indirecta)',dirs:['HY'],accessory:true,ref:'177–178; 204–205'}
};
export const patterns=Object.fromEntries(Object.entries(patternSpecs).map(([k,p])=>[k,p.n]));
export const newHipCase=(mode='symptomatic')=>({...newCase(mode),region:'hip',side:'',version:'0.13.0'});
const engine=createRegionalEngine({directions,flags,trials,patternSpecs,patterns,proxy,regionLabel:'cadera',documentary:new Set(['haccessory']),passiveTests:new Set(['hpassiverom','hflexpassive','hslrpassive']),initialTests:new Set(['hstand','hgait','hstance','hflex']),jointAllowed:(k,t)=>k!=='EXIR'||['hgait','hproneext','hproneextflex','hsitstand'].includes(t.id)});
export const {safety,evaluate,patternMatrix,suggestNext}=engine;
