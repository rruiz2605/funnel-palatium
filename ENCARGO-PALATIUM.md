# Implementación local · PALATIUM Restobar Ica

Alfredo solicita implementar y probar la web en un chat nuevo de Codex Desktop, con GPT‑6.2 Astra y razonamiento Ultra, en modo Local / Este equipo. El directorio de trabajo de Windows es `D:\Negocios\Disco\pagina-funnel-palatium`. El selector de la aplicación controla el modelo y el esfuerzo. El usuario inicia la ejecución desde ese selector.

## Resultado esperado

Construye un embudo móvil para adultos que conocen el restobar por un anuncio de Facebook. Hoy muchas personas escriben «más información» y pocas concretan una visita. Al terminar de leer deben saber qué ofrece Palatium, qué ambiente elegir, cuál es el costo cuando está confirmado y cómo consultar una mesa específica. El cierre lo hace una persona por WhatsApp.

Inspecciona la carpeta, aprovecha lo existente y conserva los archivos del usuario. Si solo encuentras este encargo y su material, escoge una implementación ligera. Angular standalone con TypeScript es la preferencia de trabajo de Alfredo cuando se parte de cero. Comparte componentes, datos de la carta, datos del local y lógica de solicitud entre las entradas de campaña. El entregable es el sitio implementado, compilado, probado y accesible para revisión en el navegador local. La publicación queda fuera de este encargo.

## Tres entradas, una experiencia

| Entrada sugerida | Primera pantalla y contenido | Acción principal |
| --- | --- | --- |
| `/` · Descubrimiento | «PALATIUM · Restobar Ica». Título «Nos vemos en la barra». Bajada «Ven por una copa, comparte un piqueo y, cuando suene tu canción, sal a bailar». Retrato editorial de una mujer adulta en conversación junto al neón de Palatium. | «Elegir mi mesa» lleva al selector. |
| `/box` · Grupos | «Una mesa para los tuyos». Una escena de brindis, seguida del box para cuatro, su capacidad, qué incluye y condiciones vigentes. Los datos se editan desde la misma configuración. | «Consultar el box» abre la solicitud con box preseleccionado. |
| `/viernes` · Campaña temática | «El viernes se baila» es la línea creativa. Cuando haya una fiesta confirmada, usa el título, fecha completa, horario e imagen del anuncio, explica qué habrá y muestra las condiciones de ingreso. | «Consultar mesa para el viernes» lleva a la solicitud con la fecha del evento ya elegida. |

Las rutas deben abrir directamente, funcionar al recargar y conservar la campaña cuando se elige una mesa. Una fiesta que ya pasó o una agenda vacía debe llevar a las siguientes opciones de visita. La página no anunciará como vigentes los viernes temáticos antiguos, fechas hipotéticas ni aforos sin confirmar. Se puede probar el estado de evento activo con datos de prueba aislados.

El boceto de las tres portadas está en `material-palatium/portadas-concepto.png`. Ábrelo antes de maquetar. De izquierda a derecha muestra la portada general, la del box y la del viernes. Reproduce la dirección fotográfica y la jerarquía visual con imágenes independientes, texto HTML y botones reales.

## Diseño y contenido

- Diseña primero en formato vertical de celular, considerando el navegador integrado de Facebook. Haz legibles el título, la bajada y el botón desde la primera pantalla. Usa composición editorial: fotografía a sangre, espacios para el texto, cambios de escala y una secuencia corta de imágenes y secciones. Evita el mosaico repetitivo que Alfredo observó en Baron.
- Portada general: luz cálida, negro, marfil y dorado. El rosa del neón real funciona como firma de marca. Retrato original de una mujer adulta con mirada o sonrisa natural. Se puede usar una modelo ficticia para la campaña, manteniendo la distinción entre fotografía editorial y fotos del personal. Para el box, tonos vino, ámbar y crema. Para el viernes, magenta y tipografía más dinámica. Considera una serif expresiva para titulares y una sans de lectura cómoda para controles y precios.
- Usa las fotos incluidas en `material-palatium/fotos/` para representar los ambientes del local: barra compacta, logotipo de neón con la mujer y la copa, paredes negras con detalles dorados, piso a cuadros y mesas cuadradas. Enfoca cada encuadre para que el texto y el sujeto sean legibles en móvil y escritorio. Optimiza copias para la web y conserva los originales. Usa una fotografía real específica cuando describas el box. Si falta, utiliza una imagen de ambiente correctamente identificada hasta recibirla.
- Después de la portada general, introduce la frase de exclusividad «Hay noches para bailar con todos. Y otras para brindar entre cuatro». Conecta esa frase con la elección real entre el salón y el box privado para cuatro.
- Responde «¿Puedo ir solo?» con lenguaje natural. Texto propuesto: «Claro. Puedes venir por una cerveza, pedir algo para picar y disfrutar de la música. Si te provoca conversar, puedes invitarle una copa a una de nuestras anfitrionas y compartir la mesa si ambos lo desean». Explica la diferencia entre el consumo propio y la copa de invitación. Mantén la compañía opcional. No utilices la palabra «fichera».
- Presenta la carta en texto HTML con precios vigentes en soles. Prioriza una cerveza personal, un cóctel, un piqueo y una copa de invitación. La oferta conocida incluye piqueos como tequeños, nachos y salchipapas. Incluye solo productos con disponibilidad confirmada al publicar. Explica en el mismo lugar las condiciones del box, entrada, adelanto y consumo mínimo si corresponden.
- Incluye horario vigente, dirección de Ica y «Cómo llegar» con enlace al mapa confirmado. Distingue los días habituales, jueves a domingo según el contexto del negocio, de horarios o excepciones aún por validar.
- Mantén una sola acción de reserva por recorrido. La carta, ubicación y condiciones pueden tener accesos discretos dentro de la página. Prioriza texto con contraste, navegación con teclado, foco visible, etiquetas de formulario, imágenes adaptativas y respeto a la preferencia de movimiento reducido.

