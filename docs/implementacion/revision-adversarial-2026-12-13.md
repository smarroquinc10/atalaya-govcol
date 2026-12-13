# Revisión adversarial del 13 de diciembre de 2026

Versión correctiva del prototipo, basada en los 32 hallazgos consolidados de la revisión entregada por el operador. No se hicieron commits, push, despliegues ni cambios en bases remotas. La metodología y los materiales históricos permanecen como referencia de sus versiones anteriores.

## Alcance y límites del almacenamiento

**En este prototipo, los datos de las cuentas viven en el navegador.** La pantalla de Entidad muestra esta condición expresamente. Separar claves evita mezclar cuentas desde la aplicación; no constituye autorización de servidor ni protege frente a una persona que controle el navegador y sus herramientas de desarrollo.

- Las entidades usan `atalaya.entidades.v2.<recorrido|cuentas>.<cuenta>.<entidad>`, con índice propio por cuenta. El administrador conserva el equipo y cada abogado recibe únicamente su dependencia y sus asignaciones. Las actualizaciones del abogado se escriben en su proyección; el administrador las incorpora al leer. Un despacho no lee ni reescribe estas proyecciones.
- Las carteras personales distinguen `.demo.<cuenta>` de `.cuenta.<cuenta>`. Fechas, términos y enlaces privados usan un espacio `.demo.cuenta` separado del de las cuentas reales.
- Una asignación lleva su entidad de procedencia. La unión para guardar usa procedencia y radicado. Si hay una copia personal del mismo radicado, se muestra esa copia en la cartera personal, sin eliminar la asignación ni enviarle sus notas y revisiones. El tablero de Entidad conserva la versión asignada.
- No se distribuye automáticamente el antiguo almacén global `atalaya.demo.entidades.v1` entre cuentas: carece de una atribución confiable. Se conserva sin leerlo ni sobrescribirlo. También se conservan las antiguas claves privadas sin ámbito de demostración; no se adjudican automáticamente a una cuenta distinta. El recorrido nuevo se prepara una vez y solo su reinicio explícito restaura la semilla.
- La presentación usa expedientes ficticios en memoria y rutas `/presentacion/*`. No escribe en las carteras de trabajo.

La autorización efectiva de cuentas privadas, la sincronización entre dispositivos y el almacenamiento central requieren habilitar el servicio correspondiente. Esta entrega implementa la alternativa local expresamente solicitada.

## Estado de los 32 hallazgos

