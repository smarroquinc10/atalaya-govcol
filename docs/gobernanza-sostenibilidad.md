# Atalaya: modelo de gobernanza y sostenibilidad

El contexto del reto presenta a Atalaya GovCol como una propuesta oficial para el reto de la Rama Judicial (GovTech Hackathon 2026): una bandeja única para las novedades de procesos que hoy se reparten en seis lugares (correo, SGDE, SAMAI, CPNU, Publicaciones Procesales y Gestor SIUGJ). «Oficial» califica la propuesta dentro del reto, no el servicio: la titularidad y la condición oficial del eventual servicio están pendientes de decisión (sección 8.1). El prototipo está en https://atalayagovcol.tech, con respaldo en https://atalaya-govcol.vercel.app, y usa solo datos ficticios.

Este documento define quién responde por el servicio, con qué acuerdos, cómo se estima lo que cuesta sostenerlo y cómo se le piden cuentas. Se apoya en cuatro documentos de base: `arquitectura.md`, `capacidad-indexacion.md`, `vision.md` y `croma.md`.

**Convención de marcas.** **[H]** hecho documentado en los documentos de base o en el contexto del reto. **[S]** supuesto pendiente de verificar; incluye toda cifra reportada por terceros sin confirmación escrita. **[R]** recomendación de este documento. Salvo marca en contrario, el texto es recomendación: es un modelo propuesto para decisión de [ENTIDAD RESPONSABLE], no un acuerdo vigente. En `capacidad-indexacion.md`, [R] significa otra cosa: dato del reto sin verificar.

**Alcance de [H].** Una marca [H] acredita lo que dicen los documentos de base. No acredita que algo esté implementado ni que funcione: para este documento no se inspeccionaron el código, el sitio, el historial del repositorio ni acuerdos externos. Donde la diferencia pesa en una decisión, el texto dice si se trata de un diseño previsto, de algo implementado o de algo probado.

**Cifras.** Este documento no fija valores, plazos ni porcentajes. Las pocas cifras que cita vienen de los documentos de base, conservan su marca y se citan con las condiciones del cálculo de origen. Lo que falta por fijar está en la sección 8.

---

## 0. En corto

1. **Responde una sola persona jurídica: [ENTIDAD RESPONSABLE].** Antes de tratar un dato real, las cuentas, el dominio, las llaves y los contratos están a su nombre.
2. **Se proponen dos configuraciones para evaluar, institucional o independiente con convenio, y hay que escoger una.** Su viabilidad depende de verificaciones y decisiones pendientes. Hoy los documentos de base apuntan en ambas direcciones (sección 8).
3. **El convenio con la Rama Judicial es la condición que este documento recomienda para la fase de operación.** El modelo de capacidad solo lo sustenta como necesario para la cobertura nacional. Sin convenio, lo que ese modelo considera razonable es vigilar a demanda los procesos que registran los usuarios, con Publicaciones Procesales como señal por despacho.
4. **Croma no entra al piloto con datos reales sin condiciones escritas:** título de acceso, rol en el tratamiento, tarifa y borrado.
5. **El costo se gobierna con una unidad:** costo por proceso único vigilado al mes, con una regla de conteo fija y leído junto con la frecuencia que de verdad se cumplió.
6. **La continuidad consiste en fallar a la vista:** ante cualquier falla el usuario ve «no pudimos consultar», nunca «sin novedades».
7. **Toda dependencia tiene salida escrita y ensayada, y cada consulta y cada acceso privilegiado deben dejar rastro auditable.** Ese rastro es hoy un diseño por implementar y probar (sección 7.1).

---

## 1. Quién opera

### 1.1 Principio

- [ENTIDAD RESPONSABLE] es la titular del servicio. Responde ante usuarios, titulares de datos, la Rama Judicial y las autoridades.
- [H] `arquitectura.md` (3.4 y 4) exige identificar a la persona jurídica operadora antes del piloto y registra «responsable sin definir» como riesgo legal.
- El equipo del reto desarrolla el prototipo. No opera con datos reales a título personal; después del reto actúa como proveedor técnico solo si [ENTIDAD RESPONSABLE] lo decide.
- Las cuentas de Vercel, Supabase, Resend y Croma, el dominio, el repositorio y las llaves quedan a nombre de [ENTIDAD RESPONSABLE], no de personas naturales. Cada función crítica tiene al menos dos personas con acceso.
- [ENTIDAD RESPONSABLE] se identifica en el sitio, con política de datos y canal de atención humano.

### 1.2 Dos configuraciones posibles

| Aspecto | Operación institucional | Operación independiente con convenio |
|---|---|---|
| Quién es [ENTIDAD RESPONSABLE] | La Rama Judicial o la entidad pública que ella designe | Una persona jurídica distinta de la Rama Judicial |
| Cómo se presenta | Como servicio oficial, con los signos y el dominio que la entidad autorice | «Herramienta independiente. No es un servicio de la Rama Judicial», sin escudo ni dominio `.gov.co` ([H] `arquitectura.md` 3.5 y 7) |
| Acceso a los datos | Interno, por decisión de la propia entidad [S] | Convenio de acceso, con ritmo y ventana pactados |
| Proveedores | Contratación pública y políticas tecnológicas de la entidad [S] | Contratos privados con cada encargado |
| Financiación | Presupuesto de la entidad | Tarifa publicada, cooperación o ambas |
| Riesgo principal | Que la pila actual no encaje en las políticas de la entidad [S] | Depender del convenio y del intermediario; que se confunda con un canal oficial |

Se proponen dos configuraciones para evaluar. Su viabilidad depende de las verificaciones y decisiones pendientes: ninguna tiene demostrada su viabilidad jurídica, contractual, técnica ni financiera. La mezcla queda descartada: parecer oficial sin serlo, o ser oficial sin que la entidad responda. La decisión se toma antes del piloto.

Un camino de transición es que el piloto lo opere una [ENTIDAD RESPONSABLE] independiente bajo acuerdo escrito, con cláusula de transferencia si la Rama Judicial decide asumir la operación. [H] `vision.md` declara el código abierto; [S] la licencia del repositorio está por confirmar.

### 1.3 Fases y condiciones de entrada

| Fase | Quién opera | Datos | Condiciones de entrada |
|---|---|---|---|
| Demostración (hoy) | Equipo del reto | Ficticios | Ninguna promesa de servicio |
| Piloto controlado | [ENTIDAD RESPONSABLE] | Reales, de participantes invitados y en paralelo a su revisión habitual; sin penal, familia ni procesos con menores, y con revisión de los casos con indicadores de reserva en cualquier especialidad ([H] `arquitectura.md` 3.4) | Persona jurídica identificada; roles designados; acuerdos de la sección 3 por escrito; concepto jurídico de protección de datos; control de reserva por contenido en marcha; eventos de auditoría de la sección 7.1 implementados y probados; restauración ensayada y ensayo mínimo de salida (sección 6) |
| Operación | [ENTIDAD RESPONSABLE] | Reales | Informe del piloto con costo unitario medido; convenio vigente; financiación aprobada; primera auditoría cerrada; salida de cada proveedor crítico validada por completo (sección 6) |

