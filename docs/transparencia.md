# Cómo verificar Atalaya

Las novedades de un proceso judicial están hoy repartidas en seis lugares distintos. Atalaya propone reunir en una bandeja las novedades y los enlaces que puede obtener de esas fuentes, y decirle de dónde salió cada dato. No todas las fuentes se consultan igual ni con el mismo alcance: la sección “Qué fuentes consulta y cómo” lo detalla. Esta página explica cómo comprobar por su cuenta lo que Atalaya le muestra.

> **Atalaya es un prototipo con datos ficticios.** Es una propuesta presentada al reto de la Rama Judicial en el GovTech Hackathon 2026. Todavía no es un servicio en operación. Los procesos, radicados y actuaciones que muestra hoy son ficticios.


## Actualización del alcance — 12 de diciembre de 2026

La demostración usa datos ficticios. Las consultas solicitadas a fuentes oficiales
se muestran por separado. CPNU conserva un respaldo directo a su API pública;
SAMAI entrega actuaciones y datos públicos. Atalaya muestra las partes, anotaciones
completas y documentos para todos los perfiles, y excluye lo que la propia fuente
marca como reservado. El tablero mantiene el cálculo de términos con datos
confirmados y permite revisar los días incluidos y excluidos.

Atalaya es un proyecto independiente, sin carácter oficial ni aval atribuido al
Estado o a la Rama Judicial. El responsable sigue identificado como
[ENTIDAD RESPONSABLE], pendiente del convenio. Las decisiones históricas y las
comparaciones entre borradores que aparecen al final conservan su contexto;
prevalecen las decisiones de esta actualización.

## Lo esencial

1. Cada dato identifica su fuente y la fecha de consulta, e incluye el enlace al original cuando está disponible.
2. “Sin novedades” significa que la fuente respondió y no hubo cambios. Si una fuente no respondió, se lo decimos aparte. Ese resultado vale para los datos que Atalaya obtuvo en esa consulta, no para lo que ocurra después.
3. Atalaya avisa. Quien notifica es el despacho.
4. Atalaya calcula términos de apoyo con los datos que usted confirma. La norma, la notificación y las suspensiones deben comprobarse en el expediente.
5. Si lo que muestra Atalaya no coincide con el original, guíese por el original. Si dos fuentes oficiales no coinciden entre sí, Atalaya no decide cuál es la correcta.

Esta página distingue cuatro cosas:

| Marca | Qué significa |
|---|---|
| **Hecho** | El equipo lo comprobó: en el reconocimiento técnico, en la documentación pública de la fuente o en la documentación del proyecto. |
| **Regla de diseño** | Así está diseñado Atalaya. Que la regla esté escrita no prueba que el prototipo ya la cumpla. |
| **Supuesto** | El equipo lo considera probable, pero no lo ha comprobado. |
| **Recomendación** | Lo que le sugerimos hacer a usted. |

Esta página se redactó a partir de la documentación del proyecto. Para escribirla no se comprobó el funcionamiento del prototipo. Cuando describe una pantalla, una etiqueta o una opción, describe el diseño, salvo que diga expresamente que es un hecho.

## Qué fuentes consulta y cómo

Esta sección describe cómo está diseñado Atalaya para trabajar con procesos reales. En el prototipo, todo lo que aparece de estas fuentes es ficticio. Lo que sabemos de cada fuente proviene de un reconocimiento técnico hecho el 12 de diciembre de 2026 y de la documentación pública de cada plataforma.

| Fuente | Qué hace Atalaya, según su diseño | Hecho | Supuesto o pendiente |
|---|---|---|---|
| **Correo electrónico** | Recibe los correos de despachos que usted le reenvía, con su autorización. Toma de ellos el radicado, el remitente, los enlaces y la fecha. Descarta el cuerpo y los adjuntos. Asocia un correo a un proceso solo si el radicado es inequívoco y usted ya sigue ese proceso; en los demás casos le pide confirmación. | En el prototipo el reenvío está simulado. | Todo lo demás: esta fuente no tuvo reconocimiento técnico. El servicio que recibe los correos puede conservar una copia aunque Atalaya descarte el cuerpo y los adjuntos. |
| **CPNU**, la consulta de procesos de la Rama Judicial | Consulta por radicado de 23 dígitos. Trae el despacho y las actuaciones. | Permite consultar por radicado sin usuario ni contraseña. No cubre todos los procesos. | La forma en que entrega las actuaciones se dedujo, pero no se ha observado en una consulta real. |
| **Publicaciones Procesales**, donde los despachos publican estados, traslados, avisos y edictos | Consulta por despacho y fecha, solo en los despachos de sus procesos registrados. Si detecta una posible coincidencia con su radicado en un estado, se la muestra como coincidencia por confirmar, con el enlace al estado completo. Quien confirma es usted. | En el reconocimiento no se identificó una búsqueda por radicado. | Cómo aparece escrito el radicado dentro de los estados. Por eso la lectura automática puede omitir un radicado o señalar una coincidencia equivocada. |
| **SAMAI**, la plataforma de lo contencioso administrativo | Busca por radicado de 23 dígitos y corporación para ubicar el proceso. El expediente lo abre usted en SAMAI. | Existe una búsqueda por radicado y corporación. | Qué datos devuelve en un proceso real y si Atalaya tendrá acceso a las actuaciones. Mientras no lo tenga, Atalaya ubica el proceso en SAMAI, pero no detecta novedades allí. |
| **SGDE**, el expediente electrónico | No lo consulta. Registra los enlaces de expediente que le llegan a usted por correo. Quien abre y descarga es usted. | No tiene consulta pública. El despacho comparte el expediente con un enlace enviado al correo del destinatario. | Cuánto dura vigente un enlace cuando el despacho no lo indica. |
| **SIUGJ**, el gestor de procesos de la Rama Judicial | No consulta procesos allí. Le indica cuáles de sus procesos se gestionan en SIUGJ. No evade los controles de acceso. | La consulta de procesos pide una verificación de acceso. | Un aviso cuando el despacho publique un estado en SIUGJ, sin saber si incluye su proceso. Aún no está construido. |

