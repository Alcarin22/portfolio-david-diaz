# Portfolio · David Díaz Guerra

Portfolio profesional en español de David Díaz Guerra, desarrollado con Angular 21, TypeScript y Tailwind CSS 4.

## Ejecutar en local

Requisitos: Node.js 24 y npm 11.

```bash
npm ci
npm start
```

Abre http://localhost:4200. Ejecuta los comandos dentro de esta carpeta, donde está package.json.

## Compilar

```bash
npm run build
```

El resultado se genera en `dist/portfolio-david/browser`. Tras la compilación, `postbuild` genera las páginas HTML de las rutas públicas y los archivos SEO. Vercel utiliza el archivo `vercel.json` incluido y sirve las rutas sin extensión. Usa `npm run build` (no solo `ng build`) para ejecutar también el posprocesado.

## Personalización

- Paleta, tipografía y estilos responsive: src/styles.css.
- Presentación y posicionamiento profesional: src/app/sections/hero/hero.html y src/app/sections/about/about.html.
- Tarjetas de proyectos: src/app/sections/projects/projects.html.
- Fichas: src/app/data/projects.ts (metadatos compartidos) y src/app/data/project-case-studies.ts (contenido técnico); plantilla común en src/app/pages/project-detail/.
- Experiencia: src/app/data/experience.ts.
- Formación e idiomas: src/app/data/education.ts. La vista usa el componente compartido src/app/shared/career-timeline/.
- Contacto: src/app/sections/contact/contact.html. Incluye formulario, correo profesional, WhatsApp y Discord.
- Perfil y enlaces profesionales: src/app/data/profile.ts. Se muestran en la portada y en el footer.
- SEO y metadatos sociales: `src/app/data/site-seo.json`, `src/app/core/seo.ts` y `scripts/prepare-static.mjs`. La imagen social está en `public/social/portfolio.png`.

No se han inventado fechas de formación, métricas, capturas ni demos. La portada utiliza una ilustración genérica de un editor TypeScript, sin referencias a proyectos concretos. La paleta utiliza negro y gris neutro con blanco suave. El azul se limita a botones, enlaces y pequeños detalles, sin teñir fondos ni tarjetas. Simracing Management solo presenta información general y mantiene privados sus detalles técnicos.

Las fuentes usan la pila del sistema, sin descargas externas. El ZIP excluye dependencias, cachés e historial Git. npm ci reconstruye las dependencias a partir del lockfile incluido.

## Verificación de esta entrega

Esta entrega no incluye `node_modules`. Valida el paquete en tu entorno local con `npm ci`, `npm run build` y `npm test` antes de publicarlo. El límite de aviso para estilos de componente se mantiene activo y se ajusta a 6 kB para acomodar la tarjeta visual de proyectos sin eliminar la protección frente a crecimiento accidental.

## Proyectos

Edita src/app/data/projects.ts para añadir proyectos. Gestión Taller GTA V RP se mantiene como proyecto principal mediante `featured: true`; PreciAtlas (proyecto final del CFGS DAW), GT7 Daily Bot y Simracing Management aparecen en “Otros proyectos”. PreciAtlas dispone de una ficha propia en /proyectos/preciatlas y un enlace desde Formación; sus funcionalidades se presentan como previstas, sin demo pública ni enlace al repositorio privado. Los proyectos públicos disponen de ficha propia y enlace a su repositorio de GitHub.

## Colores de tecnologías

Las etiquetas comparten el componente src/app/shared/tech-badge/tech-badge.ts. El stack incluye también Git y GitHub como herramientas de control de versiones y publicación de código. Su paleta central aplica el mismo color en Tecnologías, tarjetas y ficha de proyecto. El logo aparece a la izquierda y el texto utiliza un tono más claro para mejorar la lectura sobre fondo oscuro. REST API utiliza un violeta editorial, ya que no representa una marca. Las tecnologías no registradas reciben un tono neutro.

Los logos SVG se incluyen localmente en public/icons/tech. REST API utiliza un símbolo genérico de código, porque no tiene un logo de marca propio. Los créditos y licencias están en esa carpeta.

