import * as hip from './hip.js';
import * as shoulder from './shoulder.js';
const positions={
 hknee:'Sentado, muslo apoyado y rodilla inicialmente flexionada.',hsidealign:'De lado, en alineación habitual y cómoda.',hstand:'De pie, base estable.',hgait:'De pie, espacio despejado y apoyo próximo.',hstance:'De pie con apoyo disponible; lado explorado en carga.',hsitstand:'Silla estable, pies apoyados.',
 hflex:'Tumbado boca arriba, pierna del lado explorado.',hflexpassive:'Boca arriba. Registro profesional, no técnica.',hslr:'Boca arriba, pierna del lado explorado inicialmente apoyada.',hslrpassive:'Boca arriba. Registro profesional, no técnica.',hfallout:'Boca arriba con rodilla flexionada.',hsideabd:'De lado, pierna explorada arriba.',hsideer:'De lado con rodillas flexionadas.',hproneext:'Boca abajo, pierna recta.',hproneextflex:'Boca abajo, rodilla flexionada y muslo apoyado inicialmente.',hpronerotIR:'Boca abajo, rodilla flexionada.',hpronerotER:'Boca abajo, rodilla flexionada.',hproneknee:'Boca abajo, muslo inicialmente apoyado.',hrockback:'En cuatro apoyos, caderas y rodillas en posición cómoda.',hpassiverom:'Boca arriba. Registro de evaluación cualificada.',haccessory:'Registro profesional; posición dependiente de la evaluación previa.',
 shoriz:'De pie con brazo en rango elevado tolerable.',sstand:'De pie con brazos relajados; observar desde vistas anterior/posterior/lateral.',sflex:'De pie, brazo junto al cuerpo.',sabd:'De pie, brazo junto al cuerpo.',sreturn:'De pie, brazo previamente elevado en rango tolerado.',sreach:'De pie, frente a una superficie u objeto liviano.',sext:'De pie, brazo junto al cuerpo.',serstanding:'De pie, codo flexionado junto al tronco.',ssit:'Sentado, apoyos habituales.',ssupflex:'Boca arriba, brazo apoyado al inicio.',ssupflexpass:'Boca arriba. Registro profesional, no técnica.',sabdpass:'Boca arriba. Registro profesional, no técnica.',srotIR:'Boca arriba, brazo y codo apoyados.',srotER:'Boca arriba, brazo y codo apoyados.',srotpass:'Boca arriba. Registro profesional, no técnica.',sproER:'Boca abajo, brazo y codo apoyados en posición cómoda.',sproIR:'Boca abajo, brazo y codo apoyados en posición cómoda.',squad:'Cuadrupedia, manos y rodillas apoyadas si es seguro.',saccessory:'Registro profesional; posición dependiente de la evaluación previa.'
};
const hipChanges={
 AG:'No intentar desplazar la cabeza femoral. Documenta comparación realizada por profesional cualificado, si existe; si cambia apoyo/rango, marca cointervención. El alivio no confirma traslación.',
 LG:'No provocar deslizamiento lateral ni distracción. Registra solo si hubo corrección cualificada, y anota método y limitaciones.',
 HY:'No provocar hipermovilidad ni realizar maniobras de inestabilidad. Si ya existe comparación profesional, registra respuesta y método, sin inferir laxitud capsular.',
 HM:'No forzar amplitud ni movilización. Documenta si una variación tolerada reduce síntomas, anotando diferencias de rango, apoyo y carga. La movilidad limitada no prueba deslizamiento superior.',
 IR:'Solo si la rotación medial predominante fue observada, comparar el mismo gesto limitando esa desviación con control activo, sin imponer rotación externa ni forzar.',
 ER:'Si la rotación lateral predominante fue observada, comparar el mismo gesto con menor desviación, sin imponer rotación medial ni forzar.',
 AD:'Comparar la tarea con menor aducción relativa del fémur observada; no confundir corrección pélvica con corrección femoral ni cambiar carga inadvertidamente.',
 EX:'Comparar una estrategia activa de extensión menos predominante, sin cambiar amplitud solicitada ni compensar con mayor extensión lumbar.',
 EK:'Comparar la coordinación activa de cadera y rodilla, evitando acoplamiento excesivo observado sin aumentar carga o exigir rango.'
};
const shoulderChanges={
 SD:'Si se observó rotación superior insuficiente, comparar el gesto con una estrategia escapular activa que permita rotación superior, sin forzar ni dirigir manualmente la escápula.',
 DEP:'Comparar una estrategia sin descenso excesivo de la cintura escapular, permitiendo elevación fisiológica durante la elevación del brazo; si se modifica apoyo, anotarlo.',
 SAB:'Comparar la misma tarea con menor abducción escapular excesiva observada, sin fijar rígidamente la escápula ni impedir su movimiento normal.',
 W:'Comparar el gesto con control activo de la prominencia del borde medial/ángulo inferior si es tolerable; no presionar la escápula ni asumir una lesión nerviosa.',
 HR:'Comparar el gesto con menor rotación medial humeral excesiva observada, sin forzar rotación lateral ni alterar el rango.',
 HA:'No desplazar manualmente la cabeza humeral ni realizar pruebas de inestabilidad desde la app. Documentar una comparación cualificada previa y sus limitaciones.',
 HS:'No aplicar distracción ni empuje humeral. Registrar solo comparación ya realizada por un profesional; el alivio no demuestra deslizamiento.',
 HM:'No forzar amplitud, movilizar ni hacer una técnica capsular. Registrar comparación cualificada y cambios de rango, apoyo o carga.'
};
function make(mod,changes){
 return Object.fromEntries(mod.trials.map(t=>[t.id,{position:positions[t.id],steps:t.description,look:t.observe,refs:t.ref,changes:Object.fromEntries(t.dirs.map(d=>[d,[changes[d],t.ref]]))}]));
}
export const hipGuides=make(hip,hipChanges);
export const shoulderGuides=make(shoulder,shoulderChanges);
