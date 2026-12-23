# MSI Lab · v0.2.1

Prototipo experimental de registro y razonamiento sobre alteraciones del movimiento. Región lumbar; marco MSI de Shirley Sahrmann. No proporciona diagnóstico médico, pronóstico de lesión ni una indicación de tratamiento.

## Actualización desde v0.1 (GitHub Pages)

1. Antes de actualizar, abre MSI Lab > Datos > Exportar JSON para conservar una copia local. No subas la copia a GitHub.
2. Descomprime este ZIP. En GitHub, repositorio MSI, Add file > Upload files; arrastra **todos los archivos y la carpeta assets**, conservando su estructura. Los archivos index.html, app.js, protocol.js, guide.js y sw.js deben quedar en la raíz.
3. Confirma los cambios en main. Si GitHub Pages ya publica main/root, se actualizará automáticamente.
4. Abre https://alexjusto96-cloud.github.io/MSI/; recarga hasta que aparezca PROTOTIPO V0.2. Si la PWA queda en la versión anterior, ciérrala y vuelve a abrirla, o actualiza desde Chrome. No borres datos del sitio (perderías el historial local).
5. La base IndexedDB y su esquema se mantienen. Los retests v0.1 se leen como un registro individual; no se elimina información. Los casos previos se interpretan con las reglas actuales y se conserva la versión original de creación. Los resultados pueden cambiar al actualizar reglas. No hay sincronización entre dispositivos.

No incluye los PDF originales ni material editorial. La publicación del código fuente no implica que la app tenga autenticación ni que los datos estén cifrados. Usa exclusivamente casos ficticios durante esta fase.

## Actualización v0.2.1
- Clarifica las cinco opciones de respuesta sintomática con ejemplos y ayuda contextual. 0 → 0 significa ausencia antes y durante; si había síntoma y desaparece, selecciona disminuye/desaparece.
- Distingue patrón direccional de movimiento fisiológico, e indica explícitamente la referencia para comparar el retest.
- Los códigos de respuesta y el motor de reglas no cambian. Revisa manualmente los casos anteriores en que pudieras haber interpretado «Sin síntomas habituales» como desaparición del síntoma. No se modifica de forma automática ningún registro.
- Para actualizar desde v0.2, sustituye app.js, protocol.js, styles.css, index.html, sw.js, package.json, README.md y ui-smoke.mjs; las imágenes no han cambiado.

## Novedades v0.2

- 19 tipos de maniobra, 31 registros laterales/individuales: seis maniobras adicionales con referencia bibliográfica.
- Botón ⓘ al lado de cada maniobra y modificación. Hover con ratón, foco de teclado, clic/tap en móvil. Escape o clic fuera cierra el panel abierto. Ayuda con posición, ejecución, observación y referencia a página impresa.
- Ilustraciones originales esquemáticas en PNG, incluida una para la región de control por cada dirección de retest; no son fotografías, replicaciones de láminas ni dibujos a escala. No representan técnicas manuales ni permiten deducir rangos exactos.
- Retests múltiples: modificación aislada o conjunta, respuesta sintomática, intensidad opcional y notas de la condición de corrección. Un conjunto de direcciones se registra una sola vez (puede actualizarse explícitamente). Cambiar el hallazgo primario invalida los retests previos, previa confirmación. Registra el síntoma basal, la respuesta primaria y el momento cualitativo del movimiento.
- Priorización adaptativa explicable de tres pruebas pendientes: iniciadas/incompletas, contraste de discordancias, observaciones independientes y cobertura de direcciones. El orden es una heurística de documentación, no un protocolo clínico validado ni indicación de ejecutar maniobras. El explorador puede elegir otra prueba u omitirla. No se asigna significado negativo a pruebas omitidas.
- Matriz de los cinco patrones: hallazgos que apoyan, discordancias, otras direcciones y datos pendientes; sin puntuación probabilística.
- Interrumpir exploración: se bloquean las sugerencias y el algoritmo hasta reevaluar todas las comprobaciones de seguridad.
- Persistencia local IndexedDB, exportación/importación JSON, impresión y service worker con iconos, guías e ilustraciones precargados.

## Arranque local

En la carpeta con los archivos del ZIP, ejecutar `python -m http.server 8080` (Windows: también `py -m http.server 8080`). Abrir http://localhost:8080. No usar file://. PWA instalable en origen HTTPS o localhost; para teléfono utiliza tu GitHub Pages. No necesita dependencias ni compilación.

## Validación de desarrollo

Node 22+:
- `node --test tests.mjs`: 23 casos automáticos de reglas, compatibilidad v0.1, seguridad, heurística, retests múltiples y matriz.
- `node ui-smoke.mjs`: simulación de eventos de interfaz con DOM/IndexedDB simulados; verifica inicio, creación, seguridad, ayuda contextual, retests, resumen, pausa y reanudación. No sustituye una prueba de navegador.
- No se ha comprobado el funcionamiento visual de hover/tap ni el service worker v0.2 en navegador real, porque el ejecutable Chromium del entorno no estaba disponible. Comprobar tras desplegar.

## Fundamento y límites

Sahrmann, S. (2005). *Diagnóstico y tratamiento de las alteraciones del movimiento*. Paidotribo. Traducción de la edición original de 2002. Capítulo 3, pp. 79–127; capítulo 6, pp. 282–345. El PDF aportado tiene un desfase de 11 páginas respecto de la paginación impresa. Las fichas se redactaron como ayudas abreviadas de orientación, sin transcribir las tablas ni reproducir las ilustraciones. Los textos que dicen «Adaptación del marco MSI» son sugerencias de contraste generales propias, no confirmaciones concretas transcritas de Sahrmann. Consultar el procedimiento completo y formación adecuada.

Referencias: 
- Sahrmann, Azevedo & Van Dillen (2017), Braz J Phys Ther, 21(6), 391–399. https://doi.org/10.1016/j.bjpt.2017.08.001.
- *Reliability of novice raters in using the movement system impairment approach to classify people with low back pain*, https://pmc.ncbi.nlm.nih.gov/articles/PMC3618854/.
- NICE NG59, https://www.nice.org.uk/guidance/ng59/chapter/recommendations. El bloque de seguridad no es un triaje completo y no descarta patologías.

### Criterios experimentales

Se mantiene la salvaguarda de diseño de dos tipos distintos de maniobra con observación direccional y un retest favorable al limitar una dirección. Para patrones combinados se consideran retests aislados de ambas direcciones o retest conjunto favorable y dos tipos de maniobra por dirección. Respuestas sin mejora o empeoramiento, competidores y patrones flexión/extensión concordantes provocan cautela o ambigüedad. No se asigna síndrome doloroso en personas sin síntomas habituales. Los umbrales de concordancia y la prioridad de las sugerencias son reglas propias de este prototipo, **no umbrales clínicos validados**. Un hallazgo observado o retest favorable no prueba causalidad. Los hallazgos orientan una hipótesis funcional, no un diagnóstico estructural.

### Próximos módulos

- Revisar la fidelidad y seguridad de cada ficha, con especial atención a los contrastes según región y al registro separado de rotaciones interna/externa.
- Módulo auxiliar de fuerza, movilidad y actividad funcional; usar Cook, Neumann, Flexitest, Lesmes y otros PDF por separado.
- Incorporar cadera/cintura escapular con reglas versionadas independientes.
- Antes de datos reales: privacidad, control de acceso, cifrado, consentimiento/criterios de tratamiento y validación clínica independiente.

No almacenar información personal identificable ni subir copias JSON a GitHub. Este prototipo no integra la información de los otros siete libros en las reglas y no reproduce exhaustivamente la exploración original.