## Formulario de contacto

El formulario valida nombre, correo, asunto y mensaje y abre un enlace mailto con el contenido codificado. El visitante debe confirmar el envío en su aplicación de correo: no es un envío automático ni hay un servicio SMTP conectado. El correo del remitente introducido se incluye en el cuerpo del mensaje. Se conserva el texto en pantalla si no hay un cliente configurado.

Destino: daviddiaz1992@gmail.com. WhatsApp: https://wa.me/34655208187.

Para enviar directamente desde la página será necesario conectar un backend o servicio de formularios; no se deben incluir claves SMTP en Angular.

Discord: alcarin22. La tarjeta muestra el usuario y un botón para copiarlo, con una indicación alternativa si el navegador no permite acceder al portapapeles. No se genera un enlace a un perfil sin disponer de su ID.


## Ajustes de presentación

Las tarjetas de “Otros proyectos” muestran primero el nombre, estado, descripción y tecnologías; la identidad visual de cada proyecto queda situada debajo. Gestión Taller GTA V RP mantiene su composición destacada independiente.

## Presentación profesional y currículum

La portada utiliza el nombre completo, el posicionamiento Full Stack, la propuesta de valor, Toledo (España), enlaces a GitHub y LinkedIn y accesos directos a proyectos y trayectoria profesional. Los colores y el editor de código mantienen la identidad visual existente.

El CV profesional aprobado se publica en `public/cv/david-diaz-guerra.pdf` y se activa mediante `cvPath: 'cv/david-diaz-guerra.pdf'` en `src/app/data/profile.ts`. Está disponible desde el Hero y el pie de página. Para actualizarlo, sustituye ese PDF; para ocultar el enlace, establece `cvPath: null`. La versión privada para candidaturas (ATS), con teléfono, no se incluye.

## Fase 2: casos de estudio

Cada tarjeta muestra el papel desempeñado y el estado del proyecto. Las fichas públicas comparten una estructura de resumen, contexto, solución, aportación personal, funcionalidades, arquitectura, decisiones técnicas y resultado o estado. PreciAtlas identifica expresamente su arquitectura y funcionalidades como previstas y conserva el enlace a Formación. GT7 Daily Bot presenta una ilustración conceptual, no un indicador de actividad en tiempo real. Simracing Management no expone arquitectura, tecnologías ni repositorio.

Las rutas y enlaces públicos existentes se mantienen. No se incluyen métricas, capturas, demos ni fechas inventadas. Actualiza los metadatos de las tarjetas y las fichas en los archivos de datos correspondientes.

## Fase 3: perfil, trayectoria y competencias

Experiencia y Formación comparten `app-career-timeline` con los datos de `src/app/data/experience.ts` y `src/app/data/education.ts`. La formación reglada se distingue del aprendizaje continuo. Se muestran los idiomas y la modalidad laboral confirmados, sin incluir niveles técnicos subjetivos, certificaciones inexistentes ni fechas no confirmadas.

Las competencias se agrupan en `src/app/data/tech-stack.ts` y enlazan a proyectos o experiencia relevantes. Los logos y colores se siguen gestionando localmente mediante `TechBadge`.


## Fase 4: SEO, accesibilidad y publicación

- Cada ruta pública tiene un título, una descripción y una URL canónica propios. Los metadatos Open Graph y Twitter se actualizan al navegar con Angular. La imagen social es una ilustración de marca de 1200 × 630 px, no una captura de proyectos reales.
- `npm run build` ejecuta `scripts/prepare-static.mjs` después del build. Genera el HTML de cada ruta a partir del index compilado, con cabeceras estáticas propias para los lectores de enlaces, y también `sitemap.xml`, `robots.txt` y `404.html`. La aplicación sigue siendo una SPA: este proceso genera metadatos estáticos, **no renderizado completo del cuerpo en servidor**.
- `vercel.json` fija el comando de compilación y el directorio de salida, activa URLs limpias, incluye cabeceras de seguridad básicas. Las rutas conocidas tienen archivos HTML físicos en la salida. No hay un comodín que redirija todo a la portada.
- Los detalles de proyectos y la página de error se cargan bajo demanda; el contenido de la portada permanece disponible desde la carga inicial.
- Formación ahora está accesible desde el menú principal. En pantallas más estrechas se activa el menú desplegable; Escape lo cierra y devuelve el foco al botón. La navegación interna y el enlace de salto al contenido gestionan el foco. El formulario enfoca el primer campo inválido y mantiene el envío mediante correo (mailto), sin fingir un envío automático.
- El currículum público actualizado de la fase anterior se conserva sin modificaciones.

