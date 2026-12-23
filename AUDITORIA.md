# Resultados de revisión de casos · v0.4.0
Fecha: 23/12/2026. Ejercicio de reproducibilidad documental; no valida el rendimiento diagnóstico.

## Comparación lumbar (sin recodificar)
| Caso externo | Clasificación publicada | v0.3.0 | v0.4.0 |
|---|---|---|---|
| Maluf 2000 | ER | ER provisional | ER provisional |
| Van Dillen 2005 | FR | R provisional | R provisional; F observado repetidamente, pendiente de contraste |
| Harris-Hayes 2005 | E | E provisional | E provisional |
| Spoto y Dixon 2015 | FR | F/E en conflicto | F/E en conflicto; R observado, pendiente |
| Morotani 2022 | ER | Detener | Detener |
| Kang y Hwang 2025 | E en discusión, radiculopatía en resumen | Detener | Detener |

Sin cambios de etiqueta: los nuevos campos permiten registrar más datos en futuras valoraciones, no alterar artificialmente los datos publicados. Los componentes secundarios y los resultados discordantes quedan explícitos.

Casos del libro lumbar: pp.90–91, 93–94, 103–104, 107–109 y 113–114 coinciden de manera orientativa; pp.97–98 se bloquea por traumatismo. Por respeto a la incertidumbre de seguridad, las comparaciones de clasificación se ejecutan solamente en una copia contrafactual del caso con la puerta de seguridad superada. Esta ficción informática no representa autorización sanitaria. No se aplica cuando hay alerta positiva.

## Primer ejercicio de lectura de los módulos nuevos
| Caso | Páginas impresas del libro | Referencia del caso | Salida del motor v0.4.0 |
|---|---|---|---|
| Cadera H158 | 158–159 | Indicio de deslizamiento anterior con rotación medial | No concluyente |
| Cadera H166 | 166–167 | Aducción con rotación medial | No concluyente |
| Hombro S238 | 238–239 | Rotación escapular inferior | Coincidencia orientativa |
| Hombro S246 | 246–247 | Aleteo/inclinación escapular | No concluyente |

- H158: los autores describen movimiento trocantérico y cambios de técnica activa/pasiva. No se mide directamente el desplazamiento de la cabeza femoral; no se registra como alivio aislado una comparación que cambia tipo de movimiento y postura. El resultado insuficiente evita una inferencia fuerte.
- H166: se observa aducción/rotación medial repetidamente, pero la respuesta sintomática individual de cada prueba y retests comparables no están descritos. El algoritmo muestra componentes observados sin atribuirles causalidad.
- S238: los hallazgos de rotación superior insuficiente y respuesta a asistencia de varios componentes permiten orientar, no corroborar. Se conserva la limitación: también se informó tensión cervical.
- S246: se observa aleteo/inclinación en varias tareas y la elevación resulta dolorosa, pero no se documenta respuesta sintomática individualizada y comparable tras corrección; se abstiene.

Las etiquetas publicadas están separadas de las entradas. El extractor conocía la etiqueta; no es un estudio ciego, no es una muestra representativa y las cuatro reconstrucciones no constituyen una validación independiente. No se usan resultados tras tratamiento ni se fabrican negativos cuando faltan datos. En el software se ejecutó el clasificador hipotéticamente después de superar la puerta de seguridad, como en la auditoría previa. El módulo de cadera y hombro requiere nuevos casos independientes y contraste profesional.

## Archivos de reproducción
- `audit/cases.mjs`, `audit/run.mjs`, `audit/results.txt`: casos del capítulo lumbar.
- `audit/external-inputs.mjs`, `audit/external-refs.mjs`, `audit/run-external.mjs`, `audit/results-external.txt`: mismos registros de auditoría previa congelados.
- `audit/regional-cases.mjs`, `audit/run-regional.mjs`, `audit/results-regional.txt`: cuatro reconstrucciones de cadera/hombro.
- `audit/results-tests.txt`: pruebas automatizadas y smoke tests de integración simulada.
