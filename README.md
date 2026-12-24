# MSI Lab · PWA v0.13.1
Cuaderno local de valoración y contraste de hipótesis **funcionales**, inspirado en el marco de las alteraciones del movimiento (MSI) de Shirley Sahrmann. Prototipo experimental personal. No diagnostica lesiones, no sustituye evaluación sanitaria y no se ha validado para decisiones clínicas.

## Módulos de esta edición
La edición española de 2005 suministrada contiene tres capítulos de clasificación regional:
| Módulo | Maniobras | Registros por valoración | Hipótesis | Referencia impresa |
|---|---:|---:|---:|---|
| Columna lumbar | 36 | 59 (incluye pruebas por lado) | 5 | cap. 3 pp.55–127; cap.6 |
| Cadera | 21 | 21 por lado | 11 | cap.4 pp.129–207; cap.6 |
| Hombro/cintura escapular | 19 | 19 por lado | 8 | cap.5 pp.209–279; cap.6 |
| Total de catálogo | 76 | 99 al explorar lumbar y una cadera y un hombro | 24 | |

Los protocolos son selecciones abreviadas y adaptaciones de registro, no una reproducción exacta de cada prueba, tabla ni ilustración del original. Cadera y hombro se registran en expedientes separados por lado; abre otra valoración para el lado contrario. Cervical, rodilla, pie/tobillo y codo/mano **no tienen módulos diagnósticos independientes en este libro**; necesitarían el marco de otra fuente, como el segundo libro de Sahrmann. No se inventan categorías.

### Lumbar
Los registros nuevos contienen 59 pruebas/lados. Los registros antiguos de rotación en prono se mantienen si existen, sin asignarles un sentido ficticio. Véase FIDELIDAD_LUMBAR_v010.md.
Flexión, extensión, rotación, rotación-flexión y rotación-extensión. Cambios v0.4:
- Se muestran componentes corroborados, orientativos, observados pendientes y sus discordancias, aunque exista una hipótesis principal.
- Prioridad de contraste de componentes secundarios y direcciones competidoras.
- Flexión bilateral de cadera activa/pasiva separadas como registros, agrupadas como una familia para no contarlas dos veces como hallazgos independientes.
- Posibilidad de documentar extensión lumbar en flexión unilateral de cadera y rotación de cadera prona. No deducir extensión por dolor.
- Síntoma familiar presente con basal desconocido: permite documentar respuesta al retest sin inventar una provocación.
- Distribución del síntoma durante y respuesta al terminar el gesto: son campos descriptivos, no ponderaciones no validadas.

### Cadera (11 hipótesis del apéndice del capítulo 4)
| Familia de hipótesis | Variante(s) | pp. |
|---|---|---|
| Deslizamiento femoral anterior | Sin rotación, con rotación medial, con rotación lateral | 188–193 |
| Aducción de cadera | Sin y con rotación medial | 192–195 |
| Deslizamiento femoral lateral | Indicio indirecto | 196–197 |
| Extensión de cadera | Con extensión de rodilla, con rotación medial | 198–201 |
| Hipomovilidad femoral con deslizamiento superior | Indicio indirecto | 202–203 |
| Hipermovilidad femoral accesoria | Indicio indirecto | 204–205 |
| Rotación lateral de cadera | Patrón fisiológico | 206–207 |

### Hombro/cintura escapular (8 hipótesis)
| Familia | Hipótesis | pp. |
|---|---|---|
| Escapular | Rotación inferior; depresión; abducción; aleteo/inclinación | 264–271 |
| Glenohumeral | Deslizamiento anterior y superior; rotación medial; hipomovilidad glenohumeral | 272–279 |

Todos los módulos incluyen contexto, cribado de seguridad, índice de maniobras, registro primario, indicios directos/indirectos, síntomas, retest por componente, comparación y guía de exploración pendiente. Cada maniobra incluye ayuda con posición, ejecución abreviada, observaciones, modificaciones, referencias de páginas. Desde v0.5 se han retirado los dibujos propios; la versión 0.6 incluye un catálogo audiovisual público editable y fotografías con licencia abierta. Las pruebas pasivas y accesorias son solo registros de valoraciones cualificadas cuando están indicadas; no se enseñan movilizaciones ni maniobras de inestabilidad.

