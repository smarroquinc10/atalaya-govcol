# Revisión final del 13 de diciembre de 2026

Estado: correcciones locales de la versión revisada. Sin commit, push ni despliegue. Se conservan los módulos, el recorrido, los formatos y la metodología existentes; se elimina únicamente el montaje duplicado de estadísticas en el tablero, conservando el componente anterior.

Entrada contrastada: `../rev_finales.md`. A1–A13 identifican, en orden, las filas de la primera revisión. B1–B9 corresponden a los hallazgos numerados de la segunda. M y V identifican sus observaciones menores y verificaciones adicionales. Los hallazgos repetidos se registran por separado para conservar trazabilidad, pero comparten la corrección.

## Primera revisión: cada hallazgo

| ID | Dictamen | Evidencia y resolución | Cobertura |
|---|---|---|---|
| A1 | Real, corregido | `coincidenciaDocumento` confirmaba despacho + año + consecutivo sin los dos dígitos finales. Ahora únicamente confirma los 23 dígitos completos iguales. Una referencia parcial es «probable, verifique». El despacho vigente no invalida un radicado completo exacto. | `revision-final.test.mjs`: dos terminaciones, referencia parcial, documento ajeno y cambio de despacho. |
| A2 | Real, corregido | La clave de solicitudes y almacenamiento omitía el radicado. `crearConsultaDocumental` usa versión `v2` y ruta, radicado, despacho, fecha y URL. Solo comparte promesas en curso de la misma solicitud. No reutiliza `v1`. | Radicados diferentes en la misma fecha y despacho; deduplicación; persistencia y versión anterior. |
| A3 | Real, corregido | `calcularResumen` descartaba copias antes de deduplicar. Ahora identifica primero todos los radicados con alguna copia reservada y excluye todas sus copias de los indicadores. Reservados y públicos son conjuntos disjuntos. | Mismo radicado público/reservado en ambos órdenes; total y prioridades vacíos, un reservado. |
| A4 | Real, corregido | El prefijo del radicado identificaba origen, no despacho vigente. Se conserva el código explícito validado de la respuesta en `ResultadoConsulta`. `despachoVigente` se comparte entre Resumen, tablero y Agenda; no infiere adscripción a partir del radicado. Para respuestas anteriores sin el nuevo campo admite un único código explícito y consistente en las actuaciones. Un código ausente o contradictorio no confirma adscripción. Las copias del catálogo conservan su código explícito, sin derivarlo del radicado ni cambiar el catálogo. | Origen sin confirmación, traslado, receptor, validación de entrada y conservación del recorrido. |
| A5 | Real, corregido | `filaResumen` ignoraba un metadato más reciente. Toma la mayor fecha válida no posterior a hoy entre actuaciones, novedades vigentes y `ultimaActuacion`. | Detalle del 1 de junio, metadato del 10 de julio y resumen del 11: un día; metadato futuro descartado. |
| A6 | Real, corregido | Las audiencias solo provenían del detalle y perdían su hora al deduplicar. Se combinan actuaciones y novedades vigentes; se conservan inicio con hora, radicado y título como identidad. Se conserva `fechaEvento` y `tipoEvento` al crear novedades. El filtro de siete días sigue usando el día de Colombia. | Una copia repetida se cuenta una vez; dos audiencias a horas distintas se cuentan dos veces. |
| A7 | Real, corregido | El resumen desempata ahora mediante `compararPrioridad`, compartida con la bandeja: tono, vencimiento, novedades vigentes sin revisar y radicado. | Dos procesos sin plazo: el pendiente precede al revisado en ambas vistas. |
| A8 | Real, corregido | Había respuestas y promesas resueltas sin vencimiento y no se podía actualizar. Caché en memoria y sesión con vigencia de 15 minutos; los vacíos y parciales no se guardan como respuestas reutilizables. La vista conserva el instante de la respuesta, sin reiniciar su vigencia al leer caché. Publicaciones y SAMAI muestran consulta y botón Actualizar; se mantiene serialización, deduplicación y espera tras 429. | Memoria, nueva instancia de sesión, caducidad, vacíos, actualización simultánea, vista con dato antiguo, 429 y reintento. |
| A9 | Real, corregido | Se consultaba por cualquier aparición de estado, edicto o traslado. Solo una fijación identificada activa consulta de estados: «Fijación estado», «Fijación en estado» y «Fijación de estado». Otras actuaciones conservan el enlace general de búsqueda sin atribuirles anexos de un estado. | Traslado, edicto y audiencia ante el Consejo de Estado no crean pedido; se conserva apertura automática de una fijación antigua. |
| A10 | Real, corregido | La interfaz clasificaba por título y presencia de inicio. `eventosProcesos` entrega `categoria`; la interfaz filtra esa categoría. La audiencia tiene prioridad sobre el nombre del órgano y no requiere hora para clasificarse. | Audiencia ante el Consejo de Estado, fecha sin hora, fijación y filtro real del componente. |
| A11 | Real, corregido | La tarjeta semanal ocultaba la hora. Ambas vistas muestran la hora de Colombia; sin hora, «Hora no informada». «Todo el día» queda para vencimientos sin hora. | Tarjeta semanal con 15:00 UTC muestra 10:00; audiencia con fecha sola no afirma duración. |
| A12 | Real, corregido | Se omitía el aviso de sello del estado y se condicionaba su nota a «parcial». Se restituye `avisoSello` en el tipo y junto al sello; se presenta cualquier nota recibida. | Renderizado con aviso específico, sin aviso general, y nota sin la palabra «parcial». |
| A13 | Real, corregido | Si no existían futuros se elegía el evento más antiguo. Ahora se toma el último anterior y el botón dice «Ir a la fecha anterior con eventos». | Dos fechas anteriores: navega a la más cercana; se conserva el salto a la siguiente fecha cuando existe. |

