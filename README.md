# PALATIUM · Restobar Ica

Sitio de campañas para conocer el local y consultar una reserva directamente por WhatsApp. Las tres entradas visibles son [La barra](http://localhost:4200/), [El box privado](http://localhost:4200/box) y [Eventos](http://localhost:4200/eventos).

## Vista previa en Windows

Con Node.js 22.12 o posterior, ejecuta estos comandos en PowerShell.

```powershell
Set-Location -LiteralPath 'D:\Negocios\Disco\pagina-funnel-palatium'
npm.cmd start
```

En una copia nueva del proyecto, ejecuta `npm.cmd ci` en esa carpeta antes de iniciarlo. El servidor local usa el puerto 4200. Ctrl+C lo detiene.

## Datos del negocio

Edita `public/config/palatium.json` y recarga la página. El servidor local lee el archivo y entrega los datos vigentes en el HTML de cada visita. Los enlaces de campaña funcionan directamente y después de recargar.

| Campo | Qué editar |
| --- | --- |
| `siteUrl` | Origen del dominio público, incluido `https://`. Al configurarlo se generan los enlaces canónicos, las imágenes de vista previa para redes y el mapa del sitio. Para la revisión local puede quedar en `null`. |
| `metaPixelId` | Píxel de Meta para el sitio publicado. Configúralo en `null` para desactivarlo. La vista previa local omite el píxel. |
| `phone` | Teléfono de WhatsApp. Está configurado como `51913921240`. Una cadena vacía oculta los botones de reserva. |
| `city`, `address`, `mapUrl` | Ciudad, dirección y enlace al mapa. `mapEmbedUrl` define el mapa interactivo y `hoursText` indica el horario de apertura. |
| `menu`, `menuNote` | Categorías, productos y precios en soles. Pon `confirmed` en `true` para mostrar un producto confirmado. Un precio pendiente se representa con `null`. |
| `box` | Capacidad, qué incluye el box y condiciones del local. Actualiza precio, adelanto o consumo mínimo en el texto de condiciones cuando estén confirmados. |
| `events` | Agenda. Cada fiesta incluye `confirmed`, `title`, `date` (AAAA-MM-DD), `starts` y `ends` (HH:mm), `description`, `entry` e `image`. Puedes añadir la temática en `theme`, una frase de brindis en `toast` y la descripción de la foto en `imageAlt`. |

La página `/eventos` elige la fiesta confirmada más próxima de cualquier día de la semana. Los dos botones de WhatsApp incluyen su nombre y fecha. Si el cierre es de madrugada, escribe la hora del día siguiente en `ends`. Si aún se desconoce, usa `null` para mostrar solo el inicio y retirar el anuncio al cambiar el día en Ica. Cuando no haya fiestas vigentes, la página permite consultar próximas fechas.

Las fotos originales y el boceto se conservan en `material-palatium/`. Las imágenes web y fuentes se sirven desde `public/`. Las portadas son escenas editoriales. La campaña de fin de año usa una imagen generada con una modelo ficticia. Las fotos de los ambientes muestran el local real y llevan texto alternativo o pie de foto.

## Compilación y pruebas

```powershell
npm.cmd run build
npm.cmd test
npm.cmd run test:e2e
```

La compilación comprueba los tipos, empaqueta el CSS y el TypeScript y genera cuatro documentos en `dist/palatium/browser/` (`index.html`, `box/index.html`, `eventos/index.html` y `viernes/index.html`). Cada documento contiene el titular, la carta, los ambientes, los datos del local y los enlaces de reserva. El navegador usa JavaScript para el menú, la medición y la atribución del anuncio.

[Los viernes](http://localhost:4200/viernes) sigue disponible por enlace directo y solo muestra fiestas confirmadas para viernes. Mientras tenga `directOnly: true` en `src/app/campaigns.ts`, queda fuera de los menús, los indicadores de portada y el mapa del sitio, con la etiqueta `noindex`. Si el alojamiento conservó la redirección anterior de `/viernes` a `/eventos`, retírala al publicar.

En un alojamiento de archivos estáticos, vuelve a compilar y publicar al editar la configuración y al vencer una fiesta anunciada. El servidor que arranca con `npm.cmd start` calcula el evento vigente en cada petición usando la hora de Ica.

Las pruebas de navegador arrancan servidores temporales con configuraciones independientes. Playwright usa Chrome instalado en Windows o su propio Chromium si se instala con `npx.cmd playwright install chromium`. Las pruebas comprueban el contenido con JavaScript desactivado, las rutas y los metadatos, y recorren la consulta en móvil y escritorio con WhatsApp simulado.

## Revisión del embudo

En las herramientas del navegador, `JSON.parse(sessionStorage.getItem('palatium.events') || '[]')` muestra hasta 100 eventos de la pestaña. Se registran la visita (`visit`), el inicio de la solicitud (`booking_start`) y el clic de salida (`whatsapp_click`), ambos al pulsar el enlace de WhatsApp, junto con la campaña y los parámetros de atribución. El mensaje incluye una referencia legible para el personal.

Para evaluar el piloto, el equipo registra las consultas recibidas, reservas confirmadas, mesas que llegaron y consumo por campaña. El indicador es la inversión de campaña dividida entre las mesas atribuibles que llegaron y consumieron. Usar la misma medición para los anuncios que abren WhatsApp directamente permite comparar los dos recorridos.