### Verificar antes de publicar

1. Ejecuta `npm ci` si necesitas reinstalar las dependencias (no hay dependencias nuevas en esta fase).
2. Ejecuta `npm run test:seo` para comprobar los metadatos generados, incluyendo la página 404 y la ausencia de duplicados.
3. Ejecuta `npm run build`. En la salida deben existir `index.html`, `404.html`, `robots.txt`, `sitemap.xml`, `social/portfolio.png` cuatro archivos HTML en `proyectos/` y `demo/fivem-gestion-taller.html`.
4. Prueba el menú, el acceso a Formación, el CV y el formulario con `npm start`, tanto en escritorio como en móvil.
5. Tras publicar en Vercel, comprueba los cuatro enlaces directos de los proyectos (también recargando cada uno), el acceso simulado en `/demo/fivem-gestion-taller`, una dirección inexistente y `/sitemap.xml`. Si quieres, registra ese sitemap en Google Search Console.
6. Si en el futuro cambia el dominio, actualiza el origen en `src/app/data/site-seo.json` y los enlaces equivalentes de `src/index.html` (incluido el JSON-LD), además de la imagen social. Para nuevos proyectos, añade su ficha a `projects.ts` y una entrada SEO con la misma ruta y clave en `site-seo.json`.

Verificación de esta entrega: compilación estática Angular de aplicación y especificaciones con `ngc --noEmit`, prueba Node de generación SEO, y renderizado de componentes y navegación real del Router en un DOM de prueba. La compilación de producción con esbuild y la prueba visual en navegador real quedan pendientes: el directorio de dependencias de origen contiene binarios nativos de Windows y el entorno de revisión ejecuta Linux. Deben comprobarse en el entorno local y en el despliegue de Vercel.

## Demo de Gestión Taller: acceso inicial

La página del caso de estudio de Gestión Taller incluye una sección «Demostración» al final, antes de los enlaces de regreso. En ella, el botón «Ver demo» lleva a `/demo/fivem-gestion-taller`. La pantalla de acceso simulado está bajo `src/app/demos/gestion-taller/pages/demo-entry/`. Se ha eliminado la antigua redirección a la ficha y el posprocesado genera su HTML para Vercel. La página de la demo lleva `noindex` y no se incluye en el sitemap.

La tarjeta de la portada y los botones de la cabecera del caso de estudio quedan sin accesos a la demo. La futura galería de capturas se podrá incorporar antes de «Ver demo» en la sección Demostración.

## Demo de Gestión Taller: simulación de Discord OAuth2 (D2)

- `demo-entry` reutiliza el diseño original del acceso del taller, facilitado en su frontend: fondo, logotipo, tarjeta y botón «Iniciar sesión con Discord». Añade debajo un selector de perfiles (Administrador por defecto) y un aviso de demostración. Al pulsar el botón se inicia directamente la sesión local, sin pantalla de consentimiento ni conexión con Discord.
- Los recursos originales `LSCRedondo.png` y `bg_mechanic.png` se encuentran en `public/demos/gestion-taller/assets/`, aislados de los recursos del portfolio.
- `models/demo-profile.ts` define exclusivamente perfiles ficticios de administrador, encargado y empleado.
- `services/demo-auth.service.ts` mantiene la sesión local mediante señales y guarda solo el identificador de perfil bajo `portfolio.demo.gestion-taller.session.v1` en localStorage. Valida el valor leído contra los perfiles ficticios y, si el almacenamiento no está disponible, utiliza memoria.
- Cambiar el selector no crea una sesión hasta pulsar el botón; cerrar sesión elimina la clave propia sin modificar otros datos del navegador. La ruta sigue siendo la misma, por lo que también funciona en una recarga de Vercel sin nuevas reglas.
- Es una simulación del flujo, no una autenticación ni una autorización real. No se piden datos personales, no se usan claves, tokens OAuth ni JWT, ni se contacta con Discord, Java o SQL.
- Los roles deben entenderse como perfiles ficticios. La aplicación original y los demás proyectos no se modifican.