## Segunda revisión: cada hallazgo

| ID | Dictamen | Resolución y cobertura |
|---|---|---|
| B1 | Real, duplicado de A2/A8 | Clave por radicado, caducidad en ambas capas, liberación de promesas terminadas, vacíos no persistidos, consulta visible y actualización manual. Pruebas documentales y de cupo. |
| B2 | Real, duplicado de A1 | El radicado completo exacto se confirma aunque cambie el despacho. Las referencias parciales nunca se elevan a confirmadas. |
| B3 | Real, corregido | Los coincidentes aparecen primero. Los restantes se conservan en «Otros documentos del mismo estado (pueden ser de otros procesos)». El título precisa «de este despacho». Se restringe el reconocimiento de fijaciones según A9. Prueba de renderizado verifica orden, separación y conservación de los documentos ajenos. |
| B4 | Real, duplicado de A8/A12 | Se muestran consulta, aviso específico de sello y nota íntegra; también se restituye la consulta en SAMAI. |
| B5 | Real, corregido | Los conteos y el filtro del semáforo de Agenda solo consideran `esVencimiento`. Las demás tarjetas mantienen los rótulos de fecha pasada, próxima o lejana. Prueba del filtro con una audiencia que no puede contarse como vencimiento. |
| B6 | Real, corregido | Se muestran hora, despacho, fuente y consulta también en semana. Radicado abreviado con año, consecutivo y terminación; radicado completo accesible. La fuente permite saltos de línea. Navegación anterior corregida según A13. Pruebas de tarjeta, navegación y reflujo. |
| B7 | Real, confirmado fuera del diff | `TableroProfesional` montaba tanto `PanelResumen` como `EstadisticasBandeja`. Se retira el segundo montaje, se conserva su componente y se comparte la prioridad según A7. El DOM renderizado tiene un solo bloque de fuentes y uno de prioridades. |
| B8 | Real, corregido | `normalizarFuente` reconoce nombres largos de CPNU, Rama Judicial vía Croma, SAMAI y Consejo de Estado. Se comparte con la identificación de documentos SAMAI. Una fuente combinada conserva una categoría explícita, por ejemplo CPNU + SAMAI, y cuenta el proceso una sola vez. Pruebas de nombres largos y combinación. |
| B9 | Real en legibilidad, corregido | El texto de las barras se escalaba dentro del SVG. Los tipos ya se normalizaban, por lo que no se confirma que todo nombre largo de proceso llegara literalmente a ese gráfico. Se sustituyen sus etiquetas y cifras por HTML, con barras CSS; se conserva la tabla accesible y la dona. Pruebas de renderizado y reflujo con ampliación. |
| M1 | Real, corregido | «Atiende este primero» pasa a «Atienda este primero». Prueba de texto renderizado. |
| M2 | Real, corregido | Singular «1 evento» y conteo visible incluso cuando semana se adapta a lista. Prueba de navegación y estado accesible. |

