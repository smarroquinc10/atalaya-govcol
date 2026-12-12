# Atalaya: fuentes, fichas técnicas, orden de conectores y solicitudes formales

> Revisión SAMAI, versión 2 (12-dic-2026): el operador autorizó la integración vía Croma y una prueba mínima. Las filas SAMAI y el paso 3 reflejan esa decisión; las notas históricas de decisión pendiente sobre Croma no describen el estado actual de esta integración.

Base: reconocimientos del 12-dic-2026. Cuatro fuentes tienen una ruta automatizable verificada en lo técnico: CPNU, SAMAI (ahora con actuaciones vía Croma; ver versión 2 de su ficha), Publicaciones Procesales y las publicaciones del SIUGJ. El SGDE y la consulta de procesos del SIUGJ no se automatizan. El correo no tuvo reconocimiento, así que todo lo suyo es supuesto. Croma tuvo una prueba mínima de SAMAI en esta revisión (ver ficha versión 2); la cobertura de otras rutas no se verificó en vivo en esta tarea y su guía pública se consultó ese día y ya está integrado en la arquitectura y en el código (ver [croma.md](croma.md) y la sección «Revisión adversarial»).

En ninguna fuente se leyeron los términos de uso. Hoy «viable» significa técnicamente posible, no autorizado. La ausencia de captcha, de inicio de sesión o de prohibición en robots.txt tampoco equivale a autorización: el artículo 269A del Código Penal (Ley 1273 de 2009) se refiere al acceso sin autorización o por fuera de lo acordado a un sistema informático «protegido o no con una medida de seguridad». El riesgo penal y contractual de cada ruta queda pendiente de evaluación jurídica; esta matriz no concluye licitud ni ilicitud.

Convención: **V** = verificado en el reconocimiento y recogido en la ficha; **R** = reportado en el informe de reconocimiento, pero sin respaldo en la ficha ni evidencia anexa (pendiente de trazabilidad); **P** = pendiente (supuesto, inferencia o no revisado). Parto de que el piloto vigila solo procesos del portafolio propio y consulta por radicado, nunca por nombre o cédula; si no es así, el riesgo legal sube en todas las filas. Consultar y analizar datos personales ya es tratamiento según la Ley 1581 de 2012, aunque no se almacenen; el portafolio propio y la no persistencia reducen el riesgo, no lo eliminan.

## (a) Matriz de fuentes

La matriz va en dos tablas con las mismas filas, por el ancho.

**Acceso**

| Fuente | Modo de acceso | Qué aporta | Autenticación | Captcha | Límites |
|---|---|---|---|---|---|
| Correo | Lectura del buzón institucional propio; proveedor y protocolo sin definir (P) | Notificaciones y enlaces de expedientes (P) | Credenciales propias; mecanismo por definir (P) | No se espera (P) | Los del proveedor de correo (P) |
| SGDE | Sin consulta pública (V). Solo por «compartir externo»: enlace más token enviado al correo del destinatario (V) | Expediente electrónico compartido por el despacho, con permisos de visualización y descarga (V) | OAuth2 para servidores judiciales; externos por invitación nominal con token (V) | Sin dato (P) | Vigencia con fechas o «indefinido» (V); la vigencia por defecto se desconoce (P) |
| SAMAI | API de Croma: `POST /co/samai/actions/v1` (V: una llamada) | Actuaciones y cabecera del expediente: `found:true`, `total:429`; campos recibidos (V). Cobertura universal anunciada (P) | Bearer del patrocinador en entorno; nunca al navegador | Sin captcha en esta integración; sin scraping ni acceso directo al portal | 10 créditos por consulta según guía; una petición, sin reintentos ni paginación automática; cupos web por IP y diarios |
| CPNU | API REST en el puerto 448, `GET` por radicado de 23 dígitos (V) | Procesos por radicado, despacho, `fechaUltimaActuacion` y detalle (V). Actuaciones: forma deducida del JS, no vista en vivo (P) | Ninguna en consulta pública; JWT solo en ConsultaPriv y Seguimiento (V) | Ninguno en los JS revisados (V); los de login no se revisaron (P) | Sin 429 ni cabeceras en una muestra de 8 peticiones (R), que no prueba nada; posible WAF ante ráfagas (P) |
| Publicaciones Procesales | HTML del servidor por despacho y rango de fechas; PDF por enlace directo (V). No se identificó API accesible (`/o/api/doc` responde 403) ni búsqueda por radicado en la interfaz (V) | Estados, traslados, avisos, edictos y otros tipos de publicación (V; «18 tipos», R) con sus PDF (V) | Ninguna; login opcional (V) | Ninguno (V) | Sin 429 ni cabeceras en unas 13 peticiones HTTP (R; la sesión de navegador superó las 20, ver ficha); umbral desconocido (P) |
| SIUGJ | Consulta de procesos: POST con token de captcha (V). Publicaciones: POST sin captcha (V) | Publicaciones: estados por despacho con número, fecha y total de providencias (V); documento sin explorar (P) | Ninguna; `csrf_token` oculto en la consulta (V) | reCAPTCHA v2 en búsqueda y detalle de procesos (V). Publicaciones sin captcha (V), salvo tutela y hábeas corpus (R) | Sin cabeceras de límite (V); umbral desconocido (P) |
| Croma (intermediario) | API comercial con clave `Bearer`; rutas `cases-by-radicado`, `cases-by-document`, `cases-by-entity`, `emails-by-court` según su guía pública (P: documentado por el proveedor, no verificado en vivo en el reconocimiento) | Procesos y hasta 40 actuaciones de la Rama Judicial según la documentación (P); origen, cobertura y actualidad frente a la fuente oficial sin establecer (P) | Clave de API de cuenta comercial (P, documentado) | No aplica al cliente (P) | Créditos: cupo reportado de 1.500 al mes y 10 por consulta en vivo, unas 150 consultas (P, a confirmar por escrito); `502 upstream_error` cuando falla la fuente en vivo (P) |

