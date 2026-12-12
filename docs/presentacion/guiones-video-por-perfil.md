# Guiones de video corto por perfil

Borrador para la ayuda de usuarios nuevos de Atalaya GovCol. Tres piezas de 60 a 90 segundos: ciudadano, abogado y despacho judicial. Cada escena trae cuatro campos: escena, pantalla, locución y texto en pantalla.

Atalaya GovCol es una propuesta presentada al reto de la Rama Judicial en el GovTech Hackathon 2026. No es un servicio oficial del Estado ni un canal de notificación. Hoy es un prototipo con datos ficticios.

## Reglas comunes de producción

- Toda grabación se hace con los datos ficticios del prototipo (`web/data/demo.ts`). En pantalla debe verse el rótulo de ejemplo cuando se muestre un proceso ficticio.
- Ningún radicado, nombre, correo ni número de tarjeta profesional reales aparecen en cámara.
- El aviso de cierre es el mismo en las tres piezas: Atalaya no reemplaza la notificación del despacho.
- La locución va en tono sobrio, en segunda persona de cortesía (usted), con ritmo pausado. Como referencia de ritmo, la locución debe caber holgadamente en la duración de cada pieza.
- Los textos en pantalla son cortos y no repiten la locución palabra por palabra.
- Subtítulos siempre activos, por accesibilidad (WCAG 2.2 AA).

## Guion 1. Ciudadano: registro corto y consulta por número de proceso

Duración estimada: 70 segundos.

**Escena 1. Apertura (0:00 a 0:08)**

- Pantalla: portada de Atalaya GovCol con la marca y el aviso de no oficialidad visible.
- Locución: Si usted tiene un proceso judicial y quiere saber qué ha pasado en él, Atalaya le ayuda a consultarlo en un solo lugar.
- Texto en pantalla: Su proceso, en un solo lugar.

**Escena 2. Registro corto (0:08 a 0:22)**

- Pantalla: formulario de registro con pocos campos. El cursor completa solo lo indispensable.
- Locución: El registro es corto. Le pedimos solo lo necesario para guardar sus consultas. Atalaya no busca personas por nombre ni arma perfiles.
- Texto en pantalla: Registro corto. Datos mínimos.

**Escena 3. Número de proceso (0:22 a 0:38)**

- Pantalla: campo Radicado de 23 dígitos con el texto de ayuda. Se escribe el radicado de ejemplo del formulario. Luego se prueba un valor incompleto y aparece el mensaje de error.
- Locución: Escriba el número de su proceso, el radicado de 23 dígitos. Puede pegarlo con guiones o espacios; Atalaya los limpia. Si falta un dígito, se lo dice de inmediato.
- Texto en pantalla: Radicado: 23 dígitos.

**Escena 4. Resultado (0:38 a 0:55)**

- Pantalla: resultado con despacho, fechas y actuaciones numeradas, sin nombres de las partes. Al pie, la fuente y la hora de consulta. Zoom al enlace al portal oficial.
- Locución: Verá el despacho, las fechas y las actuaciones, sin los nombres de las partes. Cada dato dice de qué fuente salió y cuándo se consultó, y lo lleva a la plataforma oficial donde reposa el expediente.
- Texto en pantalla: Fuente, fecha y enlace al original.

**Escena 5. Cuando la fuente no responde (0:55 a 1:03)**

- Pantalla: tarjeta en estado No pudimos consultar.
- Locución: Si una fuente no responde, Atalaya se lo dice. No pudimos consultar no es lo mismo que sin novedades.
- Texto en pantalla: Sin novedades no es igual a no se pudo consultar.

**Escena 6. Cierre (1:03 a 1:10)**

- Pantalla: aviso permanente y botón Guardar en mi cartera.
- Locución: Atalaya no reemplaza la notificación del despacho. La notificación válida es la que hace el despacho por los medios que señala la ley.
- Texto en pantalla: Atalaya no notifica. Consulte siempre la fuente oficial.

Nota de producción: la documentación del proyecto prevé que la ciudadanía entre primero como cohorte asistida por un consultorio jurídico. Conviene que este video lo mencione en la descripción o en la página donde se publique.

## Guion 2. Abogado: carga masiva, bandeja, semáforo, línea de tiempo, anexos y chulear

Duración estimada: 90 segundos.

**Escena 1. Apertura (0:00 a 0:07)**

- Pantalla: bandeja con varios procesos ficticios agrupados.
- Locución: Atalaya le muestra cada día solo lo que cambió en sus procesos, sin recorrer cada plataforma una por una.
- Texto en pantalla: Lo que cambió hoy en su cartera.

**Escena 2. Carga masiva desde Excel (0:07 a 0:25)**

- Pantalla: pantalla Registrar, opción Subir archivo .xlsx, .xls o .csv. Aparece la tabla Vista previa y resultados por fila; una fila marca un radicado convertido a notación científica por Excel.
- Locución: Cargue toda su cartera de una vez desde una hoja de Excel o un archivo CSV. Antes de consultar, revise la vista previa fila por fila. Si Excel convirtió un radicado en notación científica, Atalaya se lo explica en lugar de fallar en silencio.
- Texto en pantalla: Toda la cartera, en una sola carga.

**Escena 3. Bandeja Hoy y No revisados (0:25 a 0:40)**

- Pantalla: sección Hoy con el número de actualizaciones; debajo, los procesos con el contador sin revisar. Se ve el grupo No pudimos consultar en segundo lugar.
- Locución: En Hoy están las novedades del día, agrupadas por proceso y sin repetidos. En No revisados queda todo lo que aún no ha verificado. Si una fuente falló, aparece en segundo lugar, a la vista, y no al final de la lista.
- Texto en pantalla: Hoy. No revisados. Fuentes que fallaron.