## Verificaciones adicionales y descartes

| ID | Dictamen | Motivo comprobado |
|---|---|---|
| V1: `fechaResumen` | Descartado | `diaColombia` retorna sin convertir las fechas civiles `AAAA-MM-DD`. La prueba mantiene `2025-05-10`; no hay desplazamiento de día. |
| V2: host de SAMAI | Descartado | `oficial()` admite `samai.consejodeestado.gov.co` y devuelve su URL validada. La prueba documental ya cargaba y conservaba enlaces públicos de ese host. |
| V3: audiencia de mañana como pasada | Descartado | La tarjeta usa `urgenciaFecha().color`, que solo es rojo cuando la fecha es pasada o de hoy; no usa el tono rojo del semáforo de términos para ese texto. Prueba de tarjeta real: mañana dice «Próxima», sin «Pasada o hoy» ni «Vencido». |
| V4: días hábiles vencidos | Descartado | `diasHabiles` devuelve cero, nunca negativos, cuando fin precede a hoy. En Tiempos el cero se presenta junto a fecha y etiqueta «Vencido»; el texto explica la distinción. Prueba de cálculo y renderizado. |
| V5: `sumarDias` | Descartado | Suma días calendario mediante `setUTCDate`. Se verificó del 7 al 14 de diciembre y se conserva la ventana de siete días desde hoy inclusive, hasta el límite exclusivo. |
| V6: desborde a 320–375 px y 200 % | Real, corregido | El navegador mostró 459 px de contenido con 320/375 px de ancho y ampliación CSS al 200 %. La cabecera permite pasar controles a otra línea; prioridades usan columna que puede contraerse; textos largos permiten quiebre; controles de audiencias permiten otra fila. Tras corregir, el contenido queda dentro del ancho en las ocho combinaciones de 320, 375, 640 y 1280 px con ampliación 100/200 %. |
| V7: cupo de Publicaciones | Descartado como defecto | `/api/publicaciones` reserva una unidad antes de consultar. La prueba devuelve 429 sin visitar el portal. Tres pedidos de precarga pueden contener hasta dos fechas cada uno: máximo seis solicitudes, serializadas. Se mantiene ese límite y el cupo compartido existente. |

Las afirmaciones «no encontré XSS ni URLs sin validar» y «no hay bucles de consulta» no son hallazgos que requieran cambio. Se conservaron validación de enlaces oficiales, límites, deduplicación, serialización y pruebas de seguridad. Esto no equivale a certificar ausencia absoluta de vulnerabilidades.

El apartado final «Fuera de alcance» de la segunda revisión expresa límites de su lectura, no defectos. No se modifican perfiles, metodología de fases, plazos ni la presentación aprobada. La suite de recorridos y fases se vuelve a ejecutar para conservar esas funciones. El código explícito de las copias del catálogo se transmite al resultado para que el cambio de alcance no vacíe el recorrido; no se inventa desde el radicado y no se altera el catálogo.