**Riesgos, supuestos y estrategia**

| Fuente | Términos de uso | Riesgo legal | Riesgo técnico | Supuestos: estado | Estrategia para el piloto |
|---|---|---|---|---|---|
| Correo | Los del proveedor y la política interna del buzón (P) | El acceso depende de permisos institucionales, condiciones del proveedor y fundamento para tratar el contenido; alto en confidencialidad por datos personales, menores y piezas reservadas (P) | Formatos heterogéneos, enlaces que caducan, remitentes suplantados (P) | Todo pendiente: no hubo reconocimiento | Reconocimiento primero. Luego solo lectura, limitada al alcance autorizado: clasificar, extraer radicado y enlaces, avisar a una persona |
| SGDE | Circular y manuales existen (V), pero no se leyeron por estar bajo ruta vetada por robots.txt (P) | Alto: no está acreditado que la invitación nominal permita acceso delegado o automatizado; datos personales y reservados | Enlaces que pueden caducar (no suponer vencimiento: la vigencia puede ser indefinida); sesión externa en el navegador; archivos de más de 2 GB por enlace aparte | V: sin consulta ciudadana; flujo de compartir externo. P: OneDrive/SharePoint en despachos no migrados; vigencia por defecto | Sin conector. Flujo asistido desde el correo: detectar la invitación, registrar la vigencia que declare y avisar; accede y descarga la persona destinataria según sus permisos |
| SAMAI | Condiciones del intermediario y alcance contractual por revisar (P) | Minimización: sin partes por omisión; anotaciones pueden contener datos personales | Dependencia del proveedor, cupo pequeño y respuesta paginada | V: prueba mínima con actuaciones; normalización y errores con mocks. P: completitud y cobertura general | Integración vía Croma; no consultar páginas ni endpoints internos. Mantener solicitud institucional de acceso directo al Consejo de Estado |
| CPNU | robots.txt no prohíbe y la página envía `X-Robots-Tag: noindex, nofollow` (V); eso no constituye permiso. Condiciones de uso sin leer (P). Carácter informativo, no notificación oficial (P en la fuente; regla del producto desde ya) | Medio-alto: API no documentada en puerto no publicado, sin autorización expresa (art. 269A por evaluar); nombres de partes sin autenticación (V); Ley 1581 de 2012; términos pendientes | Medio: API no documentada; puerto 448 bloqueable; duplicados y registros basura (V) | V: consulta y detalle, sin autenticación, varias bases, procesos privados. P: actuaciones, límites, términos, cobertura, suficiencia de `fechaUltimaActuacion` como señal | Primer conector. Solo por radicado; señal informativa que no sustituye notificaciones ni computa términos; no guardar `sujetosProcesales` ni `anotacion`; deduplicar por `idProceso` + `idConexion` |
| Publicaciones Procesales | robots.txt permite todo (V), lo que no constituye permiso; términos sin revisar (P) | Medio: PDF con nombres de partes de procesos ajenos al portafolio; Google Analytics de terceros si se usa navegador | Alto: scraping de portlet a medida; Liferay 7.1.3 sin soporte; cotejo débil con falsos positivos | V: flujo búsqueda → detalle → PDF; catálogo de despachos. P: equivalencia «AAAA-NNNNN» ↔ radicado, formato del radicado en PDF, cobertura, portal histórico, estabilidad de identificadores | HTTP directo, sin navegador; solo despachos del portafolio; coincidencias como candidatas con confirmación humana; no persistir PDF ni su texto en registros o cachés |
| SIUGJ | Sin robots.txt (V); políticas de la Rama sin leer (P) | Alto en consulta de procesos: captcha como barrera y búsqueda por nombre o cédula. Medio-alto en publicaciones: endpoint interno sin autorización expresa (art. 269A por evaluar) y PDF con partes | Alto: endpoint interno de funciones numéricas; visor de documentos sin explorar | V: captcha en consulta; publicaciones sin captcha; SGPL = SIUGJ laboral. P: formato del CUP, validación del captcha en servidor (no se prueba), cobertura | Consulta de procesos: manual. Publicaciones: conector tardío, solo con las funciones revisadas (15, 18, 19) y solo si hay despachos migrados en el portafolio; aviso a nivel de despacho |
| Croma (intermediario) | Contrato y condiciones (almacenar, mostrar, deduplicar entre clientes, borrar) sin revisar por escrito (P) | Sin evaluar: origen y título de acceso a los datos, rol por operación (no se presume solo encargado), transferencias, responsabilidad por errores; la ruta `cases-by-document` permite búsqueda por cédula (P) | Dependencia fuerte del proveedor del reto; costo por consulta; trazabilidad del dato; ventana de 40 actuaciones sin orden confirmado (P) | Documentación pública consultada; nada verificado en vivo; ya integrado en `docs/arquitectura.md` y en el código | Decisión pendiente del operador (ver «Revisión adversarial»). Mientras tanto: búsqueda por documento deshabilitada; condiciones por escrito; tope de créditos; ensayar la operación sin Croma |

