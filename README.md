# MSI Lab · v0.14.0
Cuaderno de exploración y contraste de hipótesis **funcionales**, inspirado en el marco MSI de Shirley Sahrmann. Prototipo experimental de uso personal y didáctico; no diagnostica lesiones ni está validado clínicamente.

## Uso en consulta
1. **Inicio:** elige columna lumbar, cadera u hombro. Para cadera y hombro selecciona el lado; para explorar el otro abre otra valoración.
2. **Anamnesis:** registra las actividades que modifican el síntoma habitual. El código local, las notas y el detalle direccional son opcionales. Puedes trabajar de forma descriptiva si no hay síntomas.
3. **Exploración:** selecciona qué movimiento observas y qué ocurre con el síntoma. Esos dos datos registran el test. Cuando sea pertinente, añade una modificación (retest). Las escalas de dolor, momentos, distribución, medidas, asimetrías, notas y fotos están disponibles en apartados plegables. Puedes omitir sin justificar. La i conserva los protocolos abreviados y recursos audiovisuales. El catálogo completo se puede buscar en todo momento.
4. **Resultados:** consulta la hipótesis funcional, el contexto, las pruebas agrupadas por movimiento y síntomas, la respuesta a la modificación y la anatomía/biomecánica. Abre cualquier registro para revisarlo. Las pruebas pendientes no son negativas.
5. **Historial:** retoma o compara valoraciones guardadas en el navegador. Haz copias privadas periódicas desde Datos (JSON completo o CSV).

## Exploración selectiva
- Guiada: propone hasta tres pruebas cada vez, atendiendo a la anamnesis, los hallazgos y posibles alternativas.
- Rápida: punto de revisión más temprano.
- Libre: catálogo completo, sin priorización.
- No hay batería obligatoria ni número mínimo clínico. Los puntos de revisión son organizativos; terminar no equivale a confirmar una clasificación. Una respuesta contradictoria o desfavorable requiere revisar la información; no se recomiendan más maniobras automáticamente. Puedes pausar y reanudar manualmente.

## Asistente de IA (opcional)
Abre Asistente IA en el menú, pega el enlace del proyecto privado de ChatGPT donde has añadido tus fuentes y guárdalo. Desde una valoración puedes preparar una consulta con un clic: siguiente prueba, interpretación, anatomía/biomecánica o fidelidad bibliográfica. Revisa el borrador, copia y abre el proyecto, pega y envía manualmente. No se envían automáticamente datos, ni fotos, códigos, notas libres o grados exactos. El resumen no garantiza anonimización; solo utiliza casos ficticios o irreversiblemente anonimizados. La IA no modifica el motor. No necesita API, Drive ni servidor adicional. Véase PROYECTO_CHATGPT.md.

## Catálogo y fidelidad
| Región | Maniobras | Registros disponibles | Hipótesis funcionales |
|---|---:|---:|---:|
| Lumbar | 36 | 59 por valoración (incluye lados) | 5 |
| Cadera | 21 | 21 por lado | 11 |
| Hombro/cintura escapular | 19 | 19 por lado | 8 |

El catálogo no es copia literal de la obra. Edición original inglesa de 2002; edición española de 2005, capítulos 3–5 y 6. Los documentos FIDELIDAD describen las decisiones y limitaciones de las adaptaciones previas. No se han inventado categorías para otras regiones. En esta revisión se mejora la usabilidad y la selección regional, no se revalida el motor regional ni se cambian sus síndromes.

La corroboración depende de concordancia entre tareas independientes, alteraciones realmente observadas, síntomas y retests. Hallazgos aislados/asintomáticos o indirectos no demuestran causalidad. Las respuestas contradictorias (cualitativas frente a escala) se conservan para revisión y quedan fuera de la evidencia. No se asignan probabilidades ni se deducen lesiones de estructuras concretas. Los umbrales son heurísticos, no una escala publicada/validada de Sahrmann.

## Alcance y datos
A petición del usuario, esta edición elimina la pestaña, el cuestionario y el bloqueo obligatorio de alertas para valoraciones nuevas. No realiza un cribado médico de seguridad ni certifica que sea apropiado explorar; las decisiones previas de interrupción de expedientes antiguos se conservan. Se conserva la posibilidad de pausar manualmente. Las condiciones técnicas de revisión de registros inconsistentes siguen existiendo.
Las valoraciones permanecen en IndexedDB local del navegador, sin sincronización, autenticación ni cifrado propios de la aplicación. La web puede ser pública, pero los datos no se publican junto al código. No uses datos identificables ni subas copias de expedientes, libros ni fotos de pacientes al repositorio público. La navegación privada pierde el almacenamiento cuando se cierra la sesión. Exporta antes de cambiar de navegador, limpiar datos o reinstalar.

## Actualización en GitHub Pages
1. En la app antigua exporta el JSON de tus valoraciones desde Datos.
2. Descomprime este ZIP. Sube los archivos y carpetas de su raíz a la raíz del repositorio MSI, reemplazando las versiones antiguas; no crees una subcarpeta. Mantén la misma dirección pública.
3. Confirma los cambios y espera la publicación de GitHub Pages.
4. Abre la app en el navegador habitual, pulsa Actualizar en la cabecera y comprueba la versión 0.14.0. No borres datos del sitio para actualizar. La misma instalación/origen conserva el historial. No subas el JSON privado a GitHub.
Los vídeos publicados se mantienen; se editan desde Protocolos, descargando videos.json y publicándolo. Fotografías de referencia locales con licencias en PHOTO_CREDITS.md.

## Pruebas técnicas
Node.js 22+ (recomendado): `npm test` (pruebas unitarias + simulación de interfaz y almacenamiento). `npm start` sirve el proyecto localmente. `npm run audit` y scripts en audit/ reproducen fixtures históricos, no son validación clínica prospectiva.
