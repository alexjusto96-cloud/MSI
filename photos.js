/* Reference photographs, distributed under the authors' licenses. Not diagnostic thresholds. */
const sources={
 pelvis:{credit:'Park, Yong y Lee (2022), figura 2',url:'https://doi.org/10.3390/ijerph19159164',license:'CC BY 4.0'},
 sitting:{credit:'Cho et al. (2023), figura 1',url:'https://doi.org/10.3390/bioengineering10091051',license:'CC BY 4.0'},
 positions:{credit:'Taxiarchopoulos et al. (2023), apéndice A',url:'https://doi.org/10.3390/healthcare11101396',license:'CC BY 4.0'},
 scapula:{credit:'Aki et al. (2025), figura 1 (extraída de la página 4 del PDF)',url:'https://doi.org/10.1371/journal.pone.0335268.g001',license:'CC BY 4.0'}
};
const photo=(file,caption)=>({file,caption});
const pelvis={source:sources.pelvis,images:[photo('pelvic-tilt.jpg','A: anteversión pélvica; B: retroversión; C: posición de reposo.')],note:'Comparación del movimiento de pelvis. No cuantifica la lordosis ni permite inferir la rotación femoral por sí sola.'};
const sitting={source:sources.sitting,images:[photo('sitting-postures.png','A: de pie; B: sentado erguido; C: sentado en flexión; D: sentado en el suelo.')],note:'Compara el perfil lumbar. La postura erguida y la postura flexionada son ejemplos, no umbrales de normalidad.'};
const supine={source:sources.positions,images:[photo('supine-straight.png','Piernas extendidas.'),photo('supine-bent.png','Rodillas flexionadas, pies apoyados.')],note:'Imágenes de posición, no de medición. Examina el comportamiento lumbar y la respuesta habitual, sin asignar un patrón únicamente por la foto.'};
const prone={source:sources.positions,images:[photo('prone.png','Boca abajo, pelvis y piernas apoyadas.')],note:'Ejemplo de posición de partida. Para la comparación con apoyo abdominal sigue el protocolo escrito; esta fotografía no muestra la modificación.'};
const quadruped={source:sources.positions,images:[photo('quadruped-01.png','Posición de partida, manos y rodillas apoyadas.'),photo('quadruped-02.png','Ejemplo de flexión.'),photo('quadruped-03.png','Segunda posición de partida.'),photo('quadruped-04.png','Ejemplo de extensión.')],note:'Fotografías de un ejercicio cat-camel; se utilizan únicamente para reconocer posturas, sin forzar ni sustituir el examen de Sahrmann.'};
const scapula={source:sources.scapula,images:[photo('scapula.jpg','Vista posterior en bipedestación, con puntos de referencia escapulares.')],note:'MSS: espina medial de la escápula; SAS: ángulo superior; IAS: ángulo inferior; AA: ángulo acromial. El ángulo mostrado pertenece al ejemplo, no es un umbral diagnóstico.'};
export const photoGroups={
 'lumbar|standalign|primary|':pelvis,
 'lumbar|sitting|primary|':sitting,
 'lumbar|supinelegs|primary|':supine,
 'lumbar|pronealign|primary|':prone,
 'lumbar|quadalign|primary|':quadruped,
 'hip|hstand|primary|':pelvis,
 'shoulder|sstand|primary|':scapula,
 'shoulder|ssit|primary|':{...sitting,note:'Referencia del perfil del tronco sentado; no muestra una comparación específica de apoyo de antebrazos ni de posición escapular.'}
};
export const photoFiles=[...new Set(Object.values(photoGroups).flatMap(g=>g.images.map(i=>i.file)))];
