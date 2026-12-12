# Atalaya: guion de demostración de un minuto

Borrador del 12 de diciembre de 2026. Atalaya GovCol es una propuesta para el reto de la Rama Judicial en el GovTech Hackathon 2026; no es un servicio de la Rama Judicial. Todo lo que aparece en pantalla son datos ficticios de demostración.

Objetivo del minuto: mostrar la unificación. Cuatro procesos ficticios repartidos en CPNU, SAMAI, Publicaciones Procesales y Sistema de Audiencias quedan en una sola bandeja, con el semáforo de fuentes, la línea de tiempo del expediente, un auto con su anexo y el sello de tiempo de cada dato.

Guion completo de cinco minutos: [presentacion.md](../presentacion.md). Sustento de cada afirmación: [README.md](../../README.md), [vision.md](../vision.md), [defensa-jurado.md](../defensa-jurado.md) y [decisiones](../decisiones/).

---

## Versión de un minuto

| Tiempo | En pantalla | Qué se dice |
|---|---|---|
| **0:00–0:12** · El problema | Cuatro ventanas en mosaico, una por plataforma: CPNU, SAMAI, Publicaciones Procesales y Sistema de Audiencias. En cada una, un radicado ficticio distinto. Rótulo fijo arriba: "Datos ficticios de demostración". | "Cuatro procesos, cuatro plataformas. Hoy, para saber si algo cambió, hay que entrar a cada una, radicado por radicado, todos los días." |
| **0:12–0:24** · Una sola bandeja | Las cuatro ventanas se cierran y queda `/bandeja`. Cuatro grupos, uno por proceso, con su alias, su radicado y la sigla de la fuente (CPNU, SAMAI, PUB y la del Sistema de Audiencias). Arriba, el grupo "Con novedades". | "Atalaya los reúne en una sola bandeja. Arriba, solo lo que cambió desde su última visita, agrupado por proceso y con la plataforma de origen a la vista." |
| **0:24–0:36** · El semáforo | Acercamiento a la tira de estado de fuentes: CPNU y SAMAI con círculo y chulo, "Funcionando"; una fuente con triángulo, "Con fallas"; Sistema de Audiencias con anillo hueco, "Sin conector todavía". Cada estado lleva forma y texto, no solo color. | "El semáforo dice qué fuente respondió hoy, cuál falló y cuál todavía no tiene conector. 'Sin cambios' y 'no pudimos consultar' se muestran por separado." |
| **0:36–0:48** · Línea de tiempo y auto con anexo | Se abre la ficha en `/proceso`. Línea de tiempo numerada como folios, de la más reciente a la más antigua. Se despliega la fijación en estado del 9 de diciembre de 2026, con sus dos anexos: el estado y el auto notificado por estado. | "En la ficha, el expediente es una línea de tiempo numerada. Esta novedad es un auto notificado por estado, con su anexo a un clic, sin copiar el expediente." |
| **0:48–1:00** · Sello de tiempo y cierre | Acercamiento al sello de procedencia bajo la actuación: número, sigla PUB, "Consultado" con fecha y hora (06:24 en los datos de demostración) y "Ver original (fuente externa)". Corte a la lámina final: marca, "Propuesta para el reto de la Rama Judicial, GovTech Hackathon 2026", "Datos ficticios" y atalayagovcol.tech. | "Cada dato lleva su sello: de qué fuente salió, a qué hora lo consultamos y el enlace al original. Atalaya no notifica ni cuenta términos: le dice qué cambió y dónde mirarlo." |

Narración: unas 135 palabras, que caben en un minuto a ritmo pausado. Si el tiempo aprieta, se recorta la segunda frase del bloque del semáforo.

---

## Notas para quien presenta

Estas notas no se leen en voz alta. Evitan que la demostración prometa algo que el prototipo no hace.