| N.º | Nivel | Hallazgo | Estado y resolución |
|---|---|---|---|
| 1 | Alto | Aislamiento entre cuentas y dependencias | **Corregido**, dentro del alcance local solicitado. Almacenes separados por identificador de cuenta, entidad y modo; proyecciones acotadas al abogado; carteras y fechas del recorrido separadas. Aviso visible en Entidad y explicación anterior. No se presenta como seguridad de servidor. |
| 2 | Alto | Huecos en la migración | **Corregido** mediante la nueva migración `202612130006_entidades_seguras.sql`, sin aplicar. Convierte la referencia a radicado de 23 dígitos, permite membresías por usuario y dependencia, comprueba abogado, entidad y dependencia, deniega procesos reservados y retira la ejecución pública de `es_abogado`. Las consultas auxiliares autorizadas se acotan al administrador o a la asignación propia. |
| 3 | Alto | Pérdida de cartera personal y reescritura global | **Corregido**. Procedencias distintas al unir y persistir, notas personales conservadas y escritura limitada a la asignación de su entidad. JSON de entidad dañado devuelve la cartera personal con aviso no bloqueante. Retirar una copia personal tampoco copia las asignaciones a su almacén. |
| 4 | Alto | Carga guardada en otra cuenta | **Corregido**. Cada operación captura identidad y clave antes de esperar. Se verifica la identidad al recibir y antes de escribir; el cambio de sesión y el desmontaje cancelan la operación. Se aplicó también a la actualización del tablero profesional. |
| 5 | Alto | Verificación SIRNA y promesas sin respaldo | **Corregido**. El resultado dice «Resultado simulado, sin verificación». Se retiraron las garantías de vigilancia matutina, cumplimiento de plazos y solicitudes verificadas. La integración se identifica como futura. La portada enlaza la presentación separada. |
| 6 | Alto | Presentación mezclada con procesos reales | **Corregido**. Bandeja y despacho reales usan secciones propias. La presentación emplea una serie ficticia estable, fases por identificador, fichas bajo su propio espacio y contadores derivados de los ejemplos. Se quitó la huella literal. Los textos judiciales ilustrativos se atribuyen al guion, sin asociarlos a un radicado real. La URL antigua redirige a la presentación. Se conservan 17 escenas y 89 segundos. |
| 7 | Medio | Cupo visible, reserva y durabilidad | **Pendiente**, solo la durabilidad central entre instancias. La discrepancia descrita no aplica al código recibido: lectura y reserva ya comparten el mapa en producción sin base y SQLite cuando se configura una base. Las pruebas comprueban ambos contadores y el cambio de día en Bogotá. Se añadieron registros de error sin secretos. `ATALAYA_CUPO_DB` no está definida en el proceso local; no se inspeccionó la configuración remota ni archivos de entorno. Garantizar un cupo global durable y distinguir usuarios de una misma red requiere almacenamiento compartido y sesión de servidor configurados; no se simula esa garantía con disco efímero. |
| 8 | Medio | Selector público de perfiles de ejemplo | **Corregido** en la modalidad pública de demostración. Rótulo visible y almacenes separados. Se confirma antes de abandonar una cuenta real; los cambios entre perfiles del recorrido siguen siendo directos para conservar la experiencia del revisor y el contrato de `qa_rama.py`. |
| 9 | Medio | Navegar deshace cambios del recorrido | **Corregido**. Marcador de siembra por versión, sin efecto dependiente de la ruta y sin reconstrucción de equipos o redistribución al ingresar. Borrados y redistribuciones permanecen hasta reiniciar. |
| 10 | Medio | Reinicio deja colas y cierra otras sesiones | **Corregido**. Elimina `.cola`, carteras y datos del recorrido, incluidas proyecciones de miembros añadidos a la entidad de ejemplo. Conserva otras cuentas y solo cierra una sesión de ejemplo conocida. Botón oculto para ciudadano y cuenta real, con confirmación explícita. |
| 11 | Medio | Regreso de ficha incompatible con el perfil | **Corregido**. Regresa a Consulta, Bandeja, Despacho o Procesos de Entidad según la cuenta activa; sin cuenta regresa a Consulta. |
| 12 | Medio | Entidad real ofrecida sin soporte | **Corregido**. El catálogo del registro contiene únicamente una entidad de ejemplo; el registro local mantiene su restricción de correos de ejemplo. El tablero identifica la limitación y no habilita Entidad para cuentas reales. Al asignar, normaliza el correo y reutiliza cuentas existentes, incluidas las predefinidas; la falta de organización tiene mensaje específico. |
| 13 | Medio | Entidad vacía y `main` anidado | **Corregido**. Aviso de acceso con regreso al inicio correspondiente; el tablero es una sección y deja el único `main` al layout. |
| 14 | Medio | Permisos diferentes entre Python y TypeScript | **Corregido**. Ambos exigen confirmación explícita de la organización, validan entidad junto a dependencia y evalúan vigencia con el día de Bogotá. Entidad llama la regla compartida. La migración correctiva aplica controles en base de datos y actualiza la vigencia de membresías a Bogotá. La migración permanece sin aplicar, conforme al alcance. |
| 15 | Medio | Fallos transitorios sin reintento | **Corregido**. Desconexiones, tiempos agotados, respuestas 408, 429 y errores del servidor quedan pendientes. Se conservan los éxitos y los errores definitivos no se reintentan automáticamente. |
| 16 | Medio | Una fila o un 429 afectan toda la tanda | **Corregido**. Una copia reciente no reutilizable se omite individualmente. El primer 429 aborta las peticiones del cliente en curso y detiene nuevas filas; no puede deshacer solicitudes que la fuente ya recibió. Se distingue cupo agotado de siguiente tanda. |
| 17 | Medio | Pérdida de resultados al faltar la cola | **Corregido**. La transición conserva resultados. La fusión por radicado mantiene éxitos frente a estados pendientes y guarda en cartera solo filas con resultado nuevo; excluye reservas de la persistencia. |
| 18 | Medio | Almacenamiento bloqueado impide importar | **Corregido**. Filas y resultados se actualizan en memoria antes de persistir. El fallo de almacenamiento se informa aparte y conserva la exportación. La captura de identidad también tolera almacenamiento bloqueado para permitir este trabajo en memoria. |
| 19 | Medio | Nueva consulta puede reutilizar una captura | **Corregido** mediante información explícita junto al control: una captura completa de la sesión puede reutilizarse durante cinco minutos con su fecha original. No se promete una captura nueva por borrar resultados locales. |
| 20 | Medio | Preparar espera una consulta en curso | **Corregido**. Recuperación no bloqueante de capturas ya completadas; una petición en vuelo no demora la comprobación de cupo. |
| 21 | Medio | Caché compartida por IP | **Corregido**. La clave usa un identificador aleatorio de la sesión de carga; sin identificador no se reutiliza caché. Dos sesiones en la misma IP no reciben los cuerpos ajenos. Se vuelve a comprobar que una respuesta en vuelo sea reutilizable antes de entregarla a otro llamador. El cupo por IP es independiente de esta clave. |
| 22 | Medio | Fórmulas en exportación e instrucción CSV | **Corregido**. Los valores ya se neutralizaban en el creador de libros común a CSV y Excel; se amplió a encabezados importados. La prueba verifica el CSV resultante. Ambas pantallas indican importar la columna radicado como Texto en Excel. |
| 23 | Medio | Estilos de presentación en despacho real | **Corregido**. `/despacho` no usa `video-ui` ni componentes del video; conserva los estilos institucionales y los enlaces de la herramienta real. |
| 24 | Medio | Ancla SIRNA y denominación del despacho | **Corregido**. `RevisionSirna` está en `/despacho#sirna` y salió del tablero compartido. La bienvenida y la página por código hablan de despacho; Ayuda describe Entidad por separado. Se mantienen las etiquetas del selector que verifica el recorrido. |
| 25 | Medio | Semana de ocho días y fechas inconsistentes | **Corregido**. Semana calendario de lunes a domingo en Colombia, siete días, con nombres de día mediante el formateador común. Los eventos se agrupan por fecha en Bogotá y las actuaciones del video usan el mismo formateador. |
| 26 | Medio | Explicación que no corresponde al texto | **Corregido**. La línea de tiempo solo muestra la ayuda cuando existe anotación y esta confirma un tipo reconocido. Conserva siempre el texto literal y los documentos. |
| 27 | Bajo | Cabecera tapa la actuación enlazada | **Corregido**. Margen de desplazamiento en actuaciones y anclas de documentos y SIRNA para dejar espacio a la cabecera y barras. |
| 28 | Bajo | Mostrar todos conserva filtros | **Corregido**. El control aparece también cuando hay filtros de bandeja y restablece todos junto con búsqueda, plazo y paginación. |
| 29 | Bajo | Lectura del catálogo y radicado precargado | **Corregido**. Lector común que admite exportación directa o `default` y devuelve lista vacía cuando falta. Estado inicial opcional y actualización deshabilitada si no hay casos. El campo público de consulta inicia vacío; la tarjeta de copia del catálogo permanece identificada con su procedencia. |
| 30 | Bajo | Documentos poco visibles en la ficha | **Corregido**. Cabecera con número de actuaciones con anexos y acceso a documentos. La línea de tiempo permite filtrar esas actuaciones. |
| 31 | Bajo | Huella y enlace sin validar | **Corregido**. Solo huellas hexadecimales SHA-256 de 64 caracteres generan enlace, codificado con `encodeURIComponent`. La ficha ficticia ya no incorpora el enlace de un proceso real; los enlaces de fuente reales mantienen `urlSegura`. |
| 32 | Bajo | Capacidades de cola sin identificación | **Corregido**. Exige el mismo identificador de carga que el resto de la cola; sin él responde 401 sin abrir la base. El cliente lo envía también al consultar capacidades. Es la sesión por token del prototipo, no una autenticación de cuenta en servidor. |