### Reglas de toda consulta

**Regla de diseño.** Estas reglas están escritas en la documentación del proyecto. Para esta página no se comprobó que el prototipo las cumpla.

- **Solo sus procesos registrados.** El seguimiento se limita a los procesos que usted registra. Algunas fuentes no se consultan por radicado: Publicaciones Procesales se consulta por despacho y fecha, solo en los despachos de sus procesos registrados. Atalaya no permite buscar por nombre de persona.
- **Con identificación.** Cada consulta se identifica como Atalaya e incluye un dato de contacto. Atalaya no cambia ni oculta su identidad para seguir consultando.
- **A ritmo limitado.** Atalaya hace una consulta a la vez por fuente y respeta un tope de consultas. Cuando alcanza ese tope, el resultado es “No consultado hoy”, nunca “Sin novedades”.
- **Sin evadir controles.** Si una fuente pide una verificación de acceso o bloquea la consulta, Atalaya se detiene y se lo informa.
- **Sin sus credenciales.** Atalaya no usa ni guarda sus credenciales de las plataformas oficiales.
- **No es en tiempo real.** Atalaya consulta en momentos programados. Entre una consulta y la siguiente puede haber actuaciones que Atalaya todavía no ha visto. Por eso cada dato lleva la fecha y la hora de consulta.
- **Solo con autorización.**
  - **Hecho.** El equipo todavía no ha revisado las condiciones de uso de estas fuentes ni tiene autorización de las entidades que las administran para consultarlas de forma automática. Que una consulta sea técnicamente posible no significa que esté autorizada.
  - **Regla de diseño.** La consulta de cada fuente real se activa solo después de documentar las condiciones que la permiten. Si hay duda, se pide autorización y la consulta queda apagada hasta tenerla.
  - Lo mismo vale para los datos que llegan por un intermediario. Las condiciones para obtenerlos, guardarlos, mostrarlos y borrarlos no se han revisado por escrito. Que el intermediario ya esté integrado en lo técnico no resuelve ese pendiente.

### Por dónde llega el dato

**Hecho.** El prototipo está preparado para obtener los datos de los procesos por medio de Croma, el proveedor de datos del reto, y no directamente de la plataforma oficial.

**Regla de diseño.** Cuando un dato llega así, la línea de procedencia lo dice: “Fuente: [fuente], vía Croma”.

**Supuesto.** No está establecido qué tan completo y qué tan reciente es el dato del intermediario frente a la plataforma oficial. Tampoco está decidido qué papel tendrá en un piloto.

## Qué no hace Atalaya

**Regla de diseño.** Estos son los límites que Atalaya se fija.

| Lo que Atalaya no hace | Qué significa para usted |
|---|---|
| **No notifica.** Atalaya no es un canal de notificación. Las notificaciones válidas son las que hace el despacho por los medios que señala la ley. | Un aviso de Atalaya no es una notificación. Que Atalaya no le haya avisado tampoco significa que no exista una. |
| **No garantiza vencimientos.** El cálculo depende de los datos confirmados. | La agenda distingue fechas publicadas y vencimientos calculados. Revise la notificación, la norma y las suspensiones antes de usar un resultado. |
| **No reemplaza la revisión oficial.** Atalaya no reemplaza la revisión en las plataformas oficiales. | Atalaya le ayuda a saber dónde mirar. La revisión del expediente sigue siendo suya. |
| **No guarda el expediente.** Atalaya no guarda copia del expediente. El enlace lo lleva a la plataforma oficial donde reposa. | Para leer una providencia o un documento, ábralo en la plataforma oficial. |
| **No radica memoriales.** Atalaya no sirve para radicar memoriales. Preséntelos por el canal que indique el despacho. | Atalaya es solo de consulta. |
| **No busca personas.** Atalaya solo consulta los radicados que usted registra. No permite buscar por nombre de persona. | Nadie puede usar Atalaya para averiguar los procesos de otra persona por su nombre. Publicaciones Procesales se consulta por despacho y fecha, no por radicado, y solo en los despachos de sus procesos registrados. |
| **No decide entre fuentes.** Las fuentes no coinciden. Atalaya muestra ambas versiones y no decide cuál es la correcta. | Cuando vea ese mensaje, revise ambas fuentes en el original. Si la diferencia se mantiene, consulte al despacho. |
| **No cambia el texto de la actuación.** Atalaya lo muestra tal como lo publicó la fuente: no lo edita, no lo resume ni lo corrige. | Si la fuente tiene un error, usted lo verá igual en Atalaya. |

## Cómo leer cada estado

Ningún estado se comunica solo con color o con un ícono: siempre lleva texto.

**Regla de diseño.** Esta sección describe las etiquetas tal como las definen la guía de lenguaje y la arquitectura del proyecto. Para esta página no se comprobó cuáles están ya construidas en el prototipo.

### La línea de procedencia

Cada dato lleva esta línea:

> Fuente: [fuente] · Consultado el [fecha], [hora] · Ver original

Atalaya usa tres fechas y no las mezcla:

| Etiqueta | Qué fecha es |
|---|---|
| **Fecha de la actuación** | La que registra la fuente. |
| **Consultado el** | Cuándo Atalaya consultó la fuente. |
| **Detectado el** | Cuándo Atalaya registró el cambio. |

