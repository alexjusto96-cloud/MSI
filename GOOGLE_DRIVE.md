# Conectar tu registro existente de Google Sheets

MSI Lab v0.12.0 consulta una pestaña concreta del archivo privado que selecciones. Solo utiliza la columna A a partir de A2: la fila 1 es cabecera. Los valores deben ser IDs internos, únicos, estables y no identificativos de hasta 40 caracteres (no nombres, DNI, correo, teléfono). Idealmente configura la columna en texto plano para preservar ceros iniciales. No reutilices IDs de clientes dados de baja ni los derives del número de fila. Un duplicado exacto se excluye íntegramente del directorio remoto; las filas vacías se ignoran.

## 1. Configuración de Google Cloud (una vez)

1. Entra en https://console.cloud.google.com/ con tu cuenta de Google. Crea un proyecto (por ejemplo, MSI Lab). Anota el **número del proyecto** que aparece en información del proyecto, no el ID alfanumérico del proyecto.
2. En **APIs y servicios → Biblioteca**, habilita **Google Sheets API**, **Google Picker API** y **Google Drive API**.
3. En **Google Auth Platform**, configura el nombre y los correos de contacto de la aplicación (Branding). En Audience / Público, para una cuenta personal selecciona External / Externo y, si usas estado Testing / Pruebas, añade tu cuenta a usuarios de prueba. En Data Access / Acceso a los datos añade el ámbito `https://www.googleapis.com/auth/drive.file`. No añadas acceso global a Drive ni a todas las hojas.
4. En Clients / Clientes, crea un cliente OAuth del tipo **Web application / Aplicación web**. En **Authorized JavaScript origins** añade exactamente:
   
   `https://alexjusto96-cloud.github.io`
   
   No añadas `/MSI/` ni una barra final en el origen. Si vas a probar localmente, puedes autorizar también `http://localhost:8080`. La app usa el flujo de token por ventana emergente: no requiere una URI de redirección. Guarda el **ID de cliente** que acaba en `.apps.googleusercontent.com`. El secreto del cliente no se usa y no debe colocarse en la PWA.
5. En **APIs y servicios → Credenciales**, crea una clave API de navegador. En restricciones de aplicación elige **Sitios web** y autoriza `https://alexjusto96-cloud.github.io/*` (y `http://localhost:8080/*` si haces pruebas locales); restringe la clave a **Google Picker API**. Guarda la clave solo en tu configuración local de la PWA. La clave de navegador y el ID OAuth son identificadores del cliente público, no contraseñas; su restricción es importante porque son visibles por diseño en el navegador. No configures una clave de servicio ni una cuenta de servicio.

Documentación oficial:
- https://developers.google.com/workspace/drive/picker/guides/web-picker
- https://developers.google.com/identity/oauth2/web/guides/use-token-model
- https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets.values/get

## 2. En MSI Lab

1. Publica v0.12.0 en el mismo repositorio y origen de GitHub Pages; conserva antes el JSON de respaldo y tu catálogo videos.json actual.
2. En la pantalla Inicio, **Pacientes → Registro de Google Sheets → Configurar conexión**, pega el enlace completo de tu spreadsheet, incluyendo el gid de la pestaña correcta, el ID de cliente OAuth, el número de proyecto y la clave API de navegador. Pulsa **Guardar configuración**.
3. Pulsa **Preparar conexión**, después **Conectar con Google** y selecciona la cuenta autorizada. Si la ventana se bloquea, permite las ventanas emergentes para esta conexión. No publiques la hoja ni uses «cualquiera con el enlace».
4. La primera vez pulsa **Seleccionar archivo en Drive** y selecciona exactamente el archivo del enlace configurado. El selector autoriza ese archivo concreto. Si ya fue autorizado, puedes pulsar directamente **Cargar registro**. La app muestra el número de IDs disponibles y la pestaña. **Actualizar registro** vuelve a leer los IDs.
5. Busca un código en Inicio o Historial. Un mismo ID exacto agrupa las valoraciones de este dispositivo; si hay historial previo con código distinto no se fusiona automáticamente. Al crear una valoración desde un ID del registro, el código queda bloqueado para evitar cambios accidentales. Confirma la identidad del cliente antes de proceder. Si añades un cliente, hazlo en tu spreadsheet y actualiza la lista. «Nuevo paciente local» funciona sin Drive y no crea filas en la hoja.
6. **Desconectar** descarta el token y el directorio de la memoria de la app; la configuración permanece en el navegador y las valoraciones almacenadas localmente se conservan. Para revocar el permiso de Google, visita https://myaccount.google.com/connections y elimina la conexión correspondiente. La sesión debe renovarse al recargar o caducar. Cada dispositivo necesita su propia configuración/conexión.

## Alcance y límites

- No se ha incorporado el enlace particular ni ningún ID de cliente real o token al repositorio público. Tu configuración se guarda solo en el almacenamiento local del navegador.
- La app usa el ámbito OAuth `drive.file` por archivo. El permiso de Google permite operaciones de lectura/escritura **en los archivos autorizados**, pero el código de MSI Lab solo implementa solicitudes GET (metadatos de pestaña y valores A2:A), sin llamadas de escritura, alta automática, borrado ni cambios de permisos. El selector debe usarse con la hoja privada concreta. No es un permiso OAuth de solo lectura por archivo.
- No se descargan otras columnas, no se vuelcan resultados, notas ni fotos a Google, GitHub o IA. Los IDs remotos solo se mantienen en memoria; los códigos de valoraciones creadas sí quedan en IndexedDB, como antes. El directorio no es una sincronización de historiales entre dispositivos. No cambies entre registros de pacientes distintos que reutilicen los mismos códigos en un mismo navegador.
- Los códigos pseudónimos pueden seguir siendo datos personales si se pueden asociar a una persona. GitHub Pages sigue sirviendo la aplicación pública, no un sistema clínico autenticado. La autorización Google protege el acceso al spreadsheet, no las valoraciones de IndexedDB. No hay cifrado clínico ni un control de acceso independiente. Antes de usar datos reales se necesita una revisión de seguridad, protección de datos, gestión de dispositivos, permisos y copias.
- Pruebas automatizadas con IDs ficticios y OAuth/Picker/REST simulados. Falta validar en navegador con un proyecto de Google Cloud real y un archivo de prueba; no se ha consultado ni modificado el spreadsheet del usuario.