**Reserva por contenido.** [H] `arquitectura.md` (3.4) clasifica por contenido e indicadores de reserva, no solo por jurisdicción. En el piloto:

- Los casos con indicadores de reserva pasan a revisión, cualquiera sea la especialidad.
- Mientras no haya decisión, el proceso queda en revisión y fuera de la vigilancia del piloto.
- Decide protección de datos (sección 2.2). Si la duda es de criterio y no de un caso, la lleva al comité.
- [S] Los indicadores concretos están por definir (sección 8.2).

---

## 2. Roles y responsabilidades

### 2.1 Roles

| Rol | Responde por |
|---|---|
| Representante de [ENTIDAD RESPONSABLE] | Firma convenios y contratos, aprueba el presupuesto, acepta riesgos residuales y responde ante autoridades |
| Comité de gobernanza | Decide cobertura, frecuencias, cambios de proveedor y habilitación de funciones hoy excluidas. Lo integran [ENTIDAD RESPONSABLE], producto, operación técnica y protección de datos. Tienen voz la Rama Judicial, según el convenio, y representantes de usuarios: litigantes, entidades públicas y ciudadanos |
| Producto | Promesas visibles, textos de estado y avisos de no notificación |
| Operación técnica | Despliegues, corrida diaria, cola, respaldos, restauración y guardia |
| Fuentes y calidad del dato | Conectores, matriz de cobertura, cotejo contra la fuente oficial y relación técnica con Croma y con la Rama Judicial |
| Protección de datos | Matriz de tratamientos y de datos de terceros, clasificación de reserva, autorizaciones, canal de titulares, inventario de encargados y retención |
| Seguridad | Secretos, llave de servicio, sesiones, pruebas de aislamiento e incidentes |
| Soporte | Canal humano para usuarios y para titulares sin cuenta |
| Administración | Presupuesto, contratos y conciliación del libro de créditos con la facturación |
| Control independiente | Auditorías, revisión del registro de auditoría, informe de rendición de cuentas y versión pública de hallazgos; reporta al representante, no a operación |
| Administrador de cada organización usuaria | Altas, roles y retiros de sus miembros |

### 2.2 Quién decide qué

| Decisión | Propone | Decide | Opina antes | Se informa a |
|---|---|---|---|---|
| Incorporar o retirar una fuente o un proveedor | Fuentes y calidad del dato | Comité | Protección de datos, seguridad, administración | Usuarios y Rama Judicial |
| Cambiar frecuencias de revisión o cuotas | Operación técnica | Comité | Producto, administración | Usuarios, en la interfaz |
| Habilitar funciones hoy excluidas | Producto | Comité, con acta | Protección de datos y Rama Judicial | Usuarios |
| Dejar en la vigilancia o excluir un proceso con indicadores de reserva | Quien detecte el indicador | Protección de datos; si falta criterio, el comité | Nadie | Organización que registró el proceso |
| Cortar todas las llamadas externas (interruptor global) | Quien esté de guardia | Operación técnica, en el momento | Nadie | Comité y usuarios |
| Notificar un incidente a afectados, a la Rama Judicial o a la autoridad | Seguridad | Representante | Protección de datos | Afectados |
| Responder una solicitud de titular | Soporte | Protección de datos | Nadie | Titular; queda en `solicitudes_titular` |
| Acceso excepcional de operación a aportes privados | Soporte | Protección de datos y seguridad, caso por caso y con la regla de 2.3 | Nadie | Organización afectada; queda en `auditoria` |
| Fijar o cambiar tarifas | Administración | Representante, previo comité | Usuarios | Público |
| Publicar el informe de rendición de cuentas | Control independiente | Representante, sin modificar hallazgos | Seguridad y protección de datos, solo sobre lo que va a anexo restringido (7.3) | Público |

[H] Según `arquitectura.md`, están excluidas hoy o del piloto inicial:

- los resúmenes generados por modelos de lenguaje, fuera de la primera versión, y el cálculo de términos (3.1);
- penal, familia y procesos con menores, fuera del piloto inicial; además, los casos con indicadores de reserva en cualquier especialidad se ponen en revisión (3.4);
- la búsqueda por cédula, deshabilitada hoy (2.2).

La búsqueda por cédula no tiene una exclusión uniforme en los documentos de base:

- [H] `arquitectura.md` (2.2) prevé una excepción para el piloto: solo la cédula propia del ciudadano en causa propia, con autorización registrada.
- [H] `croma.md` mantiene apagada toda búsqueda por documento mientras se concilia la decisión sobre Croma.
- [S] Leída al pie de la letra, esa medida alcanza también la consulta por NIT que `arquitectura.md` (2.2) prevé para entidades.

La contradicción queda como decisión abierta (8.1, n.º 7). Mientras no haya resolución expresa del comité, con acta, la búsqueda por documento sigue apagada.

### 2.3 Incompatibilidades

- Quien opera no audita.
- Quien custodia la llave de servicio no aprueba sus propios accesos excepcionales.
- En cada acceso excepcional se identifican tres papeles: quién lo solicita, quién lo aprueba y quién lo ejecuta. Quien aprueba no es quien solicita ni quien ejecuta.
- Si la persona de seguridad custodia la llave que se va a usar o ejecuta el acceso, no aprueba. Decide protección de datos y, si también está impedida, el representante.
- Los tres actores y la autorización quedan en `auditoria` (7.1).
- Quien negocia con un proveedor no certifica solo su cumplimiento.
- En el piloto una persona puede acumular roles compatibles. Las acumulaciones quedan en el acta de designación, que comprueba que ninguna deja a alguien aprobando su propio acceso.

---

## 3. Convenios y acuerdos

### 3.1 Con la Rama Judicial

[H] Los documentos de base no registran ningún convenio con la Rama Judicial. Este documento no revisó otros archivos ni acuerdos externos.

**Lo que dice el modelo de capacidad.** [S] `capacidad-indexacion.md` es un cálculo con supuestos, no una medición.

- Mantener al día cuatro millones de procesos en su escenario bajo, dentro de una ventana supuesta de ocho horas en la madrugada, exige 74,1 peticiones por segundo sostenidas. Con cinco millones y el escenario alto, 177,2.
- Son pisos: el modelo no cuenta reintentos, revisiones adelantadas por señales ni reactivaciones de procesos inactivos.
- El ritmo más alto que el modelo evalúa es 2,0 peticiones por segundo. Es un valor de prueba, no un límite autorizado: ninguna fuente publica el suyo.
- Su lectura para esa cobertura nacional es que solo un convenio o una entrega masiva de datos la harían viable.
- Sin convenio, el modelo considera razonable consultar a demanda los radicados que registran los usuarios, con el barrido de Publicaciones Procesales como señal por despacho.

**Lo que recomienda este documento.** El convenio es condición de entrada a la fase de operación propuesta. Las razones no son solo de capacidad: da título de acceso, fija ritmo y ventana por escrito y resuelve la identidad. El modelo no demuestra que todo servicio sostenible requiera convenio. Si [ENTIDAD RESPONSABLE] opta por un servicio a demanda sin convenio, la cobertura prometida se limita a eso y el título de acceso del intermediario sigue pendiente (3.2).

Contenido mínimo del convenio:

