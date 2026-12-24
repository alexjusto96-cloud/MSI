# Evolución del asistente de MSI Lab

## Presente (0.11)
- Selección guiada local por reglas transparentes y referencia de la maniobra. Resultados y clasificación se calculan en el dispositivo.
- Consulta didáctica preparable localmente. **No es una IA generativa, ni una búsqueda semántica real en los libros.**
- Mapa de ocho documentos aportados: Sahrmann (edición inglesa Mosby 2002 aportada; base principal; correspondencias de las pruebas con la edición española pendientes de cotejo), Neumann (biomecánica), Cook (valoración funcional), Lesmes (valoración clínico-funcional), Araujo (flexibilidad), libro de valoración muscular, manual de exploración y presentación de hombro. Las siete últimas fuentes requieren identificación/segmentación/revisión más amplia. Los libros completos no se incluyen en el repositorio público.
- El borrador local incluye solo campos estructurados conocidos, sin código, nombre, fechas, texto libre o fotos. Tampoco es necesariamente anónimo. No transmitir datos clínicos reales identificables. El flujo no hace llamadas a servicios generativos.

## Propuesta de próxima fase: recuperación de fuentes + modelo generativo, no entrenamiento desde cero
1. Corpus privado autorizado: inventariar título/edición, extraer texto u OCR en documentos escaneados, segmentar por capítulo/página con revisión de calidad, conservar las referencias. No publicar los PDFs, tablas ni imágenes protegidas.
2. Índice privado (búsqueda semántica y léxica). Ante una consulta, recuperar contexto relevante por región/tema; separar las fuentes de clasificación MSI de las de anatomía, movilidad y otros enfoques.
3. Modelo generativo: proporcionar una explicación razonada y contrastable con citas de las páginas recuperadas, alternativas y preguntas de contraste. Nunca inventar resultados, atribuir una lesión o causa tisular sin evidencia, ni sustituir al evaluador.
4. Motor de reglas independiente: la IA no autoriza la exploración, no ignora alertas, no cambia respuestas y no asigna automáticamente un diagnóstico. Sugerencias registradas y aceptadas por el evaluador; incertidumbre visible cuando faltan fuentes o datos.
5. Dos opciones de despliegue:
   - Servicio privado autenticado, con clave y acceso al corpus solo en el servidor (por ejemplo API con recuperación de archivos). La PWA pública solo llama al servicio cuando exista autorización, después de definir protección, base jurídica, retención y condiciones del proveedor. Debe limitar solicitudes y costes. No incluir claves en JavaScript/GitHub.
   - Servicio privado bajo control del usuario en su ordenador (modelo local y búsqueda local). Puede evitar transferir el corpus o consulta a un proveedor si toda la ejecución es efectivamente local; requiere equipo y configuración. Accesibilidad entre dispositivos limitada sin un servicio privado.
6. Evaluación: preguntas ciegas con referencia comprobada, revisión de respuestas y citas, casos incompletos/discordantes, casos fuera de dominio, datos adversos. Auditar especialmente si la IA confunde otros marcos con MSI, tiene alucinaciones o sugiere pruebas no pertinentes.

## Registro de pacientes
La PWA pública actual almacena datos en IndexedDB local sin cifrado de aplicación, autenticación ni sincronización. Una hoja privada puede ser útil como salida analítica, pero no basta como protección de una historia clínica. Para integrar pacientes en una nube: acceso autenticado, separación de usuarios, minimización, cifrado, recuperación y configuración de acuerdo con obligaciones de protección de datos. No guardar datos ni enlaces privados en el repositorio público.

## Referencias técnicas y de protección
- OpenAI: guía File search (recuperación en índices de archivos): https://developers.openai.com/api/docs/guides/tools-file-search
- AEPD: guía para profesionales del sector sanitario: https://www.aepd.es/es/documento/guia-profesionales-sector-sanitario.pdf
- AEPD: bases de legitimación para categorías especiales: https://www.aepd.es/preguntas-frecuentes/2-rgpd/5-bases-juridicas-de-los-tratamientos/FAQ-0215-cuales-son-las-bases-de-legitimacion-para-el-tratamiento-de-las-categorias-especiales-de-datos
