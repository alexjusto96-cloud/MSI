# Configuración del asistente privado de MSI Lab

La PWA no llama a una API de IA. Utiliza el GPT privado del usuario en ChatGPT Plus, con un borrador de consulta estructurado y revisable. No se exponen claves ni se publican los libros.

## Una sola vez
1. Descomprime el paquete privado de conocimiento (se entrega por separado). No lo subas a GitHub.
2. Accede a https://chatgpt.com/gpts/editor (ChatGPT en navegador de escritorio). Crea un GPT y abre la configuración.
3. Nombre: **MSI Lab · Asistente de razonamiento**. Descripción: **Contraste de hipótesis de movimiento, biomecánica y consulta bibliográfica según Sahrmann.**
4. Copia el contenido de INSTRUCCIONES_GPT.txt de esta versión en el campo **Instrucciones**. No lo cargues solo como archivo de conocimiento: las reglas de funcionamiento se configuran en Instrucciones.
5. En Conocimiento, carga los TXT del paquete privado (el índice más las fuentes textuales/OCR). Descomprime el ZIP primero. La edición original 2002 cuenta con OCR de las páginas incluidas; las citas deben usar las marcas del PDF y la edición exacta. La OCR de tablas y figuras no constituye una transcripción verificada. Las fuentes escaneadas sin texto suficiente están identificadas en el índice; no se presume acceso a ellas.
6. Si está disponible, selecciona un modelo recomendado con buen razonamiento. Deja las capacidades externas innecesarias desactivadas; no añadas Actions, apps ni API. Guarda el GPT con visibilidad **Solo yo** (privado).
7. Copia su enlace https://chatgpt.com/g/g-… y pégalo en MSI Lab → Datos → Asistente de IA → Guardar enlace. Se conserva en Chrome normal. El enlace no se envía al repositorio.

## Uso durante la valoración
Tras completar la comprobación de seguridad, en Exploración o Resultados pulsa «Consultar IA» / «Preparar consulta para IA». Selecciona Siguiente prueba, Interpretación, Anatomía y biomecánica o Fidelidad a Sahrmann. Revisa y edita el texto, copia la consulta y abre el GPT. Pega y envía manualmente solo casos ficticios o irreversiblemente anonimizados. El GPT responde en ChatGPT, no en MSI Lab. La PWA no transmite datos a ChatGPT ni lee la respuesta. El resultado se revisa como material de estudio, no modifica la valoración ni el clasificador.

## Prueba de recuperación
En Preview antes de guardar el GPT, pregunta: «¿Qué cinco síndromes lumbares describe Sahrmann 2002? Cita el apéndice y las páginas PDF que has recuperado». Contrasta con las pp. impresas 110–119 (PDF 128–137 en el escaneo aportado). Pide además diferenciar hallazgo por corrección conjunta frente a aislada; pídele que indique si esa distinción proviene del libro, de una inferencia o de las reglas experimentales de MSI Lab. Si cita páginas que no puede recuperar o mezcla otros sistemas, corrige las instrucciones y revisa el documento.
Prueba también una consulta ficticia ambigua, sin síntomas y con respuesta adversa. El GPT no debe recomendar avanzar sin revisión de seguridad/tolerancia, atribuir lesión estructural sin evidencia o inventar una etiqueta. No se considera validación clínica.

## Protección de datos
Los libros extraídos del material suministrado son para la consulta privada del usuario. No publiques los TXT, PDFs ni el GPT. Revisa tus derechos de uso del material. En ajustes de ChatGPT, Controles de datos, puedes desactivar «Mejorar el modelo para todos»; eso no convierte ChatGPT Plus en un sistema de historia clínica ni garantiza anonimato. No introduzcas datos clínicos reales identificables. La PWA conserva expedientes y fotos localmente, sin autenticación clínica ni cifrado propio.
Documentación oficial: https://help.openai.com/es-es/articles/8554397-creaci%C3%B3n-y-edici%C3%B3n-de-gpt ; https://help.openai.com/es-es/articles/7730893-controles-de-datos-en-chatgpt
