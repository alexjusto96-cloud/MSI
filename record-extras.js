/* Descriptive observations only: no extra fields feed the clinical engine. */
export const contrasts={same:'Similar en ambos lados',right:'Mayor recorrido a la derecha',left:'Mayor recorrido a la izquierda',quality:'Asimetría de calidad / control',unknown:'No comparable'};
export const comparisonKinds=t=>['pronerot','hpassiverom','srotpass'].includes(t.id)?{IR:'Rotación medial',ER:'Rotación lateral',...(t.id==='hpassiverom'?{flex:'Flexión',ext:'Extensión',abd:'Abducción',add:'Aducción'}:{})}:{general:'Mismo movimiento en ambos lados'};
export const canCompare=(region,t)=>!!t.side||region!=='lumbar'||['standalign','trunkrot','sidebend','sitting','supinelegs','pronealign','quadalign'].includes(t.id);
export const canMeasure=t=>!['standalign','sitting','supinelegs','pronealign','quadalign','sidealign','quadflex','quadext','stance','hstand','hgait','hstance','hsitstand','hsidealign','haccessory','sstand','ssit','saccessory','rockback','rockforward','hrockback','sreach'].includes(t.id);
export const validDegrees=v=>v===''||(typeof v==='string'&&/^\d{1,3}(?:\.\d)?$/.test(v)&&Number(v)>=0&&Number(v)<=360);
export function validComparisons(c,m){
 if(c.comparisons===undefined)return true;
 if(!c.comparisons||typeof c.comparisons!=='object'||Array.isArray(c.comparisons))return false;
 return Object.entries(c.comparisons).every(([id,g])=>{
  const t=m.tests.find(x=>x.id===id);if(!t||!canCompare(m.region,t)||!g||typeof g!=='object'||Array.isArray(g))return false;
  return Object.entries(g).every(([k,r])=>Object.hasOwn(comparisonKinds(t),k)&&r&&typeof r==='object'&&Object.keys(r).every(f=>['contrast','D','I','note'].includes(f))&&(!r.contrast||Object.hasOwn(contrasts,r.contrast))&&['D','I'].every(s=>r[s]===undefined||validDegrees(r[s]))&&(r.note===undefined||typeof r.note==='string'&&r.note.length<=1000));
 });
}
export const MAX_PHOTOS=20,MAX_PER_TRIAL=3,MAX_PHOTO_CHARS=480000;
export const validPhoto=s=>typeof s==='string'&&s.length<=MAX_PHOTO_CHARS&&/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(s);
export const allPhotos=c=>Object.values(c.results||{}).reduce((sum,r)=>sum+(Array.isArray(r?.photos)?r.photos.length:0),0);
export const validPhotos=c=>allPhotos(c)<=MAX_PHOTOS&&Object.values(c.results||{}).every(r=>r?.photos===undefined||Array.isArray(r.photos)&&r.photos.length<=MAX_PER_TRIAL&&r.photos.every(validPhoto));
export async function encodePhoto(file){
 if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>20*1024*1024)throw Error('Selecciona JPG, PNG o WebP de hasta 20 MB.');
 const bitmap=await createImageBitmap(file);
 try{
  const c=document.createElement('canvas'),scale=Math.min(1,1000/Math.max(bitmap.width,bitmap.height));
  c.width=Math.max(1,Math.round(bitmap.width*scale));c.height=Math.max(1,Math.round(bitmap.height*scale));
  const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(bitmap,0,0,c.width,c.height);
  for(const q of [.84,.72,.56,.42]){
   const src=c.toDataURL('image/jpeg',q);
   if(validPhoto(src))return src;
  }
  throw Error('La imagen es demasiado grande. Prueba con una foto más pequeña.');
 }finally{bitmap.close()}
}
export const comparisonText=r=>{
 const vals=[];
 if(r.contrast)vals.push(contrasts[r.contrast]);
 if(r.D!==undefined&&r.D!=='')vals.push('D: '+r.D+'°');
 if(r.I!==undefined&&r.I!=='')vals.push('I: '+r.I+'°');
 if(r.D!==undefined&&r.D!==''&&r.I!==undefined&&r.I!=='')vals.push('D − I: '+(Math.round((Number(r.D)-Number(r.I))*10)/10)+'°');
 if(r.note)vals.push(r.note);
 return vals.join(' · ');
};

/* Targeted audit of book-specific observations; optional documentation, not scoring.
   Only cues confirmed in the printed edition are listed here. */