La “Fecha de la actuación” puede ser anterior a “Detectado el”. No es un error: los despachos a veces registran actuaciones con fecha anterior.

“Consultado el” es siempre el momento en que Atalaya hizo la consulta. Si el dato llegó por un intermediario que lo tenía guardado de una consulta anterior, eso se dice aparte, con una segunda línea:

> Dato obtenido por el proveedor el [fecha], [hora].

Esa segunda fecha es la que indica qué tan reciente es el dato. Si el intermediario no informa cuándo obtuvo el dato, Atalaya debe decirlo de forma expresa y no presentarlo como reciente. El texto de ese aviso está por definir.

### Estados y marcas de la bandeja

| Lo que ve | Qué significa | Qué hacer |
|---|---|---|
| **Nueva** | Esta actuación no estaba en la consulta anterior. | Abra el original y léala. |
| **Modificada** | El contenido de esta actuación cambió en la fuente. Atalaya usa esta etiqueta solo cuando puede identificar que se trata de la misma actuación. | Compare ambas versiones. |
| **Cambio en las actuaciones** | Algo cambió, pero Atalaya no puede establecer qué actuación corresponde a cuál. Muestra el antes y el después, sin afirmar cuál corrigió a cuál. | Compare el antes y el después con el original. |
| **Ya no aparece** | Esta actuación estaba en la consulta anterior y ya no figura en la fuente. Atalaya solo usa esta etiqueta cuando puede confirmar que recibió el historial completo del mismo registro del proceso que había consultado antes. No significa que la actuación haya quedado sin efectos. | Verifique en la plataforma oficial o en el despacho. |
| **Para revisar** | Este tipo de actuación suele exigir una acción. La marca no determina por sí sola un vencimiento. | Lea la providencia en la fuente. Contar el término le corresponde a usted. |
| **Sin novedades** | La fuente respondió y Atalaya no detectó cambios en los datos que obtuvo, frente a la consulta anterior. Si el historial llegó parcial o de una copia guardada, el resultado vale solo para esos datos. | Mire la fecha de “Consultado el” y, si aparece, la de “Dato obtenido por el proveedor”. Lo ocurrido después todavía no está en Atalaya. |
| **No se pudo consultar** | La fuente no respondió o respondió con un error. No sabemos si hubo cambios. | Consulte directamente en la fuente. |
| **Las fuentes no coinciden** | Dos fuentes dicen cosas distintas sobre la misma actuación. Atalaya muestra ambas versiones. | Revise ambas en el original. Si la diferencia se mantiene, consulte al despacho. |
| **Aparece en [fuente] y en [fuente]** | La misma actuación se encontró en dos fuentes. Se muestra una sola vez y debe conservar la procedencia de cada fuente. El criterio para decidir que es la misma actuación no está definido ni comprobado (ver “Supuestos”). | Puede comprobarla en cualquiera de las dos. Si duda de que sea la misma, revise ambas. |
| **Historial parcial** | La fuente entregó solo una parte de las actuaciones. | Para el historial completo, abra el expediente oficial. |
| **Primera consulta** | Es el punto de partida. No genera avisos. | Revise usted las últimas actuaciones al registrar el proceso. |

### Resultado de cada consulta

| Etiqueta | Qué significa |
|---|---|
| **Con información** | La fuente respondió y devolvió actuaciones. |
| **Sin información** | La fuente respondió, pero no tiene actuaciones para este radicado. |
| **No se pudo consultar** | La fuente no respondió o respondió con un error. No sabemos si hubo cambios. |
| **No consultado hoy** | Atalaya no hizo esta consulta porque alcanzó su tope de consultas. No sabemos si hubo cambios. |
| **Consulta detenida** | La fuente pidió una verificación de acceso. Atalaya no evade esos controles. Consulte directamente en la fuente. |
| **No cubre este proceso** | Esta fuente no incluye procesos de este despacho o de esta especialidad. |
| **Requiere su ingreso** | Esta información solo se ve con usuario y contraseña en la fuente. Atalaya no usa ni guarda sus credenciales. |

Alcance de estos resultados:

- **“Con información” no siempre equivale a vigilar novedades.** En SAMAI, mientras Atalaya no tenga acceso a las actuaciones, una consulta exitosa solo indica que ubicó el proceso. La etiqueta para ese caso está por definir.
- **“Sin información” describe lo que devolvió esa consulta.** No prueba que el proceso no tenga actuaciones: el radicado puede tener un error o el proceso puede estar en otra fuente. Hoy la etiqueta no distingue entre un proceso que no se encontró y un proceso que se encontró sin actuaciones.
- **“No consultado hoy” no es una falla de la fuente ni una consulta sin novedades.** El diseño prevé mostrar, junto a esa etiqueta, el último dato confirmado y la próxima revisión programada.
- **“No se pudo consultar” no dice dónde estuvo la falla.** Cuando la consulta pasa por un intermediario, la falla puede estar en el intermediario, en la plataforma oficial o en Atalaya.

### Estado de cada fuente

La arquitectura del proyecto documenta la página [Estado de las fuentes](/fuentes) como parte de la demostración y, según la visión del proyecto, debe ser pública. Para esta página no se comprobó su contenido ni que se pueda abrir sin cuenta. Según el diseño, muestra, por fuente, el último intento y la última consulta exitosa.

| Etiqueta | Qué significa |
|---|---|
| **En funcionamiento** | Atalaya puede consultar esta fuente. |
| **Con fallas** | Algunas consultas a esta fuente no están resultando. |
| **Fuera de servicio** | Atalaya no puede consultar esta fuente. |
| **Sin consulta automática** | Atalaya no consulta esta fuente. Usted la revisa directamente. |