## Solicitud por WhatsApp

1. El formulario solicita fecha, hora aproximada, número de personas y ambiente. Acepta una persona en el salón y aplica la capacidad de cuatro para el box. Valida fechas y horarios con la zona America/Lima. Si la configuración permite atención después de medianoche, deja clara la fecha de llegada.
2. Muestra un resumen editable y un botón «Consultar por WhatsApp». Ejemplo de texto: «Hola, quisiera una mesa en el salón para dos este sábado [fecha] a las 10 p. m. ¿Tienen disponibilidad?». En la campaña temática identifica el nombre o fecha del evento. Para el box indica el ambiente y el tamaño del grupo.
3. Con un teléfono comercial configurado, genera el enlace de WhatsApp con número internacional y mensaje codificado. El visitante decide si lo envía. La reserva queda sujeta a la respuesta del local y la pantalla debe expresarlo.
4. Durante la revisión local, si falta el número, permite probar la selección y copiar el mensaje completo. Evita enviar a un número de muestra. Aplica el mismo principio a mapas y precios: omite el dato o usa un texto honesto, configurable, según el contexto. No inventes teléfonos, direcciones, importes, ingresos libres ni disponibilidad. Señala a Alfredo qué datos impiden activar cada función real.

## Cómo evaluar el embudo

Conserva los parámetros de campaña pertinentes y distingue entrada general, box y evento. Deja comprobables en local la visita, el inicio de la solicitud y el clic de salida a WhatsApp. Para el piloto, el equipo registrará por campaña las consultas recibidas, reservas confirmadas, mesas que llegaron y consumo, y comparará con anuncios que abren WhatsApp directamente. Indicador principal: inversión de campaña dividida por las mesas atribuibles que llegaron y consumieron. La web solo puede observar la apertura del enlace. Mantén aparte los resultados que confirma el personal. No se necesitan credenciales publicitarias, un CRM ni servicios de producción para el desarrollo local.

## Verificación de entrega

- Inicia la app en la carpeta solicitada y comprueba los tres enlaces directos en móvil y escritorio. Revisa visualmente la portada en ancho móvil, el primer botón, la carta, el cambio de ambiente, la ubicación y la selección de fecha. Verifica ausencia de desbordes horizontales, imágenes rotas y textos ilegibles.
- Prueba el recorrido de una persona al salón, cuatro al box, un grupo mayor que su capacidad, una fecha pasada, viernes activo y viernes sin evento. Revisa el mensaje, acentos, enlace, modo sin número y funcionamiento al volver desde WhatsApp.
- Ejecuta el build y las verificaciones pertinentes. Si Playwright está disponible, úsalo para recorrer las rutas y comprobar el mensaje sin enviar nada. Corrige fallas reproducibles.
- Entrega la URL local, el comando exacto para reanudar la vista previa en Windows, los resultados de las pruebas y la ubicación de la configuración editable. Indica lo pendiente para activar el contacto real y publicar precios, horarios, agenda y mapa.

## Referencias para diseño y conversión

1. Lounge Baron: retrato inicial elegante, explicación de lo que sucede al entrar y acceso a precios y reserva. https://lounge-baron.com/en
2. Corporación Totos: mensaje de exclusividad de la segunda sección. Tradúcelo al espacio y al lenguaje propios de Palatium. https://corporaciontotos.com/
3. Dragon Bangkok: distinción entre ambientes, bebidas propias y de invitación, y reserva por espacio. https://www.dragonbangkok.com/
4. Lujuria Bar Club: continuidad entre evento semanal y reserva. https://corporaciontotos.com/lujuria-bar-club/
5. Naias Club: motivos concretos de visita como cumpleaños o salida en grupo. https://corporaciontotos.com/naias-club/

Guías consultadas para la propuesta: [Unbounce, diseño de landing pages](https://unbounce.com/landing-page-articles/landing-page-best-practices/), [OpenTable, webs para restaurantes](https://www.opentable.com/restaurant-solutions/resources/restaurant-website-creation/), [Meta, anuncios y páginas de destino](https://en-gb.facebook.com/business/learn/lessons/advertising-standards-best-practices) y [WhatsApp, enlaces directos](https://faq.whatsapp.com/502291734918768/?locale=es_LA).