1. **Objeto y alcance:** qué fuentes, para qué finalidad (detectar novedades) y qué queda excluido (notificación judicial y cálculo de términos).
2. **Título de acceso por fuente y modalidad:** consulta a demanda, lista oficial de radicados o entrega masiva.
3. **Ritmo y ventana de consulta, por escrito.** Incluye la prohibición expresa de enumerar radicados; [H] `capacidad-indexacion.md` ya la descarta como uso no pactado.
4. **Identidad:** si el servicio puede presentarse como oficial, con qué signos, y el texto del aviso de no notificación.
5. **Protección de datos:** rol de cada parte por tratamiento, información con reserva y atención de titulares.
6. **Operación conjunta:** puntos de contacto, aviso previo de cambios en las fuentes y canal para devolver los errores que Atalaya detecte.
7. **Auditoría e informes** (sección 7).
8. **Código y datos:** licencia, reversión y transferencia si la Rama Judicial asume la operación.
9. **Vigencia, causales de terminación y transición.**

Lo que el convenio debe resolver por cada lugar:

| Lugar | Lo que dicen los documentos de base | Qué debe resolver el convenio |
|---|---|---|
| Correo de los despachos | [H] Según `arquitectura.md`, el reenvío por el usuario está simulado hoy y el diseño compara el remitente con un directorio obtenido vía Croma | Directorio oficial de correos de despachos como fuente verificable |
| CPNU | [H] `arquitectura.md` registra que no tiene todos los procesos y la asocia a la cobertura de Croma. [S] Qué registros cubre Croma está por averiguar (`croma.md`). [S] No publica límite de ritmo | Título de acceso, ritmo y ventana, o entrega masiva |
| SAMAI | [S] El modelo de capacidad lo trata como búsqueda por radicado, sin actuaciones | Acceso a actuaciones |
| Publicaciones Procesales | [S] No filtra por radicado; el barrido por despacho solo produce candidatos por confirmar | Radicado en cada publicación o entrega estructurada |
| SGDE | Sin ficha en los documentos de base | Si hay acceso y bajo qué figura |
| Gestor SIUGJ | Sin ficha en los documentos de base | Si hay acceso y bajo qué figura |

Para el piloto, el alcance mínimo del acuerdo de acceso es un escrito acotado: fuentes, ritmo, contacto e identidad. Ese acuerdo no sustituye las demás condiciones de entrada: siguen siendo exigibles las de protección de datos, seguridad y contratación de las secciones 1.3 y 3. El convenio completo es condición recomendada de la fase de operación. [S] Está por confirmar qué instancia de la Rama Judicial lo suscribe y bajo qué figura.

### 3.2 Con Croma y otros proveedores de datos

[H] Según `croma.md`: nada de la plataforma se ha verificado en vivo; la arquitectura y el código la usan como fuente principal; la decisión de mantenerla en el piloto está pendiente del operador. Este documento no inspeccionó el código.

No hay piloto con datos reales vía Croma hasta tener por escrito:

- de dónde y con qué título obtiene los datos, y si la Rama Judicial lo autoriza;
- su rol en el tratamiento por operación, la retención, los subcontratistas y las transferencias;
- las condiciones para almacenar, mostrar, deduplicar entre clientes y borrar;
- la tarifa definitiva, los cupos y los límites, incluidos lotes, caché y fallos;
- qué registros cubre y con qué actualidad frente a la fuente oficial;
- la responsabilidad por datos errados o desactualizados.

[H] `croma.md` declara tres medidas mientras tanto: búsqueda por documento apagada, tope de créditos y ensayo de operación sin Croma. Que estén aplicadas se comprueba antes del piloto.

Si el convenio con la Rama Judicial da acceso directo, Croma pasa a ser opcional y el comité decide con la comparación de costos de la sección 4. Cualquier otro intermediario pasa por la misma lista y no entra sin ficha técnica ni registro en la matriz de fuentes.

### 3.3 Con encargados de infraestructura

[H] Según `arquitectura.md`, la pila usa Vercel, Supabase y Resend, y Railway queda en reserva. El mismo documento (3.4) analiza ese alojamiento como transmisión a encargados, con contrato.

Cada contrato debe cubrir:

- subencargados y ubicación de los datos;
- retención y borrado, incluidas copias y registros;
- notificación de incidentes;
- exportación en formato abierto y aviso previo de cambios;
- condiciones del plan contratado. [S] El plan gratuito de alojamiento se limita a uso personal o no comercial. [H] El plan gratuito de base de datos pausa proyectos inactivos.

El inventario de encargados es público y lo mantiene protección de datos.

### 3.4 Con organizaciones usuarias y participantes del piloto

- **Términos del servicio y política de datos**, con [ENTIDAD RESPONSABLE] identificada.
- **Acuerdo de piloto:** registro por invitación, uso en paralelo a la revisión habitual, aceptación expresa de que no es canal de notificación, y exportación y borrado al terminar.
- **Reparto de roles por tratamiento**, en la matriz siguiente.

[H] `arquitectura.md` (3.4) pide asignar roles por tratamiento (cuentas, expedientes, seguridad, soporte y analítica) y advierte que, si Atalaya decide finalidades propias, es responsable de esas operaciones.

[S] La matriz es una propuesta por validar con un abogado de protección de datos. Donde los documentos de base no dan sustento, la celda dice «por definir».

| Tratamiento | Finalidad | Datos | Quién decide y quién trata (propuesta) | Fundamento |
|---|---|---|---|---|
| Cuentas y acceso | Identificar usuarios y controlar permisos | Correo, nombre, tipo de usuario, membresías y roles, versión y fecha de la autorización | [ENTIDAD RESPONSABLE] es responsable; los proveedores de autenticación y de correo, encargados | Autorización del usuario, que cubre sus datos y no los de terceros ([H] `arquitectura.md` 3.4) |
| Datos obtenidos de la fuente | Detectar novedades en los procesos vigilados | Radicado, despacho, clase y actuaciones; incluyen nombres de partes, que son terceros | [ENTIDAD RESPONSABLE] es responsable. El rol de Croma se define por operación y no se presume solo encargado ([H] `croma.md`) | Por definir en la matriz de datos de terceros ([H] `arquitectura.md` 3.4): que un dato sea consultable no lo vuelve público |
| Aportes privados | Organizar la vigilancia de cada organización | Seguimientos, alias, prioridad y notas | La organización usuaria decide la finalidad; [ENTIDAD RESPONSABLE] es encargada | Encargo en los términos del servicio; por validar |
| Correos reenviados (piloto) | Asociar avisos del despacho a procesos que el usuario ya sigue | Remitente declarado, radicado candidato, URL, dominio y fecha. [H] El diseño descarta cuerpo y adjuntos en Atalaya (`arquitectura.md` 2.3) | La organización usuaria decide; [ENTIDAD RESPONSABLE] es encargada. [S] El proveedor de correo almacena los entrantes: rol, retención y borrado por verificar | Por definir; el correo puede traer datos de terceros |
| Informe diario y entregas | Avisar lo que cambió y dejar constancia del envío | Correo del destinatario, novedades del seguimiento, conteos, estado de entrega y rebotes | Por definir: el contenido sigue al seguimiento de la organización; el envío y sus registros los opera [ENTIDAD RESPONSABLE], con el proveedor de correo como encargado | Por definir |
| Seguridad y auditoría | Proteger el servicio y dejar rastro | Sesiones, `auditoria` y registros de operación sin nombres de partes | [ENTIDAD RESPONSABLE] es responsable | Por definir en el concepto jurídico |
| Soporte | Atender a usuarios | Datos de contacto y contenido de la solicitud | [ENTIDAD RESPONSABLE] es responsable de su canal. Si soporte necesita ver aportes privados, actúa como encargada y bajo el acceso excepcional de 2.2 | Por definir |
| Atención de titulares | Responder consultas y reclamos, también de quien no tiene cuenta | `solicitudes_titular`: canal, verificación de identidad, decisión y propagación | [ENTIDAD RESPONSABLE] es responsable; si la solicitud toca aportes privados, la coordina con la organización | Ley 1581 de 2012, por verificar |
| Analítica | Medir el servicio | [H] Solo agregada y sin datos personales (`arquitectura.md` 1.1) | [ENTIDAD RESPONSABLE] es responsable. Cualquier analítica con datos personales exige decisión del comité y una fila nueva en esta matriz | Por confirmar que no trata datos personales |