Estas etiquetas describen lo que Atalaya logra consultar, no el estado de la plataforma oficial. Cuando la consulta pasa por un intermediario, una respuesta suya no prueba que la plataforma oficial esté funcionando. Si Atalaya no conoce el origen de una falla, no se la atribuye a la plataforma oficial. Está pendiente que la página separe la respuesta del intermediario de la última obtención confirmada en la fuente oficial.

## Cómo comprobar un dato en la fuente original

1. Ubique la línea de procedencia del dato. Allí están la fuente y la fecha de “Consultado el”.
2. Seleccione “Ver original”. Se abre la plataforma oficial.
3. Si la plataforma no abre el proceso directamente, escriba allí el radicado completo, con sus 23 dígitos.
4. Compare tres cosas: el despacho, la fecha de la actuación y el texto de la actuación.
5. Tenga presente la fecha de “Consultado el” y, si aparece, la de “Dato obtenido por el proveedor”. La fuente puede tener actuaciones posteriores que Atalaya aún no ha visto.
6. Si algo no coincide, guíese por el original y repórtelo como se indica más abajo. Si lo que no coincide son dos fuentes oficiales entre sí, revise ambas y consulte al despacho.

| Fuente | Dónde | Cómo comprobar allí |
|---|---|---|
| CPNU | [enlace oficial de CPNU] | Busque por el radicado de 23 dígitos y revise las actuaciones. |
| Publicaciones Procesales | [enlace oficial de Publicaciones Procesales] | Busque el despacho y la fecha del estado. Abra el documento, ubique su proceso y confirme que el radicado es el suyo. |
| SAMAI | [enlace oficial de SAMAI] | Busque por radicado de 23 dígitos y corporación. |
| SGDE | El correo que le envió el despacho | Abra el enlace que recibió. Si no abre, solicite uno nuevo al despacho. |
| SIUGJ | [enlace oficial de SIUGJ] | Consulte el proceso directamente. La plataforma le pedirá una verificación de acceso. |
| Correo electrónico | Su buzón | Revise el correo original. Atalaya no guarda el cuerpo ni los adjuntos. |

**En el prototipo.** Los datos son ficticios, así que no encontrará esos procesos en las plataformas oficiales. Si un dato del prototipo coincide con un proceso o una persona real, es un error: repórtelo.

## Límites conocidos

### Hechos

- CPNU no cubre todos los procesos.
- En el reconocimiento no se identificó una búsqueda por radicado en Publicaciones Procesales.
- SGDE no tiene consulta pública. La consulta de procesos de SIUGJ pide una verificación de acceso.
- La consulta automática de fuentes reales no está autorizada todavía. Tampoco se han revisado por escrito las condiciones para usar datos que lleguen por un intermediario.
- Para esta página no se comprobó el funcionamiento del prototipo.

### Límites que vienen del diseño

- Atalaya no ve lo que ocurre entre una consulta y la siguiente.
- Cuando alcanza su tope de consultas, Atalaya deja procesos sin consultar ese día y los marca como “No consultado hoy”.
- La lectura automática de un estado puede omitir un radicado o señalar una coincidencia equivocada. Por eso las coincidencias se muestran para que usted las confirme. Si espera una decisión, revise el estado completo.
- Atalaya no consulta SGDE ni la consulta de procesos de SIUGJ.
- En SAMAI, Atalaya ubica el proceso, pero no detecta novedades mientras no tenga acceso a las actuaciones.
- Un error en la fuente aparece igual en Atalaya.
- La agenda solo muestra las audiencias y diligencias que aparecen en el texto de una actuación. Que la agenda esté vacía no significa que no haya ninguna programada.
- Una actuación posterior puede cambiar una fecha de audiencia que Atalaya ya mostró.
- Cuando la consulta pasa por un intermediario, su respuesta no prueba que la plataforma oficial esté funcionando ni que el dato sea el más reciente.
- En el diseño del piloto inicial quedan por fuera los procesos penales, de familia y con menores de edad. Además, el diseño prevé poner en revisión los casos con indicadores de reserva en cualquier especialidad. Qué verá usted mientras un caso está en revisión no está definido.

### Supuestos

- Qué tan completo y reciente es el dato que llega por el intermediario.
- Cuántas actuaciones entrega el intermediario por consulta y en qué orden. Su documentación indica hasta 40; el equipo no lo ha verificado. Cuando Atalaya no puede confirmar que recibió el historial completo, muestra “Historial parcial” y no marca ninguna actuación como “Ya no aparece”.
- Si un mismo radicado tiene más de un registro en una fuente.
- Cómo decide Atalaya que dos fuentes muestran la misma actuación. El criterio no está definido ni comprobado: Atalaya podría agrupar actuaciones distintas o mostrar dos veces la misma.
- La forma en que CPNU entrega las actuaciones.
- Cómo aparece escrito el radicado dentro de los estados.
- Qué despachos y especialidades cubre cada fuente.
- Todo lo relativo al correo electrónico, incluido lo que conserva el servicio que recibe los correos. Cuando Atalaya diga que un remitente coincide con el correo oficial de un despacho, será una comparación de texto, no una prueba de autenticidad.
- Si una entidad podrá registrar sus procesos buscándolos por NIT o por nombre de entidad. No está decidido.
- Si la búsqueda por número de cédula se habilitará en un piloto. Según la documentación del proyecto, está apagada en el prototipo.
- La accesibilidad. La meta es WCAG 2.2 AA; todavía no hay evidencia de conformidad.

## Recomendaciones