## (b) Fichas técnicas

Una ficha por fuente, en archivo aparte:

- [Correo (buzón institucional)](correo.md)
- [SGDE (expediente electrónico)](sgde.md)
- [SAMAI (Consejo de Estado y contencioso-administrativo)](samai.md)
- [CPNU (Consulta de Procesos Nacional Unificada)](cpnu.md)
- [Publicaciones Procesales](publicaciones-procesales.md)
- [SIUGJ (incluye laboral, SGPL)](siugj.md)
- [Croma (intermediario comercial)](croma.md)

## (c) Orden recomendado de construcción

**Condición general.** La construcción con fixtures sintéticos y mocks puede avanzar en todos los conectores. La activación con tráfico real de cada uno exige documentar antes las condiciones aplicables y el fundamento que permite ese uso; si el alcance resulta incierto, se pide aclaración o autorización y el conector queda apagado hasta tenerla.

0. **Base común, antes de cualquier conector.**
   - Modelo del radicado: los dígitos 1 a 12 y 13 a 21 producen candidatos de cotejo (despacho y número corto), no identificadores confirmados. Validar por separado despacho de origen, despacho actual y correspondencia con el catálogo de cada portal.
   - Cliente HTTP con identificación veraz (User-Agent con contacto), concurrencia uno por fuente, límite agregado diario por fuente, respeto de `Retry-After` y suspensión automática ante 401, 403, 429, captcha nuevo o cambio de acceso. Prohibido rotar identidad o IP para continuar, usar cookies o credenciales ajenas, suprimir validaciones de cliente o llamar funciones internas distintas de las revisadas. Una pausa entre peticiones no es autorización.
   - Pruebas con fixtures sintéticos y mocks, porque el radicado «ficticio» resultó real y ninguno de 23 dígitos es seguro.
   - Minimización de datos (no persistir nombres de partes) extendida a registros técnicos, cachés, telemetría y proveedores; matriz por dato, finalidad y fundamento con reglas para reserva y menores; monitor de cambios de contrato.
1. **CPNU.** Es el único contrato verificado por radicado, sin autenticación ni captcha, y entrega `idProceso` y despacho, que los demás conectores necesitan como candidatos de cotejo.
   - Propuesta de diseño: usar `fechaUltimaActuacion` de la consulta como señal de cambio y pedir actuaciones solo cuando varíe. Es una optimización por validar: requiere reconciliación periódica completa y un estado explícito de «consulta incompleta»; una fecha sin cambios no acredita ausencia de actuaciones.
   - Condiciones: confirmar la forma de las actuaciones con un proceso del portafolio propio y cumplir la condición general antes de activar tráfico real.