### 3.5 Normas de referencia

Ninguna se cotejó contra el texto oficial para este documento. La lista dice dónde buscar; no resuelve nada por sí sola. Antes de cerrar el modelo hay que verificar las disposiciones concretas que sustenten competencias, contratación y obligaciones (8.2).

| Norma | Para qué se consulta | Estado |
|---|---|---|
| Ley 1581 de 2012 | Roles de responsable y encargado, autorización y derechos del titular | Por verificar; los plazos de consultas y reclamos no se citan hasta confirmarlos |
| Decreto 1074 de 2015 | Transmisión y transferencia, registro de bases de datos | Por verificar |
| Ley 1712 de 2014 | Clasificación de información pública y reservada | Por verificar |
| Ley 270 de 1996 | Competencia dentro de la Rama Judicial para suscribir el convenio | Por verificar |
| Ley 2213 de 2022 | Uso de tecnologías en las actuaciones judiciales; sustento del aviso de no notificación | Por verificar |
| Ley 80 de 1993 y Ley 1150 de 2007 | Modalidad de contratación si alguna parte es entidad pública | Por verificar |
| Ley 489 de 1998 | Convenios entre entidades públicas, si aplica | Por verificar |
| Acuerdo 201 de 1997, Sala Administrativa del Consejo Superior de la Judicatura | Radicado único de 23 dígitos | Título reportado como verificado por `capacidad-indexacion.md`; texto y alcance no cotejados en esta revisión; estructura por cotejar |

---

## 4. Estructura de costos

[H] `arquitectura.md` (1.4) define que el presupuesto del piloto suma fuentes, infraestructura, correo, observabilidad, operación, cumplimiento y contingencias, y que se mide el costo por proceso único. [H] Según el mismo documento, la demostración corre con recursos gratuitos o concedidos por el reto, con condiciones; no se presenta como «gratis».

### 4.1 Variables

| Variable | Qué mide | De dónde sale |
|---|---|---|
| `P` | Procesos únicos vigilados en el mes, después de deduplicar (regla de conteo en 4.3) | Tabla `procesos` y vigencia de cada seguimiento |
| `R` | Revisiones programadas del mes: suma, proceso por proceso, de las que su frecuencia programa en los días hábiles en que estuvo vigilado | Frecuencia explícita de cada proceso y fechas de alta y retiro de sus seguimientos |
| `D` | Días hábiles del mes | Calendario real. [S] Los documentos usan aproximaciones distintas: 22 en `arquitectura.md` y 20 en `capacidad-indexacion.md` |
| `A` | Cargas iniciales del mes | Altas de procesos que nadie seguía |
| `k` | Créditos por consulta | [S] 10 por consulta en vivo, reportado; lotes, caché y fallos sin confirmar |
| `q` | Precio del crédito o del tramo de plan | Cotización escrita de Croma; hoy no se conoce |
| `U` | Usuarios con informe diario | Tabla `usuarios` |
| `G` | Piso de almacenamiento de la base | `scripts/capacidad_indexacion.py` con los parámetros del piloto; después, medición directa. [S] El modelo excluye respaldos, réplicas, registros de transacciones, cola, auditoría y tablas de identidad, entre otros: `G` no es el tamaño que se contrata |
| `h` | Horas mensuales por rol | Registro de tiempos durante el piloto |
| `T` | Solicitudes de soporte y de titulares al mes | Mesa de soporte y tabla `solicitudes_titular` |

### 4.2 Componentes

| Componente | Qué incluye | Cómo se estima |
|---|---|---|
| Fuentes, vía intermediario | Consultas por radicado, cargas iniciales y reintentos | Créditos previstos = `k × (R + A + reintentos que se cobren)`. La capacidad que se contrata es esa previsión más la reserva fija. Costo = plan que cubra esa capacidad o, si se cobra por crédito, créditos facturados × `q` |
| Fuentes, vía convenio directo | Cómputo del trabajador de consulta y su operación | Peticiones por día según el modelo de capacidad, con tope en ritmo pactado × duración de la ventana |
| Infraestructura | Alojamiento, base de datos y, si se usa, trabajador persistente | Plan fijo más excedentes según la tabla de precios vigente de cada proveedor. `G` es un piso: la base se dimensiona sumando lo que el modelo excluye y se corrige con medición directa |
| Correo y dominio | Informes diarios, códigos de ingreso, correos entrantes y renovación de dominios | Envíos del mes ≈ `U × D`, más ingresos y reenvíos; plan que los cubra |
| Observabilidad | Supervisión externa de corridas y entregas, alertas y retención de registros | Plan según número de comprobaciones y volumen de registros |
| Operación | Personas por rol, guardia de la corrida de madrugada y soporte | Suma de `h` × tarifa de cada rol; soporte = `T` × tiempo medio medido |
| Cumplimiento | Asesoría jurídica de protección de datos, atención de titulares, auditorías y pruebas de seguridad externas | Cotización. [H] `arquitectura.md` 1.4: entran como costo, no como favor |
| Contingencias y salida | Ensayos de restauración y migración, doble operación durante una salida y picos de consulta que excedan la reserva de créditos | Reserva que fija administración con la variación observada en el piloto. [H] Los seguros no se cotizan en esta etapa (`arquitectura.md` 5) |

**Sobre `R`.** Se suma proceso por proceso. El atajo `P × f × D` solo vale si todos los procesos comparten la frecuencia `f` y estuvieron vigilados todo el mes; [H] `arquitectura.md` (1.3) fija frecuencia explícita por proceso, así que no es el caso general.

**Cuatro magnitudes de créditos que no se confunden.**

- **Capacidad contratada:** el cupo del plan. Incluye la reserva fija. [H] `arquitectura.md` (1.3) prevé una reserva para cargas iniciales y reintentos.
- **Créditos reservados:** lo que el libro aparta antes de que salga cada consulta.
- **Créditos consumidos:** lo que el libro registra como gastado.
- **Créditos facturados:** lo que cobra el proveedor.

