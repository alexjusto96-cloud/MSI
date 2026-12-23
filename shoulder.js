/* Adaptación de registro original de Sahrmann (2005), cap. 5, pp.209–279. */
import {flags as lumbarFlags,newCase,validTrial} from './protocol.js';
import {createRegionalEngine} from './regional-engine.js';
export const directions={
 SD:'Rotación inferior / rotación superior insuficiente de escápula',DEP:'Depresión / elevación escapular insuficiente',
 SAB:'Abducción escapular predominante',W:'Aleteo o inclinación anterior escapular',
 HA:'Indicio de traslación anterior humeral',HS:'Indicio de traslación superior humeral',
 HR:'Rotación medial humeral predominante',HM:'Restricción de movilidad glenohumeral'
};
const proxy=new Set(['HA','HS','HM']);
export const flags=[...lumbarFlags,
 {id:'chest',label:'Dolor u opresión torácica con irradiación, dificultad respiratoria intensa u otra sospecha de urgencia cardiopulmonar',urgency:'emergency'},
 {id:'shoulderacute',label:'Dolor severo súbito, incapacidad nueva de mover el brazo, deformidad o hinchazón importante, alteración de sensibilidad persistente o brazo anormalmente frío/caliente, fiebre o malestar',urgency:'review'},
 {id:'shouldercontra',label:'Sospecha de luxación, fractura, lesión aguda importante, cirugía reciente sin autorización u otra contraindicación a la exploración',urgency:'review'}
];
const test=(id,family,group,name,description,observe,dirs,ref)=>({id,key:id,family,group,name,description,observe,dirs,ref,side:''});
export const trials=[
 test('sstand','standing','Bipedestación','Alineación escapular y humeral','Observa postura habitual en reposo, con brazos relajados.','Relación escápula-tórax (altura, orientación, borde medial, ángulo inferior) y húmero-escápula. No deduzcas lesión por asimetría.',['SD','DEP','SAB','W','HA','HS','HR'],'210–215, 264–276'),
 test('sflex','flex','Bipedestación','Elevación anterior del brazo','Eleva el brazo del lado explorado en rango cómodo sin carga.','Observa rotación superior, elevación y orientación escapular en relación con húmero. Registra rotación medial predominante, compensaciones y síntomas.',['SD','DEP','SAB','W','HA','HS','HR','HM'],'218–222, 233–237, 264–278, 350–353'),
 test('sabd','abd','Bipedestación','Elevación lateral del brazo','Eleva lateralmente el brazo en rango tolerado, sin peso añadido.','Observa el ritmo escapulohumeral: insuficiente rotación superior/elevación, abducción escapular desproporcionada, aleteo, rotación del húmero y restricción.',['SD','DEP','SAB','W','HS','HR','HM'],'218–222, 264–278, 350–353'),
 test('sreturn','lower','Bipedestación','Descenso del brazo','Desde el rango elevado tolerado vuelve lentamente a la posición inicial.','Observa control de escápula durante descenso, borde medial y ángulo inferior; distingue movimiento normal de hallazgo relevante.',['SD','DEP','SAB','W','HR'],'233–237, 264–271'),
 test('sreach','reach','Bipedestación','Alcance anterior funcional','Alcanza un objeto liviano a distancia cómoda, sin forzar ni carga añadida.','Observa desplazamiento de escápula y rotación humeral durante un gesto funcional.',['SAB','W','SD','HR','HA'],'268–273, cap. 6'),
 test('shoriz','horizontal','Bipedestación','Aducción horizontal de hombro','Cruza el brazo hacia el lado opuesto en rango cómodo sin sobrepresión.','Registrar abducción/inclinación de escápula, rotación humeral y restricción aparente; no provocar dolor para alcanzar el final.',['SAB','W','HA','HR','HM'],'238–239, 268–279'),
 test('sext','ext','Bipedestación','Extensión de hombro','Lleva el brazo suavemente hacia atrás en rango cómodo, sin forzar.','Observa inclinación/abducción escapular e indicios superficiales de traslación anterior humeral, que no miden el centro articular.',['W','SAB','HA','HR'],'270–273'),
 test('serstanding','rotation','Bipedestación','Rotación lateral con codo junto al cuerpo','Codo flexionado junto al tronco, rotación lateral activa en rango tolerado.','Distingue rotación humeral de compensación de escápula/tronco; registra limitación pasiva o activa por separado.',['W','SAB','HA','HR','HM'],'272–278'),
 test('ssit','sitting','Sedestación','Alineación y apoyo de brazos','Sentado en postura habitual, con antebrazos apoyados si así los tiene normalmente.','Anota posición escapular y síntomas; cambiar el apoyo modifica carga y no confirma dirección por sí solo.',['SD','DEP','SAB','W','HA','HS','HR'],'264–278'),
 test('ssupflex','flex','Decúbito supino','Flexión activa de hombro','Desde brazo junto al cuerpo, elevarlo en rango tolerado, sin llevarlo al límite.','Observa rotación del húmero, movilidad y compensaciones de tronco/escápula.',['SD','W','HA','HS','HR','HM'],'272–278, 358–361'),
 test('ssupflexpass','flex','Decúbito supino','Flexión pasiva registrada','Solo documentar evaluación pasiva realizada por profesional cualificado y si procede. Sin sobrepresión.','Anotar grados en posición estandarizada y dolor; comparar con el rango activo, no medir deslizamientos articulares visualmente.',['HM','HA','HS'],'278–279, 358–361'),
 test('sabdpass','abd','Decúbito supino','Abducción pasiva registrada','Solo documentar evaluación pasiva cualificada ya realizada; no forzar.','Registrar rango, compensaciones y síntoma familiar, diferenciar de abducción activa.',['HM','HS'],'274–279'),
 test('srotIR','rotation','Decúbito supino','Rotación medial activa','Con brazo apoyado y en posición tolerable, realiza rotación medial suave.','Observa relación húmero-escápula y posibles compensaciones; anota posición y grados si se midieron.',['W','HA','HS','HR','HM'],'272–279, cap. 6'),
 test('srotER','rotation','Decúbito supino','Rotación lateral activa','Con brazo apoyado y en posición tolerable, realiza rotación lateral suave.','Registra compensaciones y limitación; no equipares rotación lateral reducida a lesión estructural.',['W','HA','HS','HR','HM'],'272–279, cap. 6'),
 test('srotpass','rotation','Decúbito supino','Rotaciones pasivas registradas','Solo documentar evaluación pasiva cualificada, sin sobrepresión, de ambos sentidos si se tolera.','Anotar sentido, grados, posición, dolor y compensación escapular. No clasificar rigidez capsular mediante una sola medida.',['HM','HA','HS'],'278–279'),
 test('sproER','pronerot','Decúbito prono','Rotación lateral activa del hombro','Con el brazo apoyado en una posición cómoda, realizar giro lateral en rango tolerado.','Observa si escápula se inclina o húmero muestra indicios superficiales de desplazamiento; no se mide el deslizamiento.',['W','HA','HR'],'270–273, 276–277'),
 test('sproIR','pronerot','Decúbito prono','Rotación medial activa del hombro','Con el brazo apoyado en posición cómoda, realizar giro medial en rango tolerado.','Observa el patrón húmero-escápula; registra movimiento predominante o limitación.',['W','HA','HR','HM'],'270–273, 276–279'),
 test('squad','quad','Cuadrupedia','Desplazamiento posterior en apoyo','Solo si tolera apoyo de manos y rodillas, desplazarse hacia atrás sin aumentar dolor.','Observar rotación y elevación de escápula, aleteo y movimiento del húmero. Cambiar apoyo o carga es una cointervención.',['SD','DEP','SAB','W','HA','HS','HR','HM'],'264–278, 378–381'),
 test('saccessory','accessory','Registro profesional','Hallazgos glenohumerales accesorios documentados','Registro exclusivamente de una evaluación profesional cualificada previa. No se indican movilizaciones, deslizamientos ni pruebas de inestabilidad.','Anota método, dirección, limitaciones, resultados y síntomas; se tratan como indicios indirectos.',['HA','HS','HM'],'247–261, 272–279')
];
export const tests=trials;
export const historyItems=[
 ['overhead','Actividades por encima de cabeza'],['reach','Alcanzar hacia delante'],['back','Alcanzar detrás de la espalda'],['side','Dormir sobre ese lado'],['support','Apoyar el brazo'],['lifting','Transportar objetos (referido)'],['neck','Movimiento del cuello (referido)'],
 ['SD','Rotación escapular inferior reconocible'],['DEP','Descenso escapular reconocible'],['SAB','Abducción escapular reconocible'],['W','Aleteo / inclinación reconocible'],['HR','Rotación medial humeral reconocible']
];
const restricted=(c,t)=>validTrial(t,c.results?.[t.key])&&c.results[t.key].status==='done'&&c.results[t.key].obs.includes('HM');
function activePassive(c){
 const keys=[['sflex','ssupflex','ssupflexpass'],['sabd','sabdpass'],['srotIR','srotER','srotpass']];
 return keys.filter(group=>group.slice(0,-1).some(id=>restricted(c,trials.find(t=>t.key===id)))&&restricted(c,trials.find(t=>t.key===group.at(-1)))).length>=2;
}
export const patternSpecs={
 SD:{n:'Rotación escapular inferior',dirs:['SD'],ref:'233–238; 264–265',group:'Escapular'},
 DEP:{n:'Depresión escapular',dirs:['DEP'],ref:'236–243; 266–267',group:'Escapular'},
 SAB:{n:'Abducción escapular',dirs:['SAB'],ref:'233–246; 268–269',group:'Escapular'},
 W:{n:'Aleteo e inclinación escapular',dirs:['W'],ref:'233–246; 270–271',group:'Escapular'},
 HA:{n:'Deslizamiento humeral anterior (hipótesis indirecta)',dirs:['HA'],accessory:true,ref:'248–253; 272–273',group:'Humeral'},
 HS:{n:'Deslizamiento humeral superior (hipótesis indirecta)',dirs:['HS'],accessory:true,ref:'248–256; 274–275',group:'Humeral'},
 HR:{n:'Rotación medial del hombro',dirs:['HR'],ref:'248–256; 276–277',group:'Humeral'},
 HM:{n:'Hipomovilidad glenohumeral (hipótesis indirecta)',dirs:['HM'],accessory:true,ref:'256–261; 278–279',group:'Humeral',eligible:activePassive,requirement:'Faltan limitaciones activas y pasivas comparables en al menos dos planos. No se diagnostica capsulitis.'}
};
export const patterns=Object.fromEntries(Object.entries(patternSpecs).map(([k,p])=>[k,p.n]));
const engine=createRegionalEngine({directions,flags,trials,patternSpecs,patterns,proxy,regionLabel:'hombro',documentary:new Set(['saccessory']),passiveTests:new Set(['ssupflexpass','sabdpass','srotpass']),initialTests:new Set(['sstand','sflex','sabd','sreturn'])});
export const {safety,evaluate,patternMatrix,suggestNext}=engine;
export const newShoulderCase=(mode='symptomatic')=>({...newCase(mode),region:'shoulder',side:'',version:'0.7.0'});