- Siga revisando las plataformas oficiales y su correo. Atalaya no las reemplaza.
- Si espera una decisión, revise el estado completo del despacho.
- Confirme en la providencia toda fecha de audiencia o diligencia.
- Si dos fuentes oficiales no coinciden, revise ambas y consulte al despacho.
- Conserve los correos originales del despacho. Reenviarlos a Atalaya no cambia sus efectos.
- Evite nombres de personas en el alias de un proceso: el alias aparece en los avisos por correo.
- No registre en el prototipo radicados reales ni datos de personas.

## Tratamiento de datos

**Entidad responsable:** [ENTIDAD RESPONSABLE].

**Hecho.** Los procesos, radicados y actuaciones que muestra el prototipo son ficticios.

**Supuesto.** Para esta página no se verificó qué datos de cuenta y de operación trata el prototipo, como el correo de la cuenta de demostración o los registros técnicos de los servicios de terceros. Según la arquitectura, la demostración usa una cuenta aislada, sin usuarios reales.

**Norma de referencia:** Ley 1581 de 2012 (por verificar).

### Qué datos trata Atalaya, según su diseño

**Regla de diseño.** Esta tabla describe el diseño. No acredita qué guarda hoy el prototipo.

| Dato | Para qué se usa |
|---|---|
| Su correo y su nombre | Crear su cuenta y enviarle avisos. |
| Los radicados que registra y sus alias | Saber qué procesos consultar y cómo mostrárselos. |
| Despacho, clase de proceso y actuaciones, tal como los entrega la fuente | Mostrarle las novedades con su procedencia. |
| Historial de novedades y de consultas | Mostrarle qué cambió y qué se pudo consultar. |
| Sus autorizaciones, con la versión del texto y la fecha | Dejar constancia de lo que usted autorizó. |
| En equipos (previsto): quién vio cada novedad y cuándo | Rendir cuentas dentro de la firma o la entidad. |
| De los correos que reenvíe: radicado, remitente, enlaces y fecha | Asociar el aviso del despacho a su proceso. |

### Lo que Atalaya no hace con los datos

**Regla de diseño.**

- No permite buscar por nombre de persona ni organiza la información por persona.
- No guarda copia del expediente.
- No usa ni guarda sus credenciales de las plataformas oficiales.
- No pone nombres de partes ni el texto completo de la actuación en los avisos por correo. Los avisos llevan alias, radicado y tipo de actuación.
- No abre los enlaces que llegan en los correos reenviados. Se los muestra a usted como texto. Un enlace que trae un código de acceso se trata como un secreto.
- No conserva el cuerpo ni los adjuntos de los correos reenviados. Esto vale para Atalaya. El servicio que recibe los correos puede conservar una copia; cuánto tiempo la guarda y cómo se borra está por confirmar.
- No asocia por su cuenta un correo dudoso a un proceso. Si el radicado no es inequívoco o usted no sigue ese proceso, le pide confirmación.

El texto de una actuación puede incluir nombres de personas, porque así lo publica la fuente.

**Decisión del operador.** Se conservan y muestran las partes y las anotaciones públicas completas para todos los perfiles. Solo se excluye lo que la fuente marca como reservado. La finalidad y las condiciones del tratamiento siguen sujetas a la política de protección de datos; el carácter público no elimina esos deberes.

### Quiénes intervienen

**Hecho.** Según la arquitectura documentada, el prototipo usa servicios de terceros: Vercel (alojamiento del sitio), Supabase (base de datos y cuentas), Resend (correo) y Croma (intermediario de datos de procesos).

**Supuesto.** Lo que cada uno puede guardar, por cuánto tiempo y en qué condiciones está por confirmar por escrito.

### Sus derechos

Usted puede pedir conocer, actualizar, corregir o borrar sus datos, y revocar sus autorizaciones. No necesita tener cuenta para hacerlo: escriba a [canal de protección de datos].

**Regla de diseño.** El diseño del piloto prevé que, con cuenta, usted encuentre en “Mis autorizaciones y datos” las opciones “Descargar mis datos” y “Borrar mi cuenta y mis datos”. No se ha verificado que estén disponibles en el prototipo. Mientras tanto, use el canal anterior.

### Lo que falta

- La política de tratamiento de datos personales y el texto de autorización están pendientes de revisión jurídica.
- Falta definir cuánto tiempo se conserva cada dato, en Atalaya y en cada servicio de terceros.
- Falta definir la finalidad y el fundamento para tratar datos de otras personas que aparecen en las actuaciones y en los correos. La autorización de quien registra un proceso cubre sus propios datos, no los de terceros.
- Falta decidir si se guardan los nombres de las partes y en qué campos.
- Falta definir cómo se revisan los casos con indicadores de reserva y qué ve usted mientras tanto.

## Cómo reportar un error

Escriba a [correo de contacto] e incluya:

1. El radicado y la fuente del dato.
2. La fecha y la hora de “Consultado el” que muestra Atalaya.
3. Qué muestra Atalaya y qué muestra la plataforma oficial.
4. La dirección de la página de Atalaya donde lo vio. Envíela solo por correo.

No adjunte piezas del expediente ni escriba datos personales de las partes. Con el radicado basta. Tampoco incluya contraseñas, códigos de ingreso, enlaces de expediente ni la dirección de reenvío que Atalaya le asigne.

También puede abrir un reporte en el repositorio público: [enlace al repositorio]. Es un espacio público. No escriba allí radicados reales, datos personales, enlaces de expediente, direcciones de páginas de Atalaya ni capturas de pantalla con información de un proceso.

Tenga en cuenta:

- Revisamos cada reporte contra la fuente original.
- Si el error está en la fuente, Atalaya no puede corregirlo. Solicite la corrección al despacho.
- Esta página no anuncia tiempos de respuesta porque todavía no están definidos.
- Si debe actuar en un proceso, no espere la respuesta de Atalaya: consulte directamente en el despacho.