La reserva dimensiona el plan una sola vez. No se suma otra vez como consumo ni como contingencia. Administración concilia consumidos con facturados al cierre de cada mes (7.2).

### 4.3 Unidad de costo y lectura de escala

- **Unidad:** costo por proceso único al mes = costo total del mes ÷ `P`.
- **Regla de conteo de `P`.** El comité la adopta antes del primer cierre mensual. Se propone:
  - cuentan los procesos únicos con al menos un seguimiento activo en al menos un día hábil del mes;
  - un proceso dado de alta o retirado durante el mes cuenta una vez;
  - junto a `P` se reportan las altas, los retiros y el total de días de vigilancia, para poder comparar meses;
  - si `P` es cero, no se calcula costo unitario: se reporta el costo total y se dice que no hubo procesos vigilados;
  - la regla no cambia entre meses que se comparan; si cambia, se recalcula la serie.
- **Cumplimiento de frecuencia** = revisiones cumplidas ÷ `R`. Siempre se reporta junto con el costo unitario.
  - Cuenta como cumplida la revisión que termina en `ok_con_cambios` u `ok_sin_cambios`.
  - Un resultado `parcial` no la acredita por sí solo: el comité define qué debe haberse obtenido para contarla (8.2).
  - Una respuesta de caché tampoco: solo cuenta si la hora de obtención del proveedor cumple el criterio de actualidad que fije el comité (8.2).
  - Los demás resultados se reportan aparte (7.3).
  - Un costo bajo con frecuencia incumplida no es un buen resultado.
- **Escala de piloto.** [S] El cupo reportado (1.500 créditos al mes, 10 por consulta en vivo) da 150 consultas. Cuántos procesos caben depende del calendario, de las cargas iniciales y de la reserva:
  - `arquitectura.md` (1.3), con cerca de 22 días hábiles: cinco procesos consumen 1.100 créditos y dejan 400 de reserva; seis consumen 1.320 y, contada su carga inicial (60), dejan 120.
  - `capacidad-indexacion.md` (5), con 20 días hábiles y sin carga inicial ni reserva: 7,5 procesos.
  - Para planificar se usa cinco, que es el escenario conservador. Cincuenta procesos diarios requieren cerca de 11.000 créditos (`arquitectura.md` 1.3). El piloto necesita un plan pago o acceso directo, y su precio no se conoce.
- **Escala nacional.** [S] El modelo de capacidad estima, en el peor caso de tarifa, entre 234.667 y 506.667 veces el cupo gratuito mensual para mantener entre cuatro y cinco millones de procesos. El plan gratuito no cubre esa escala; según el modelo, la cifra indica el tamaño del contrato que haría falta. Deben compararse el acceso directo o la entrega masiva bajo acuerdo con una oferta comercial cotizada, con cobertura y capacidad verificadas.
- **Almacenamiento.** [S] Con los supuestos del modelo, a escala nacional, el almacenamiento no es el cuello de botella y la retención de `observaciones` es la palanca principal (`capacidad-indexacion.md` 6). Es una lectura del modelo sobre un piso, no una conclusión comprobada del piloto.

Para cerrar la estimación antes del piloto:

1. Fijar con las organizaciones invitadas qué procesos entran y con qué frecuencia cada uno.
2. Obtener la tarifa escrita de Croma.
3. Correr el guion de capacidad con esos parámetros y sumar lo que el modelo excluye.
4. Pedir las cotizaciones de cumplimiento.
5. Registrar tiempos por rol desde el primer día.
6. Adoptar la regla de conteo de `P` y los criterios de revisión cumplida.

Al cierre de cada mes se compara lo presupuestado con lo gastado y se publica el método.

### 4.4 Financiación

| Escenario | Quién paga | Coherente con | Condición |
|---|---|---|---|
| Servicio público sin cobro | Presupuesto de [ENTIDAD RESPONSABLE] o de la Rama Judicial | `vision.md`: «fuente pública y oficial frente a suscripciones privadas» | Rubro aprobado y operación institucional |
| Recuperación de costos | Organizaciones usuarias, con tarifa pública por proceso vigilado; ciudadanos en causa propia sin cobro y con cupo | `arquitectura.md` 6.3: «precio público y simple» | Costo unitario medido; habilitación legal para cobrar si [ENTIDAD RESPONSABLE] es pública [S] |
| Transición | Recursos del reto, cooperación o aportes de los participantes | Fase de piloto | Condiciones de cada recurso anotadas; no cubre la operación |

[H] Los dos documentos apuntan a escenarios distintos; la decisión está abierta (sección 8). No se fija tarifa antes de medir el costo unitario en el piloto.

---

## 5. Continuidad del servicio

**Principios.**

- [H] `arquitectura.md` (0) decide que tres estados nunca se mezclan: «no detectamos cambios», «no pudimos consultar» y «fuera de cobertura».
- Atalaya no es canal de notificación. Ante una falla, el usuario vuelve a la fuente oficial y cada estado de falla se lo dice.
- [H] `arquitectura.md` (3.1) prevé que el informe salga cada día hábil, aun sin novedades, y que la salud del servicio se vea en la aplicación: el correo no es la única prueba de que la vigilancia funcionó.

| Situación | Qué ve el usuario | Qué hace la operación |
|---|---|---|
| Una fuente o el intermediario no responde | «No pudimos consultar este proceso hoy», con el último dato confirmado; estado en `/fuentes` | Reintentos con espera creciente; si persiste, procedimiento manual documentado y aviso general |
| Cupo o ritmo agotado | «No consultado hoy» | Prioriza según la frecuencia de cada proceso y no admite cargas nuevas |
| La corrida diaria no termina | Salud visible en la aplicación; el informe dice qué no se revisó | Alerta externa; reanuda la cola sin duplicar novedades |
| El correo no sale o rebota | Quien tiene sesión activa sigue usando la bandeja web, que es la referencia. Quien no la tiene no puede ingresar, porque el ingreso depende de un código enviado por correo ([H] `arquitectura.md` 3.1): la página de estado se lo dice y lo remite a la fuente oficial | Reenvío desde la bandeja de salida y revisión de rebotes. Activa la vía alterna de envío de códigos de ingreso. Ningún acceso se concede a mano sin verificar identidad y sin dejarlo en `auditoria` |
| Base de datos caída o pausada | Página de estado fuera de la infraestructura principal | Restauración con el procedimiento ensayado |
| Dominio o alojamiento caído | Dirección de respaldo | Cambio al respaldo. [S] Si ambas direcciones dependen del mismo alojamiento, el respaldo cubre fallas del dominio, no del proveedor |
| Llave expuesta | Nada, salvo que haya afectación | Revocación inmediata y rotación ([H] `arquitectura.md` 3.2) |
| Un proveedor cambia sus condiciones | Aviso si cambian la cobertura o la frecuencia | El comité evalúa si hay causal de salida (sección 6) |
| [ENTIDAD RESPONSABLE] no puede seguir | Preaviso, exportación y borrado | Transferencia o cierre ordenado |

[S] Los documentos de base no precisan qué proveedor envía los códigos de ingreso ni si existe hoy una vía alterna. El mecanismo de recuperación del acceso se define y se ensaya antes del piloto (8.2).

**Preparación.**