Prueba: entra desde el caso de estudio, selecciona un tipo de acceso debajo de «Iniciar sesión con Discord» y pulsa el botón. Recarga la página para comprobar la persistencia, cierra sesión y repite con los otros perfiles. Ejecuta `npm run test:seo` y `npm run build` antes de publicar.

## Demo de Gestión Taller: dashboard y navegación (D3)

Se reutilizan el menú lateral, la paleta clara/oscura y la plantilla del dashboard del frontend original, con las variables de tema encapsuladas en la demo. El modo día es el predeterminado. El logo procede de los recursos originales y las identidades se representan por iniciales ficticias, sin avatares externos.

- `components/workshop-shell/`: estructura de la aplicación, menú, perfil, cambio de tema, enlace de regreso al portfolio y cierre de sesión. El parámetro `modulo` conserva la navegación en el historial sin crear nuevas rutas de Vercel. Los módulos pendientes muestran un estado de preparación explícito.
- `components/workshop-dashboard/`: fichaje de inicio/fin, contador de tiempo, copiado de datos de turno, actividad de apertura/cierre del taller, resúmenes de hoy/semana/mes y desglose de rendimiento.
- `services/demo-workshop.service.ts`: persistencia local de turnos ficticios y tema en las claves `portfolio.demo.gestion-taller.workshop.v1` y `portfolio.demo.gestion-taller.theme.v1`. Si el almacenamiento está bloqueado, los cambios funcionan en memoria.
- Los perfiles son independientes, y un turno activo se mantiene al cerrar sesión o cambiar de módulo. El taller está abierto si hay algún perfil fichado. Los datos históricos se generan en la primera visita; no se utilizan datos de empleados reales.
- Permisos provisionales de demostración: Administración solo aparece para Administrador; Administrador y Encargado pueden seleccionar fichaje de Seguridad, Empleado solo de Mecánica. No constituyen controles de seguridad reales.
- Prima estimada del 50 % de la facturación ficticia más horas extraordinarias (véase D6) y rendimiento ilustrativo con objetivos de 2,5 servicios/h, 6.000 $/h y 20 h/semana; pesos 40/35/25. No representan la fórmula real del backend. Los servicios históricos son ficticios; las nuevas facturas de D4 se incorporan a las estadísticas sin duplicar estos datos históricos.
- Prueba los tres perfiles, inicia y finaliza un turno, recarga para comprobar su persistencia, cambia de tema y navega por el menú. Factura se incorpora en D4, Facturación en D5, Primas en D6, Precios en D7 y Fichajes en D8; los módulos restantes siguen en preparación.


## Demo de Gestión Taller: creación de facturas (D4)