2. **Correo.** Es el buzón propio y la única vía hacia el SGDE, pero depende de permisos institucionales y de las condiciones del proveedor. No va primero porque no tiene reconocimiento; ese reconocimiento debe arrancar desde el primer día, en paralelo con la CPNU.
3. **SAMAI vía Croma, con actuaciones.** Versión 2: conector por radicado y ruteo contencioso en la web. Prueba mínima en vivo y pruebas ficticias descritas en [samai.md](samai.md). Sin captcha, scraping ni consulta directa a endpoints internos; conservar solicitud institucional al Consejo de Estado.
4. **Publicaciones Procesales.** Aporta los estados y los autos, pero es el conector más costoso y frágil: HTML, PDF y cotejo débil. Usa como candidato el código de despacho derivado de los pasos anteriores, sin darlo por confirmado, y necesita una cola de confirmación humana.
5. **Publicaciones del SIUGJ.** Solo si el portafolio incluye despachos migrados. Antes hay que explorar el visor de documentos; hasta entonces el aviso es «el despacho publicó un estado», sin saber si toca el proceso.

No se construyen en el piloto:
- consulta de procesos del SIUGJ, por el captcha (queda manual);
- SGDE, que queda como flujo asistido desde el correo.

Croma queda con decisión pendiente: la arquitectura ya lo usa como fuente principal (ver «Revisión adversarial»).

## (d) Qué pedir formalmente

La vía (derecho de petición, solicitud de convenio) la define el equipo jurídico. Conviene declarar en la solicitud el reconocimiento ya hecho: fecha, volumen de peticiones, User-Agent y el incidente del radicado de prueba, con el borrado inmediato. El borrado no cierra el incidente: antes de la solicitud debe documentarse una revisión con las peticiones hechas, rutas, finalidad, datos recibidos y terceros que pudieron recibirlos (incluida la analítica disparada por el navegador), sin replicar datos personales, para que el equipo jurídico determine medidas y si procede alguna comunicación.

**A la Rama Judicial** (Consejo Superior de la Judicatura; la UTDI aparece en los informes como la unidad que documenta SIUGJ y SGDE; confirmar el destinatario):

1. Pronunciamiento escrito sobre si las condiciones de uso permiten la consulta automatizada de la CPNU, de Publicaciones Procesales y de las publicaciones del SIUGJ, y con qué frecuencia, horarios e identificación.
2. Convenio de interoperabilidad o API oficial documentada por radicado, con actuaciones, versionada y con aviso de cambios. Mientras tanto, autorización expresa para usar `api/v2` en el puerto 448.
3. Ambiente de pruebas o radicados de prueba oficiales.
4. Límites de uso formales y, si aplica, registro de IP y User-Agent.
5. Para Publicaciones Procesales:
   - búsqueda por radicado de 23 dígitos o salida estructurada de estados por despacho;
   - confirmación de la equivalencia «AAAA-NNNNN»;
   - alcance de la cobertura y relación con el portal histórico.
6. Para SIUGJ:
   - canal autorizado, sin captcha, para consultar por CUP o radicado los procesos donde la organización actúa;
   - formato del CUP;
   - listado de despachos migrados.
7. Para SGDE:
   - vigencia por defecto del compartido externo;
   - posibilidad de registrar un buzón institucional como destinatario;
   - copia de los manuales, que no se leyeron por la ruta vetada.
8. Confirmación de si la CPNU es solo informativa frente a los estados y las notificaciones.
9. Posición sobre intermediarios comerciales que consultan sus plataformas (aplica si se mantiene Croma).

**Al Consejo de Estado (SAMAI):**

1. Acceso directo institucional a una API oficial documentada, con los términos aplicables; independiente de la integración actual vía Croma.
2. Acceso estructurado a actuaciones y detalle, porque robots.txt veda las páginas de detalle.
3. Límites de uso, aviso de cambios y un contacto técnico.
4. Confirmación de la cobertura (76 corporaciones) y de la regla de 23 dígitos más corporación.
5. Condiciones para el tratamiento de los nombres de partes que devuelve la búsqueda.

**Compromisos que Atalaya puede ofrecer a cambio:**
- consulta solo por radicado de procesos propios;
- User-Agent identificado, IP fija y frecuencia pactada;
- no persistir nombres de partes, tampoco en registros técnicos;
- suspensión inmediata ante cualquier aviso o bloqueo;
- un responsable de contacto.

## Revisión adversarial

Revisión del 12-dic-2026 por un modelo de otro fabricante (Codex, `gpt-6-astra`, solo lectura), contrastada línea por línea contra el repositorio antes de aplicar cambios. No había informes primarios de reconocimiento en el repositorio, así que las marcas V solo pudieron contrastarse con las fichas.

