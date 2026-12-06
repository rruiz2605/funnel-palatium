# PALATIUM · Restobar Ica

Sitio de campañas para elegir fecha, hora, número de personas y ambiente antes de consultar disponibilidad con el local. Las tres entradas son [La barra](http://localhost:4200/), [El box privado](http://localhost:4200/box) y [Los viernes](http://localhost:4200/viernes).

## Vista previa en Windows

Con Node.js 22.12 o posterior, ejecuta estos comandos en PowerShell.

```powershell
Set-Location -LiteralPath 'D:\Negocios\Disco\pagina-funnel-palatium'
npm.cmd start
```

En una copia nueva del proyecto, ejecuta `npm.cmd ci` en esa carpeta antes de iniciarlo. El servidor local usa el puerto 4200. Ctrl+C lo detiene.

## Datos del negocio

Edita `public/config/palatium.json` y recarga la página. El servidor local lee el archivo y entrega los datos vigentes en el HTML de cada visita. Los tres enlaces de campaña funcionan directamente y después de recargar.

| Campo | Qué editar |
| --- | --- |
| `siteUrl` | Origen del dominio público, incluido `https://`. Al configurarlo se generan los enlaces canónicos, las imágenes de vista previa para redes y el mapa del sitio. Para la revisión local puede quedar en `null`. |
| `phone` | Teléfono de WhatsApp. Está configurado como `51913921240`. Una cadena vacía habilita la copia del mensaje. |
| `city`, `address`, `mapUrl` | Ciudad, dirección y enlace al mapa verificado. La dirección y el mapa pueden quedar en `null`. |
| `usualDays`, `hoursText` | Días habituales (0 = domingo, 6 = sábado) y texto visible sobre la atención. |
| `hours` | Franjas confirmadas, cada una con `days`, `opens` y `closes` en formato 24 h. Si el cierre es anterior a la apertura, pertenece al día siguiente. Con la lista vacía, se solicita una hora aproximada en los días habituales. |
| `menu`, `menuNote` | Categorías, productos y precios en soles. Pon `confirmed` en `true` para mostrar un producto confirmado. Un precio pendiente se representa con `null`. |
| `box`, `entryConditions` | Capacidad, qué incluye el box y condiciones del local. Actualiza precio, adelanto o consumo mínimo en el texto de condiciones cuando estén confirmados. |
| `events` | Agenda. Cada fiesta incluye `confirmed`, `title`, `date` (AAAA-MM-DD), `starts`, `ends`, `description`, `entry` e `image` (ruta de la imagen del anuncio). La campaña elige el siguiente viernes confirmado y vigente en Ica. |

Las fotos originales y el boceto se conservan en `material-palatium/`. Las imágenes web y fuentes se sirven desde `public/`. Las portadas son escenas editoriales del boceto. Las fotos de los ambientes muestran el local real y llevan texto alternativo o pie de foto.

## Compilación y pruebas

```powershell
npm.cmd run build
npm.cmd test
npm.cmd run test:e2e
```

La compilación comprueba los tipos, empaqueta el CSS y el TypeScript y genera tres documentos en `dist/palatium/browser/` (`index.html`, `box/index.html` y `viernes/index.html`). Cada documento contiene el titular, la carta, los ambientes, los datos del local y el formulario. El navegador usa JavaScript para preparar el mensaje, validar la solicitud y conservar la atribución del anuncio.

En un alojamiento de archivos estáticos, vuelve a compilar y publicar al editar la configuración y al vencer una fiesta anunciada. El servidor que arranca con `npm.cmd start` calcula el evento vigente en cada petición usando la hora de Ica.

Las pruebas de navegador arrancan servidores temporales con configuraciones independientes. Playwright usa Chrome instalado en Windows o su propio Chromium si se instala con `npx.cmd playwright install chromium`. Las pruebas comprueban el contenido con JavaScript desactivado, las rutas y los metadatos, y recorren la consulta en móvil y escritorio con WhatsApp simulado.

## Revisión del embudo

En las herramientas del navegador, `JSON.parse(sessionStorage.getItem('palatium.events') || '[]')` muestra hasta 100 eventos de la pestaña. Se registran la visita (`visit`), el inicio de la solicitud (`booking_start`) y el clic de salida (`whatsapp_click`), junto con la campaña y los parámetros de atribución. El mensaje incluye una referencia legible para el personal.

Para evaluar el piloto, el equipo registra las consultas recibidas, reservas confirmadas, mesas que llegaron y consumo por campaña. El indicador es la inversión de campaña dividida entre las mesas atribuibles que llegaron y consumieron. Usar la misma medición para los anuncios que abren WhatsApp directamente permite comparar los dos recorridos.