- `components/workshop-invoice/` reutiliza la plantilla original de Factura: los cinco tipos (Reparación, Items, Tasación, Full Tuning y Tuneo), importes automáticos, carrito, eliminación de elementos y generación de lotes. La confirmación para vaciar la cesta se realiza dentro de la propia pantalla.
- `models/demo-invoice.ts` contiene las tarifas recuperadas de la página Precios del frontend facilitado y las reglas originales (grúa +600 $, descuento de convenio del 20 %, kit LSPD a 500 $, pieza de rendimiento al 30 % del Full Tuning, precios especiales de pintura y livery). Los importes de tasación son provisionales: 1.000 $ para SERIE y 1.500 $ para FULL TUNING, porque las tarifas reales proceden del backend no incluido.
- `services/demo-invoice.service.ts` mantiene un borrador separado para cada perfil y facturas emitidas con identificadores correlativos, fecha, perfil, importe, detalles y vínculo al turno activo de Mecánica cuando corresponde. Consolida Items en una factura y genera una factura independiente por cada servicio. Al emitir, guarda facturas y elimina el carrito en una única instantánea de `localStorage`, con la clave `portfolio.demo.gestion-taller.invoices.v1`. No realiza peticiones de red.
- El dashboard suma las nuevas facturas a los resúmenes históricos de D3. Los servicios no incluyen Items; la prima base provisional considera el 50 % de todos los importes y el cálculo de rendimiento solo las facturas de servicios generadas durante un turno de Mecánica. No es una reproducción de la lógica real del backend.
- El borrador y las facturas se conservan al navegar, recargar o cerrar sesión. Una misma pieza de catálogo con distinto precio LSPD se guarda en una línea distinta. Importe y validaciones se calculan antes de guardar. El listado de facturación se incorpora en D5.
- Se permite generar facturas sin fichaje activo, como hace la pantalla original; en ese caso se contabilizan en actividad y facturación, pero no en rendimiento. Utilizar solo matrículas y modelos ficticios. El modo día/noche y el resto de la demo se mantienen.

## Demo de Gestión Taller: historial de facturación (D5)

- `components/workshop-billing/` adapta el historial original: contadores de facturas, importe facturado y media; búsqueda por matrícula, intervalo de fechas inclusivo en hora local, tipo y empleado; paginación de 10, 20 o 50 resultados; detalles desplegables y precios históricos por línea de Items.
- Todos los perfiles pueden consultar las facturas ficticias generadas. Permisos provisionales: solo Administrador puede eliminar una factura (con confirmación), y Administrador y Encargado pueden marcar una tasación como enviada. Empleado puede consultar pero no ejecutar esas acciones. Los permisos se verifican tanto en la interfaz como en el servicio de demostración; no son autenticación real.
- Los avisos de tasaciones pendientes se muestran independientemente de los filtros. «Ver» localiza la tasación en la página correspondiente, «Copiar plantilla» usa el portapapeles con alternativa manual, y «Marcar enviada» solo actualiza el estado en la demo. No se envía ningún mensaje a Discord ni se conecta con un tercero.
- Eliminación y estado de tasación se persisten en la misma clave local de D4, manteniendo las otras facturas, borradores y numeración correlativa. El dashboard deriva las estadísticas de los registros y se actualiza al eliminar. Las tarifas emitidas se mantienen aunque cambie el catálogo.
- El historial empieza con 15 facturas ficticias de ejemplo (tres de cada tipo, repartidas entre los tres perfiles y los últimos 12 días), calculadas con el mismo catálogo que la creación de facturas. Dos tasaciones están pendientes y una enviada. Los ejemplos se añaden una sola vez, también en instalaciones anteriores de D4/D5: se conservan facturas, borradores y numeración existentes. El marcador `sampleInvoicesInitialized` se guarda junto a las facturas, por lo que las eliminaciones (incluso eliminar todas) y cambios de estado no se restauran al recargar. Los resúmenes históricos agregados de D3 siguen separados: los ejemplos representan transacciones independientes sin fichaje activo. El enlace «Ver facturación» del comprobante D4 abre el historial actualizado.


## Demo de Gestión Taller: primas (D6)

