# Auditoría de fidelidad lumbar · MSI Lab 0.8.0
Fecha: 23 de diciembre de 2026.

**Alcance:** comparación de los cinco patrones lumbares de Sahrmann, edición española de 2005 suministrada (cap. 3, apéndice pp. 118–127), y el catálogo de pruebas inferiores del cap. 6, pp. 282–345. Se han contrastado también las explicaciones narrativas cuando aclaran o contradicen el resumen. No se reproduce el libro ni sus imágenes. Esta fase revisa el módulo lumbar; no valida sus resultados en pacientes.

## 1. Qué pertenece a la fuente y qué pertenece a la app

El modelo clínico se basa en observar cómo se comporta el movimiento relativo y cómo se modifica el síntoma habitual al variar la alineación o el movimiento. La dirección que se observa no identifica automáticamente una estructura lesionada. El capítulo 3 no establece la regla universal de «dos familias» que usaba nuestra app.

Harris-Hayes y Van Dillen publicaron reglas más operativas en 2009, apéndice A de *The inter-tester reliability of physical therapists classifying low back pain problems based on the Movement System Impairment classification system* (https://pmc.ncbi.nlm.nih.gov/articles/PMC2752279/). Esta publicación es una ampliación independiente del marco del libro y no una prueba de validez de la PWA. Se da prioridad al comportamiento de síntomas y a su modificación frente al signo visual aislado. La app documenta solo una comparación parcial de los mínimos que pueden representarse sin imputar información.

| Hipótesis | Sahrmann, pp. | Aspectos de contraste que merece revisar el evaluador |
|---|---|---|
| F | 118–119 | Secuencia lumbar/cadera al inclinarse, rodilla en sedestación, flexión de cadera y balanceo posterior; respuesta al reducir flexión. |
| E | 120–121, 95–96 | Retorno a la vertical, extensión durante gestos de cadera/rodilla, alineación y piernas estiradas; respuesta a una modificación que reduce extensión. |
| R | 122–123 | Asimetrías, apertura de cadera, giro durante movimientos de piernas/brazo, alineación y postura lateral. |
| FR | 124–125 | Signos relacionados con flexión y giro en más de un contexto; comprobar cada componente y la modificación conjunta. |
| ER | 126–127, 83–86 | Retorno y otros gestos asociados a extensión, respuestas en rotación, alineación y asimetría; considerar distintos componentes por separado. |

La capa implementada en lumbar-source.js compara provocaciones verificadas en pruebas pertinentes y alivio tras una corrección comparable. Agrupa lados y variantes activa/pasiva como familias propias de la app para evitar duplicados. Para FR se contrasta el mínimo de dos familias de F y una R o una provocación combinada, para ER una de E y otra R o una combinada; la regla de R requiere considerar F, E y R y no se satisface meramente observando varios giros. Estos recuentos se refieren a la traducción informática conservadora de lo que permite registrar la app, no a equivalencia exacta con las definiciones operativas del estudio.

**Decisiones propias:** no automatizar las excepciones de signos rotatorios repetidos sin provocación porque el catálogo no reproduce el conjunto de signos del estudio; no inferir que el dolor en flexión se debe a cizalla; requerir una corrección comparable durante un movimiento pertinente además de los requisitos anteriores para reforzar una hipótesis provisional. Si solo hay postura/síntoma presente con basal desconocido, se admite registro y orientación, no mayor certeza. La app conserva la heurística antigua como generador de hipótesis y presenta el contraste publicado aparte; ninguna salida es una clasificación definitiva. La orientación de R puede aparecer sin cumplir el criterio de R del estudio; no se promociona por ello a hipótesis provisional. Resolver la clasificación R con signos simétricos predominantes, y las excepciones de FR/ER, necesitará más registros y definiciones operativas. Las pruebas pendientes, omitidas, N/U o sin verificación no demuestran ausencia de evidencia competidora.

## 2. Matriz de maniobras
F = flexión; E = extensión; R = rotación/componente asimétrico; un guion significa que no se usa como criterio de la comparación de fuente. Las direcciones no incluidas pueden seguir anotándose en el registro general y contribuyen, si procede, a la heurística anterior, sin equivaler al criterio del estudio. Los hallazgos opcionales no se puntúan. Las referencias son a páginas impresas, no al contador del PDF.
| Maniobra | Referencia impresa | Direcciones para contraste parcial | Alcance / límite |
|---|---|---|---|
| Alineación de pie y comparación apoyada | 90–94; 118–127; 282–287; 334–335 | ER | La observación de lordosis o asimetría y la comparación con pared son distintas; el apoyo cambia la carga. |
| Inclinación del tronco | 118–119; 124–125; 288–291 | F | Flexión lumbar relativa durante la inclinación y alivio al reducirla mediante movimiento de cadera. |
| Retorno a posición erguida | 120–121; 126–127; 290–291 | ER | Extensión lumbar precoz o asimetría durante el retorno; comparar con contribución de cadera. |
| Inclinación lateral | 122–123; 126–127; 290–291 | R | Comparar amplitud, curvatura, asimetría y síntomas de ambos lados; el giro lumbar no se deduce del gesto. |
| Rotación del tronco | 126–127; 292–293 | R | Distinguir giro torácico, lumbar y pélvico; el rango global no es un signo lumbar. |
| Apoyo monopodal | 84–85; 288–289; cap. 4 | — | La figura 3-35 incluye flexión de cadera/rodilla contralateral; el apoyo monopodal simple de la app es una adaptación, no el mismo examen. |
| Alineación y posición lumbar | 111–112; 118–127; 328–329 | FER | Comparar alineaciones y síntomas reales; la redacción de la tabla de flexión no es suficiente para inferir la respuesta. |
| Extensión de rodilla | 118–119; 122–125; 328–331 | FR | Flexión o giro lumbopélvico al extender la rodilla. La dorsiflexión adicional no queda separada. |
| Posición de las piernas en supino | 118–121; 124–127; 296–297; 339–340 | FE | Comparar configuración de piernas y alineación real; no asumir que dolor con piernas estiradas demuestra extensión. |
| Flexión de cadera | 95; 118–119; 122–127; 308–311 | FER | Flexión unilateral de cadera; observar flexión lumbar, giro pélvico o extensión acompañante verificada (p. 95). |
| Apertura de cadera con rodilla flexionada | 122–127; 306–309 | R | Giro lumbopélvico temprano en apertura de cadera; registrar lado y corrección. |
| Flexión bilateral activa de caderas | 118–119; 292–293 | F | Aproximación bilateral de rodillas al pecho; variante activa en la app. |
| Flexión bilateral pasiva de caderas | 292–293 | F | Variante de documentación pasiva; misma familia, no dos criterios independientes. |
| Longitud de flexores de cadera | 294–297 | — | Longitud de flexores y posición de pelvis/lumbar; hallazgo complementario, no identifica un síndrome por sí mismo. |
| Rotación externa de cadera | 122–127; 310–313 | R | Rotación externa de cadera en lateral; distinguir movimiento pélvico del femoral. |
| Abducción de cadera | 84; 312–313 | R | Abducción lateral con inclinación pélvica. La p. 84 la relaciona con rotación/inclinación; exigir observación lumbar directa. No sustituye la aducción. |
| Aducción de cadera | 122–127; 314–315 | R | Aducción en decúbito lateral: observar la pelvis; el signo lumbar requiere verificación directa. |
| Alineación en prono y apoyo | 91, 94, 98, 113; 118–127 | ER | Postura en prono y cambios con apoyo; posible efecto de descarga independiente de la dirección. |
| Flexión de rodilla | 84; 95; 122–123; 126–127; 316–317 | ER | Flexión de rodilla con giro o extensión lumbar asociada a inclinación anterior (pp. 84, 95); verificar el movimiento. |
| Extensión de cadera | 120–123; 126–127; 320–321 | ER | Extensión de cadera con rodilla estirada, extensión lumbar o movimiento asimétrico; variante con rodilla flexionada pendiente de separación. |
| Rotación de cadera | 122–127; 316–319 | R | Giro lumbopélvico durante rotación de cadera. Los sentidos se comparan descriptivamente; aún son un único registro por lado. |
| Alineación inicial en cuadrupedia | 95; 118–125; 326–327 | FER | Alineación en flexión, extensión o asimetría inicial; no equivale a la prueba activa de flexión/extensión ni al balanceo. |
| Desplazamiento hacia atrás | 95; 118–120; 122–127; 326–327 | FR | Flexión relativa y giro observado. No se asigna extensión por la respuesta al balanceo: discrepancia p. 95/p. 120. |
| Desplazamiento hacia delante | 95; 120; 126–127; 326–327 | — | Discrepancia entre texto y resumen sobre el sentido de balanceo que agrava extensión. Registrar el movimiento y el síntoma sin usarlo como criterio específico. |
| Elevación de un brazo | 122–125; 328–329 | R | Rotación lumbar asociada al movimiento de un brazo en cuadrupedia. |

## 3. Discrepancias y cobertura incompleta
- En la p. 95 (narración de extensión lumbar), el balanceo posterior aparece como alivio y el anterior como agravación; la tabla de la p. 120 invierte esa relación. En la p. 126 el patrón ER vuelve a describir alivio posterior/agravación anterior. Se verificaron visualmente pp. 95 y 120. Hasta contrastar otra edición, no se usa la respuesta al sentido del balanceo como criterio de extensión. Sí se registra el síntoma observado y cualquier movimiento real, y la flexión/rotación directamente observadas durante balanceo posterior se contrastan con sus propios contextos.
- En la p. 118, el apartado de sedestación sobre respuesta a postura neutra/arqueada es ambiguo frente a la explicación del patrón F (pp. 111–112); se conserva el comportamiento real documentado, no una predicción. En p. 124 el encabezado del gesto solamente de cadera contiene una inversión aparente de sentido, que no se convierte en regla.
- Faltan, como registros distintos, la alineación inicial en decúbito lateral con ajuste de apoyo de cintura (pp. 122–127), flexión del hombro en supino como contraste lumbar (pp. 84, 95), movimientos activos lumbares en cuadrupedia separados de alineación y balanceo (p. 95), flexión de cadera en bipedestación (pp. 84–85), extensión de cadera prona con rodilla flexionada (pp. 320–321), flexión/rotación de cadera en sedestación (pp. 332–333), y dorsiflexión añadida durante extensión de rodilla sentada (pp. 328–331). No equivalen a pruebas negativas ni se incorporan automáticamente.
- Las maniobras medial/lateral de rotación prona se comparan por sentido y lado en los campos opcionales, pero un solo registro de síntomas por lado no permite asociar separadamente las respuestas de ambos sentidos. Debe desdoblarse el registro en una iteración posterior con migración segura.
- En la aducción lateral, se incorpora un único registro por lado; el texto distingue configuraciones de evaluación que todavía no se registran por separado. Los dos vídeos suministrados pasan al catálogo de pruebas sin descargar contenido y sin afirmar que hemos comprobado la reproducción.
- Se conservan las distintas pruebas musculares, accesorias y de otras regiones como pendientes de auditoría. La cobertura no equivale a todas las pruebas/variantes del cap. 6. El presente control no verifica en personas ni mide fiabilidad de observadores.

## 4. Regresión retrospectiva
Se ejecutan las entradas congeladas de v0.7 (no se cambian al conocer la etiqueta publicada). Los expedientes de la literatura con seguridad no documentada se evalúan solo contrafactualmente para analizar software: no constituyen una autorización de exploración clínica.

| Fuente | Salida previa | Salida actual | Lectura |
|---|---|---|---|
| Libro pp. 90–91, 93–94, 103–104, 107–109 y 113–114 | 5 coincidencias orientativas | 5 coincidencias orientativas | No se convierten en diagnósticos confirmados. |
| Libro pp. 97–98 | Bloqueo | Bloqueo | Antecedente traumático relevante. |
| A01, Maluf et al., 2000 | Provisional ER | Provisional ER | Coincidencia retrospectiva. |
| A02, Van Dillen et al., 2005 | Provisional R frente a FR de referencia | Orientativa R, con FR pendiente | Flexión observada repetidamente pero no provocación F comprobada; no se inventa el dato que falta. |
| A03, Harris-Hayes et al., 2005 | Provisional E | Provisional E | Coincidencia retrospectiva. |
| A04, Spoto y Dixon, 2015 | Ambigua F/E, referencia FR | Ambigua F/E | No se fuerza FR: valoración incompleta y respuestas competidoras. |
| S01 y S02 | Bloqueo | Bloqueo | No se clasifican con riesgo positivo. |
| Cuatro casos regionales | 1 coincidencia orientativa, 3 no concluyentes | Idéntico | Cadera y hombro aún no revisados en esta versión. |

Reproducibilidad: npm test, node audit/run.mjs, node audit/run-external.mjs, node audit/run-regional.mjs. 93 pruebas automatizadas y comprobaciones de interacción simulada; los resultados no miden sensibilidad, especificidad, fiabilidad interobservador, ni seguridad clínica real.

## 5. Próximo paso
Completar las variantes y el conjunto de signos que permiten distinguir los patrones mixtos del rotatorio, incorporando un esquema de registro por sentido sin recargar la pantalla; repetir auditoría con otros casos y prospectivamente con profesional cualificado. Después, auditar cadera y hombro por separado.