## Migración preparada, no aplicada

Se conservó `202612120005_entidades.sql` como versión anterior y se añadió `202612130006_entidades_seguras.sql`. **No debe aplicarse 005 sola**: la unidad de revisión es la cadena completa hasta 006.

La reserva de origen queda cerrada por defecto (`reservado_fuente = true`). El servicio confiable debe confirmar que un proceso es público antes de asignarlo. Los clientes no reciben permiso para modificar esa condición. La prueba con PostgreSQL embebido ejecuta las políticas con distintos usuarios, intenta cambios de propietario, rechaza miembros ajenos y procesos reservados, comprueba membresías múltiples y deniega la llamada directa a `es_abogado`.

## Bitácora y verificación

1. Lectura de revisión, instrucciones del proyecto, skill `ub-mode` y guía local de rutas de Next. No se abrieron las rutas excluidas ni archivos de entorno.
2. Reproducción previa de resembra, cruce de cuentas, pérdida de notas, caché bloqueante y desconexión sin reintento: las cinco pruebas fallaron por el comportamiento descrito.
3. Separación de almacenes y procedencias. Pruebas adicionales reprodujeron el cruce por correo compartido, la copia de asignaciones al retirar y la colisión de fechas entre modos; se corrigieron sus causas.
4. Protección de operaciones asíncronas, conservación de progreso y aislamiento de caché. Pruebas de respuestas tardías, cancelación, datos dañados y fusión de resultados.
5. Preparación de la migración correctiva y ejecución de políticas en PostgreSQL embebido, sin conexión a Supabase.
6. Separación de presentación, corrección de textos y controles. Conservación de cuatro perfiles, catálogo público del recorrido, importación con y sin encabezado y secuencia de 17 escenas/89 segundos. `scripts/qa_rama.py` no se modificó.
7. Reproducción de fórmula en encabezado CSV antes de corregirla. Verificación de fechas de Colombia, catálogo vacío, rutas de navegación y regreso de ficha.
8. Ejecución de las suites solicitadas. Las pruebas antiguas que exigían resembra, mezcla con casos reales o permisos implícitos se actualizaron al comportamiento solicitado; no se eliminaron pruebas para ocultar fallos.