- `components/workshop-primas/` conserva la estructura de la vista original (récord global y personal, barras de progreso, prima total/base/horas extra, estadísticas, actividad semanal, gráfico horizontal e histórico). Flechas para navegar semana a semana dentro del historial disponible. Adaptación del color de éxito a ambos temas y rejilla al espacio disponible tras el menú.
- Los datos son cálculos derivados de `DemoWorkshopService.shifts()` y `DemoInvoiceService.invoices()`, que ya persisten en `localStorage`. No hay una segunda copia de primas, peticiones al backend, pagos reales ni cierres semanales inmutables: crear/eliminar una factura o iniciar/finalizar un fichaje recalcula la vista correspondiente y el resumen semanal del dashboard.
- Fórmula de demostración centralizada en `models/demo-bonus.ts`: 50 % de todos los importes (incluidos Items), 1.000 $ por hora extraordinaria proporcional al minuto a partir de 7 h semanales, importes redondeados al dólar. El 50 % mantiene la regla anterior de la demo; 7 h y 1.000 $ son valores por defecto de la configuración de rangos del frontend original, no tarifas verificadas del servidor. Se contabilizan todas las horas de los fichajes del perfil; Items no cuentan como servicio. No se simulan condiciones especiales de rangos, departamentos o cierres.
- Semanas de lunes a domingo en calendario local, número de semana ISO con año correcto; turno abierto hasta el instante actual y duración repartida si atraviesa una semana. Los totales agregados de D3 se imputan solo a la semana de inicio del turno y se identifican como facturación histórica sin factura individual. Las facturas D4/D5 se suman como registros independientes, con su importe emitido original.
- Cada perfil solo ve sus propias facturas y primas. El récord global es el mayor importe semanal individual de cualquier perfil en semanas anteriores a la seleccionada; el personal usa el mismo criterio para el perfil en sesión. El gráfico y la tabla muestran hasta seis semanas (la seleccionada y las cinco anteriores con actividad).
- No hay cambios en las claves de almacenamiento existentes.


## Demo de Gestión Taller: precios (D7)

- `components/workshop-prices/` adapta las tablas originales de consulta, con la misma paleta de día/noche, una distribución responsive basada en el ancho disponible dentro del taller y las seis categorías Full Tuning, Reparaciones, Tuneo, Items, Convenios y Tasaciones.
- `models/demo-prices.ts` proyecta directamente las constantes y las funciones de cálculo de `models/demo-invoice.ts` (incluidos grúa, tarifa LSPD, porcentaje de rendimiento y tarifas estéticas). Los importes se formatean como dólares sin decimales con miles separados por puntos.
- No se duplican las tarifas de facturación y no se cambian importes existentes. Para convenios, 10 % y 15 % se muestran como referencias del frontend original; el único descuento aplicado al activar el convenio en la demo es el 20 %, tal como hacía D4. Las dos tarifas de tasación siguen siendo orientativas.
- Disponible en los tres perfiles. Es un catálogo de consulta, como la pantalla original; la edición de precios se reserva para una futura fase de Administración. No requiere peticiones de red ni claves nuevas de almacenamiento. Facturas emitidas y borradores se conservan.


## Demo de Gestión Taller: fichajes (D8)

- `components/workshop-shifts/` adapta el historial original, con las cuatro tarjetas de estadísticas, filtros Desde/Hasta, accesos a semana actual/anterior, reset, tabla de los tres perfiles ficticios, estado, detalle desplegable accesible por teclado y duración en vivo de registros activos. Los fichajes se siguen iniciando y finalizando en Inicio, accesible desde «Gestionar mi fichaje». El historial es de consulta y no elimina ni modifica las jornadas existentes.
- Se reutilizan las jornadas de ejemplo de D3. `models/demo-shift-samples.ts` añade hasta cinco turnos **cerrados** de ejemplo (tres recientes del día de inicialización y dos históricos de Seguridad), siempre que haya tiempo transcurrido suficiente y no solapen otro turno del mismo perfil. Si el navegador se inicializa a medianoche o con un turno ya en curso, se omiten los ejemplos incompatibles. Los ejemplos no generan facturas ni ingresos artificiales.
- La migración de D8 conserva la clave y la estructura de array `portfolio.demo.gestion-taller.workshop.v1`, sin reemplazar los registros válidos de versiones anteriores. `portfolio.demo.gestion-taller.shift-examples.v1` marca la inicialización, y los IDs deterministas impiden duplicados si el marcador no puede guardarse. Los números visibles de la tabla siguen el orden de inserción (referencia de demo); el ID de almacenamiento permanece visible en el detalle y no cambia al filtrar o registrar nuevas jornadas.
- `models/demo-shifts.ts` filtra intervalos que intersectan el rango de fechas inclusivo en calendario local, valida fechas imposibles e invertidas, incluye turnos de duración cero o que cruzan medianoche, y calcula el total y los activos. El promedio usa la duración completa de los fichajes finalizados del periodo. Horas de apertura = unión de intervalos de fichajes de todo el taller, recortados al intervalo seleccionado y al instante actual; no se suman dos veces los empleados simultáneos.
- El historial, el dashboard y las primas usan la misma señal de fichajes del servicio. No hay peticiones de red ni otra copia de datos. El tema y los perfiles se mantienen.