**Escena 4. Semáforo y línea de tiempo (0:40 a 0:58)**

- Pantalla: ficha del proceso con la línea de tiempo neutra, la marca de hoy y el rótulo Transcrito de la fuente. Luego, una fecha agregada por el abogado con color y el rótulo Fecha registrada por usted.
- Locución: La línea de tiempo muestra las fechas tal como las publica la fuente, con una marca de hoy. El semáforo de colores solo se aplica a las fechas que usted registra y confirma. Atalaya ordena la información; la decisión sobre el término es suya.
- Texto en pantalla: Transcrito de la fuente. Fecha registrada por usted.

**Escena 5. Anexos (0:58 a 1:10)**

- Pantalla: pestaña Documentos y anexos; un toque en Ver anexo abre el documento o el portal oficial.
- Locución: En Documentos y anexos, un toque abre el documento o, si no hay enlace directo, el portal oficial. Atalaya no guarda copia del expediente.
- Texto en pantalla: El documento, en la plataforma oficial.

**Escena 6. Chulear lo revisado (1:10 a 1:22)**

- Pantalla: sección Por revisar; se seleccionan dos novedades y se pulsa el botón de marcar. Aparece el mensaje Novedades seleccionadas marcadas como revisadas y baja el contador.
- Locución: Cuando ya verificó una novedad en la fuente oficial, chulee. Puede marcar varias a la vez, y el contador de pendientes se actualiza.
- Texto en pantalla: Chulee lo que ya revisó.

**Escena 7. Cierre (1:22 a 1:30)**

- Pantalla: aviso permanente al pie de la bandeja.
- Locución: Atalaya no reemplaza la notificación del despacho ni cuenta términos por usted. Úselo como punto de partida y confirme siempre en la fuente.
- Texto en pantalla: Atalaya no notifica. Usted decide.

Nota de producción sobre el semáforo: la decisión del 12 de diciembre de 2026 sobre vencimientos adopta la línea de tiempo neutra, sin colores de urgencia, y deja los colores solo para fechas registradas por el propio abogado, sujetos a validación con abogados reales. Otra decisión del mismo día valora un semáforo con cálculo asistido de días hábiles, y el README mantiene el principio de que Atalaya no cuenta términos. Este guion sigue la versión más prudente. Si el equipo activa el cálculo asistido, la escena 4 debe reescribirse y verificarse contra lo que haga el prototipo.

## Guion 3. Despacho judicial: correo oficial, audiencias del día y solicitudes de acceso

Duración estimada: 80 segundos.

**Escena 1. Apertura (0:00 a 0:08)**

- Pantalla: pantalla de ingreso para despachos.
- Locución: Atalaya también ofrece una vista para despachos judiciales, pensada para ordenar el día sin cambiar las plataformas oficiales.
- Texto en pantalla: Vista para despachos.

**Escena 2. Ingreso con correo oficial (0:08 a 0:22)**

- Pantalla: campo de correo con un dominio ficticio de ejemplo y mensaje de validación.
- Locución: El despacho ingresa con su correo oficial. La vista está pensada para las cuentas institucionales del despacho.
- Texto en pantalla: Ingreso con el correo oficial del despacho.

**Escena 3. Audiencias del día (0:22 a 0:40)**

- Pantalla: lista de audiencias del día con hora, radicado ficticio y fuente; una audiencia reprogramada muestra el valor anterior.
- Locución: Al entrar, el despacho ve las audiencias del día con su hora y su fuente. Si una audiencia se reprogramó, se muestra también la fecha anterior, para evitar confusiones.
- Texto en pantalla: Audiencias de hoy.

**Escena 4. Solicitudes de acceso (0:40 a 1:02)**

- Pantalla: bandeja de solicitudes de acceso; cada solicitud trae la marca de verificación contra el Registro Nacional de Abogados (SIRNA). Se abre una y aparecen los botones para aprobar o rechazar.
- Locución: Las solicitudes de acceso de los abogados llegan en una sola bandeja. Cada una viene contrastada con el Registro Nacional de Abogados, SIRNA, para que el despacho vea si la tarjeta profesional figura vigente en ese registro. La decisión de conceder o negar el acceso sigue siendo del despacho.
- Texto en pantalla: Solicitud contrastada con SIRNA. Decide el despacho.

**Escena 5. Cierre (1:02 a 1:20)**

- Pantalla: aviso al pie y enlace a la plataforma oficial.
- Locución: Atalaya solo lee lo que las fuentes publican, no copia el expediente y no reemplaza la notificación que hace el despacho. Cada dato lleva su fuente, su fecha de consulta y el enlace al original.
- Texto en pantalla: Fuente, fecha y enlace. La notificación la hace el despacho.

Nota de producción: el repositorio todavía no documenta la vista para despachos, el ingreso con correo oficial ni la verificación contra SIRNA. Antes de grabar, el equipo debe confirmar que esas pantallas existan en el prototipo y definir qué dato exacto se contrasta. La consulta al SIRNA requiere el aval de la entidad que lo administra; mientras no exista, la escena 4 debe rotularse como diseño propuesto. Lo único que hoy respalda la documentación es la comparación de texto entre el remitente de un correo y el correo oficial registrado de un despacho, que no es una autenticación.

## Pendientes antes de grabar

1. Confirmar en el prototipo cada pantalla que aparece en los guiones y ajustar los nombres de botones y secciones a los reales.
2. Resolver la versión del semáforo que se mostrará (guion 2, escena 4).
3. Confirmar la existencia y el alcance de la vista para despachos y de la verificación contra SIRNA (guion 3).
4. Revisar ortografía, cohesión y fluidez de la locución final antes de publicar.