## Cómo usar
1. Elegir región. En cadera y hombro, seleccionar derecha o izquierda.
2. Introducir un código pseudónimo, contexto y síntomas referidos. No registrar nombres, datos identificables ni resultados de pacientes sin revisar protección de datos.
3. Completar seguridad. Si hay una alerta o duda, detener; no se habilita el algoritmo. Un cribado negativo no descarta enfermedad. La aplicación no determina competencia profesional.
4. Seleccionar pruebas toleradas y apropiadas. Usar la (i) con ratón, teclado o tocar en móvil. Documentar lo observado, incluso si es desconocido; una omisión no equivale a negativo. No insistir en síntomas intensos ni realizar técnicas no aprendidas.
5. Contrastar hipótesis: analizar las pruebas favorables, discordantes y pendientes. Se mantiene el catálogo completo en orden fijo; los resultados no filtran las pruebas. Tras un cambio de síntoma preocupante, interrumpir y revisar seguridad.
6. Resumen por componentes, matriz de hipótesis y registro detallado; puedes imprimir a PDF y guardar/retomar localmente.

### Reglas del prototipo
Los umbrales son heurísticas de esta aplicación, no una escala de Sahrmann validada. No se asignan probabilidades.
- Directo: solo alteración de un movimiento fisiológico realmente observado en la región/lado. Una postura o una compensación no demuestran causalidad.
- La corroboración de un componente exige dos familias/tipos de tareas independientes y un retest comparable favorable de la dirección aislada, o corrección conjunta comparable en un patrón combinado con los componentes observados en la misma tarea pertinente. No se suman automáticamente ambos lados o variantes de una misma tarea. Los hallazgos indirectos no se convierten en confirmación. En lumbar, el resultado provisional exige además la comparación parcial de v0.8 descrita abajo.
- Un componente repetido y sintomático sin corrección comparable puede orientar, pero no confirmar. Hallazgos aislados/asintomáticos solo se muestran como observación.
- La prueba de primaria se compara con síntoma familiar inmediatamente previo. 0→0 es ausencia; 4→0 es disminución; dolor presente sin basal conocido permite registrar la comparación posterior, no se registra como empeoramiento automático. La distribución y persistencia se documentan sin puntuar. Valoración de seguridad siempre independiente.
- Cadera/hombro: los deslizamientos accesorios son indirectos aunque por error se seleccione base directa. La hipomovilidad de cadera requiere datos pasivos cualificados; glenohumeral requiere limitación activa/pasiva en dos planos. No se infiere lesión labral, capsulitis, pinzamiento, neuropatía, tendinopatía, ni otro diagnóstico tisular. Corroborar una estrategia observable (p. ej. aducción) no demuestra la causa del dolor.
- Las hipótesis que pueden coexistir se muestran juntas en contraste, sin forzar etiqueta única. En hombro se distingue familia escapular de humeral. Un retest adverso o comparable sin mejora es visible y limita la conclusión. Si la persona no presenta síntomas, el resultado es descriptivo, no un síndrome doloroso.
- Los módulos extras incluyen cribado específico de cadera (incapacidad de carga, dolor súbito severo, fiebre/calor, sospecha de lesión ósea o cirugía) y hombro (sospecha cardiopulmonar, dolor súbito severo, deformidad, déficit o fiebre, cirugía/trauma). No exhaustivo. Si existen banderas de emergencia, no continuar.

## Instalación / GitHub Pages
**Primero exporta una copia JSON desde la versión anterior** (Datos > Exportar JSON). Conserva tu repo y dirección. Descomprime este paquete y sube/reemplaza los archivos dentro de la raíz del repositorio MSI, **no la carpeta contenedora ni un ZIP dentro del repo**. Mantén activado Pages en la misma rama y directorio que ya utilizas. Espera al despliegue. Carga la app en línea; si ves una versión anterior, recarga la página y, si hace falta, cierra las pestañas de la PWA y vuelve a abrirla. La caché del service worker cambia a `msilab-v0.13.1`.
No borres los datos locales del sitio al actualizar. La base IndexedDB previa `msi-lab-local` y el almacén `state` se conservan; valoraciones sin región se interpretan como lumbar. Las nuevas pruebas lumbares pueden hacer que una valoración antes completa muestre cuatro registros adicionales pendientes. Las valoraciones de v0.4.0 de cadera/hombro no son compatibles con una versión anterior que no conoce esos módulos; conserva la copia anterior. El importador añade IDs nuevos y no sobrescribe existentes. No requiere cuenta y no envía datos al servidor. Puede funcionar sin conexión después de la carga e instalación correctas del service worker; la actualización efectiva necesita conexión.