- Respaldos con restauración ensayada. [H] Pagar un plan no garantiza continuidad (`arquitectura.md` 1.2).
- Procedimientos de operación en el repositorio, sin secretos, y al menos dos personas capaces de ejecutarlos.
- Ensayos registrados: interrupción del intermediario, proceso detenido a mitad de lote, operación sin red y caída del correo con usuarios sin sesión activa. [H] `arquitectura.md` (4) ya prevé los tres primeros como verificaciones.
- Calendario de días hábiles mantenido por operación. [S] Algunos despachos operan en vacancia judicial.

**Cierre ordenado o transferencia.**

1. Preaviso a usuarios y a la Rama Judicial.
2. Congelación de altas.
3. Inventario previo, con concepto de protección de datos: qué debe conservarse y con qué fundamento, qué puede transferirse y qué se borra.
4. Exportación de seguimientos para cada organización.
5. Transferencia, cuando proceda.
6. Borrado de lo demás en la base propia y en cada encargado, con constancia.
7. Acta pública que relacione, por categoría y sin datos personales, qué se eliminó y qué se conservó, con su fundamento.

Si otro operador asume el servicio, recibe código, documentación y dominio. Los datos personales solo se transfieren con fundamento jurídico y aviso a los usuarios.

---

## 6. Salida de proveedores

**Causales.**

- Cambio unilateral de precio o de condiciones.
- Falta de título de acceso a los datos o de autorización de la Rama Judicial.
- Incidente de seguridad mal gestionado o incumplimiento del contrato de transmisión.
- Interrupciones reiteradas.
- Cese del servicio o del plan.
- Exigencia del convenio.

| Proveedor | Qué depende de él | Qué facilita salir | Qué lo dificulta | Ruta de salida |
|---|---|---|---|---|
| Croma | Datos de la Rama Judicial | [H] Interfaz propia de proveedores y exportación de seguimientos previstas (`arquitectura.md` 4) | [H] No hay fuente alterna con cobertura equivalente demostrada. [S] Condiciones de conservación tras terminar, sin definir | Consulta directa bajo convenio; entre tanto, procedimiento manual y estado «no pudimos consultar» |
| Supabase | Base de datos, autenticación, tareas programadas y cola | Postgres estándar; esquema y políticas de acceso reproducibles desde el repositorio [S] | Cuentas de usuario y sesiones; extensiones de tareas y cola por verificar en el destino [S] | Exportar y restaurar en otro Postgres; los usuarios reingresan con código por correo |
| Vercel | Interfaz, rutas de servidor y tarea diaria de la demostración | Aplicación Next.js desplegable en otro alojamiento [S] | Configuración propia del proveedor para tareas y variables | Nuevo despliegue y cambio de DNS |
| Resend | Envío de informes; recepción de reenvíos en el piloto | Dominio y DNS bajo control de [ENTIDAD RESPONSABLE]; bandeja de salida en la base propia | Direcciones de reenvío ya entregadas a usuarios; [S] correos entrantes almacenados por el proveedor | Nuevos registros de correo en el DNS, reemisión de direcciones y solicitud de borrado |
| Railway | Nada hoy; trabajador persistente solo si el piloto lo exige | No hay dependencia creada | Ninguna | No aplica mientras no se use |
| Registrador de dominio | Dirección pública y correo | Titularidad a nombre de [ENTIDAD RESPONSABLE] | Ninguna, si la titularidad es correcta | Transferencia a otro registrador |

**Procedimiento.**

1. Decisión del comité, con acta.
2. Congelación de cargas nuevas si la salida afecta consultas.
3. Exportación.
4. Activación del reemplazo o del procedimiento manual.
5. Verificación: conteos, pruebas de aislamiento y una corrida completa.
6. Solicitud de borrado al proveedor saliente, con constancia.
7. Revocación de credenciales.
8. Actualización del inventario de encargados, la política de datos y `/fuentes`.
9. Aviso a usuarios y a la Rama Judicial.

**Cuándo se ensaya.**

- **Antes del piloto, ensayo mínimo:** restauración de la base desde un respaldo, operación sin Croma y exportación de seguimientos. [H] `croma.md` ya prevé el ensayo sin Croma y `arquitectura.md` (4), ensayar la interrupción.
- **Antes de la fase de operación, validación completa:** la salida de cada proveedor crítico se ejecuta con el procedimiento de arriba, de la exportación a la verificación.
- Cada ensayo queda registrado con su resultado.

**Salida del usuario.** Una organización puede retirarse con sus seguimientos, alias e historial de novedades en formato abierto. [H] `arquitectura.md` (6.3) prevé exportación y borrado para el piloto. Al retirarse:

- Se borran sus aportes privados: seguimientos, alias, notas, novedades, correos reenviados y enlaces.
- No se borran por ese retiro los datos obtenidos de la fuente. [H] El diseño los comparte entre quienes siguen el mismo radicado (`arquitectura.md` 2.4). Si nadie más sigue el proceso, se les aplica la retención por campo (8.2).
- Se conservan, por el plazo que se fije, los registros sujetos a retención, como `auditoria` y `solicitudes_titular`. Los informes y las entregas siguen la retención que se defina.
- La organización recibe constancia de qué se borró y qué se conservó, con su fundamento.

---

## 7. Auditoría y rendición de cuentas

### 7.1 Rastro que deja el sistema

[H] El modelo de datos de `arquitectura.md` (2.4) prevé estos registros. Es un diseño: este documento no comprobó que estén implementados ni que funcionen.

- `observaciones`: cada consulta, con hora de solicitud, hora de obtención del proveedor, si vino de caché, resultado y créditos.
- `libro_creditos`: reservas y consumos, con motivo.
- `auditoria`: actor, acción de un esquema cerrado, objeto y fecha, con retención definida.
- `solicitudes_titular`: canal, verificación de identidad, decisión y propagación.
- `informes` y `entregas`: qué se envió y en qué estado quedó.

Los registros de operación no llevan nombres de partes.

**Requisito pendiente de implementar y probar.** La tabla `auditoria`, tal como está descrita, no acredita por sí sola que quede registrado cada uso privilegiado. Antes del piloto se definen y se prueban:

- **Los eventos:** cada uso de la llave de servicio fuera de los trabajos internos previstos, cada lectura o cambio de aportes privados por personal de operación, cada exportación y cada cambio de roles.
- **El vínculo con la autorización:** cada evento apunta a quién lo solicitó, quién lo aprobó y quién lo ejecutó (2.3).
- **La protección contra alteraciones:** quien opera no puede modificar ni borrar el registro.
- **La evidencia de revisión:** control independiente deja constancia de qué revisó y cuándo.

### 7.2 Qué se audita

