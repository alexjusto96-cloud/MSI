# MSI Lab · v0.3.0
Cuaderno PWA de valoración lumbar basado en el marco de alteraciones del movimiento (MSI) de Shirley Sahrmann. Prototipo de razonamiento funcional, no un algoritmo clínicamente validado, diagnóstico médico ni indicación terapéutica.

## Actualización en GitHub Pages
1. Abre tu app existente y utiliza **Datos → Exportar JSON**. Conserva la copia en privado, nunca en GitHub.
2. Descomprime este ZIP. En el repositorio MSI, Add file → Upload files, arrastra el contenido descomprimido (no la carpeta que lo contiene), incluyendo **assets/** y, opcionalmente, **audit/**. Conserva la estructura. Los archivos index.html, app.js, protocol.js, guide.js y sw.js deben quedar en la raíz.
3. Confirma los cambios en main. Si Pages publica main/root, se desplegará automáticamente.
4. Abre https://alexjusto96-cloud.github.io/MSI/ y recarga cuando termine el despliegue. Debe aparecer **PROTOTIPO V0.3.0**. Si sigue apareciendo la versión anterior, cierra y vuelve a abrir la PWA y recarga; no borres los datos del sitio.
5. Se conservan el nombre y esquema de IndexedDB. Los registros v0.1–0.2.1 se leen sin convertir ni borrar sus datos y se reinterpretan con las normas actuales. No se presume que un retest antiguo fuese comparable ni que una observación antigua fuese directa. Si procede, revisa la base observacional y vuelve a registrar la calidad del retest (la interfaz permite sustituir una modificación existente previa confirmación). La versión original de creación se conserva. No hay sincronización entre dispositivos.

## Novedades v0.3
- Anamnesis estructurada: actividades/posturas generales y asociación direccional lumbar explícitamente referida. Estar de pie o sentado no se convierte automáticamente en extensión o flexión lumbar.
- Tres fichas nuevas, alineación inicial de pie, en prono y en cuadrupedia. En total **22 tipos de maniobra y 34 registros**. Las pruebas están organizadas por postura y las nuevas fichas de alineación aparecen antes de sus movimientos correspondientes.
- Se mantienen los iconos ⓘ para posición, ejecución, observación y modificaciones y se añaden 15 ilustraciones esquemáticas originales de posturas/región a observar. No representan técnicas manuales ni ángulos exactos.
- Diferencia observación directa lumbar/lumbopélvica, indicio indirecto y base desconocida. Los indicios pélvicos no se convierten por sí solos en confirmación.
- Retests con calidad: comparable con corrección verificada, cointervención (apoyo/carga/rango/otra variable), no comparable o desconocida. Se conservan las respuestas adversas y los cambios de síntomas, aunque no permitan atribución direccional. Cuando el síntoma permanece igual, solo se permite retest si se confirma expresamente que sigue presente, no si fue 0→0.
- Resultado de evidencia por dirección: hallazgos observados, provocación, mejora comparable, mejora no atribuible, discordancias, asociación sintomática y datos faltantes. Se conserva el contraste de cinco patrones y las sugerencias de documentación.
- No se cambia la puerta de seguridad. Las alertas, dudas y la falta de autorización siguen bloqueando el motor. Se conserva la pausa y revisión de seguridad. En personas sin síntomas, no se asigna síndrome doloroso.

## Reglas experimentales
No son criterios clínicos publicados ni umbrales de validez establecidos; son una adaptación propia revisable.
- **Hipótesis provisional:** observación directa de una dirección en al menos dos tipos de prueba y alivio tras una modificación comparable, o criterios de corrección conjunta comparable en patrones combinados. No demuestra causalidad.
- **Patrón orientativo:** presencia de la dirección observada con provocación en un contexto concordante y varios tipos de prueba, o una observación directa acompañada de contraste sintomático direccional. También puede representar una hipótesis corroborada con alguna discordancia que obliga a reconsiderarla. Una anamnesis direccional explícita solo aporta soporte con un hallazgo directo y una provocación clínica. La anamnesis genérica es descriptiva.
- **Hipótesis en contraste / hallazgos mixtos:** direcciones competidoras, especialmente flexión y extensión; no se fuerza una etiqueta única.
- **Insuficiente:** falta evidencia relevante. Un registro omitido, indirecto o sin interpretar no equivale a negativo.
- Nunca se calcula una probabilidad de lesión. Las sugerencias ordenan documentación pendiente, no prescriben pruebas ni sustituyen el juicio profesional. No se deben repetir maniobras no toleradas.

## Auditoría reproducible
Node 22+ (no hay dependencias):
- `npm test`: 42 tests unitarios y smoke de interfaz mediante DOM e IndexedDB simulados. Pasaron los 42 tests y la simulación.
- `npm run audit`: seis casos del capítulo lumbar de Sahrmann, codificados en `audit/cases.mjs` y `audit/cases-v021.mjs`, con resultado previo en `audit/results.txt`.
- El audit trabaja con las cinco comprobaciones de seguridad desconocidas donde el libro no las documenta, sin autorización clínica. Devuelve cinco pendientes y el bloqueo por traumatismo. SOLO para examinar el clasificador, se simula la apertura de la puerta para los cinco casos no bloqueados, y se compara con el libro. Nunca utilizar esa simulación como cribado real.
- Resultado: los cinco casos comparables coinciden con la dirección descrita por Sahrmann como **patrones orientativos**, ninguno como hipótesis provisional corroborada. El sexto, traumatismo, sigue bloqueado. La prueba de sensibilidad que excluye hallazgos indirectos y alivios no comparables mantiene la concordancia orientativa. Estos casos guiaron el desarrollo; el resultado no mide acierto clínico ni constituye validación independiente. No se usan los diagnósticos de referencia como entrada del motor.
- Se intentó lanzar Chromium real, pero no estaba disponible el binario en el entorno. Quedan por comprobar el despliegue, hover/tap y service worker en un navegador real. La prueba de simulación no constituye prueba visual, de accesibilidad completa ni de instalación offline real.

## Arranque local
En la carpeta que contiene index.html: `python -m http.server 8080` (Windows: también `py -m http.server 8080`). Abre http://localhost:8080, no file://. PWA instalable en HTTPS o localhost; para teléfono utiliza tu GitHub Pages. No requiere compilación. Los archivos de audit y pruebas son para desarrollo, no se cargan en la app web.

## Referencias y límites
- Sahrmann, S. (2005). *Diagnóstico y tratamiento de las alteraciones del movimiento*. Paidotribo. Traducción de la edición original de 2002. Cap. 3, pp. 79–127; cap. 6, pp. 282–345. PDF aportado: desfase +11 respecto de paginación impresa. No se reproduce el libro ni sus láminas, las ayudas son adaptaciones abreviadas.
- Sahrmann, Azevedo & Van Dillen (2017), Braz J Phys Ther, 21(6), 391–399. https://doi.org/10.1016/j.bjpt.2017.08.001.
- Van Dillen et al. (2003). Movement system impairment-based categories for low back pain: stage 1 validation. https://doi.org/10.2519/jospt.2003.33.3.126.
- Van Dillen, Maluf & Sahrmann (2009). Further examination of modifying patient-preferred movement and alignment strategies in patients with low back pain during symptomatic tests. https://doi.org/10.1016/j.math.2007.09.012.
- NICE NG59, https://www.nice.org.uk/guidance/ng59/chapter/recommendations. El bloque de seguridad no es un triaje completo y no descarta patologías.

Antes de utilizar información clínica real: validación independiente, revisión clínica, privacidad, control de acceso, cifrado, consentimiento y cumplimiento aplicable. La publicación del código en GitHub no implica autenticación ni cifrado de los datos. Mantener el desarrollo con casos ficticios o casos del libro anonimizados; no introducir identificadores ni subir copias JSON. El siguiente paso es probar narrativas nuevas y evaluar concordancia entre profesionales, no ajustar reglas para forzar coincidencias.