## Cómo revisar el funcionamiento de Atalaya

- **Estado de las fuentes.** Según el diseño, la página [Estado de las fuentes](/fuentes) muestra qué pudo consultar Atalaya y qué no. Su contenido no se comprobó para esta página.
- **Código abierto.** El código está en [enlace al repositorio].
- **Prueba de procedencia.** **Regla de diseño:** el proyecto exige una prueba automática en el repositorio, según la cual ningún dato llega a la pantalla sin fuente, fecha de consulta y enlace. Para esta página no se comprobó que esa prueba exista ni que pase. Usted puede buscarla en el repositorio.
- **Datos ficticios.** La lista de radicados ficticios permitidos está en `scripts/verificar_datos_ficticios.py`.
- **Documentación de las fuentes.** El repositorio documenta, fuente por fuente, qué se comprobó y qué sigue pendiente.

### Uso de modelos de lenguaje

**Regla de diseño**, salvo el último punto, que es un hecho.

- La detección de cambios resulta de comparar una consulta con la anterior. No la hace un modelo de lenguaje.
- El texto de cada actuación se muestra tal como lo publicó la fuente.
- Si una pantalla ofrece una “Explicación en lenguaje claro”, lleva esta marca: “Explicación redactada por un modelo de lenguaje. Puede contener errores. El texto original está al lado y es el que prevalece”.
- Esa explicación no agrega términos, consejos ni consecuencias que no estén en el texto original.
- Esta página y parte de la documentación técnica se redactaron o se revisaron con apoyo de modelos de lenguaje. [ENTIDAD RESPONSABLE] responde por su contenido.

## Responsable y versión

- **Entidad responsable:** [ENTIDAD RESPONSABLE]
- **Sitio:** https://atalayagovcol.tech
- **Sitio de respaldo:** https://atalaya-govcol.vercel.app
- **Contacto:** [correo de contacto]
- **Versión de este texto:** 1 · [fecha de publicación]

---

## Notas para el equipo (retirar antes de publicar)

**Marcadores por reemplazar:** [correo de contacto], [canal de protección de datos], [enlace al repositorio], los cuatro [enlace oficial de …] y [fecha de publicación]. [ENTIDAD RESPONSABLE] se mantiene como marcador, como pide el encargo, hasta que el operador esté definido.

**Contradicciones entre los documentos de contexto y cómo quedaron en la página:**

1. **Papel de Croma.** `matriz.md` lo deja en decisión pendiente; `arquitectura.md` lo usa como fuente principal. La página lo nombra como intermediario del prototipo y deja su papel futuro como supuesto. Si sale del proyecto, hay que retirar “Por dónde llega el dato” y las menciones en estados, límites y datos.
2. **Carácter oficial y nombre.** AL-11 está condicionado. `arquitectura.md` usa “herramienta independiente”, retira “GovCol” de lo visible y desaconseja dominios que sugieran oficialidad. El encargo habla de “propuesta oficial para el reto” y fija el sitio https://atalayagovcol.tech. La página dice “prototipo” y “propuesta presentada al reto”, no usa “oficial” ni “independiente” y conserva el sitio del encargo. Sigue pendiente de decisión.
3. **Explicación en lenguaje claro.** `lenguaje.md` la prevé; `arquitectura.md` la excluye de la primera versión. Quedó en condicional.
4. **SAMAI.** `lenguaje.md` 3.4 y 3.6 dicen que Atalaya muestra actuaciones; `matriz.md` dice que solo ubica el proceso. Seguí `matriz.md`.
5. **Etiquetas de estado.** Seguí `lenguaje.md`. De `arquitectura.md` vienen “Historial parcial”, “Primera consulta”, “No consultado hoy”, “Cambio en las actuaciones” y la línea “Dato obtenido por el proveedor el…”. Las definiciones de los cuatro estados de fuente son mías, porque `lenguaje.md` solo trae las etiquetas.
6. **Nombres de partes.** `matriz.md` establecía que no debían guardarse; `arquitectura.md` los muestra tras confirmar el proceso y conserva el texto original. La página lo declara como pendiente y no promete ninguna de las dos cosas.
7. **Correo.** `matriz.md` habla de leer el buzón institucional; `arquitectura.md` y `lenguaje.md`, de reenvío por el usuario. Seguí el reenvío.
8. **“Sin novedades”.** AL-06 dice “la fuente respondió y no hubo cambios”; `arquitectura.md` 3.6 usa “No detectamos cambios en los datos obtenidos”. Mantuve AL-06 literal y añadí su alcance.
9. **Fecha de consulta.** `lenguaje.md` fija “Consultado el”; `arquitectura.md` 3.3 usa “Obtenido” y, para copias guardadas, la hora de obtención del proveedor. La página mantiene “Consultado el” con un solo significado y añade la segunda línea.
10. **Estados judiciales.** `arquitectura.md` 3.3 declara que Atalaya vigila actuaciones, no estados; `matriz.md` prevé un conector de Publicaciones Procesales con coincidencias por confirmar; `lenguaje.md` 3.4 afirma “Encontramos este radicado…”. Seguí `matriz.md` y lo presenté como diseño.
11. **Registro por NIT, nombre de entidad y cédula.** `vision.md` y `arquitectura.md` 2.2 prevén NIT y nombre de entidad, y la cédula propia en el piloto. `matriz.md` mantiene deshabilitada la búsqueda por documento y recomienda dejar apagada la de cédula. La página lo deja como supuesto.

**Cambios que deben tramitarse primero en `lenguaje.md`:**