| Materia | Pregunta de control | Evidencia |
|---|---|---|
| Honestidad de estados | ¿Algún proceso figuró «sin cambios» sin una consulta exitosa que lo respalde? | `observaciones` frente a bandeja e informes |
| Aislamiento | ¿Una organización puede leer o escribir datos de otra? ¿Un usuario retirado conserva acceso? | Pruebas con dos organizaciones ([H] `arquitectura.md` 3.2) |
| Privilegios | ¿Quién usó la llave de servicio o vio aportes privados, y con qué autorización? | `auditoria`, una vez cumpla el requisito de 7.1 |
| Rastro | ¿El registro recoge los eventos definidos, está protegido y se revisa? | Pruebas de los eventos de 7.1 y constancias de revisión |
| Ritmo y cupo | ¿Se respetó el ritmo pactado? ¿El libro de créditos cuadra con la facturación? | `libro_creditos`, registros de consulta y facturas |
| Calidad del dato | ¿Lo mostrado coincide con la fuente oficial en una muestra? | Cotejo en cuenta aislada; los resultados no entran al repositorio ([H] `arquitectura.md` 4) |
| Protección de datos | ¿Se atendieron las solicitudes de titulares? ¿Se aplicó la retención por campo y por proveedor? | `solicitudes_titular` e inventario de copias |
| Proveedores | ¿Hay contratos vigentes, subencargados conocidos y borrados constatados? | Inventario de encargados |
| Promesas visibles | ¿Algún texto promete notificación, cálculo de términos o cobertura sin respaldo? | Recorrido de pantallas e informes |
| Repositorio | ¿Hay datos reales o secretos en el código o en su historial? | `scripts/verificar_datos_ficticios.py` y escaneo de secretos |
| Accesibilidad | ¿Hay evidencia de conformidad con WCAG 2.2 AA, o sigue siendo un objetivo? | Evaluación documentada |

Las auditorías se reparten así:

- **Control independiente** hace las internas.
- **Un tercero** revisa seguridad y protección de datos antes de la fase de operación.
- **La Rama Judicial** audita lo que el convenio le reconozca.

Cada hallazgo se registra con su respuesta. [H] Hay precedente: `arquitectura.md` (5) recoge una revisión externa de 38 hallazgos y la respuesta del equipo a cada uno.

### 7.3 A quién se rinde cuentas

| Ante quién | Qué se entrega |
|---|---|
| Público | Página `/fuentes` con último intento, último éxito y límite conocido por fuente; informe periódico de servicio; inventario de encargados; política de datos; versión pública de los hallazgos de auditoría con sus respuestas |
| Rama Judicial | Informe del convenio: consultas por fuente, cumplimiento del ritmo, incidentes, errores detectados en las fuentes y matriz de cobertura |
| Organizaciones usuarias | Bitácora de quién vio cada novedad y cuándo, e informe exportable ([H] previstos en `vision.md`) |
| Titulares de datos | Canal sin necesidad de cuenta y respuesta registrada |
| [ENTIDAD RESPONSABLE] | Actas del comité, ejecución presupuestal y costo por proceso único |

**Versión pública de los hallazgos.** Un hallazgo publicado completo puede exponer datos personales, secretos o detalles de seguridad aprovechables.

- La versión pública conserva todos los hallazgos: qué se encontró, su impacto y el estado de la corrección.
- El detalle que no puede publicarse va a un anexo restringido, y la versión pública dice que ese anexo existe.
- La prepara control independiente. Seguridad y protección de datos opinan solo sobre lo que se reserva.
- Ningún hallazgo se omite ni se suaviza.

El informe de servicio publica, sin metas inventadas:

- procesos únicos vigilados;
- cumplimiento de frecuencia;
- consultas por cada resultado de `observaciones`;
- cobertura por especialidad;
- informes enviados, aceptados y rebotados;
- solicitudes de titulares recibidas y resueltas;
- incidentes;
- costo por proceso único.

Las metas se fijan con la línea de base del piloto. No se publican testimonios ni cifras que no se hayan medido.

### 7.4 Incidentes

Seguridad clasifica y registra cada incidente. El representante decide la notificación externa con concepto de protección de datos.

[S] La inscripción de bases de datos y el reporte de incidentes ante la autoridad requieren concepto jurídico documentado. Los umbrales y plazos no se citan hasta verificarlos en la fuente oficial (`arquitectura.md` 3.4). [H] Un equipo pequeño no queda exento de gestionar incidentes.

---

## 8. Decisiones abiertas y parámetros por fijar

### 8.1 Decisiones que este documento no puede tomar

| N.º | Decisión | Por qué está abierta | Quién decide | Qué bloquea |
|---|---|---|---|---|
| 1 | Qué persona jurídica es [ENTIDAD RESPONSABLE] y en cuál configuración opera | [H] `arquitectura.md` la deja pendiente | Proponentes y Rama Judicial | Todo el piloto |
| 2 | Identidad pública | [H] Señales sin conciliar: el contexto del reto habla de «propuesta oficial»; `arquitectura.md` (3.5) pide marca independiente, sin apariencia estatal y sin «GovCol» a la vista; `vision.md` pide que se sienta institucional y la llama «fuente pública y oficial»; el sitio usa un dominio que contiene «govcol». Este documento no resuelve la contradicción por inferencia | [ENTIDAD RESPONSABLE], con la Rama Judicial | Cláusula de identidad del convenio, dominio y avisos |
| 3 | Croma en el piloto | [H] `croma.md` registra la decisión como pendiente | [ENTIDAD RESPONSABLE] | Costo de fuentes y cobertura |
| 4 | Alcance real de la «bandeja única» | [H] `arquitectura.md` (3.5) retira la promesa de «un solo lugar». SGDE y Gestor SIUGJ no tienen ficha en los documentos de base. [S] SAMAI y Publicaciones Procesales tienen límites | Comité | Promesas visibles y alcance del convenio |
| 5 | Financiación | [H] `vision.md` y `arquitectura.md` apuntan a escenarios distintos (4.4) | Representante | Fase de operación |
| 6 | Integraciones de terceros | [H] `vision.md` ofrece API abierta y servidor MCP; la arquitectura no define autorización, cuotas ni condiciones | Comité | Publicación de la API |
| 7 | Búsqueda por documento en el piloto | [H] `arquitectura.md` (2.2) deshabilita la cédula hoy, prevé para el piloto solo la propia del ciudadano en causa propia con autorización registrada, y prevé la consulta por NIT. `croma.md` mantiene apagada toda búsqueda por documento mientras se concilia | Comité, con acta y opinión de protección de datos | Acceso de ciudadanos en causa propia y carga por NIT de entidades |

### 8.2 Parámetros que faltan

| Parámetro | Quién lo fija | Con qué insumo |
|---|---|---|
| Ritmo y ventana de consulta por fuente | Convenio con la Rama Judicial | Tiempos de servicio medidos y modelo de capacidad |
| Objetivos de recuperación y frecuencia de respaldos | Comité | Ensayos de restauración |
| Retención por campo y por proveedor, incluidos `auditoria`, informes, entregas y datos de fuente sin seguimiento activo | Protección de datos | Matriz de datos y concepto jurídico |
| Plazos de respuesta a titulares y de reporte de incidentes | Protección de datos | Texto oficial de la Ley 1581 de 2012 y su reglamentación (por verificar) |
| Disposiciones concretas que sustentan competencias, contratación y obligaciones | Representante, con asesoría jurídica | Texto oficial de las normas de 3.5 (por verificar) |
| Fundamentos y roles «por definir» de la matriz de tratamientos (3.4) | Protección de datos | Concepto jurídico |
| Indicadores de reserva que ponen un caso en revisión | Protección de datos | Matriz de datos y concepto jurídico |
| Regla de conteo de `P` y criterios de revisión cumplida (resultado parcial, actualidad de la caché) | Comité | Campos de `observaciones` y primeros cierres del piloto |
| Eventos de auditoría, protección del registro y periodicidad de su revisión | Seguridad y control independiente | Pruebas previas al piloto |
| Vía alterna para los códigos de ingreso cuando falla el correo | Operación técnica y seguridad | Ensayo de caída del proveedor de correo |
| Periodicidad del comité, las auditorías, los ensayos y el informe público | Representante | Riesgo y capacidad del equipo |
| Preavisos de cambio, terminación y cierre | Convenio y términos del servicio | Negociación |
| Umbral de interrupciones que activa la salida de un proveedor | Comité | Historial del piloto |
| Reserva de créditos y de contingencia | Administración | Variación entre lo presupuestado y lo gastado en el piloto |
| Tarifa, si la hay | Representante | Costo por proceso único medido |

