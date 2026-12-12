# Atalaya GovCol: propuesta al Consejo Superior de la Judicatura

Borrador para conversación institucional. Atalaya GovCol es una propuesta presentada al reto de la Rama Judicial en el GovTech Hackathon 2026. Hoy es un prototipo con datos ficticios y no constituye un servicio operativo de la Rama Judicial.

## El problema

Quien tiene procesos ante la justicia no cuenta hoy con un lugar único para saber qué pasó en ellos. La información existe, pero está repartida en seis lugares que no se comunican entre sí: el correo y cinco plataformas (SGDE, SAMAI, CPNU, Publicaciones Procesales y el SIUGJ). En Publicaciones Procesales no se puede buscar por radicado; en SAMAI el acceso se pide uno por uno. Abogados, entidades y ciudadanos revisan a diario, proceso por proceso, sin la certeza de haberlo visto todo. Esa búsqueda repetida también recae sobre los despachos, en forma de correos y solicitudes que se atienden a mano.

## Qué propone Atalaya

Una bandeja única que muestra solo lo que cambió en los procesos que cada usuario registra. Cada dato dice de qué fuente salió, cuándo se consultó y lleva al original. Si una fuente falló o no cubre un proceso, se dice de forma expresa: que no haya novedades nunca se confunde con que no se pudo consultar. El expediente se abre en la plataforma oficial donde reposa; Atalaya no guarda copia, no gestiona procesos y no recibe memoriales.

## Beneficio para cada actor

**Juzgados y despachos.** Tres funciones propuestas, por validar con despachos reales:

- Verificación previa en el SIRNA de las solicitudes de acceso al expediente: la solicitud llega al despacho con la vigencia de la tarjeta profesional del abogado ya comprobada, en lugar de verificarla caso por caso. Queda pendiente confirmar las condiciones de consulta del SIRNA.
- Menos correos manuales: cuando las partes ven las actuaciones publicadas, con su fuente y un enlace a la plataforma oficial, disminuye la necesidad de escribir al despacho para preguntar qué pasó o pedir de nuevo un enlace. Los canales del despacho se muestran verificados, lo que ayuda a prevenir estafas que suplantan juzgados.
- Agenda de audiencias: las partes ven las fechas que el despacho ya publicó, con la leyenda de que Atalaya no las calcula, y pueden llevarlas a su calendario.

**Abogados, firmas y entidades.** Una consulta diaria busca reemplazar el recorrido por seis lugares. La cartera se carga de una vez, las novedades se agrupan por proceso, la misma actuación vista en dos fuentes se muestra una sola vez cuando su identidad está validada, y el estado de las fuentes es público. Para quien vigila muchos procesos se ofrece una API y un servidor MCP de solo lectura sobre su propia cartera.

**Ciudadanos.** Consulta por radicado, sin búsqueda por nombre de persona, en lenguaje claro y con el texto original al lado. En el piloto, la ciudadanía en causa propia participa por conducto de un consultorio jurídico, con un supervisor que mantiene la vigilancia.

## Por qué conviene que la Rama exponga interfaces oficiales de datos

Hoy la única forma de reunir esta información es leer páginas pensadas para personas, o pagar intermediarios que lo hacen. Esa lectura automática tiene tres costos para la Rama:

1. **Carga duplicada.** Cada interesado consulta por su cuenta el mismo proceso. Por ejemplo, en un proceso hipotético con diez demandados, si el demandante y cada demandado vigilan sus novedades, serían once consultas sobre el mismo expediente para conocer la misma actuación. Si eso se multiplica por todas las plataformas privadas y todos los usuarios, la Rama termina atendiendo muchas veces la misma pregunta.
2. **Fragilidad.** Un cambio en una página rompe a quien la lee, sin aviso y sin que la Rama sepa quién dependía de ella. Los errores de lectura terminan atribuidos a la fuente oficial.
3. **Pérdida de control.** La Rama no sabe quién consulta, con qué frecuencia ni para qué, y no puede fijar condiciones sobre datos personales o procesos con reserva.

Una interfaz oficial (API) documentada por radicado, versionada, con aviso de cambios, límites de uso pactados y acceso identificado podría invertir esa situación: una consulta autorizada serviría a todos los interesados registrados en un proceso, la Rama decidiría qué datos expone y a quién, y los servicios de terceros dejarían de depender de páginas internas. Atalaya se compromete, a cambio, a consultar solo por radicado y sobre procesos registrados, con identificación veraz en cada petición, frecuencia pactada, sin persistir nombres de partes y con suspensión inmediata ante cualquier aviso o bloqueo. Si las plataformas llegan a ofrecer una consulta integrada, los conectores de Atalaya se simplifican o desaparecen; preferimos ser prescindibles a competir con las plataformas oficiales.

## Ruta de piloto y convenio

1. **Conversación técnica** con los equipos de cada plataforma para acordar una vía de consulta autorizada: pronunciamiento escrito sobre la consulta automatizada, API oficial o convenio de interoperabilidad, ambiente o radicados de prueba oficiales y límites de uso formales. Ninguna fuente recibe tráfico automatizado real sin aval escrito.
2. **Convenio de piloto cerrado.** La propuesta es que el responsable del tratamiento sea una universidad o su consultorio jurídico aliado, con el equipo técnico como encargado y la Rama como aliada institucional sin acceso a los datos. El convenio lleva anexo de encargo de tratamiento y cada participante da autorización previa, expresa e informada. Mientras no se firme, el piloto no recibe datos reales.
3. **Piloto en paralelo.** Empieza con litigantes que ya conocen sus radicados y con un consultorio jurídico; una entidad pública entraría después. Nadie deja su revisión habitual. Sobre una cartera conocida se miden las novedades omitidas, el retraso de detección, los duplicados y el comportamiento ante la caída de una fuente. Los umbrales se fijan antes de empezar.
4. **Informe al Consejo** con la recomendación de operación a largo plazo: servicio propio de la Rama u operación por un tercero mediante convenio.

## Riesgos y cómo se mitigan

| Riesgo | Mitigación |
|---|---|
| Procesos con reserva y menores de edad | El piloto deja por fuera lo penal y los procesos con reserva. Atalaya no copia documentos: enlaza a la plataforma oficial, que controla el acceso. Se propone una lista de exclusión por especialidad y clase de proceso revisada por jurídica |
| Datos personales (Ley 1581 de 2012) | No hay búsqueda por nombre ni por documento, y no se arman perfiles. No se guardan nombres de partes y los avisos llevan solo alias y radicado. Política de tratamiento, autorización y roles definidos antes de cualquier dato real |
| Que se tome como canal de notificación | Aviso permanente en cada novedad: no reemplaza la notificación del despacho. Atalaya no cuenta términos; la agenda muestra solo fechas publicadas por la fuente |
| Confianza en una fuente que falló | Cada consulta queda registrada con su resultado y una fuente caída se muestra de forma expresa |
| Que el nombre sugiera un servicio oficial | La interfaz aclara que es una propuesta al reto y no un servicio de la Rama; si genera confusión, el nombre se cambia |
| Dependencia de un intermediario comercial | La consulta en vivo de hoy pasa por un intermediario; la salida es justamente el acceso oficial que aquí se propone |

## Lo que pedimos

Una mesa de trabajo con los equipos de las plataformas para acordar una vía de consulta autorizada y el marco de un convenio de piloto. El código es abierto, con licencia MIT, de modo que el modelo de datos común y el contrato de conectores pueden servirle a la Rama aunque no adopte el resto.

Equipo Atalaya GovCol