1. **El semáforo es de fuentes, no de términos.** Muestra el estado de cada fuente según el indicador 8.4 de `docs/diseno/sistema/DESIGN.md`: forma, color y texto, porque el color nunca habla solo. El semáforo de términos con cálculo asistido fue calificado de alto valor en la decisión del 12 de diciembre de 2026, pero con condiciones que el prototipo no cumple todavía, y la decisión sobre vencimientos descartó que Atalaya calcule y coloree plazos. En esta demostración no se muestra ni se menciona un semáforo de términos.
2. **La línea de tiempo no lleva colores de urgencia.** Es la línea numerada del expediente (8.3 del sistema de diseño). Si dos fuentes no coinciden, se muestran las dos versiones con la marca de diferencia; Atalaya no decide cuál es la correcta.
3. **Unificar no es fusionar.** La bandeja reúne los procesos en un solo lugar, pero reconocer que dos actuaciones de plataformas distintas son la misma es un objetivo pendiente de validación. No decir que Atalaya elimina duplicados entre fuentes.
4. **Cobertura real de cada fuente.** CPNU y SAMAI se consultan a través de Croma, y el intermediario se nombra si alguien pregunta. En Publicaciones Procesales la implementación autorizada es llevar al usuario al portal oficial con los filtros; los estados y anexos de la demostración son ficticios y enlazan a direcciones de ejemplo. El conector del Sistema de Audiencias está en desarrollo: por eso el semáforo lo muestra "Sin conector todavía" y su proceso en la bandeja debe ir rotulado como ejemplo ficticio.
5. **El sello separa tres fechas.** Fecha de la actuación, fecha de publicación y hora de consulta son campos distintos. En la toma del sello se ve la hora de consulta, no se insinúa que sea la fecha de notificación.
6. **Pie visible en toda la grabación:** "Herramienta independiente. No es un servicio de la Rama Judicial."

## Pendientes antes de grabar

- Preparar el proceso ficticio del Sistema de Audiencias para la bandeja: hoy `web/data/demo.ts` no trae un proceso con esa procedencia. Debe ir rotulado como ejemplo y sin simular una consulta que no existe.
- Confirmar la sigla que usará el Sistema de Audiencias en el sello y en el semáforo; el catálogo de siglas del sistema de diseño solo cubre las seis fuentes del reto.
- Confirmar que la tira de fuentes muestra los cuatro estados del semáforo con datos ficticios.
- Revisar que ningún dato real aparezca en pantalla, capturas ni video, y que no haya llaves visibles en terminal, pestañas ni historial.
- Ensayar con reloj dos veces.

---

## Versión de tres minutos para la reunión con la Rama Judicial

Mismo recorrido, con más tiempo para la cobertura declarada y para lo que pedimos. Tono de conversación de trabajo, no de tarima.

