# Atalaya GovCol: especificación del producto

Este documento fija qué debe hacer Atalaya y cómo se comprueba que lo hace. Está escrito para que cada requisito tenga un criterio de aceptación verificable (sección 8). Parte de lo documentado en [docs/producto.md](docs/producto.md), [docs/arquitectura.md](docs/arquitectura.md), [docs/fuentes/matriz.md](docs/fuentes/matriz.md) y [docs/roles/](docs/roles/README.md). Donde esos documentos no coinciden, la sección 9 lo registra como decisión abierta.

**Estado.** El proyecto es un prototipo con datos ficticios, presentado como propuesta independiente al reto de la Rama Judicial (GovTech Hackathon 2026). Entidad responsable: [ENTIDAD RESPONSABLE]. El estado de implementación de cada componente está en el [README](README.md#estado-actual); esta especificación describe el comportamiento esperado.

**Convenciones.** “Debe” indica requisito obligatorio. **[D]** es una decisión del equipo; **[S]** es un supuesto pendiente de verificar. Los marcadores V, R y P de la matriz de fuentes significan verificado, reportado sin respaldo y pendiente.

## 1. Qué es

Atalaya GovCol es un punto de consulta que reúne, para cada usuario, lo que pasó en sus procesos judiciales y remite al expediente en la plataforma oficial. El usuario registra sus radicados una vez; Atalaya consulta las fuentes y muestra qué cambió desde su última visita, con la procedencia de cada dato.

## 2. Alcance y fuera de alcance

### 2.1 Dentro de alcance

| N.º | Capacidad |
|---|---|
| A1 | Registro de radicados (pegar, o subir Excel o CSV) con validación estructural y confirmación contra la fuente |
| A2 | Consulta de fuentes solo para radicados registrados por usuarios |
| A3 | Detección de novedades por comparación con la última consulta exitosa |
| A4 | Presentación con procedencia: fuente, fecha de consulta y enlace al original |
| A5 | Estado público de cada fuente, incluidas las fallas |
| A6 | Agenda con fechas publicadas y cálculo de términos a partir de datos confirmados por el usuario |
| A7 | Resumen por correo con las novedades y las fuentes que fallaron |
| A8 | API REST y servidor MCP para integrar sistemas propios de firmas y entidades |
| A9 | Enlace al expediente en la plataforma oficial donde reposa |

### 2.2 Fuera de alcance

| N.º | Exclusión | Razón |
|---|---|---|
| X1 | Notificar o sustituir la notificación del despacho | El aviso es informativo |
| X2 | Garantizar vencimientos sin confirmar los datos del expediente | El cálculo de apoyo se mantiene; exige confirmar la notificación, la norma y las suspensiones |
| X3 | Radicar memoriales o actuar en los procesos | Es una herramienta de lectura |
| X4 | Reemplazar SGDE, SAMAI, CPNU, Publicaciones Procesales o SIUGJ | Son las plataformas oficiales |
| X5 | Búsqueda por nombre de persona, perfiles de personas o cualquier indexación por persona | Protección de datos personales |
| X6 | Copiar o almacenar el expediente o sus documentos | El acceso es por enlace a la plataforma oficial |
| X7 | Evadir captchas u otros controles de acceso; usar credenciales o cookies ajenas; rotar identidad o IP | Frontera de cortesía con las fuentes |
| X8 | Guardar credenciales de plataformas oficiales | Regla común de conectores |
| X9 | Resúmenes o clasificaciones generados por modelos de lenguaje en la primera versión | Un resumen equivocado destruye la confianza [D] |
| X10 | Reemplazar las plataformas oficiales o la notificación del despacho | Atalaya remite siempre a la fuente oficial |

### 2.3 Alcance del piloto

Según [docs/roles/priorizacion.md](docs/roles/priorizacion.md) y [docs/arquitectura.md](docs/arquitectura.md):

- La Fase 1a opera solo en despachos y fuentes con consulta verificable.
- Quedan fuera del piloto inicial lo penal, los procesos con reserva, los procesos con menores de edad y la integración masiva; la interfaz debe decirlo.
- Se ponen en revisión los casos con indicadores de reserva en cualquier especialidad.
- La Fase 1b se activa cuando la Fase 1a demuestre cobertura confiable y exista acuerdo de tratamiento.

## 3. Actores

Resumen de [docs/roles](docs/roles/README.md): 45 roles en seis segmentos. Atalaya sirve a cuatro perfiles generales: abogados litigantes y firmas, entidades públicas, ciudadanos en causa propia y demás intervinientes.

| Actor | Rol | Fase |
|---|---|---|
| Abogado litigante independiente | R1 | 1a |
| Abogado dependiente | R2 | 1a |
| Firma mediana | R8 | 1a |
| Consultorio jurídico (cohorte asistida) | R25 | 1a |
| Ciudadano en causa propia | R26, vía consultorio | 1a |
| Oficina jurídica pública; recepción y cumplimiento | R17, R18 | 1b |
| Veedurías y academia; fuentes y operador | R37, R38 | Base desde el primer día |
| Personas con discapacidad (accesibilidad) | R32 | Base desde el primer día |
| Penalistas, defensores públicos, comisarías y defensores de familia, víctimas, SRPA, privados de la libertad, medidas de protección, notarías y registro | R6, R23, R40, R28 a R30, R36, R45 | Fuera del piloto |
| Resto de roles | Ver `docs/roles/fichas.md` | Segunda ola |

Además, existen actores internos del proyecto: el operador del servicio, responsable del tratamiento y de la relación con las fuentes (R38, por definir; ver sección 9), y el equipo de ingeniería y de diseño, que mantiene el repositorio.

## 4. Fuentes y modo de acceso

Hay seis lugares donde hoy se reparte la información, más un intermediario comercial. “Viable” significa técnicamente posible, no autorizado: en ninguna fuente se han leído los términos de uso, y la ausencia de captcha, de inicio de sesión o de prohibición en `robots.txt` no equivale a autorización (art. 269A del Código Penal). El detalle está en [docs/fuentes/matriz.md](docs/fuentes/matriz.md).

| Fuente | Qué aporta | Modo de acceso previsto | Restricciones del producto |
|---|---|---|---|
| Correo electrónico | Avisos, citaciones y enlaces de los despachos | Reenvío a una dirección propia del usuario en Atalaya, con autorización expresa y revocable (hoy simulado). Sin reconocimiento técnico: todo es supuesto [S] | Se guardan solo los campos extraídos; cuerpo y adjuntos se descartan; el servidor nunca abre las URL recibidas |
| SGDE | Expediente electrónico, sin tiempo real | Sin conector. Enlace al expediente y registro de los enlaces que lleguen por correo | Atalaya no copia documentos |
| SAMAI | Actuaciones y expediente de lo contencioso administrativo; acceso pedido uno por uno | Solo búsqueda por radicado y corporación; sin acceso a actuaciones por ahora | Tráfico real solo tras autorización; el expediente se abre en SAMAI |
| CPNU | Actuaciones por radicado; no cubre todos los procesos | Consulta pública por radicado, sin autenticación | No guardar `sujetosProcesales` ni `anotacion`; es señal informativa, no notificación |
| Publicaciones Procesales | Estados y autos, uno a uno | HTML por despacho y rango de fechas, y PDF por enlace; no hay búsqueda por radicado | Coincidencias como candidatas con confirmación humana; no conservar los PDF ni su texto |
| SIUGJ | Gestión de procesos de la especialidad laboral; publicaciones | Consulta de procesos: manual, por el captcha. Publicaciones: conector tardío, solo con despachos migrados en el portafolio | Sin conector para la consulta de procesos; aviso a nivel de despacho |
| Croma (intermediario) | Procesos y hasta 40 actuaciones de la Rama Judicial, según su documentación | API comercial con clave; el repositorio incluye `src/atalaya/conectores/croma.py` | Papel en el piloto pendiente de decisión (sección 9). Debe nombrarse como intermediario en la procedencia. Cupo de créditos limitado, por confirmar por escrito |

**Regla de activación.** La construcción con fixtures sintéticos puede avanzar en todos los conectores. Un conector solo se activa con tráfico real después de documentar las condiciones aplicables y el fundamento de ese uso; mientras tanto, permanece apagado.

**Orden de construcción recomendado:** base común, CPNU, correo (reconocimiento en paralelo desde el primer día), SAMAI solo búsqueda, Publicaciones Procesales y, si hay despachos migrados, publicaciones del SIUGJ.

## 5. Modelo de novedades

### 5.1 Entidades mínimas

Definidas en [docs/arquitectura.md](docs/arquitectura.md), sección 2.4. Los datos obtenidos de la fuente se separan de los aportes privados del usuario u organización, que nunca se comparten.

| Entidad | Contenido esencial | Tipo |
|---|---|---|
| Proceso | Radicado único de 23 dígitos, estado de cobertura | Fuente |
| Registro de fuente | Sistema, identificador en la fuente, despacho, clase; un radicado puede tener varios registros [S] | Fuente |
| Observación | Hora de solicitud, hora de obtención del proveedor, si vino de caché, resultado, huella de la instantánea, versión del normalizador | Fuente |
| Actuación | Identificador de la fuente (si es estable), huella de contenido, fecha de la actuación, texto original, primera observación | Fuente |
| Seguimiento | Usuario u organización, proceso, alias, línea base | Privado |
| Novedad | Seguimiento, tipo, estado antes y después, observación que la originó | Privado por seguimiento |

### 5.2 Línea base

1. La primera consulta exitosa de un proceso fija la línea base y no genera novedades.
2. Antes de dar el proceso por cargado, el usuario ve las últimas actuaciones disponibles con sus fechas (revisión inicial obligatoria).
3. Cada seguimiento tiene su propia línea base: un usuario solo ve lo nuevo desde que empezó a vigilar el proceso.

### 5.3 Huellas de identidad y de versión

| Huella | Qué responde | Límite |
|---|---|---|
| Identidad de la actuación | ¿Es la misma actuación? Se usa el identificador de la fuente si se comprueba que es estable | Si no es estable, no se afirma identidad |
| Versión de la actuación (huella de contenido) | ¿Cambió su contenido? | Sirve para detectar cambios, no para afirmar identidad |
| Versión de la consulta (huella de la instantánea) | ¿Es igual a la consulta anterior? Si lo es, el resultado es “sin cambios” sin comparar una por una | No cubre la ventana limitada de actuaciones |
| Versión del normalizador | ¿Con qué reglas se normalizó? | Permite reproducir comparaciones |

### 5.4 Estados por proceso

Los estados se muestran con texto e ícono, nunca solo con color, y no se mezclan. Los resultados internos son los de la tabla `observaciones` de [docs/arquitectura.md](docs/arquitectura.md).

| Estado visible | Resultado interno | Texto base |
|---|---|---|
| Con novedades | `ok_con_cambios` | Novedades agrupadas por proceso |
| No detectamos cambios | `ok_sin_cambios` | “No detectamos cambios en los datos obtenidos. Obtenido el {fecha}, {hora}”. |
| No pudimos consultar | `fallo_fuente` | “No pudimos consultar este proceso hoy. Esto no significa que no haya novedades. Último dato confirmado: {fecha}”. |
| Fuera de cobertura | `sin_cobertura`, `no_encontrado` | “Este proceso no aparece en la fuente que consultamos. Puede estar en otro sistema, como SAMAI”. |
| No consultado hoy | `sin_cupo` | Cupo agotado; nunca se muestra como “sin cambios” |
| Historial parcial | `parcial` | “Mostramos las actuaciones que entrega la fuente. Para el historial completo, abra el expediente oficial”. |
| Aún sin comparar | Una sola observación | “Todavía no hemos comparado dos consultas de este proceso”. |

### 5.5 Tipos de novedad

- **Nueva:** una actuación que no estaba en la última consulta exitosa.
- **Modificada:** una actuación identificada cuyo contenido cambió.
- **Cambio en las actuaciones:** si un emparejamiento es ambiguo (por ejemplo, dos actuaciones con igual fecha y nombre), se muestra el antes y el después sin afirmar cuál corrigió a cuál.
- **Ya no aparece:** solo se declara con evidencia de continuidad; una ventana limitada de actuaciones no permite afirmar retiros.
- **Para revisar:** marca sobre tipos de actuación que suelen exigir una acción (autos, sentencias, traslados), sin contar términos.

### 5.6 Reglas de comparación

1. Se compara cada consulta exitosa con la última consulta exitosa de esa fuente y ese proceso.
2. Una consulta fallida nunca produce “sin novedades”.
3. Se comparan conjuntos, no posiciones ni fechas: los despachos a veces registran actuaciones con fecha anterior.
4. Tres fechas que no se mezclan: la de la actuación (fecha de calendario), la de la consulta y la de la detección. Si el dato viene de caché, se muestra la hora de obtención del proveedor.
5. La misma actuación en dos fuentes es una sola entrada con ambas fuentes; si las fuentes difieren, se muestran las dos versiones y se marca la diferencia. Atalaya no decide cuál es la correcta.
6. Cada resultado de un lote se valida por separado: una respuesta HTTP exitosa puede contener fallos individuales.
7. El procesamiento es idempotente: procesar dos veces la misma respuesta no duplica observaciones ni novedades.

## 6. Requisitos no funcionales

### 6.1 Accesibilidad

- Objetivo: WCAG 2.2 AA. Hasta contar con auditoría completa e informe publicado, se presenta como objetivo y no como conformidad.
- Celular primero.
- Estado con texto e ícono, no solo con color.
- Lenguaje claro y sin jerga: el usuario no ve “API”, “sincronizar”, “créditos” ni “instantánea”. La guía está en [docs/diseno/lenguaje.md](docs/diseno/lenguaje.md).

### 6.2 Cortesía con las fuentes

| Regla | Detalle |
|---|---|
| Identificación veraz | Cada petición lleva un User-Agent con el contacto del proyecto |
| Concurrencia | Una petición a la vez por fuente, con límite agregado diario por fuente |
| Respeto de señales | Se respeta `Retry-After`; suspensión automática ante 401, 403, 429, captcha nuevo o cambio de acceso |
| Alcance | Solo radicados registrados, con frecuencia conservadora y configurable; solo días hábiles, en la madrugada (piloto) |
| Prohibido | Rotar identidad o IP, usar cookies o credenciales ajenas, suprimir validaciones de cliente, llamar funciones internas distintas de las revisadas |
| Captcha | El conector se detiene y lo reporta |
| Pausa | Una pausa entre peticiones no es autorización |
| Cupo | Frecuencia explícita por proceso, visible para el usuario; el cupo agotado se informa como “No consultado hoy” |

### 6.3 Privacidad y protección de datos

Ley 1581 de 2012. Estos requisitos orientan el diseño; un abogado de protección de datos debe validarlos antes del piloto ([docs/legal/](docs/legal/politica-tratamiento.md)).

- **Espejo de datos públicos.** Se muestran las partes, las anotaciones completas y los documentos tal como los publica la fuente, para todos los perfiles. Solo se excluye lo que la fuente marca como reservado. Los roles regulan las acciones de trabajo y los datos privados; no restringen la consulta pública.
- **Avisos.** Contienen alias y radicado, sin nombres de partes, y el texto fijo “Aviso informativo; no reemplaza la notificación del despacho”.
- **Sin perfiles.** No hay búsqueda por nombre de persona ni indexación por persona. La búsqueda por documento permanece deshabilitada (sección 9).
- **Autorización.** Casilla no premarcada, con versión del texto y fecha; cubre los datos del usuario, no los de terceros.
- **Derechos del titular.** Canal de atención sin necesidad de cuenta, con verificación proporcional de identidad y registro desde el inicio.
- **Aislamiento.** Los aportes privados se separan de los datos de la fuente; ninguna organización puede leer ni escribir los datos privados de otra.
- **Datos de prueba.** Solo ficticios. Ningún radicado, nombre o correo real entra al repositorio; `scripts/verificar_datos_ficticios.py` lo comprueba.
- **Secretos.** Fuera del código; toda llave expuesta se revoca de inmediato.
- **Reserva de la fuente.** Se respeta la marca de reserva publicada por la fuente; no se infiere una restricción general por perfil o especialidad.

### 6.4 Confianza y apariencia

- El aviso “Atalaya no es un canal de notificación judicial ni reemplaza la revisión del expediente” va en el registro, en el pie de cada informe y en cada estado de fallo.
- Pie: “Propuesta para el reto de la Rama Judicial. No reemplaza las plataformas oficiales ni la notificación del despacho”.
- El remitente de los correos es “Atalaya” y el asunto nunca dice “Notificación”.

## 7. Interfaces

### 7.1 Web

Aplicación web adaptable (Next.js, carpeta `web/`). Rutas presentes en el árbol del repositorio:

| Ruta | Función |
|---|---|
| `/` | Portada |
| `/bandeja` | Pantalla principal. Tres grupos: con novedades; no pudimos consultar; sin cambios detectados (plegado). El fallo va segundo, nunca al final |
| `/proceso/[id]` | Ficha del proceso: actuaciones como lista numerada, cada una con su línea de procedencia |
| `/agenda` | Solo fechas publicadas por la fuente, con la leyenda “Atalaya no la calcula” |
| `/fuentes` | Estado por fuente: último intento, último éxito y límite conocido |
| `/registrar` | Carga de radicados: pegar uno por línea, o subir Excel o CSV |
| `/como-funciona` | Explicación del servicio |
| `/api/consulta` | Ruta de servidor para consultas |

La pantalla “Mis autorizaciones y datos” (revocar, exportar, borrar) está prevista en el Hito 3 de [docs/producto.md](docs/producto.md) y no aparece en el árbol actual.

La línea de procedencia de cada actuación sigue este patrón: “Fuente: {sistema}, vía {intermediario, si lo hay} · Obtenido: {fecha y hora} · Ver en la fuente”.

### 7.2 API REST

Componente implementado en `src/atalaya/api/`. Debe cumplir:

- Devolver cada actuación con fuente, fecha de consulta y enlace al original.
- Devolver el estado de cada fuente y de cada proceso con los estados de la sección 5.4.
- Aplicar los mismos controles de aislamiento, minimización y cortesía que la web.
- Documentarse en el repositorio. Los puntos de acceso concretos se documentarán cuando el componente se integre; esta especificación no los fija.

### 7.3 Servidor MCP

Componente implementado en `src/atalaya/mcp/`. Permite a firmas y entidades integrar Atalaya con sus propios sistemas. Debe cumplir:

- Entregar los mismos datos y la misma procedencia que la web y la API.
- No devolver resúmenes ni clasificaciones generados por modelos de lenguaje en la primera versión.
- Respetar los controles de privacidad de la sección 6.3.

### 7.4 Correo

Informe cada día hábil, aun sin novedades, con la fuente, la hora de consulta y la lista de las fuentes que fallaron. El correo no es la única prueba de que la vigilancia funcionó: la salud de la vigilancia también es visible en la aplicación.

## 8. Criterios de aceptación

“Prototipo” indica que se comprueba con datos ficticios; “Piloto” indica que se exige antes de operar con usuarios reales.

### 8.1 Procedencia y estados

| N.º | Criterio | Cómo se verifica | Aplica a |
|---|---|---|---|
| CA-01 | Todo dato de actuación en web, API y MCP incluye fuente, fecha y hora de consulta y enlace al original | Prueba automática que recorre respuestas con datos ficticios y falla si falta alguno de los tres | Prototipo |
| CA-02 | Si la respuesta viene de caché del proveedor, se muestra la hora de obtención del proveedor y no la actual | Prueba con una respuesta de caché simulada | Prototipo |
| CA-03 | Una consulta fallida nunca produce el estado “No detectamos cambios”; muestra “No pudimos consultar” y el último dato confirmado | Prueba con un conector simulado que falla | Prototipo |
| CA-04 | Con el cupo agotado, el proceso se muestra como “No consultado hoy” y no como “sin cambios” | Prueba con cupo en cero | Prototipo |
| CA-05 | Los estados “con novedades”, “sin cambios”, “no pudimos consultar” y “fuera de cobertura” se distinguen por texto e ícono, no solo por color | Revisión visual con la pantalla en escala de grises y lectura con lector de pantalla | Prototipo |
| CA-06 | `/fuentes` muestra, por cada fuente, último intento, último éxito y límite conocido | Revisión de la pantalla con una fuente caída simulada | Prototipo |
| CA-07 | En una consulta por lote, un fallo individual dentro de una respuesta HTTP exitosa se registra como fallo de ese proceso | Prueba con un lote mixto simulado | Prototipo |

### 8.2 Novedades

| N.º | Criterio | Cómo se verifica | Aplica a |
|---|---|---|---|
| CA-08 | La primera consulta exitosa fija la línea base y no genera novedades | Prueba de `src/atalaya/novedades` con una sola observación | Prototipo |
| CA-09 | Al registrar un radicado, el usuario ve las últimas actuaciones con sus fechas antes de dar el proceso por cargado | Recorrido de `/registrar` con datos ficticios | Prototipo |
| CA-10 | Dos consultas con la misma huella de instantánea producen `ok_sin_cambios` y ninguna novedad | Prueba de comparación | Prototipo |
| CA-11 | Una actuación nueva en la segunda consulta produce exactamente una novedad de tipo “nueva” | Prueba de comparación | Prototipo |
| CA-12 | La misma actuación en dos fuentes se muestra una sola vez con ambas fuentes; si difieren, se muestran las dos versiones y la diferencia | Prueba con dos fuentes simuladas | Prototipo |
| CA-13 | Procesar dos veces la misma respuesta no duplica observaciones ni novedades | Prueba que repite el procesamiento | Prototipo |
| CA-14 | Una actuación ausente de una ventana limitada no se declara retirada; se muestra “historial parcial” | Prueba con una respuesta truncada | Prototipo |
| CA-15 | La fecha de la actuación, la de la consulta y la de la detección se guardan y se muestran por separado | Revisión del modelo en `src/atalaya/modelo` y de la ficha de proceso | Prototipo |
| CA-16 | Dos usuarios que siguen el mismo radicado tienen cada uno su línea base y solo ven lo nuevo desde que empezaron a vigilarlo | Prueba con dos seguimientos | Prototipo |
| CA-17 | La marca “para revisar” se asigna por tipo de actuación y no incluye ningún cálculo de plazos | Prueba y revisión del texto mostrado | Prototipo |

### 8.3 Límites y avisos

| N.º | Criterio | Cómo se verifica | Aplica a |
|---|---|---|---|
| CA-18 | La agenda distingue fechas publicadas, fechas registradas y vencimientos calculados; estos últimos muestran la norma, los datos confirmados y los días incluidos y excluidos | Búsqueda en el código y revisión de `/agenda` | Prototipo |
| CA-19 | El aviso de no notificación aparece en el registro, en cada estado de fallo y en el pie de cada informe; el asunto de los correos nunca dice “Notificación” | Revisión de pantallas y de las plantillas de correo | Prototipo |
| CA-20 | Ninguna interfaz permite buscar por nombre de persona | Revisión de las rutas web, de la API y de las herramientas MCP | Prototipo |
| CA-21 | El radicado se acepta con exactamente 23 dígitos después de limpiar guiones, espacios y puntos; un valor en notación científica generado por Excel se explica en lugar de fallar en silencio | Prueba de validación con casos límite | Prototipo |
| CA-22 | El pie de la web dice que Atalaya es una propuesta para el reto de la Rama Judicial y que no reemplaza las plataformas oficiales ni la notificación | Revisión de `web/components/Pie.tsx` y de las pantallas | Prototipo |

### 8.4 Cortesía con las fuentes

| N.º | Criterio | Cómo se verifica | Aplica a |
|---|---|---|---|
| CA-23 | Toda petición saliente lleva un User-Agent con el contacto del proyecto | Prueba del cliente HTTP con un servidor simulado | Prototipo |
| CA-24 | Hay máximo una petición simultánea por fuente; se respeta `Retry-After`; ante 401, 403 o 429 el conector se suspende | Prueba con respuestas simuladas | Prototipo |
| CA-25 | Ante un captcha, el conector se detiene y lo reporta; no intenta resolverlo | Prueba con una respuesta simulada que contiene un captcha | Prototipo |
| CA-26 | Ningún conector hace tráfico real hasta que estén documentadas las condiciones aplicables; la configuración por omisión es “apagado” | Revisión de la configuración y de la documentación de la fuente | Prototipo |
| CA-27 | El código no usa credenciales ni cookies ajenas ni rota identidad o IP | Revisión de código en `src/atalaya/conectores` | Prototipo |
| CA-28 | La búsqueda por documento está deshabilitada por omisión y se bloquea en el servidor, no solo en la interfaz | Prueba contra la ruta de servidor | Prototipo |

### 8.5 Privacidad y seguridad

| N.º | Criterio | Cómo se verifica | Aplica a |
|---|---|---|---|
| CA-29 | Todos los perfiles reciben las partes, anotaciones completas y documentos públicos; las respuestas excluyen los datos que la fuente marca como reservados | Revisión del esquema en `alembic/` y pruebas de persistencia | Prototipo |
| CA-30 | Los avisos contienen alias y radicado, sin nombres de partes, y el texto fijo de aviso informativo | Prueba de la plantilla del aviso | Prototipo |
| CA-31 | El repositorio no contiene datos reales | Ejecución de `scripts/verificar_datos_ficticios.py` sin hallazgos | Prototipo |
| CA-32 | El repositorio no contiene secretos; las claves se leen de variables de entorno | Escaneo del historial y revisión de `web/.env.example` | Prototipo |
| CA-33 | Un usuario de una organización no puede leer ni escribir datos privados de otra | Pruebas con dos organizaciones, usuarios retirados y operaciones de escritura | Piloto |
| CA-34 | La autorización de tratamiento es una casilla no premarcada, con versión y fecha, y existe un canal de atención a titulares sin necesidad de cuenta | Recorrido completo y revisión de los registros | Piloto |
| CA-35 | Atalaya no almacena copia del expediente; el acceso es por enlace a la plataforma oficial | Revisión del esquema y de las rutas de `/proceso/[id]` | Prototipo |

### 8.6 Accesibilidad e interfaces

| N.º | Criterio | Cómo se verifica | Aplica a |
|---|---|---|---|
| CA-36 | Las pantallas clave cumplen WCAG 2.2 AA, con informe de auditoría publicado y sin hallazgos críticos abiertos | Auditoría completa con informe | Piloto |
| CA-37 | La bandeja, la ficha de proceso y el estado de fuentes se usan sin desplazamiento horizontal en pantalla de celular | Revisión manual en pantalla de celular | Prototipo |
| CA-38 | La web, la API y el MCP entregan la misma procedencia para el mismo dato | Prueba comparada de las tres interfaces | Prototipo |
| CA-39 | Se envía un informe cada día hábil, aun sin novedades, con la lista de las fuentes que fallaron | Prueba del planificador con un día hábil sin cambios | Piloto |
| CA-40 | En la primera versión ninguna interfaz entrega texto generado por modelos de lenguaje; si se incorporara después, llevaría el rótulo “resumen, verifique en la fuente” con el texto original al lado | Búsqueda en el código y revisión de pantallas | Prototipo |

## 9. Decisiones abiertas

Puntos donde los documentos del repositorio no coinciden o falta una decisión del operador:

| N.º | Tema | Situación |
|---|---|---|
| D1 | Papel de Croma | La arquitectura y el código lo usan como fuente principal; la matriz de fuentes lo deja como decisión pendiente del operador |
| D2 | Búsqueda por documento | La arquitectura admite el NIT y, en el piloto, la cédula propia del ciudadano en causa propia; la matriz la mantiene deshabilitada. Hasta decidir, permanece apagada |
| D3 | Identidad visual | `docs/vision.md` menciona lineamientos GOV.CO y el prototipo incluye `BarraGovco.tsx`; `docs/arquitectura.md` pide no imitar la estructura visual de portales estatales ni mostrar “GovCol” en la interfaz. Debe definirse con la Rama Judicial y declararse en la interfaz |
| D4 | Trato al usuario | Las pantallas mezclan “tú” y “usted”; para abogados se recomienda “usted” en toda la interfaz |
| D5 | Modelos de lenguaje | `docs/producto.md` los admite como opcionales; `docs/arquitectura.md` los excluye de la primera versión. Esta especificación sigue la segunda |
| D6 | Integración masiva | La visión prevé API y MCP para firmas; la priorización del piloto deja la integración masiva fuera |
| D7 | Responsable del tratamiento | Falta identificar la persona jurídica operadora y asignar roles por operación; entidad: [ENTIDAD RESPONSABLE] |
| D8 | Solicitudes formales | La vía y el destinatario ante la Rama Judicial y el Consejo de Estado los define el equipo jurídico (ver `docs/fuentes/matriz.md`, sección d) |

## 10. Referencias

- [README](README.md) y [índice de documentación](docs/README.md)
- [Visión](docs/vision.md) y [producto](docs/producto.md)
- [Arquitectura](docs/arquitectura.md)
- [Matriz de fuentes](docs/fuentes/matriz.md)
- [Roles y priorización](docs/roles/README.md)
- [Lenguaje y sistema de diseño](docs/diseno/README.md)
- [Documentos legales](docs/legal/politica-tratamiento.md)