Resultados finales:

- `pnpm lint`: salida 0. El lanzador de pnpm advierte que usa Node 20.11.1; la ejecución directa de las pruebas usa Node 24.16.0.
- `pnpm exec tsc --noEmit`: salida 0.
- `node --test --test-isolation=none tests/*.test.mjs`: **191 pruebas aprobadas**, sin omitidas, canceladas ni fallidas.
- `uv run pytest -p pytest_permisos_windows -p no:cacheprovider --basetemp=<temporal externo>`: **164 pruebas aprobadas**. `UV_CACHE_DIR` y el adaptador de permisos quedaron bajo la carpeta ignorada `tmp/`; `PYTHONPATH` permite cargar ese adaptador temporal.
- `git diff --check`: salida 0.

Balance: **31 hallazgos corregidos y uno pendiente parcialmente por infraestructura** (7). Los seis altos están corregidos dentro del alcance del prototipo solicitado.

En Windows, `uv run pytest` encontró una restricción de ACL al crear temporales con modo 0700. Se reprodujo con dos directorios de prueba. La ejecución satisfactoria usa un adaptador temporal bajo `tmp/`, limitado al directorio de pruebas, que deja heredar permisos al crear esas carpetas. Los temporales de la ejecución final están fuera del repositorio, bajo `%TEMP%/atalaya-revision-<identificador>`, y se deshabilita la caché de pytest. No cambia las pruebas, sus aserciones ni los permisos del repositorio.

No se ejecutó el recorrido remoto completo de `qa_rama.py`: requiere un servidor con consultas en vivo. Se verifican su prueba de respuestas, el renderizado de las rutas por perfil y las pruebas de aceptación locales. No se leyó la configuración del despliegue ni se consumieron consultas oficiales para esta revisión.