En local, con Python 3 (no abrir index.html como file://):
```sh
python3 -m http.server 8080
```
Abrir http://localhost:8080. En Android Chrome, abrir el sitio HTTPS y utilizar Instalar aplicación/Añadir a pantalla de inicio.
El almacenamiento es local al origen y navegador. No está cifrado por la aplicación ni tiene autenticación/sincronización, no guardes datos identificables ni subas copias al repositorio público. Exports JSON sin cifrar: protege las copias.

## Comprobaciones y auditoría
Node.js moderno (>=20), sin dependencias externas:
```sh
npm test
node audit/run.mjs
node audit/run-external.mjs
node audit/run-regional.mjs
```
129 pruebas automatizadas de lógica, seguridad, lateralidad, retests, protocolos, catálogo audiovisual y caché. Las comprobaciones simuladas de interfaz pasaron, incluyendo un expediente antiguo, selección de módulos, ayudas fotográficas, catálogo importado, edición y exportación de referencias. No se ha comprobado el navegador real en esta ejecución: el ejecutable de Chromium no estaba disponible en el entorno. Validar visualmente en tu PWA real antes de usarla.
La auditoría externa lumbar (mismos datos codificados en 0.3.0) conserva 2 coincidencias provisionales, 1 discordancia orientativa y 1 no concluyente; 2 controles de seguridad bloqueados. No se han ajustado reglas para obtener 4/4. Los 5 casos del libro lumbar clasificables conservan salida orientativa coincidente y el caso con trauma queda bloqueado.
En los cuatro casos nuevos reconstruidos del libro, 1 coincidencia orientativa y 3 no concluyentes. No es una muestra independiente ni una validación clínica. Consulta AUDITORIA.md y los registros íntegros de `audit/`.

## Fuentes
- Sahrmann, S. (2005). Diagnóstico y tratamiento de las alteraciones del movimiento. Paidotribo. Ed. original 2002. Capítulos 3–6. Solo se incluyen explicaciones originales; consultar el libro. Las fotografías proceden de otras fuentes y tienen sus propias licencias.
- Sahrmann, Azevedo & Van Dillen (2017). Diagnosis and treatment of movement system impairment syndromes. Braz J Phys Ther, 21(6), 391–399. https://doi.org/10.1016/j.bjpt.2017.08.001.
- Seguridad lumbar: https://www.nice.org.uk/guidance/ng59/chapter/recommendations
- Seguridad cadera: https://www.nhs.uk/symptoms/hip-pain/ y https://www.nhs.uk/conditions/broken-hip/
- Seguridad hombro: https://www.nhs.uk/symptoms/shoulder-pain/ y https://www.nhs.uk/conditions/heart-attack/
- Casos externos lumbares: las referencias y motivos de exclusión están en audit/external-refs.mjs.


## v0.5 — Vídeos de referencia publicados para todos

1. En Protocolo, selecciona región y abre una maniobra. Pulsa la i junto a Protocolo, Modificación general o la dirección concreta. También se puede entrar desde una valoración.
2. Pulsa Añadir vídeo, pega un enlace de YouTube y escribe inicio y fin (mm:ss, hh:mm:ss o segundos). La variante de modificación permite seleccionar varias direcciones simultáneamente.
3. Guarda en borrador y prueba el reproductor. Repite con las demás maniobras. Los borradores se mantienen en memoria durante la sesión; no cambian el sitio publicado. Evita recargar antes de descargar el catálogo.
4. En Protocolo, pulsa Descargar videos.json. Sube ese archivo, reemplazando el existente en la raíz del repositorio MSI, y confirma el commit en la rama que publica GitHub Pages. Solo usuarios con permisos de escritura pueden publicar. La app no pide credenciales ni tokens.
5. Tras el despliegue, recarga la app. Cada dispositivo obtiene el catálogo publicado desde GitHub Pages; si está sin conexión, conserva la última copia cacheada. Si vas a editar, hazlo con conexión y sobre la última versión publicada para evitar sobreescribir cambios de otra persona.
6. Si actualizas el código en futuras versiones, haz una copia de tu videos.json existente: la versión 0.6 trae un catálogo inicialmente poblado; si ya tenías referencias adicionales, habrá que conservarlas al combinar ambas versiones.

Los enlaces y los intervalos son públicos. No añadas vídeos privados de pacientes ni información identificativa. El archivo de catálogo no contiene expedientes, ni accede al almacenamiento clínico. El reproductor se carga solo al pulsar Reproducir; necesita conexión, y algunos vídeos pueden impedir la inserción. El inicio es aproximado por los fotogramas clave de YouTube. Los protocolos escritos y el algoritmo permanecen disponibles sin conexión. El enlace externo no limita el final.

Al actualizar desde v0.4, puedes eliminar del repositorio la carpeta assets/ de dibujos generados; ya no se usa ni se incluye en el paquete. Conserva los iconos de aplicación, el manifiesto y tus valoraciones locales. El service worker elimina las cachés antiguas. Esta actualización no cambia las reglas clínicas ni añade una nueva validación clínica.


## v0.6 — Referencias importadas y fotografías
- Se importaron los 23 intervalos facilitados en el Excel de referencias: 21 intervalos distintos distribuidos en 33 asociaciones de pruebas/modificaciones y 2 intervalos complementarios en Protocolo.
- Se cubren los 18 movimientos primarios lumbares, con un vídeo adicional para la comparación de pie contra la pared. Se reutilizan 12 asociaciones de cadera y 2 de hombro cuando el movimiento de referencia corresponde al catálogo.
- La flexión bilateral activa y pasiva son dos vídeos separados. El fragmento de balanceo hacia delante en cuadrupedia es muy breve (0:06–0:07): se sugiere reproducir más despacio.
- Diez archivos fotográficos con licencia CC BY 4.0 en ocho ayudas de alineación; se ven y amplían desde la (i). Consulta PHOTO_CREDITS.md y los créditos que acompañan cada fotografía. No se distribuyen las dos imágenes del Excel cuya licencia se desconoce.
- Las fotografías son ejemplos de posición o referencias anatómicas, no normas ni grados diagnósticos. Algunas modificaciones específicas aún carecen de su propio vídeo o fotografía. La cadera y el hombro tienen cobertura audiovisual parcial.
- Los vídeos se insertan como reproductor de YouTube bajo demanda, no se descargan ni se redistribuyen. Se comprobaron los IDs, intervalos y asociaciones con los datos aportados, pero no se verificó la reproducción real ni el contenido de cada segmento.
- Las reglas de decisión clínica son idénticas a v0.5.0; esta actualización no es una validación clínica.


## v0.7 — Registro rápido, lateralidad y explicaciones biomecánicas

Los campos avanzados se mantienen en paneles desplegables cerrados por defecto. El registro esencial sigue siendo estado, movimiento y síntomas; las modificaciones se registran si proceden. Base de observación y calidad del retest son opcionales: sin verificación explícita no corroboran automáticamente una dirección. Una prueba expresamente omitida cuenta como documentada aunque no haya motivo, nunca como realizada o negativa.

Se puede anotar asimetrías cualitativas y grados D/I opcionales, con notas de segmento y condiciones. En lumbar, las pruebas por lado comparten la comparación de su maniobra; en cadera/hombro siguen separados los registros clínicos por lado. En rotaciones de cadera prona hay dos comparaciones, rotación medial y lateral. Los grados se registran únicamente si se han medido. No se asigna un síndrome por mayor rango o asimetría.

Las fotos de la valoración se incorporan como JPEG redimensionado local (hasta tres por prueba, veinte por valoración). No se vuelcan a videos.json, GitHub ni YouTube. Se incluyen en las copias JSON no cifradas. No usar caras, identificadores ni imágenes reales sin gestionar consentimiento, privacidad y seguridad. Las fotografías ilustrativas de licencia abierta siguen integradas en photos.js, sin depender de un directorio remoto.

Las 24 hipótesis tienen una explicación anatómica y biomecánica opcional; no se identifican lesiones a partir de un patrón. Se realizó una revisión parcial de fidelidad de los apéndices y algunos criterios del capítulo 6: véase FIDELIDAD_v07.md. Los hallazgos del libro incluidos en los detalles son descriptivos, no nuevos criterios automáticos de clasificación. La regla de dos familias y demás heurísticas clínicas no han sido revalidadas. No se amplían las descripciones de los protocolos. Se mantienen los vídeos y créditos originales.


## v0.8 — Auditoría de fidelidad lumbar
- Se mapean las 25 maniobras lumbares (39 registros) con las páginas y límites de la fuente en `lumbar-source.js` y `FIDELIDAD_LUMBAR_v08.md`. Se incorporan como maniobras independientes la valoración de longitud de flexores y la aducción lateral, con los dos fragmentos que antes estaban sin asociar. La primera es descriptiva y no puntúa; la segunda exige observación lumbar directa para el contraste de fuente.
- El resultado lumbar muestra, en cada hipótesis, un apartado desplegable «Contraste con criterios publicados». Compara mínimos sintomáticos parcialmente representables del apéndice A de Harris-Hayes y Van Dillen (2009), no reproduce el algoritmo completo de esa publicación. La regla propia de dos familias no se presenta como criterio de Sahrmann.
- Si faltan mínimos de provocación y corrección comparable en un movimiento fuente, o existe otro componente observado repetidamente, el motor evita reforzar una hipótesis pura: se conserva como orientación cuando proceda. No se asigna un síndrome por asimetrías, una fotografía o anotar una prueba omitida.
- El formulario esencial sigue intacto; los nuevos hallazgos del libro son opcionales, no suman puntuación. Conserva las fotos de referencia y los datos clínicos en el dispositivo.
- Se vuelven a ejecutar los casos codificados sin ajustar las entradas a los diagnósticos; ver audit/results-lumbar-v08.txt, audit/results-external-v08.txt, audit/results-regional-v08.txt, y los límites explicados en FIDELIDAD_LUMBAR_v08.md. Cadera y hombro mantienen sus motores previos.


## v0.9 — Informe descriptivo y terminología anatómica
- La primera sección del informe es la anamnesis (motivo, localización, antecedentes y comportamiento referido). Cuando la revisión de seguridad bloquea el algoritmo, el aviso de seguridad tiene prioridad y no se muestran resultados clínicos.
- Los tests primarios completos se agrupan de forma mutuamente excluyente según síntoma habitual presente/ausente y hallazgo del movimiento/sin alteración aparente. La ausencia de síntoma corresponde a 0 → 0. La mejoría en el test primario (p. ej., 4 → 0), las respuestas dudosas y los datos numéricos opcionales inconsistentes se muestran por separado. Los registros omitidos, incompletos y pendientes no se convierten en negativos.
- Las modificaciones se agrupan por respuesta: mejora, sin cambios, empeoramiento o dudosa. Se cuentan modificaciones, no familias ni pacientes; se conserva el estado de comparabilidad y cualquier corrección conjunta. El informe no modifica las reglas de clasificación.
- La interpretación y asimetrías están después de los resultados. El contraste anterior de direcciones e hipótesis permanece accesible al desplegar «Razonamiento del algoritmo». Cada categoría permite abrir las pruebas individuales.
- Terminología: flexión del tronco, retorno a posición erguida desde posición de flexión, flexión lateral del tronco, Rock back, Rock forward, flexión unilateral de hombro, flexión/abducción activa de hombro y abducción con rotación externa de cadera. Las referencias, claves, direcciones y enlaces de vídeo permanecen intactos.
- Se superaron 103 pruebas automatizadas, incluida la clasificación descriptiva nueva, y el smoke de eventos de interfaz. Los resultados de la auditoría con entradas congeladas conservan las mismas clasificaciones que v0.8. No se comprobó el renderizado en un navegador real de esta ejecución. Antes de publicar, conserva una copia JSON de tus valoraciones. Si editaste vídeos después de la versión anterior, conserva tu videos.json publicado: esta versión no cambia el catálogo.


## v0.10 — Diferencial lumbar y exportación
- Rotaciones medial y lateral de cadera por separado en prono y sedestación; registro bilateral de asimetrías. Se incorporan variantes con rodilla flexionada, flexión de cadera en bipedestación, postura lateral, flexión de hombro en supino, movimientos lumbares activos en cuadrupedia y dorsiflexión añadida a la extensión de rodilla. Las variantes descriptivas no constituyen evidencia del clasificador.
- Contraste lumbar de hipótesis con hallazgos, discordancias, información que falta y hasta cuatro sugerencias de documentación; se mantiene visible el catálogo completo. Las sugerencias no son órdenes clínicas, probabilidades ni una ruta obligatoria.
- Exportación Excel/CSV desde el resumen o Datos. CSV UTF-8 con BOM, delimitador punto y coma; una fila de cabecera de valoración y filas de anamnesis estructurada, pruebas, modificaciones y asimetrías. Incluye código, ID, fechas y respuestas (datos de salud si pertenecen a una persona); utiliza códigos no identificativos. No incluye fotografías, contexto o notas libres, ni equivale a una copia recuperable. Para restaurar el expediente íntegro conserva JSON privado y protegido. CSV y JSON no están cifrados. No subas a GitHub ni los guardes en una carpeta compartida públicamente. No existe aún integración automática con OneDrive o Drive.
- La auditoría mantiene los datos retrospectivos originales, sin recodificarlos para conseguir coincidencias. Las nuevas variantes y sugerencias se han probado con ejemplos sintéticos, no con una cohorte clínica nueva. Revisión metodológica y pendientes: FIDELIDAD_LUMBAR_v010.md.


## v0.11 — Valoración guiada, directorio local y preparación de IA
**El catálogo lumbar completo se conserva, pero no es la ruta de evaluación por defecto.** En lumbar se puede elegir screening rápido (punto de revisión a 8 registros intentados), valoración guiada (15; predeterminada) y catálogo completo. Los límites son objetivos organizativos, no criterios de diagnóstico. Se puede finalizar en cualquier momento, ampliar manualmente desde el catálogo o cambiar de modalidad. Se presentan hasta tres pruebas de familias distintas según la anamnesis, la cobertura de pruebas, los hallazgos observados y los contrastes que faltan. Se distingue la actividad referida de una observación clínica. Una respuesta adversa, persistente o de distribución nueva/distal conduce al punto de revisión en modo guiado; no modifica por sí sola el estado de seguridad del profesional. No se convierte una prueba pendiente u omitida en una negativa. Cadera y hombro conservan el modo de catálogo completo hasta su propia auditoría.
- En Inicio e Historial se puede buscar un código, abrir sus evaluaciones, y seleccionar «Nueva para este paciente». Los nuevos pacientes reciben un código aleatorio local; las agrupaciones se realizan por código exacto sin espacios iniciales o finales, no por nombre ni por similitud. Los registros antiguos sin código permanecen en el historial general. El registro CSV de pacientes contiene código, número de valoraciones y fecha de última valoración. No importa ni sincroniza una hoja de cálculo; el CSV es una exportación. Los datos no están cifrados ni hay autenticación. No usarlo como historia clínica de datos reales hasta disponer del diseño y control de seguridad apropiados.
- El asistente de estudio crea localmente un borrador de consulta basado en respuestas estructuradas y referencias bibliográficas. No hay un modelo de IA conectado. No envía nada automáticamente. El borrador omite códigos, fechas, identificadores, notas y fotos, pero eso no garantiza anonimización; solo compartir material ficticio o realmente anonimizado, con los controles adecuados. La biblioteca de ocho documentos identifica fuentes y roles, no incorpora textos completos ni afirma haber indexado los demás libros. Ver `DISENO_IA_PRIVADA.md`.
- Regresión: 129 pruebas automatizadas y comprobaciones simuladas de interfaz. Los resultados del clasificador original en casos del libro y externos se mantienen. La simulación de disponibilidad de datos de una ruta guiada (`node audit/run-guided.mjs`) conserva la salida de 6/9 casos con seguridad hipotéticamente despejada (incluido uno ambiguo); tres difieren por ausencia de resultados documentados de las pruebas propuestas: dos ER pasan a orientación E y A01 queda insuficiente. No se imputa ningún dato. No equivale a una evaluación prospectiva ni demuestra que 8 o 15 pruebas basten. Los tres controles de seguridad quedan bloqueados. Ver `audit/results-guided-v011.txt`.

### Edición inglesa aportada
Se ha identificado el ejemplar digital de *Diagnosis and Treatment of Movement Impairment Syndromes* (Mosby, 2002), escaneado, 488 páginas del archivo. Los apéndices lumbares de los cinco síndromes están en pp. 110–111, 112–113, 114–115, 116–117 y 118–119 (numeración impresa; comprobados también en las páginas 128–137 del PDF), según el índice pp. xi–xiii. Los capítulos lumbar/cadera/hombro y las secciones de examen se muestran también en el apartado Protocolo. Las referencias concretas de las maniobras permanecen rotuladas como edición española 2005, hasta cotejar página por página. No se publica el PDF.


## v0.13 — Asistente conectado mediante consulta manual a un GPT privado

- Recupera el registro sencillo por código de paciente de v0.11 y retira la conexión Google Sheets de la interfaz y del código. No modifica ni borra los expedientes de v0.12; los códigos existentes se siguen agrupando por coincidencia exacta. No hay sincronización remota ni llamadas a Google Drive. La antigua configuración local de Drive, si existe, queda sin utilizar.
- En Exploración y Resultados prepara una consulta para el GPT privado del usuario: siguiente prueba, interpretación, anatomía/biomecánica o fidelidad bibliográfica. Incluye únicamente campos categóricos estructurados (también asimetrías y hallazgos específicos), catálogo pendiente e hipótesis provisional del motor; excluye códigos, fechas, identificadores, texto libre, fotografías y medidas exactas. Revisa el borrador editable, copia con confirmación y pega manualmente en ChatGPT. No se exporta una garantía de anonimato. La seguridad bloquea el asistente si la comprobación local no está despejada; las respuestas adversas piden revisión antes de sugerir pruebas.
- Datos → Asistente de IA permite guardar el enlace al GPT privado; no requiere clave ni servidor. La configuración de GPT se sustituyó en v0.13.1 por PROYECTO_CHATGPT.md e INSTRUCCIONES_GPT.txt. La biblioteca de conocimiento, extraída del material suministrado, se entrega en un paquete separado de uso privado: jamás incluirla en GitHub. La recuperación de fuentes y las respuestas del GPT siguen pendientes de prueba con el GPT real.
- Datos → Buscar actualizaciones consulta version.json sin caché, solicita la actualización del service worker y espera a que el controlador confirme la versión. No borra localStorage, IndexedDB ni Cache Storage manualmente; se mantiene la limpieza automática solo de cachés de versiones MSI antiguas. Antes de desplegar futuras versiones actualiza VERSION, version.json y sw.js juntos. Para el primer salto desde v0.12, quizá sea necesario recargar una vez en Chrome normal. Nunca borres datos del sitio para actualizar.
- 136 pruebas de regresión y smoke de interfaz simulada, incluidas las nuevas comprobaciones de IA y actualización. No cambia la clasificación clínica ni se ha probado la IA real o un navegador renderizado.


## v0.13.1 — Acceso al Proyecto de ChatGPT
La creación de GPT personalizados no está disponible en cuentas personales a fecha de esta actualización. El asistente usa un Proyecto privado de ChatGPT, con las mismas fuentes e instrucciones preparadas. Datos → Asistente de IA: pega el enlace de la página principal del proyecto (formato https://chatgpt.com/g/g-p-…/project). El enlace se guarda localmente. Desde Exploración/Resultados copia la consulta revisada y abre el proyecto; inicia un chat nuevo para cada caso ficticio o irreversiblemente anonimizado. La PWA no envía ningún dato automáticamente, ni consulta ni recibe las respuestas de ChatGPT. Consulta PROYECTO_CHATGPT.md. No se altera el motor ni el almacenamiento de expedientes.