## Bitácora y validación

1. Lectura del informe, reglas locales, skill `ub-mode` y guía local de componentes cliente de la versión instalada de Next. Árbol de trabajo limpio al inicio.
2. Reproducción antes de corregir: nueve pruebas de lógica fallaron por las causas informadas; después seis pruebas de interfaz fallaron por hora ausente, filtro incorrecto, navegación anterior, avisos/actualización ausentes y gráfico. Se corrigió además una expectativa inicial del verificador de URL: la función devuelve una URL validada, no el booleano `true`.
3. Correcciones en unidades verificadas. La suite detectó la variante legítima «Fijación de estado», que se conservó. También detectó la pérdida del despacho explícito de las copias del recorrido; se añadió una regresión ficticia y se transmitió el campo ya existente.
4. Pruebas adicionales de caché persistida, invalidación de versión, vacíos, cupo, código vigente validado y antigüedad de la vista. Esta última falló antes del ajuste: la vista reiniciaba la vigencia al recibir una respuesta en caché.
5. Reflujo de HTML y CSS reales, sin arrancar Next ni consultar fuentes externas. El ejecutor Python de Playwright quedó bloqueado por `WinError 5` al crear su canal de comunicación. El conector de navegador permitió evaluar los componentes renderizados en marcos locales de tamaño controlado. La evaluación original reprodujo el desborde; la final pasó las ocho combinaciones. Es una comprobación de contenido renderizado con ampliación CSS, no una sesión hidratada ni un despliegue. Queda la prueba reproducible `web/tests/test_revision_final_browser.py`.
6. Los tipos globales `LayoutProps` y `PageProps` no estaban generados en esta copia. El primer `tsc` lo detectó. Se usaron descubrimiento de rutas y generador de tipos de la instalación local de Next, sin cargar su configuración ni archivos de entorno, guardando tipos y configuración de comprobación únicamente en el directorio temporal del sistema. El proyecto conserva sus opciones estrictas, alias y exclusiones; se comprobaron sus 202 archivos más la declaración generada (203 entradas). No se agregó una declaración permisiva ni se ocultaron errores.
7. Los registros de ejecución y la configuración temporal de comprobación se guardaron fuera del repositorio. No se accedió a las rutas excluidas por el operador. No se instalaron herramientas ni se modificó configuración personal. La búsqueda acotada de las herramientas especializadas mencionadas por la skill no encontró coincidencias en el catálogo; se usaron lint, tipos, pruebas de comportamiento y navegador.

Resultados finales sobre el árbol corregido:

| Verificación | Resultado |
|---|---|
| `pnpm lint` desde `web` | Aprobado, código de salida 0. El ejecutable instalado de pnpm avisa que su entorno usa Node 20; no hubo errores de lint. Node invocado directamente es 24.16.0. |
| `node node_modules/typescript/bin/tsc --noEmit --project C:/Users/FGN/AppData/Local/Temp/par-fin-tipos-SoDfm5/tsconfig.json` | Aprobado, código de salida 0. Misma comprobación estricta del proyecto, con tipos de rutas generados fuera del repositorio según el punto 6. |
| `node --test --test-isolation=none` desde `web` | **315 aprobadas, 0 fallidas, 0 omitidas**. Incluye 21 regresiones en `revision-final.test.mjs` y tres nuevas en `agenda.test.mjs`. |
| Reflujo en navegador conectado | Ocho combinaciones aprobadas: 320, 375, 640 y 1280 px a 100/200 %, con desplegables abiertos. Un solo bloque de prioridades y uno de fuentes. |
| `git diff --check` | Aprobado. |

La prueba Python de navegador queda disponible para un entorno que permita iniciar Playwright; no se presenta como una ejecución aprobada de pytest. Los resultados de reflujo anteriores provienen del conector y de marcos de tamaño controlado con el HTML/CSS de los componentes reales. No se consultó ni alteró la versión publicada.

