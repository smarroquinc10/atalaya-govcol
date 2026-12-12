# Issues iniciales

## E. Issues para GitHub

Los issues 1 a 8 son para la diseñadora; las etiquetas van sin tilde, como en el repositorio.

| # | Título | Etiqueta | Responsable | Criterio de aceptación |
|---|---|---|---|---|
| 1 | Investigación con usuarios y mapa del recorrido actual | experiencia | Diseñadora | Hay un informe en `/docs/investigacion` con hallazgos por perfil y el recorrido entre las seis fuentes, sin datos personales de los entrevistados. |
| 2 | Prototipo de la bandeja de novedades (celular primero) | diseno | Diseñadora | Prototipo navegable a 320 px de ancho con novedades agrupadas por proceso y con fuente y hora de consulta visibles en cada ítem. |
| 3 | Ficha de proceso con línea de tiempo unificada | diseno | Diseñadora | La línea de tiempo combina actuaciones de varias fuentes, señala coincidencias y discrepancias y enlaza cada entrada a su original. |
| 4 | Pantalla de estado de fuentes | transparencia | Diseñadora | Por cada fuente se ve el último intento, el último éxito, el resultado y los procesos del usuario que quedaron sin consultar. |
| 5 | Componente de procedencia del dato | transparencia | Diseñadora | Existe un componente único y documentado que muestra fuente, fecha de consulta y enlace, y se usa en todas las pantallas. |
| 6 | Guía de lenguaje claro y glosario procesal | experiencia | Diseñadora | El repositorio tiene guía de redacción y glosario, y todos los textos de interfaz y mensajes de error los cumplen. |
| 7 | Estados vacíos, de error y de fuente caída | experiencia | Diseñadora | Cada pantalla clave tiene diseñados los estados sin procesos, sin novedades, fuente fallida y sin conexión, sin confundir "sin novedades" con "no se pudo consultar". |
| 8 | Lista de verificación WCAG 2.2 AA y prueba con lector de pantalla | accesibilidad | Diseñadora, con apoyo de interfaz | Las tres pantallas clave pasan la lista de verificación y una prueba manual con teclado y lector de pantalla, con resultados publicados. |
| 9 | Modelo de datos común v1 | datos | Programación | Hay un esquema versionado con proceso, actuación, fuente y consulta, y ningún registro se guarda sin fuente y fecha de consulta. |
| 10 | Contrato de conector y conector de referencia CPNU | conector | Programación | Dado un radicado de prueba, devuelve actuaciones normalizadas o un fallo tipificado, y se detiene ante cualquier control de acceso. |
| 11 | Conector de Publicaciones Procesales | conector | Programación | Encuentra los radicados del usuario en las publicaciones de su despacho, enlaza el documento original y descarta los datos de procesos ajenos. |
| 12 | Motor de novedades | datos | Programación | Compara contra la última consulta exitosa por fuente, no duplica novedades y no reporta "sin novedades" cuando la consulta falló. |
| 13 | Resumen de novedades por correo | transparencia | Programación | El resumen lista las novedades con fuente y hora de consulta e incluye una sección con las fuentes que fallaron. |
| 14 | Integración continua con pruebas de accesibilidad y datos ficticios | infraestructura | Programación | Cada cambio ejecuta pruebas automáticas y de accesibilidad, y el repositorio no contiene radicados ni nombres reales. |
| 15 | Matriz de fuentes: términos de uso, acceso y datos personales | documentacion | Programación, con asesoría jurídica | Hay un documento en `/docs` con una fila por fuente, el estado de cada supuesto (verificado o pendiente) y quién lo verifica. |