**Aplicado en este archivo y en las fichas**

| # | Hallazgo (veredicto, severidad) | Cita original | Corrección |
|---|---|---|---|
| 1 | Croma excluida aquí pero adoptada como fuente principal en la arquitectura y el código (confirmado, alta) | `matriz.md:23,35,67`; `croma.md:12` frente a `docs/arquitectura.md:13,29`, `web/app/api/consulta/route.ts:2`, `src/atalaya/conectores/croma.py:3` | Filas de Croma con lo documentado por el proveedor; «No construir» pasa a decisión pendiente del operador |
| 2 | Costos y dependencia de Croma presentados como desconocidos pese a estar documentados (confirmado, media) | `matriz.md:23` frente a `docs/arquitectura.md:50,71,298` | Cupo reportado, `502 upstream_error`, ventana de 40 actuaciones y salida del proveedor, todo como P |
| 3 | Leer los términos no se definía como compuerta verificable para activar tráfico real (confirmado, alta) | `matriz.md:5,58,76` | Condición general al inicio de (c) |
| 4 | Riesgo penal reducido a evadir barreras; el art. 269A cubre sistemas protegidos o no (confirmado, alta) | `matriz.md:32`; `docs/legal/tratamiento-datos.md:237` | Párrafo inicial y riesgo legal de SAMAI, CPNU y SIUGJ |
| 5 | El incidente del reconocimiento se cerraba con el borrado (plausible, alta) | `matriz.md:54,71`; `publicaciones-procesales.md:21` | Revisión documentada del incidente en (d) |
| 6 | «Portafolio propio» y «no persistir» no resuelven la Ley 1581 (confirmado, alta) | `matriz.md:7,33,55` | Convención y paso 0 amplían la minimización a registros, cachés y proveedores |
| 7 | Marcas V sin respaldo en las fichas: XSRF, 8 y 13 peticiones, 18 tipos, tutela y hábeas corpus (confirmado, media) | `matriz.md:19-22` | Nueva marca R |
| 8 | Observaciones limitadas convertidas en universales (confirmado, media) | `matriz.md:21,31`; `publicaciones-procesales.md:14` | «No se identificó», «los PDF examinados», «no se localizaron términos» |
| 9 | La equivalencia del radicado, pendiente en la ficha, sostenía el modelo y el orden (confirmado, media) | `matriz.md:52,61`; `publicaciones-procesales.md:15` | El radicado produce candidatos de cotejo |
| 10 | Contradicción sobre términos del correo (confirmado, media) | `matriz.md:29,59` | Fila del correo y paso 2 |
| 11 | Justificación absoluta del SGDE y vigencia que puede ser indefinida (confirmado, media) | `matriz.md:18,30`; `sgde.md:11` | Filas del SGDE |
| 12 | robots.txt tratado como permiso implícito (confirmado, media) | `matriz.md:32,33`; `samai.md:14` | «No constituye permiso» en CPNU, Publicaciones y SAMAI |
| 13 | «User-Agent y pausa» no era política operativa (confirmado, alta) | `matriz.md:53,103` | Reglas de identificación, límites, detención y prohibiciones en el paso 0 |
| 14 | Carácter informativo de la CPNU y suficiencia de `fechaUltimaActuacion` (confirmado, alta) | `matriz.md:32,57`; `README.md:26` | Regla del producto desde ya y reconciliación periódica |

**Descartado:** la acusación de que el documento ordena evadir el captcha. `siugj.md:9,18` y la exclusión de la consulta de procesos del SIUGJ fijan una frontera conservadora y explícita; se conserva y ahora se extiende a todos los conectores en el paso 0.

**Pendiente del operador, fuera de `docs/fuentes/` (no se editó):**
- Decidir el papel de Croma en el piloto: fuente principal (como dicen la arquitectura y el código), respaldo o fuera. Esta matriz y la arquitectura no pueden seguir diciendo cosas distintas.
- `docs/arquitectura.md:149` admite en el piloto la búsqueda por cédula «del ciudadano en causa propia»; esta matriz la excluye. El código la deja apagada por omisión (`src/atalaya/conectores/croma.py:308`). Recomendación: mantenerla apagada en el piloto; la autorización del solicitante no cubre a los demás sujetos que devuelva la búsqueda.
- `docs/legal/tratamiento-datos.md:183` (y `:71`, `:271`) presume que Croma es almacenamiento vectorial. Es un error de hecho: Croma es el intermediario de datos judiciales. La asignación de roles debe rehacerse por operación (origen y título de acceso, finalidad, retención, subcontratistas, transferencias), sin presumir que sea solo encargado.