## Demo de Gestión Taller: convenios (D9)

- El módulo Convenios reproduce la estructura de la pantalla facilitada: cinco categorías, recuento de acuerdos y activos, acordeones de condiciones de LSC y del local, y archivo asociado opcional.
- Se inicializan diez acuerdos ficticios (dos por categoría; siete activos y tres inactivos), incluidos tres documentos TXT de ejemplo. Administración puede crear, editar y eliminar acuerdos y gestionar adjuntos. Encargado y Empleado pueden consultarlos.
- Los acuerdos se almacenan en `portfolio.demo.gestion-taller.agreements.v1` con identificadores monotónicos. Solo se inicializan ejemplos al faltar la clave; si se eliminan todos, la lista seguirá vacía al recargar. Los datos se conservan al cambiar de perfil. El resto de módulos mantiene sus claves de almacenamiento.
- Los adjuntos son exclusivamente locales: PDF, PNG, JPG, WEBP y TXT de hasta 512 KB por archivo, con límite total de datos serializados de 1,5 millones de caracteres. Hay vista previa de imágenes y texto, y descarga de archivos; PDF se descarga sin previsualización. No se envían archivos a un servidor. Si faltase capacidad de almacenamiento, se informa del error.
- Las condiciones son descriptivas; no modifican el descuento del 20 % del módulo Factura. La autorización es únicamente una simulación local, no un control de seguridad de producción.

## Demo de Gestión Taller: vehículos (D10)

- Catálogo basado en la pantalla original: búsqueda por marca/modelo (sin distinguir mayúsculas ni tildes), filtros de marca y categoría, ordenación por marca/modelo/categoría/precio, contadores y tarjetas con detalle en modal.
- Dieciocho vehículos ficticios de siete marcas y ocho categorías, dieciséis activos y dos inactivos. El frontend original no contiene datos del catálogo ni sus imágenes (proceden de la API), por lo que los precios y los nombres son inventados y los ejemplos muestran el icono previsto para las imágenes ausentes.
- Todos los perfiles pueden consultar los vehículos; Administración puede añadir, editar, activar/desactivar y eliminar con confirmación. La creación y eliminación amplían la funcionalidad original (que permite editar). Los vehículos inactivos se mantienen visibles y se identifican con su estado.
- Los datos se guardan en `portfolio.demo.gestion-taller.vehicles.v1`: los ejemplos solo se inicializan cuando la clave no existe. Borrar todo deja el catálogo vacío al recargar; los identificadores nuevos no se reutilizan. Se rechazan cambios inválidos o que no se puedan guardar. El estado se conserva entre perfiles del mismo navegador.
- La URL HTTPS de una imagen es opcional, con fallback a icono si falla. Los ejemplos no realizan peticiones externas; si el usuario introduce una URL, el navegador solicitará únicamente esa imagen (sin referrer). No hay conexión al backend ni a la base de datos. El catálogo no cambia las tarifas de factura/tasación, que siguen el modelo anterior.

## Demo de Gestión Taller: normativas (D11)