export const bookCues={
 lumbar:{
  forward:{ref:'118; 289–291',items:['lumbarFirst|La región lumbar inicia o domina la flexión antes que la cadera','hipLimited|La aportación de flexión de cadera es menor','endFlex|Aumento marcado de flexión lumbar al final']},
  return:{ref:'120; 290–291',items:['lumbarFirst|El retorno empieza con extensión lumbar antes de la cadera','hipFirst|Inicio del retorno con extensión de cadera']},
  sidebend:{ref:'122; 126; 290–291',items:['curveAsym|Curva diferente entre lados','local|Movimiento concentrado en un punto lumbar','limited|Recorrido limitado en el sentido explorado']},
  trunkrot:{ref:'292–293',items:['thoracic|Predomina contribución torácica','lumbar|Se observa contribución lumbar aumentada','asym|Recorrido diferente entre giros']},
  stance:{ref:'288–289',items:['trunkLean|Flexión lateral del tronco hacia pierna de apoyo','pelvicDrop|Descenso pélvico contralateral','femurIR|Giro medial femoral visible']},
  sitting:{ref:'111–112; 118–127; 328–329',items:['lumbarFlex|Alineación lumbar en flexión','lumbarExt|Alineación lumbar en extensión','asym|Asimetría lumbar observable']},
  knee:{ref:'118–119; 122–125; 328–331',items:['flex|La región lumbar flexiona al extender la rodilla','rotation|Giro lumbopélvico acompañante']},
  supine:{ref:'118–119; 122–127; 308–311',items:['earlyFlex|Flexión lumbar antes del final del recorrido de cadera','rotation|Giro pélvico durante flexión de cadera']},
  fallout:{ref:'122–127; 306–309',items:['earlyRotation|Giro lumbopélvico en la primera mitad del movimiento','rangeDiff|Recorrido de cadera diferente entre lados']},
  hipflexlength:{ref:'294–297',items:['pelvis|Cambia la inclinación pélvica','thigh|La posición del muslo difiere entre lados','lumbar|Cambia la curva lumbar']},
  sidehip:{ref:'122–127; 310–313',items:['pelvis|La pelvis gira junto a la cadera']},
  sideadd:{ref:'122–127; 314–315',items:['tilt|Inclinación pélvica lateral acompañante','lumbar|Movimiento lumbar directamente observado']},
  proneknee:{ref:'122–123; 126–127; 316–317',items:['rotation|Giro pélvico al flexionar rodilla','asym|Diferencia entre lados']},
  pronehip:{ref:'120–123; 126–127; 320–321',items:['extension|Extensión lumbar precoz durante extensión de cadera','asym|Movimiento asimétrico lumbar o pélvico']},
  pronerot:{ref:'122–127; 316–319',items:['earlyRotation|Giro pélvico temprano','asym|Diferencia de recorrido o control entre sentidos']},
  quadalign:{ref:'118–119; 122–125; 326–327',items:['flex|Alineación lumbar en flexión','asym|Asimetría inicial']},
  rockback:{ref:'118–119; 124–125; 326–327',items:['earlyFlex|Flexión lumbar precoz respecto a la cadera','rotation|Rotación lumbopélvica durante el balanceo']},
  arm:{ref:'122–125; 328–329',items:['rotation|Giro lumbar con elevación de un brazo']},
  doublehippassive:{ref:'292–293',items:['lumbar|La región lumbar entra en flexión antes del rango final de cadera','sacrum|El sacro se eleva respecto al apoyo']}
 },
 hip:{
  hstand:{ref:'188–195',items:['posteriorTilt|Pelvis en retroversión junto con extensión de cadera','kneeHyper|Hiperextensión de rodilla','addIR|Aducción y rotación medial observadas']},
  hflex:{ref:'188–193',items:['rotation|Giro femoral acompañante a la flexión','stiff|Limitación observable durante flexión de cadera']},
  hstance:{ref:'194–197',items:['add|Aducción relativa del fémur en apoyo','IR|Giro medial femoral en apoyo']}
 },
 shoulder:{
  sstand:{ref:'264–276',items:['lower|Escápula en posición relativamente descendida','medial|Giro medial humeral visible','border|Prominencia del borde medial o ángulo inferior escapular']},
  sflex:{ref:'264–271',items:['upward|Rotación superior escapular insuficiente durante elevación','wing|Prominencia escapular durante el movimiento']},
  srotIR:{ref:'276–277',items:['HR|Predominio de rotación medial humeral']},
  ssupflexpass:{ref:'278–279',items:['limited|Rango pasivo limitado']}
 }
};
bookCues.lumbar.pronerotIR={ref:'316–319',items:['earlyRotation|Giro pélvico temprano','asym|Recorrido o control diferente entre lados']};
bookCues.lumbar.pronerotER={ref:'318–319',items:['earlyRotation|Giro pélvico temprano','asym|Recorrido o control diferente entre lados']};
export const bookCueOptions=(region,t)=>bookCues[region]?.[t.id]||null;
export function validCues(region,t,values){
 if(values===undefined)return true;
 const allowed=bookCueOptions(region,t)?.items.map(x=>x.split('|')[0])||[];
 return Array.isArray(values)&&new Set(values).size===values.length&&values.every(v=>allowed.includes(v));
}