- AL-06, frente a la fórmula de `arquitectura.md` 3.6.
- Las explicaciones fijas de “Con información” y “Sin información” (3.6). Falta distinguir proceso no encontrado, proceso ubicado sin actuaciones y proceso con actuaciones.
- Las etiquetas “No consultado hoy” y “Cambio en las actuaciones”, la línea “Dato obtenido por el proveedor el…” y el texto para cuando el intermediario no informa la fecha de obtención.
- “Estado encontrado” (3.4), para presentarlo como coincidencia por confirmar.
- La primera oración de AL-10, frente a la consulta por despacho y fecha de Publicaciones Procesales.
- Las descripciones de SAMAI en 3.4 y 3.6.

**Por decidir o confirmar antes de publicar:**

- **Incidente del reconocimiento.** La página no menciona el radicado de prueba que resultó real. Publicarlo o no le corresponde al equipo jurídico.
- **Consulta en vivo en la demostración.** `arquitectura.md` (sección 0) admite hasta una consulta en vivo, rotulada. Si se hizo o se hará, hay que ajustar la afirmación de que todo lo mostrado es ficticio y revisar la regla “Solo con autorización”.
- **Reportes y solicitudes de titulares.** El procedimiento no está en los documentos de contexto. La página propone el mínimo, sin tiempos.
- **Prueba de procedencia y ruta `/fuentes`.** Vienen de `vision.md` y `arquitectura.md`. Hay que comprobarlas en el repositorio y retirar las advertencias cuando se confirmen.
- **“Descargar mis datos” y “Borrar mi cuenta y mis datos”.** Hay que comprobar si existen en el prototipo.
- **Datos de cuenta y de operación del prototipo.** Hay que verificar qué se trata en cada servicio de terceros.
- **Coincidencias dudosas entre fuentes.** Falta el criterio. La revisión propone mantenerlas separadas.
- **Casos con indicadores de reserva.** Falta definir qué ve el usuario mientras se revisan.
- **Ley 1581 de 2012.** Va marcada “por verificar”; la marca se retira al cotejarla con el texto oficial.

## Revisión aplicada

Sección interna: retirar antes de publicar, junto con las notas para el equipo.

Contrasté las 26 observaciones de `transparencia_rev.out.md` con `vision.md`, `matriz.md`, `arquitectura.md` y `lenguaje.md`. No comprobé el repositorio ni el prototipo, ni cotejé normas con su texto oficial.

Acepté una corrección cuando tiene respaldo en esos documentos o corrige una contradicción dentro de la propia página. No apliqué dos tipos de cambio:

- los que exigían afirmar algo que ningún documento respalda;
- los que cambiaban un texto fijo de `lenguaje.md` sin cambiar antes la guía.

### Aceptado