- Módulo basado en el visor original: tarjetas de Normativa General y Normativa Locales, selección de documento, navegación anterior/siguiente y selector numerado, abrir PDF y descargar PDF. Disponible para Administración, Encargado y Empleado.
- Se incluyen dos documentos ficticios, con cuatro páginas de normativa general y tres de locales. Los documentos reales del servidor no se incluyen en la demo pública. Tanto los PDF como las siete imágenes de previsualización se sirven como archivos estáticos del portfolio.
- Cada página cuenta con una alternativa HTML legible por tecnologías de asistencia, con fallback automático si falla la imagen. Se conservan el modo día/noche, los controles de navegador y la presentación responsive. El lector empieza por la primera página al seleccionar un documento, como en la pantalla original.
- El módulo es de consulta: no añade claves ni modifica registros en `localStorage`. No requiere servicios externos.
- Mantenimiento opcional: edita `scripts/demo-normativas-data.json` y ejecuta `python scripts/generate-demo-normativas.py` con ReportLab y Poppler instalados. Regenera los PDF, las imágenes y el catálogo TypeScript. Los archivos generados ya se incluyen, por lo que Angular/Vercel no necesitan Python ni Poppler para compilar o desplegar.

## Demo de Gestión Taller: Manual LSC (D12)

- El apartado Manual LSC abre directamente el visor, como el módulo original. Incluye un PDF ficticio de ocho páginas sobre acceso, fichajes, facturas, facturación, primas, precios, convenios/vehículos y uso de la documentación. No se distribuye el manual interno real.
- `WorkshopDocumentReader` es un componente compartido por Normativas y Manual LSC: controles de página, PDF local, previsualizaciones, lectura en texto y fallback automático si falla la imagen. Se conserva la selección y vuelta a la lista en Normativas; el Manual no necesita esa lista.
- Todos los perfiles pueden consultar los documentos. El lector empieza por la primera página al entrar y no añade ni altera datos de `localStorage`.
- Mantenimiento opcional: edita `scripts/demo-manual-data.json` y ejecuta `python scripts/generate-demo-normativas.py --manual` con ReportLab y Poppler instalados. Regenera únicamente el manual, sus PNG y su catálogo TypeScript. Los archivos estáticos ya están incluidos y no se requieren estas herramientas para compilar o desplegar.


## Demo de Gestión Taller: Administración (D13)

- Integra las seis pestañas del frontend actualizado (Empleados, Primas, Rangos, Vehículos, Ítems y Rendimiento) con estilos originales adaptados a la paleta aislada del taller. El perfil Administrador es el único que puede acceder y escribir estos datos simulados.
- Empleados: cinco registros ficticios, incluidos los tres perfiles de ejemplo, un aprendiz y un inactivo. Edición de rango, fechas, permisos de tasación/seguridad y baja/reactivación; consulta de facturas semanales. El administrador de demostración está protegido. Los tres perfiles de entrada siguen siendo accesibles para las visitas del portfolio; no se simula la revocación del acceso OAuth ni se sincroniza ningún rol real de Discord.
- Primas: utiliza los fichajes y facturas de la demo. Navega por semanas, marca y desmarca como pagadas y conserva el estado por empleado y fecha de inicio. No implica pago ni cierre contable real, los importes son estimaciones recalculadas.
- Rangos: altas inactivas, edición, permisos de ejemplo, tarifas y horas extra programadas para la semana siguiente, alta/edición/baja de reglas de ascenso. Las reglas evalúan los fichajes de ejemplo; el ascenso es manual. Los permisos administrativos del rango son metadata simulada, no cambian los perfiles de entrada. Las tarifas se versionan por fecha; no se reproduce el historial de rangos del backend real.
- Vehículos: usa directamente el catálogo D10; cambios de alta, edición y estado aparecen también en Vehículos.
- Ítems: búsqueda, alta y edición con validación de nombres únicos y precios enteros. Factura y Precios utilizan el mismo catálogo, incluidos los kits LSPD. Se actualizan los borradores por ID estable; facturas emitidas mantienen su precio y nombre históricos.
- Rendimiento: objetivos, pesos, umbrales y calculadora, compartidos con el dashboard. Los pesos deben sumar 100, los umbrales deben ascender y la constancia mensual tiene metas semanales proporcionales.
- Persistencia local: `portfolio.demo.gestion-taller.admin.v1` (nuevo snapshot versionado). Se mantiene el almacenamiento de D3–D12 y se inicializan ejemplos solo si no existe el nuevo snapshot. No incluye Java, SQL, credenciales, llamadas al backend ni OAuth real. Si localStorage está bloqueado, los cambios pueden permanecer únicamente en memoria.