| Tiempo | En pantalla | Qué se dice |
|---|---|---|
| **0:00–0:20** · Qué es y qué no es | Portada de atalayagovcol.tech con el rótulo "Datos ficticios" y el pie de herramienta independiente. | "Atalaya GovCol es nuestra propuesta para el reto de la Rama Judicial en el GovTech Hackathon. Es un prototipo con datos ficticios: no es un servicio de la Rama, no notifica y no reemplaza el expediente. Lo que hace es decirle a cada usuario qué cambió en sus procesos y llevarlo a la plataforma oficial donde reposa el expediente." |
| **0:20–0:45** · El problema | Lámina con los seis lugares del reto y su limitación: correo, SGDE, SAMAI, CPNU, Publicaciones Procesales y Gestor SIUGJ. Luego, el mosaico de cuatro plataformas con un proceso ficticio en cada una, incluido el Sistema de Audiencias. | "La información existe, pero está repartida en lugares que no se comunican entre sí. Quien sigue varios procesos los revisa a diario, uno por uno y plataforma por plataforma, sin certeza de haberlo visto todo." |
| **0:45–1:15** · Una sola bandeja | `/bandeja` con los cuatro procesos agrupados: "Con novedades" arriba, "No pudimos consultar" en segundo lugar y "Sin cambios detectados" plegado al final. Cada grupo con alias, radicado y siglas de fuente. | "El usuario registra sus radicados una sola vez. Atalaya consulta las fuentes y muestra solo lo que cambió desde su última visita. Lo que no se pudo consultar aparece en su propio grupo, a la vista. La bandeja reúne los procesos; no fusiona actuaciones de plataformas distintas mientras no podamos asegurar que son la misma." |
| **1:15–1:40** · El semáforo y la cobertura | `/fuentes`: estado de cada fuente con forma y texto, último intento y último éxito en columnas separadas, procesos afectados y enlace a cada plataforma. El Sistema de Audiencias aparece "Sin conector todavía". | "Este semáforo es la parte que casi nadie muestra: qué fuente respondió hoy, cuál falló y qué no cubrimos. CPNU y SAMAI los consultamos a través de un intermediario, y lo decimos. Para Publicaciones Procesales llevamos al usuario al portal oficial con los filtros; el Sistema de Audiencias y SIUGJ tienen conectores en desarrollo. Lo que no cubrimos se declara como fuera de cobertura, no como sin cambios." |
| **1:40–2:10** · Línea de tiempo y auto con anexo | `/proceso`: línea de tiempo numerada del expediente. Se abre el auto notificado por estado del 9 de diciembre de 2026, con el estado y el auto como anexos. Luego, una entrada con la marca de diferencia entre fuentes. | "En la ficha, el expediente es una lista numerada de actuaciones, como folios. Este auto llegó notificado por estado y trae su anexo a un clic; Atalaya no guarda copia. Cuando dos fuentes no coinciden, mostramos las dos versiones y marcamos la diferencia: no decidimos cuál es la correcta." |
| **2:10–2:30** · Sello de tiempo y agenda | Acercamiento al sello: sigla, "Consultado" con fecha y hora, "Ver original (fuente externa)". Luego `/agenda` con la nota fija "Atalaya no cuenta términos". | "Cada dato dice de qué fuente salió, cuándo lo consultamos y lleva al original. La agenda solo muestra las fechas que publica la fuente; el cómputo de términos sigue siendo del abogado, sobre el expediente oficial." |
| **2:30–3:00** · Lo que pedimos | Lámina con las cuatro peticiones, una por línea. Cierre con la marca y atalayagovcol.tech. | "Para pasar de la demostración a un piloto cerrado necesitamos a la Rama en cuatro frentes: un canal oficial de datos de actuaciones por radicado; el directorio de correos de los despachos en formato abierto y fechado; consulta por radicado en Publicaciones Procesales; y claridad sobre qué datos de las consultas públicas pueden almacenarse y mostrarse. Con eso, Atalaya puede ayudar a que la ciudadanía y los abogados vean una Rama Judicial tecnológica, organizada y confiable." |

### Preguntas que pueden surgir en la reunión

| Pregunta | Respuesta |
|---|---|
| ¿Atalaya calcula términos o tiene un semáforo de vencimientos? | No. El semáforo que mostramos es del estado de las fuentes. Un semáforo de términos solo se consideraría con la fecha de notificación confirmada por el abogado, el conteo visible día por día y sin prometer que un término no se vencerá; hoy no está en el prototipo. |
| ¿Por qué el Sistema de Audiencias aparece sin conector? | Porque su conector está en desarrollo y preferimos declararlo antes que mostrar una consulta que no existe. |
| ¿Copian los documentos del expediente? | No. El anexo se abre en la plataforma oficial. Atalaya conserva metadatos de cada consulta: fuente, hora, resultado y enlace. |
| ¿Quién responde por los datos personales en un piloto? | Está pendiente identificar a la entidad responsable del tratamiento. Mientras no se firme el convenio, el piloto no recibe datos reales. |
| ¿Qué pasa si una fuente cambia o se cae? | El proceso pasa a "no pudimos consultar" con el detalle del motivo. Una consulta fallida no se presenta como "sin novedades". |
