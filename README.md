# MSI Lab · v0.1.0

Prototipo PWA privado de registro y razonamiento sobre alteraciones del movimiento. Primer módulo: región lumbar, basado en el marco MSI de Shirley Sahrmann.

## Arranque
1. Descomprime el ZIP.
2. En la carpeta ScreeningMSI ejecuta `python -m http.server 8080` (en Windows también puede ser `py -m http.server 8080`).
3. Abre http://localhost:8080 en Chrome o Edge. No abras index.html mediante file://.
4. Si el navegador ofrece la opción, instala la PWA. Para instalarla en Android necesitas servir los mismos archivos desde un origen HTTPS accesible desde el teléfono. El código no necesita servidor de datos y funciona sin conexión después de la carga e instalación correctas del service worker.
5. Datos e historial son independientes en cada navegador/dispositivo. Exporta una copia JSON desde Datos y consérvala en un lugar protegido; importa la copia en otro dispositivo si deseas cambiar de equipo.

No hay paquetes externos ni compilación. Opcionalmente, `node --test tests.mjs` ejecuta las pruebas del motor (Node moderno). Servidor estático local por Python.

## Qué incluye
- Códigos pseudónimos, fechas, antecedentes y motivo de exploración.
- Registro previo de seguridad, con bloqueo de pruebas ante alertas/dudas.
- 13 maniobras, 22 registros incluyendo derecha/izquierda cuando procede. Selección abreviada; no sustituye el protocolo del libro ni enseña ejecución completa.
- Movimiento observable, respuesta sintomática habitual, dirección modificada y respuesta al retest, omisiones justificadas.
- Hipótesis funcionales provisionales (flexión, extensión, rotación y dos combinaciones), hallazgos mixtos e insuficientes.
- Consulta de razones, resultados y trazabilidad. Historial local y exportación/importación JSON, impresión.
- IndexedDB, manifiesto e iconos, service worker para modo offline.

## Metodología y alcance
Basado en Sahrmann, S. (2005). *Diagnóstico y tratamiento de las alteraciones del movimiento*. Paidotribo. Traducción de la edición original de 2002. Capítulo 3, pp. 79–117; apéndice pp. 118–127; capítulo 6, pp. 282–345. En el PDF aportado, suma 11 al número de página impresa para localizarla (p. ej., impresa 118 = PDF 129). Las formulaciones de esta aplicación son abreviaciones propias, no transcripción del libro. Las maniobras de esta versión no equivalen a la exploración completa de los capítulos.

Referencia científica: Sahrmann, Azevedo & Van Dillen (2017), *Brazilian Journal of Physical Therapy* 21(6), 391–399. https://doi.org/10.1016/j.bjpt.2017.08.001 (evidencia de fiabilidad/validez parcial).
Seguridad: NICE NG59, https://www.nice.org.uk/guidance/ng59/chapter/recommendations. El bloque de seguridad es un recordatorio no exhaustivo y no excluye patologías.

### Reglas de este prototipo
En cada dirección aislada se requiere concordancia observacional en al menos dos tipos de maniobra (no dos lados del mismo test) y alivio de un síntoma habitual al modificar esa dirección. Una respuesta favorable al modificar conjuntamente dos direcciones se conserva como evidencia conjunta, sin atribuir causalidad individual; para hipótesis combinada se requiere además el hallazgo en dos tipos de maniobra por dirección. Ante hallazgos contradictorios o varias posibilidades competidoras no se fuerza etiqueta. Si no hay síntomas, se muestran hallazgos descriptivos, no síndromes dolorosos.
Estas son **reglas de diseño experimentales propias**, no umbrales de diagnóstico publicados ni validados. El motor no calcula riesgo de lesión, probabilidades, patología anatómica ni prescribe tratamiento. Un patrón identificado no demuestra causalidad. En todo caso revisar la información con el profesional competente, el protocolo original, seguridad y diagnósticos alternativos.

### Próximas fases
- Revisión detallada del motor y de las maniobras contra todas las páginas relevantes del libro y evidencia actual.
- Completar módulo lumbar, pruebas de longitud/fuerza y criterios cualitativos, revisión de concordancia con casos ficticios.
- Ampliar a cadera y cintura escapular, con versiones independientes del protocolo.
- Incorporar Cook para screening global (sin equiparar su clasificación a MSI); Neumann para referencias biomecánicas; manual de exploración, evaluación de Lesmes, libro de valoración muscular, Flexitest y notas ULE para módulos auxiliares. Estos siete documentos se inventariaron pero todavía no se han incorporado a las reglas.
- Cifrado, control de acceso, protección de datos, exportación estructurada y sincronización opcional después de definir requisitos.

## Privacidad y estado de validación
Usar solo casos ficticios durante esta fase de desarrollo. No incluye cifrado de datos en reposo, autenticación ni auditoría; no guardar información personal identificable. Las copias JSON no están cifradas. No se envían registros a servidores. No se ha desplegado públicamente.
Pruebas automatizadas del motor: 14 casos. El navegador del entorno de desarrollo no tenía un ejecutable operativo de Chromium; no se pudo completar una prueba integral de la interfaz ni del funcionamiento offline en dispositivo. Verificar instalación y recorridos antes de utilizar en campo. La validez clínica requiere revisión independiente.