| N.º | Qué se hizo | Por qué es fundada |
|---|---|---|
| 1 | Apertura reescrita: Atalaya “propone reunir” lo que puede obtener y remite a la tabla de fuentes. | La misma página dice que SGDE y la consulta de SIUGJ no se consultan y que SAMAI solo ubica el proceso. `arquitectura.md` 3.5 retira la promesa de “un solo lugar”. |
| 2 | Nueva marca “Regla de diseño”. En la tabla de fuentes el diseño tiene su propia columna y “Hecho” quedó para lo comprobado. Las reglas de consulta, el tratamiento del correo, las credenciales, las etiquetas y el uso de modelos de lenguaje llevan esa marca. | `arquitectura.md` ya separa hecho y decisión. Una regla escrita no prueba que el prototipo la cumpla. Se mantiene la distinción de hechos, supuestos y recomendaciones. |
| 3 (en parte) | “Descargar mis datos” y “Borrar mi cuenta y mis datos” quedan como previstas en el diseño del piloto. La tabla de datos advierte que describe el diseño y la bitácora de equipos va como “previsto”. | `arquitectura.md` 6.3 ubica exportación y borrado en el piloto. |
| 4 (en parte) | La prueba de procedencia pasa a exigencia del diseño no comprobada. De `/fuentes` se dice que no se comprobó su contenido ni su acceso sin cuenta. | `vision.md` la enuncia como criterio de verificación, no como evidencia. Las notas del borrador reconocían que no se comprobó. |
| 5 (en parte) | “Solo por radicado” pasa a “Solo sus procesos registrados”, con la aclaración sobre Publicaciones Procesales. El registro por NIT o nombre de entidad y la búsqueda por cédula quedan como supuestos declarados. | La regla contradecía la tabla de fuentes de la misma página. `arquitectura.md` 2.2 y `matriz.md` no coinciden sobre esas búsquedas. |
| 6 (en parte) | Se añadió el alcance de “Sin novedades”: datos obtenidos, fecha, historial parcial y copia guardada. | `arquitectura.md` 2.5 y 3.6. |
| 7 | Se añadió el resultado “No consultado hoy”, con su alcance. | `arquitectura.md` 1.3, regla 6. |
| 8 (en parte) | Aclaración bajo la tabla: “Sin información” no prueba que el proceso carezca de actuaciones y no distingue proceso no encontrado. | CPNU no cubre todos los procesos. `arquitectura.md` 2.4 distingue los resultados “no encontrado” y “sin cobertura”. |
| 9 (en parte) | Aclaración bajo la tabla: en SAMAI, una consulta exitosa solo ubica el proceso. | `matriz.md`: SAMAI es conector de solo búsqueda. |
| 10 (en parte) | “Consultado el” conserva un solo significado. El dato guardado por el intermediario lleva una segunda línea. | `lenguaje.md` 2.4 fija el significado de la etiqueta. `arquitectura.md` 2.5 y 3.6 exigen mostrar la hora de obtención del proveedor. |
| 11 (en parte) | Nota en “Estado de cada fuente” y en límites: las etiquetas describen lo que Atalaya logra consultar y una respuesta del intermediario no prueba el estado de la plataforma oficial. | `arquitectura.md` 2.5 distingue el dato guardado del dato recién obtenido. `matriz.md` documenta que el intermediario puede fallar por la fuente. |
| 12 | Las coincidencias en estados se presentan como coincidencias por confirmar, con omisión y coincidencia equivocada como riesgos. | `matriz.md`, estrategia de Publicaciones Procesales. |
| 13 | Se añadió “Cambio en las actuaciones” y se acotó “Modificada”. | `arquitectura.md` 2.5, punto 5. |
| 14 (en parte) | El criterio de coincidencia entre fuentes pasa a supuesto. La actuación agrupada debe conservar la procedencia de cada fuente. | `lenguaje.md` 2.3 exige procedencia en todo dato. `arquitectura.md` 2.5 advierte que la huella de contenido no prueba identidad. |
| 15 | “Ya no aparece” exige historial completo del mismo registro y aclara que no habla de los efectos de la actuación. El registro múltiple va como supuesto. | `arquitectura.md` 2.4 y 2.5, punto 6. |
| 16 | La regla “Solo con autorización” cubre expresamente los datos que llegan por intermediario. | `matriz.md` y `arquitectura.md` (sección 4) dejan sin revisar por escrito las condiciones de Croma. |
| 17 | “El prototipo funciona con datos ficticios” pasa a “los procesos, radicados y actuaciones… son ficticios”. Los datos de cuenta y operación van como supuesto. | `arquitectura.md` 1.2 prevé enviar el informe al buzón de la cuenta, que es un dato real de operación. |
| 18 (en parte) | La contradicción sobre nombres de partes se declara como pendiente en la página pública y en “Lo que falta”. | `matriz.md` y `arquitectura.md` 2.1 y 2.4 dicen cosas distintas. |
| 19 | Se añadió como pendiente la finalidad y el fundamento para datos de terceros. | `arquitectura.md` 3.4: la autorización cubre los datos del usuario, no los de terceros. |
| 20 (en parte) | Se añadió la revisión de casos con indicadores de reserva en cualquier especialidad. | `arquitectura.md` 3.4. |
| 21 | El descarte del correo se limita a Atalaya. Se añadieron el trato de los enlaces con código de acceso y la confirmación de correos dudosos. | `arquitectura.md` 2.3, puntos 3, 4 y 6. |
| 22 | El reporte público excluye enlaces de expediente, direcciones de páginas y capturas. El reporte por correo excluye credenciales, códigos y la dirección de reenvío. | `arquitectura.md` 2.3, puntos 1 y 4. |
| 23 | “Vale la plataforma oficial” pasa a “guíese por el original”. La discrepancia entre fuentes oficiales remite a revisar ambas y consultar al despacho. | AL-09. `matriz.md` deja pendiente si la CPNU es solo informativa. |
| 24 | Sin cambios en el cuerpo. La contradicción quedó en las notas, con el conflicto del dominio. | El borrador ya distinguía propuesta al reto de servicio en operación. |
| 25 (en parte) | La nota sobre SAMAI cita ahora `lenguaje.md` 3.4 y 3.6. Se precisó qué marcadores se completan. | Ambas secciones describen SAMAI con actuaciones. |
| 26 | Sin cambios. Se conserva la Ley 1581 de 2012 con la marca “por verificar” y no se añadieron otras citas normativas. | La observación confirma lo que el borrador ya cumplía. |

### Rechazado o no aplicado

| N.º | Qué no se aplicó | Por qué |
|---|---|---|
| 3 | Marcar como “previstas” todas las pantallas y etiquetas, incluida la comparación de versiones. | `arquitectura.md` 6.3 documenta bandeja, procedencia y estado de fuentes como parte de la demostración. La página dice que no se comprobaron, que es lo que se sabe. |
| 4 | Presentar `/fuentes` como “prevista”. | Por la misma razón: está documentada en la demostración. Lo no comprobado es su contenido y su acceso público. |
| 6, 8, 9 | Reemplazar AL-06 y las explicaciones fijas de “Con información” y “Sin información”. | `lenguaje.md` 3.1 y 3.6 los declaran textos fijos que se cambian primero en la guía. Se mantuvieron literales, con la aclaración al lado, y el cambio quedó anotado. |
| 9 | Aplicar “Con información” al SGDE. | Atalaya no consulta SGDE, así que no produce resultados de consulta para esa fuente. |
| 10 | Crear las etiquetas “Consulta de Atalaya”, “Dato obtenido de la fuente por el proveedor” y “Fecha de obtención no informada”. | Ningún documento las define. Usé el texto que ya trae `arquitectura.md` 3.6. El aviso para la fecha no informada quedó como texto por definir. |
| 11 | Afirmar que `/fuentes` distingue intermediario y fuente oficial. | El diseño documentado no lo prevé. Quedó como pendiente. |
| 14 | Afirmar que las coincidencias dudosas permanecen separadas. | Ningún documento define ese comportamiento. Quedó como propuesta en las notas. |
| 18 | Documentar qué campos se muestran y cuáles se guardan. | Es una decisión del equipo que la edición del texto no puede tomar. |
| 20 | Explicar qué ocurre mientras se revisa un caso. | No está definido en ningún documento. La página lo dice así. |
| 25 | Calificar de errónea la referencia a `lenguaje.md` 3.6. | La sección 3.6 sí describe SAMAI con actuaciones. La referencia estaba incompleta, no equivocada. |
| 25 | Retirar las notas internas en esta entrega. | El encargo pide añadir esta sección al final. Ambas secciones internas van marcadas para retiro antes de publicar. |