---

## 9. Revisión aplicada

La revisión del borrador formuló 23 puntos. Cada uno se cotejó contra los documentos de base. Resultado: 19 aceptados, 3 aceptados en parte, 1 que no pedía cambios y ninguno rechazado por completo.

### 9.1 Aceptadas

| N.º | Corrección | Dónde quedó | Por qué es fundada |
|---|---|---|---|
| 2 | Retirar «ambas son viables» | 0 (punto 2) y 1.2 | Ningún documento de base demuestra la viabilidad jurídica, contractual, técnica ni financiera de alguna configuración; la propia tabla de 1.2 tiene supuestos sin verificar |
| 3 | Acotar la necesidad del convenio | 0 (punto 3) y 3.1 | `capacidad-indexacion.md` (6) la sustenta para mantener millones de procesos y describe una alternativa sin convenio: consulta a demanda con Publicaciones Procesales como señal |
| 4 | Corregir «la vía es el convenio, no el intermediario» | 4.3 | El modelo (6) dice que Croma no escala con el plan gratuito y que la cifra indica el tamaño del contrato; no descarta una oferta comercial |
| 5 | Contextualizar las 74,1 peticiones por segundo | 3.1 | La cifra es la fila de cuatro millones, escenario bajo y ventana de ocho horas; el modelo declara que sus cifras son pisos y que ninguna fuente publica límite. El borrador ya decía que 2,0 era un valor evaluado; se añadió que no es un límite autorizado |
| 6 | Explicar los «unos cinco procesos» | 4.3 | `arquitectura.md` (1.3) muestra que seis caben con carga inicial y reserva; `capacidad-indexacion.md` (5) da 7,5 con otro calendario y sin reserva |
| 7 | Corregir la fórmula de consultas | 4.1 y 4.2 | `arquitectura.md` (1.3) fija frecuencia explícita por proceso; `P × f × D` supone frecuencia uniforme y vigilancia todo el mes |
| 8 | Separar reserva y consumo | 4.2 | El libro de créditos de `arquitectura.md` (1.3 y 2.4) distingue reserva y consumo; la fórmula del borrador sumaba la reserva como gasto y contingencias volvía a contar los picos |
| 9 | Definir el denominador del costo unitario | 4.1, 4.3 y 8.2 | `P` no decía cómo contar altas y retiros ni qué hacer sin procesos; `observaciones` distingue `parcial` y caché, que no equivalen a una revisión completa y actual |
| 10 | Tratar el almacenamiento como piso | 4.1, 4.2 y 4.3 | `capacidad-indexacion.md` (2) lo dice así: «es un piso, no el tamaño a aprovisionar» |
| 11 | Corregir la atribución sobre búsqueda por cédula | 2.2 y 8.1 (n.º 7) | `arquitectura.md` (2.2) prevé una excepción en el piloto y `croma.md` apaga toda búsqueda por documento; el borrador atribuía a la arquitectura una exclusión uniforme que no tiene |
| 12 | Recuperar la reserva por contenido | 1.3, 2.1, 2.2 y 8.2 | `arquitectura.md` (3.4) exige revisar indicadores de reserva en cualquier especialidad; el borrador solo recogía las tres exclusiones |
| 13 | Aclarar «para el piloto basta» | 3.1 | La frase podía leerse como si el acuerdo acotado reemplazara las condiciones de 1.3 |
| 15 | Autenticación cuando falla el correo | 5 y 8.2 | `arquitectura.md` (3.1) define el ingreso por código enviado por correo; sin correo, quien no tiene sesión no llega a la bandeja |
| 16 | Orden del cierre | 5 | El borrador ordenaba borrar antes de identificar qué debía conservarse |
| 17 | Cuándo se ensaya la salida | 1.3 y 6 | Las secciones 1.3 y 6 del borrador daban momentos distintos |
| 18 | Separación de funciones ejecutable | 2.2 y 2.3 | Seguridad custodia la llave (2.1) y a la vez aprobaba el acceso excepcional (2.2) |
| 19 | No dar por demostrada la auditabilidad | 0 (punto 7), 1.3, 7.1, 7.2 y 8.2 | `auditoria` es una tabla de diseño con cuatro campos; nada en los documentos de base acredita que registre cada uso privilegiado ni que esté protegida |
| 20 | Limitar la publicación de hallazgos | 2.2 y 7.3 | Un hallazgo completo puede traer datos personales, secretos o detalles aprovechables. Se mantiene la transparencia que pide `vision.md`: ningún hallazgo se omite |
| 22 | Conservar la verificación normativa pendiente | 3.5 y 8.2 | `capacidad-indexacion.md` solo reporta verificado el título del Acuerdo 201 de 1997; ninguna norma se cotejó para este documento |

### 9.2 Aceptadas en parte

| N.º | Qué se aceptó | Qué no, y por qué |
|---|---|---|
| 1 | La introducción declara que la titularidad y la condición oficial del servicio están pendientes. En 8.1 (n.º 2) se añadió «propuesta oficial» como otra señal sin conciliar | No se escribió «propuesta oficial» como afirmación propia del documento. Ningún documento de base la respalda y `arquitectura.md` (3.5) pide evitar la apariencia oficial; por eso el texto la atribuye al contexto del reto. Mantener visible la contradicción entre `vision.md` y `arquitectura.md` no exigió cambio: 8.1 ya lo hacía |
| 14 | Matriz por tratamiento, finalidad, datos, actor y fundamento, con soporte, analítica y flujos de correo (3.4). Salida del usuario que distingue aportes privados, datos de fuente compartidos y registros con retención (6) | No se llenaron todos los roles y fundamentos. Donde ningún documento de base ni norma cotejada los respalda quedan «por definir» (8.2): asignarlos aquí sería resolver por inferencia lo que debe validar un abogado de protección de datos |
| 21 | [H] se limita a los documentos de base y se añadió la nota de alcance. Se reescribieron los pasajes de 3.1, 3.2, 3.3, 5 y 7.1 donde diseño e implementación se confundían | No se volvió a marcar cada [H]. Las demás ya citaban su documento de origen y, con la nota de alcance, no cambian de sentido. En 3.2 el borrador ya decía «según `croma.md`»; solo se añadió que el código no se inspeccionó |

> Nota: la sección de revisión aplicada quedó incompleta al generarse; el cuerpo del documento está completo.
