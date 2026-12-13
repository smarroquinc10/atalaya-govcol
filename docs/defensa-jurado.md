# Defensa ante el jurado: Atalaya GovCol (versión 3)

Atalaya GovCol es la propuesta que [ENTIDAD RESPONSABLE] presenta al reto de la Rama Judicial en el GovTech Hackathon 2026: una bandeja única de novedades de procesos que hoy están en seis lugares (correo, SGDE, SAMAI, CPNU, Publicaciones Procesales y Gestor SIUGJ). Sitio: https://atalayagovcol.tech (respaldo: https://atalaya-govcol.vercel.app). El prototipo usa datos ficticios y no constituye un servicio operativo de la Rama Judicial.

Las respuestas salen de los documentos del proyecto: el plan y el diseño que sustentaron la versión 1, el guion de presentación, la propuesta de arquitectura de indexación, el análisis de roles y la priorización del piloto. Cuando esos documentos no resuelven algo o no coinciden entre sí, la respuesta lo dice como riesgo o pendiente. “Hoy” se refiere a lo que muestra el prototipo; “el diseño” y “la propuesta”, a lo que no está construido o no consta como construido. Son 8 preguntas técnicas, 9 jurídicas y 8 de negocio, más la pregunta transversal de la sección 5.


## Actualización operativa del 12 de diciembre de 2026

Esta versión incorpora las decisiones posteriores del operador: espejo completo
de datos públicos, cálculo de términos con datos confirmados y conservación de
las funciones de perfiles, fases y semáforo. Los historiales de revisión al final
del documento describen versiones anteriores y no modifican estas decisiones.

La consulta individual conserva el respaldo público de CPNU. SAMAI entrega las
actuaciones y los datos públicos disponibles; no se limita a ubicar un expediente.
Las cuentas y la bandeja de despacho siguen siendo una demostración local.
El formulario de solicitud de acceso prepara un borrador que el abogado envía
desde su correo registrado en SIRNA al buzón institucional del despacho. No
acredita identidad, representación ni control de un buzón. No crea un directorio
de correos. Las verificaciones corresponden al despacho antes de decidir el acceso.

## 1. Preguntas y respuestas

### Jurado técnico

**1. ¿Qué pasa si Croma o una fuente cambia sin aviso?**

Hay que separar dos cosas. En la demostración, la única consulta en vivo sale por la API de Croma. Si falla, el guion prevé un solo reintento, mostrar el fallo como “no pudimos consultar” y seguir con una respuesta grabada, rotulada como datos de demostración. En la propuesta de arquitectura, que es diseño y no está implementada, cada fuente va detrás de su propio adaptador, para que se rompa ese conector y no los demás, y Croma queda como contraste por muestreo. Una consulta fallida no produce “sin novedades”. Para el caso difícil, una fuente que sigue respondiendo con forma válida pero incompleta, se proponen controles de integridad y de cambios de formato; no garantizan detectar todas las omisiones. No evitamos la rotura; buscamos que no pase en silencio. El riesgo de fondo sigue: ninguna fuente publica un contrato técnico ni un límite de uso, y las condiciones de Croma por escrito están pendientes.

*Nota para el equipo: el guion de presentación y la arquitectura le dan a Croma papeles distintos para el piloto. El guion lo trata como proveedor de datos, condicionado a condiciones escritas y cupo suficiente; la arquitectura propone consulta directa con aval escrito y Croma solo como contraste. Cierren esa decisión antes de la defensa.*

**2. ¿Cómo escala a todos los despachos del país?**

La unidad de carga es el radicado registrado por un usuario, no el despacho: no recorremos el universo de procesos. La excepción es Publicaciones Procesales, que se consulta por despacho y fecha. Ahí la carga crece con los despachos donde nuestros usuarios tienen procesos, y una misma lectura debería servir a todos los usuarios de ese despacho. No tenemos pruebas de carga. La propuesta de arquitectura trae un cálculo de capacidad con supuestos declarados, que no es una medición. Su conclusión es que la consulta masiva a portales públicos no es viable y que la cobertura nacional depende de un canal oficial acordado con la Rama Judicial. En la demostración el límite es otro: el guion habla de un cupo de 150 consultas en vivo al mes por Croma, condición que no tenemos confirmada por escrito y que alcanza para muy pocos procesos vigilados a diario.

*Nota para el equipo: no citen como hechos las cifras de despachos ni de procesos de SAMAI del planteamiento del reto. Los documentos del proyecto reconocen que no tienen fuente confirmada. Si el jurado las menciona, digan que son del reto y que no las usamos hasta confirmar fuente y fecha.*

**3. ¿Cómo distinguen “no pasó nada” de “no pudimos consultar”?**

En el diseño, cada consulta deja un registro con fuente, proceso, hora y resultado. El usuario ve tres estados: con novedades, sin novedades y no se pudo consultar. El tercero siempre lleva el detalle, y ese detalle separa casos que no son lo mismo:

- La fuente falló o bloqueó la consulta.
- El formato de la respuesta cambió.
- La respuesta llegó parcial.
- Se agotó el cupo de consultas.
- La fuente no cubre ese proceso.
- El proceso no se encontró en la fuente.

Ningún resultado ambiguo se traduce en “sin novedades”. El motor solo compara consultas exitosas entre sí; la primera es línea base y no genera avisos. Eso tiene un costo: al registrar un proceso mostramos las actuaciones que ya existen, pero no avisamos sobre ellas, aunque haya un término corriendo; el usuario debe revisarlas. El otro límite es una fuente que responde bien y está incompleta. Para eso se proponen controles de integridad y de cambios de formato, que no garantizan detectar todas las omisiones. Por eso “sin novedades” significa “no encontramos cambios en lo que pudimos leer”, no “no hay nada”.

*Nota para el equipo: el guion dice “sin cambios detectados” y “fuera de cobertura”; la arquitectura dice “sin novedades” y agrupa todo lo demás en “no se pudo consultar” con detalle. Recomendación: escojan una sola etiqueta visible y úsenla en la demostración, el guion y este documento.*

**4. ¿Cómo deduplican y qué hacen si dos fuentes se contradicen?**

“Una actuación, varias fuentes” es un objetivo pendiente de validación, no una función. La propuesta de arquitectura identifica cada actuación dentro del registro de una misma fuente y une los registros de dos plataformas solo por radicado exacto. No define todavía cómo reconocer que dos actuaciones de plataformas distintas son la misma. Mientras esa identidad sea incierta, mostramos registros separados, cada uno con su fuente, porque fusionar de más podría ocultar una novedad. Si las fuentes difieren, mostramos las dos versiones y marcamos la diferencia; Atalaya no decide cuál es la correcta. La necesidad la vimos en un informe de una plataforma comercial, donde la misma actuación aparecía repetida en la consulta unificada y en SAMAI; es una sola observación. También falta cotejar con la norma la estructura del radicado, de la que dependen las reglas propuestas para recursos y cambios de despacho.

**5. Los estados vienen en PDF, algunos escaneados. ¿Y si la extracción omite un radicado?**

Puede pasar, y es de los riesgos más serios, porque se vería como un “sin novedades” de una consulta exitosa. Por eso siempre enlazamos el documento completo. No hemos medido la calidad de la extracción; incluso el formato de los documentos es un supuesto por verificar. Hasta medirla, la interfaz debe advertir que la lectura de esa fuente es automática y puede omitir registros.

**6. ¿Para qué usan modelos de lenguaje y qué pasa si se equivocan?**

En el diseño son opcionales y hacen dos cosas: clasificar el tipo de actuación y redactar una explicación en lenguaje claro, solo sobre texto ya público. La detección de novedades no depende de ellos, porque es una comparación entre consultas. La explicación lleva marca visible y el texto original al lado. Un error de clasificación podría dejar sin la marca “para revisar” una actuación importante, pero la novedad aparecería de todas formas. No tenemos mediciones de acierto y no vamos a citar ninguna.

**7. ¿Cómo entra la cartera inicial? Nadie va a digitar cincuenta radicados.**

En la demostración hay un flujo: se pega una lista de radicados ficticios, con guiones o sin ellos. El prototipo señala cuál está mal y por qué, pide confirmar que el proceso es el del usuario y muestra las últimas actuaciones antes de empezar a vigilarlo. La confirmación importa porque, según la arquitectura, la estructura conocida del radicado no tiene dígito de verificación y un error de digitación no se detecta por la forma. Lo que no sabemos es si ese flujo le sirve a quien tiene una cartera grande: no lo hemos probado con usuarios. Subir un archivo y asociar despachos siguen sin definir. Es lo primero por validar en la investigación del Hito 1, porque sin incorporación de procesos no hay novedades que mostrar.

*Nota para el equipo: confirmen si pegar la lista es una decisión de producto aprobada o solo el flujo de la demostración. El guion lo presenta como punto de partida; la versión 1 de este documento lo tenía como opción por evaluar.*

**8. El correo es el canal más sensible. ¿Cómo lo protegen y qué pasa con la suplantación?**

No pedimos acceso al buzón ni contraseñas. En el diseño, el usuario reenvía a una dirección propia en Atalaya, con autorización expresa y revocable, y la finalidad se limita a detectar avisos judiciales. El control contra la suplantación está pendiente de diseño y validación. En un reenvío manual, el remitente que recibe Atalaya es el propio usuario y el dominio del despacho queda como texto que cualquiera puede escribir. Una redirección que conserve los encabezados tampoco basta por sí sola: conservar encabezados, o encontrar la dirección en un directorio, no demuestra que el mensaje sea auténtico. La arquitectura propone combinar la validación técnica del correo (SPF, DKIM y DMARC) con el cotejo del remitente contra los canales oficiales de cada despacho. Por eso le pedimos a la Rama un directorio de correos abierto y fechado. Nada de eso está probado. Mientras tanto, el correo se trata como una señal por confirmar: solo dispara una verificación en la fuente y nunca se presenta como novedad confirmada. Sin un control validado, el canal no se activa. Tampoco están resueltos los formatos distintos por despacho ni los enlaces que vencen. Por eso el correo entra en el Hito 3 y no antes.

### Jurado jurídico

**9. ¿Cómo garantizan que no se pierda un término?**

No lo garantizamos. Atalaya no es un canal de notificación; el cálculo de términos requiere datos confirmados y cada aviso lleva el texto “Aviso informativo; no reemplaza la notificación del despacho”. Lo que buscamos es reducir la omisión silenciosa: fuente y hora de consulta en cada dato, fuentes fallidas visibles y marca “para revisar” en autos, sentencias y traslados. Esa marca depende de la clasificación por modelos de lenguaje, que es opcional y cuyo acierto no hemos medido; sin ella, la novedad aparece igual, pero sin prioridad. El riesgo de confianza excesiva existe y lo tenemos documentado. Los abogados con quienes hablamos coinciden en que la revisión de fondo sigue siendo de una persona.

**10. Hábeas data: las partes de un proceso no les han dado autorización. ¿Con qué base tratan sus datos?**

Es el punto jurídico menos resuelto. Partimos de que un dato consultable en una fuente pública no habilita cualquier uso. Las decisiones de diseño reducen el tratamiento:

- No hay búsqueda por nombre ni por documento, ni se arman perfiles.
- En CPNU y SAMAI solo se consultarían radicados registrados. La excepción es Publicaciones Procesales: ahí se lee el estado completo del despacho, que trae procesos de terceros. La arquitectura propone no guardar los radicados que nadie registró; no está decidido.
- Las partes, anotaciones y documentos públicos se conservan como los publica la fuente, para todos los perfiles. Se excluye lo que la fuente marca como reservado.
- No se copian los documentos del expediente.

Qué sí se propone conservar:

- Las actuaciones de cada radicado registrado, porque sin ellas no se puede comparar.
- Los metadatos de cada consulta: fuente, hora, resultado y enlace.
- Las respuestas públicas de las fuentes, con sus partes y anotaciones completas. Los roles solo restringen las acciones de trabajo y los datos privados.

Los plazos de retención son propuesta, no decisión.

Falta definir con asesoría jurídica los roles de tratamiento (responsable y encargado), la política, el texto de autorización y la atención a titulares, incluidos los que no tienen cuenta. [ENTIDAD RESPONSABLE] es quien presenta la propuesta; eso no la convierte por sí solo en responsable del tratamiento ni en operador técnico, y ambos papeles siguen por definir. Todavía no tenemos un concepto jurídico sobre la base del tratamiento bajo la Ley 1581 de 2012 (por verificar).

**11. La política de tratamiento aparece en el Hito 3, pero desde el Hito 1 un usuario registra radicados. ¿Van a tratar datos sin política?**

Tal como estaba escrito el plan, la objeción es válida. El documento de política se entrega en el Hito 3, pero las definiciones mínimas (roles de tratamiento, finalidad, autorización) deben existir antes de que un usuario real registre un radicado real. Por eso pasaron al primer hito. Hasta entonces no hay excepción para datos reales: la demostración y las pruebas del repositorio usan datos ficticios y respuestas simuladas. Que una consulta la haga solo el equipo no cambia las condiciones de acceso ni de tratamiento. Validar un conector contra una fuente real es una actividad aparte, fuera de la demostración. Exige aval escrito de esa fuente, las definiciones mínimas y, según la arquitectura, una evaluación de impacto en datos personales antes de la primera ingesta real.

**12. ¿Tienen permiso para consultar de forma automatizada CPNU, SAMAI y Publicaciones Procesales?**

Hoy no tenemos autorización escrita de ninguna plataforma, y no conocemos términos de uso que permitan o prohíban la consulta automatizada. Que el archivo `robots.txt` de Publicaciones Procesales no restrinja rutas no equivale a un permiso. El de SAMAI veda las páginas de detalle, y la consulta de procesos del SIUGJ tiene captcha y queda manual. Nuestras reglas son cuatro:

- Ninguna fuente recibe tráfico automatizado real sin aval escrito para esa fuente. Esto vale también para las pruebas del equipo.
- Detenernos ante cualquier captcha o bloqueo, sin rodearlo.
- Consultar con frecuencia conservadora, dentro de lo que el aval permita.
- Identificar cada petición con el contacto del proyecto.

Sin aval, los hitos 1 y 2 quedan como prototipo con datos ficticios y respuestas simuladas. En SAMAI no usamos la cuenta del usuario sin aval del Consejo de Estado. Hay que distinguir el pasado del futuro. Los documentos técnicos registran un reconocimiento ya hecho de algunas fuentes, por ejemplo cómo responde la CPNU a un radicado y una prueba de búsqueda en SAMAI. Hacia adelante, no hay pruebas contra fuentes reales sin aval. La consulta en vivo de la demostración no va a los portales: sale por la API de Croma, cuyas condiciones de uso y origen de datos también están pendientes por escrito.

*Nota para el equipo: digan con exactitud qué consultas de reconocimiento se hicieron, a qué fuentes, cuándo y si fueron manuales o automatizadas; los documentos no lo precisan y el jurado lo va a preguntar. La arquitectura menciona un aval del gobierno que no está verificado por escrito: no lo citen como permiso.*

**13. Un abogado les reenvía correos con información de sus clientes. ¿Y el secreto profesional?**

Es un riesgo identificado: esos correos pueden traer datos de terceros, datos sensibles e información cubierta por secreto profesional. Las salvaguardas diseñadas son la finalidad limitada a detectar avisos judiciales, la autorización expresa y revocable, y una pantalla para revocar, exportar y borrar. Pero esa autorización es del abogado: no cubre a su cliente ni a los terceros que aparecen en el correo, y el deber de secreto es del abogado. No sabemos si reenviar esos correos es compatible con el secreto profesional; necesitamos concepto jurídico antes de ofrecer el canal. La arquitectura propone que el contenido solo dispare una verificación en la fuente y que los adjuntos no se abran ni se guarden. Es propuesta: qué parte del correo se conserva y por cuánto tiempo debe quedar en la política antes de activar el canal.

**14. ¿Qué pasa con los procesos con reserva o con menores de edad?**

Atalaya no copia documentos: enlaza a la plataforma oficial, que es la que controla el acceso. Eso reduce la exposición, pero no resuelve el problema, porque las actuaciones de esos procesos también pueden ser sensibles. La priorización del piloto deja por fuera lo penal y los procesos con reserva, limita familia a casos sin menores ni reserva y exige que la interfaz lo declare. No tenemos una forma automática y confiable de saber si un radicado es reservado o involucra menores. La arquitectura propone una lista de exclusión por especialidad y clase de proceso, revisada por jurídica, y no servir ningún dato de un proceso reservado sin una autorización específica. Es propuesta: no está construida ni validada. Pedir una declaración del usuario al registrar el radicado sigue como opción por evaluar.

*Nota para el equipo: la arquitectura es más estricta que la priorización, porque excluye familia completa hasta la revisión jurídica. Unifiquen el criterio.*

**15. El nombre “GovCol” suena oficial. ¿No induce a error?**

Sí puede, y lo tenemos como riesgo. El nombre y una identidad parecida a la de gov.co sugieren un servicio del Estado en operación. Lo preciso es esto: Atalaya GovCol es una propuesta presentada por [ENTIDAD RESPONSABLE] al reto de la Rama Judicial; el prototipo no constituye un servicio operativo de la Rama Judicial. Participar en el reto no equivale a respaldo institucional ni a operación. La interfaz debe decirlo desde ya; para eso no necesitamos permiso de nadie, y el recorrido de la demostración lleva un pie con esa aclaración. Si el nombre o la identidad visual generan confusión, los cambiamos.

*Nota para el equipo: el pie del guion dice “Herramienta independiente”. Revisen que esa palabra sea compatible con la forma en que [ENTIDAD RESPONSABLE] presenta la propuesta.*

**16. Atalaya dice “sin novedades”, el abogado confía y había un auto. ¿Quién responde?**

El régimen de responsabilidad y los términos de uso de Atalaya no están definidos; es trabajo pendiente con asesoría jurídica. Lo que sí está en el diseño es que cada aviso dice que no reemplaza la notificación del despacho e indica qué fuentes se consultaron, a qué hora y cuáles fallaron. En el piloto, además, la vigilancia paralela es obligatoria: nadie deja su proveedor ni su revisión manual durante la validación. No presentamos a Atalaya como sustituto de la revisión profesional; los tres abogados con quienes hablamos dijeron que esa revisión sigue siendo suya. El ciudadano en causa propia no tiene esa revisión de respaldo. Por eso no entra solo al piloto: participa por conducto de un consultorio jurídico, con un supervisor docente que mantiene la vigilancia. Cómo protegerlo en un uso directo sigue sin resolver. Antes de un piloto deben existir términos de uso.

**17. ¿Cómo se presentan los vencimientos sin prometer resultados infalibles?**

El tablero calcula términos a partir de la notificación, la norma y las suspensiones que confirma el usuario. Permite revisar los días incluidos y excluidos. La agenda distingue esos resultados de las fechas publicadas por la fuente. El semáforo acompaña cada color con una forma y un rótulo; no convierte una estimación en un plazo legal. El usuario debe contrastar el resultado con el expediente.

*Actualización del 12 de diciembre: el operador mantuvo el tablero de términos, las fases y el semáforo. Esta respuesta sustituye la restricción anterior.*

### Jurado de negocio

**18. ¿Por qué no usar Monolegal o Litiga?**

Quien ya paga un servicio privado y le funciona puede seguir con él; en el piloto, de hecho, nadie deja su proveedor. No hemos hecho una comparación formal y no afirmamos nada sobre productos que no evaluamos. Tenemos dos observaciones, ninguna generalizable. Una firma nos contó que paga dos plataformas privadas y además le asigna la revisión diaria a un practicante. Y un informe comercial que revisamos repetía la misma actuación en dos fuentes. Ese informe incluye calendario de audiencias y agenda de términos; Atalaya distingue las fechas publicadas de los vencimientos calculados con datos confirmados. No sabemos si esos productos ya muestran procedencia y fallos de consulta, así que no decimos que nadie más lo hace. Nuestra apuesta es otra: procedencia de cada dato, vacíos de consulta declarados, código abierto y un público que incluye a la ciudadanía, por ahora mediante consultorios jurídicos. El código abierto es un compromiso de la propuesta. Solo lo presentaremos como diferencia comprobada con el repositorio accesible y la licencia identificada.

*Nota para el equipo: si el repositorio ya es público, lleven la dirección y el nombre de la licencia. Alineen también el guion de presentación: “la parte que nadie muestra” y su respuesta sobre competidores afirman más de lo que aquí podemos sostener.*

**19. ¿Quién paga?**

No está definido, y es el vacío más grande del lado de negocio. Hay tres papeles que no deben confundirse: quién presenta la propuesta ([ENTIDAD RESPONSABLE]), quién opera el servicio y quién responde por el tratamiento de datos. Los dos últimos no están asignados. El código abierto baja el costo de adoptar, pero operar conectores, monitoreo y soporte cuesta. Vemos dos caminos por validar: que la Rama lo opere como servicio propio o que lo opere un tercero mediante convenio. Ninguno está conversado. Para el piloto, tener un operador identificado es condición de entrada, y hoy no está resuelto. Proponemos que el informe del piloto incluya la recomendación de operación a largo plazo, junto con la de conectores autenticados, que solo se abrirían con aval de la entidad dueña de cada plataforma.

**20. ¿Por qué la Rama adoptaría esto?**

Porque atiende un problema que la propia Rama planteó, sin modificar sus plataformas, aunque les suma consultas y necesita trabajo de sus equipos para acordar el acceso. En el diseño, Atalaya solo lee, no copia los documentos del expediente y devuelve al usuario a la plataforma oficial. Lo que se propone conservar son actuaciones y metadatos de consulta (respuesta 10). El código abierto reduce la dependencia del código, no de quien lo opere. El modelo de datos común y el contrato de conectores le sirven aunque no adopte el resto. No podemos afirmar que vaya a adoptarlo: depende de que sus equipos acuerden una vía de consulta, y eso hoy es un supuesto.

**21. Ya hay seis lugares donde mirar. ¿No sería mejor que la Rama integre sus cinco plataformas en lugar de sumar otra herramienta?**

Sí, a largo plazo esa es la mejor solución. Hoy las fuentes son seis: el correo y cinco plataformas. Atalaya no es una plataforma más de gestión: es una bandeja que reúne lo que esas fuentes publican, para el entretanto. No gestiona procesos ni recibe memoriales. Si las plataformas llegan a ofrecer una consulta integrada, los conectores se simplifican o desaparecen. Lo aprendido sobre qué necesita ver el usuario sigue sirviendo. Preferimos ser prescindibles a competir con las plataformas oficiales.

**22. Hablaron con tres abogados. ¿Cómo saben que el problema es real para los cuatro perfiles?**

No lo sabemos todavía. Son tres entrevistas iniciales, todas con perfiles jurídicos. No hemos hablado con ciudadanos en causa propia, entidades públicas ni otros intervinientes. Lo recogido es consistente (revisión manual proceso por proceso, castigo por atraso en Publicaciones Procesales, una firma que paga vigilancia privada), pero no es representativo. Por eso el piloto no trata igual a todos los perfiles:

- Empieza con litigantes que ya conocen sus radicados (independientes, dependientes y firmas medianas), el único segmento con entrevistas.
- La ciudadanía entra solo como cohorte asistida por un consultorio jurídico.
- Una entidad pública entraría en una fase posterior, cuando la primera muestre cobertura confiable y exista acuerdo de tratamiento.
- Los demás intervinientes quedan para una segunda ola.

La investigación con los perfiles que faltan sigue siendo la primera tarea del Hito 1.

*Nota para el equipo: los testimonios de este documento (tamaño de la cartera, firma que paga dos plataformas, practicante, informe comercial) deben poder cotejarse con una referencia interna anonimizada. La priorización remite a `docs/diseno/investigacion/hallazgos-iniciales.md`, que no revisé. Lo que no conste ahí se retira, empezando por las cantidades. Alineen también el guion de presentación, que todavía pone a la entidad pública en el mismo piloto que a los abogados.*

**23. ¿Cómo van a medir el impacto?**

No tenemos métricas de impacto medidas y no vamos a inventarlas. Los hitos 1 y 2 conservan sus criterios de salida observables: un usuario ve sus actuaciones con fuente y fecha de consulta, y los usuarios distinguen sin ayuda entre novedad, sin novedad y fuente fallida. Para el piloto está definido qué se mide, sobre una cartera conocida y en paralelo a la revisión manual:

- Novedades omitidas.
- Retraso de detección.
- Duplicados.
- Novedades sin responsable.
- Comportamiento ante la caída de una fuente.

La señal de valor es que el participante retire de verdad una tarea, como la hoja manual o un reporte duplicado, sin que aumenten las omisiones. El uso habitual no cuenta como prueba: también puede reflejar confianza excesiva. El criterio de salida es que el usuario detecte un hueco de cobertura, vuelva al canal oficial y reasigne una novedad urgente sin perderla ni exponerla. Los umbrales se fijan antes de empezar el piloto; hoy no hay dato para proponerlos.

*Nota para el equipo: no fijen umbrales para la defensa sin datos. Digan quién los fija y en qué momento.*

**24. ¿Cuándo está listo y quién lo mantiene después del hackathon?**

No damos fecha. Los hitos se cierran por criterio de salida, y la duración depende de verificar los supuestos de cada fuente y de obtener los avales. Para el mantenimiento, el repositorio tendrá guía de contribución, integración continua y una guía para crear conectores. Pero una comunidad no aparece por publicar el código. Hace falta un responsable de la operación, y eso está atado a la pregunta de quién paga.

**25. El MVP no tiene conector de SGDE ni de SIUGJ, ni calcula vencimientos. ¿Por qué alguien lo usaría?**

Porque atiende la parte más repetitiva: saber dónde mirar primero sin entrar proceso por proceso, con enlace a la plataforma oficial, algo que uno de los abogados destacó. Sirve para priorizar, no para dejar de revisar, y no hemos medido cuánto tiempo ahorra. En Publicaciones Procesales, donde no existe búsqueda por radicado, es donde más ayudaríamos y donde menos certeza tenemos. Hasta medir la extracción, ahí Atalaya solo acerca el documento y el usuario debe leerlo completo. Para SGDE y SIUGJ solo habrá enlace e indicación de cobertura: no usamos credenciales, el SGDE no tiene consulta pública y la consulta de procesos del SIUGJ exige captcha, que no evadimos. La agenda muestra las fechas que publica la fuente, sin cálculo propio. La cobertura es parcial, y la interfaz lo dice proceso por proceso.

## 2. Pitch de 90 segundos

Unas 270 palabras; ensáyenlo con cronómetro. Si pasa de 90 segundos, recorten el párrafo de qué no somos.

> Una abogada nos contó que sigue alrededor de cincuenta procesos y entra a las plataformas uno por uno. La información está repartida en seis lugares: el correo y cinco plataformas que no se comunican. Hay que buscarla a diario y, al terminar, no hay certeza de haberlo visto todo.
>
> Atalaya GovCol es la propuesta de [ENTIDAD RESPONSABLE] para el reto de la Rama Judicial: una bandeja única de novedades. Hoy es un prototipo con datos ficticios y una sola consulta en vivo, rotulada. El usuario registra sus radicados y la bandeja le muestra qué cambió desde la consulta anterior. Cada dato dice de qué fuente salió y cuándo se consultó, y enlaza a la plataforma oficial.
>
> Si una consulta falla o una fuente no cubre un proceso, lo decimos de forma expresa. “Sin novedades” nunca significa “no se pudo consultar”.
>
> También decimos qué no somos. Atalaya no es un servicio en operación de la Rama Judicial ni reemplaza sus plataformas. No notifica. La agenda distingue fechas publicadas y términos calculados con datos confirmados. No copia documentos del expediente, no evade captchas y no tiene búsqueda por nombre de persona.
>
> Los modelos de lenguaje son opcionales: clasifican el tipo de actuación y la explican en lenguaje claro, con el texto original al lado. El compromiso es publicar el código como abierto.
>
> Tenemos pendientes y los nombramos: el aval escrito de cada fuente antes de cualquier consulta automatizada real, el tratamiento de datos personales con asesoría jurídica y quién opera el servicio.
>
> Atalaya no revisa por el abogado: le dice dónde mirar y le avisa cuando no pudo mirar.

*Nota para el equipo: si “alrededor de cincuenta procesos” no consta en los hallazgos de las entrevistas, quiten la cantidad. Si el repositorio ya es público y tiene licencia, cambien la frase del código por la afirmación directa.*

## 3. Pitch de 3 minutos

Unas 535 palabras, sin contar los títulos. Los títulos en negrilla son guías para ustedes; no se leen. El marcador “(por verificar)” tampoco se lee.

> **El problema.** En nuestras primeras conversaciones, una abogada litigante nos contó que sigue alrededor de cincuenta procesos y entra a las plataformas uno por uno. La información judicial está repartida en seis lugares: el correo y cinco plataformas que no se comunican. En Publicaciones Procesales no se puede buscar por radicado: se consulta por despacho y fecha, y después hay que buscar el proceso dentro de cada estado.
>
> **La propuesta.** Atalaya GovCol es la propuesta de [ENTIDAD RESPONSABLE] para el reto de la Rama Judicial: una bandeja única de novedades. El usuario registra sus radicados. Atalaya compara cada consulta con la anterior y muestra primero lo que cambió, después lo que no pudo consultar y al final lo que no cambió.
>
> **Lo que hay hoy.** Un prototipo con datos ficticios y una sola consulta en vivo, rotulada como tal. La lectura directa de CPNU, Publicaciones Procesales y la consulta pública de SAMAI es diseño: no habrá tráfico automatizado real a ninguna fuente sin su aval escrito.
>
> **Tres decisiones de diseño.** La primera es la procedencia: cada dato indica de qué fuente salió, cuándo se consultó y enlaza al original. La segunda es mostrar lo que no se pudo ver: cada consulta queda registrada con su resultado, y una consulta fallida nunca produce un “sin novedades”. La tercera es un objetivo por validar: que la misma actuación vista en dos plataformas se muestre una sola vez. Mientras la identidad sea incierta mostramos registros separados; si las fuentes difieren, mostramos las dos versiones.
>
> **Los límites.** Atalaya no es un servicio en operación de la Rama Judicial ni reemplaza sus plataformas. No es canal de notificación y no permite radicar memoriales. El cálculo de términos exige confirmar la notificación, la norma y las suspensiones en el expediente. No copia los documentos del expediente, no guarda credenciales de plataformas oficiales y se detiene ante cualquier captcha. No hay búsqueda por nombre de persona ni se arman perfiles. Los modelos de lenguaje son opcionales: clasifican el tipo de actuación y la explican en lenguaje claro, con el texto original al lado.
>
> **El plan.** Son tres hitos que se cierran por criterio de salida, no por fecha. Primero, definiciones mínimas de tratamiento de datos y un proceso visible con su procedencia. Segundo, saber qué cambió y qué no se pudo ver. Tercero, un piloto en paralelo a la revisión habitual, con auditoría de accesibilidad y la política de tratamiento de datos completa. Empieza con litigantes que ya conocen sus radicados y un consultorio jurídico; una entidad pública entraría después, con cobertura confiable y acuerdo de tratamiento.
>
> **Lo que falta.** Hablamos con tres abogados; nos faltan ciudadanos, entidades públicas y otros intervinientes. No tenemos el aval escrito de ninguna fuente. El tratamiento de datos personales bajo la Ley 1581 de 2012 (por verificar) necesita asesoría jurídica. Los controles para detectar una fuente que responde incompleta están propuestos, no construidos. Y no hemos definido quién opera y financia el servicio.
>
> **Lo que pedimos.** Como el reto es de la propia Rama, pedimos una conversación con los equipos de cada plataforma para acordar una vía de consulta autorizada antes de automatizar la lectura de páginas.
>
> No prometemos que con Atalaya no se pierdan términos. Prometemos decir qué vimos, de dónde salió y cuándo una consulta falló. Lo que una fuente omite sin fallar no garantizamos detectarlo, y también lo decimos.

## 4. Frases de cierre

1. “Sin novedades” nunca significa “no se pudo consultar”.
2. Atalaya no revisa por usted: le dice dónde mirar y le avisa cuando no pudo mirar.
3. No prometemos que no se pierdan términos; prometemos decir qué vimos, de dónde salió y cuándo no pudimos consultar.
4. Una actuación, varias fuentes: una entrada cuando la identidad está validada, registros separados cuando no.
5. No reemplazamos ninguna plataforma de la Rama; llevamos al usuario hasta ellas.

## 5. La pregunta que faltaba: ¿qué está construido hoy y qué es diseño?

La versión 1 dejaba esta pregunta sin respuesta. Con los documentos del proyecto se puede responder en parte; el resto deben completarlo ustedes con lo que muestre la demostración.

**Respuesta propuesta.** Hoy hay un prototipo con datos ficticios. El recorrido de la demostración tiene cinco pantallas (registro de radicados, bandeja, detalle del proceso, agenda y estado de fuentes) y una sola consulta en vivo, rotulada como tal, que sale por la API de Croma. Todo lo demás que se ve en pantalla son datos de demostración. Lo que sigue es diseño, no construcción:

- La lectura directa de CPNU, Publicaciones Procesales y SAMAI.
- La arquitectura de indexación, cuyo esquema de base de datos no se ha ejecutado.
- Los controles para detectar respuestas incompletas.
- La identificación de una misma actuación entre plataformas.
- El canal de correo.
- El piloto.

Atalaya GovCol es una propuesta al reto, no un servicio en operación.

| Qué | Estado según los documentos | Respaldo |
|---|---|---|
| Cinco pantallas con datos ficticios | Demostración | Guion de presentación; no verifiqué el prototipo ni los sitios |
| Una consulta en vivo por Croma | Demostración, rotulada | Guion de presentación |
| Registro pegando una lista, con validación y confirmación | Demostración; decisión de producto por confirmar | Guion de presentación |
| Agenda con fechas publicadas por la fuente | Demostración; coincide con la arquitectura | Guion y arquitectura |
| Conectores directos a CPNU, Publicaciones Procesales y SAMAI | Diseño, condicionado a aval escrito por fuente | Arquitectura |
| Esquema de base de datos, colas y estados de consulta | Propuesta no ejecutada | Arquitectura |
| Controles de integridad y de cambios de formato | Propuesta | Arquitectura |
| Una actuación, varias fuentes | Objetivo por validar | Arquitectura |
| Clasificación y explicación con modelos de lenguaje | No consta si está en la demostración | Por confirmar |
| Informe diario por correo | El guion lo menciona en la lista previa y en la fase de piloto | Por confirmar |
| Canal de correo entrante | Diseño; no se activa sin control validado | Versión 1 y arquitectura |
| Código abierto | Compromiso; repositorio y licencia por identificar | Por confirmar |

*Nota para el equipo: completen esta tabla pantalla por pantalla, diciendo qué corre con lógica real y qué con respuestas grabadas. Confirmen qué radicado usa la consulta en vivo y qué devuelve: el guion exige que no haya ningún dato real en pantalla, y la regla del repositorio solo admite radicados de la lista ficticia de `scripts/verificar_datos_ficticios.py`. La arquitectura advierte que ningún radicado de 23 dígitos es seguro como “ficticio” frente a una fuente real.*

---

## Correcciones aplicadas (2026-12-12)

Historial de la versión 1. Varias de estas correcciones quedaron superadas por la versión 2; ver “Revisión aplicada”.

Revisión adversarial con un modelo de lenguaje externo, en esfuerzo máximo. Cada hallazgo se cotejó contra el propio texto antes de aplicarlo; solo se corrigieron contradicciones internas y afirmaciones que el documento no respalda.

- Respuesta 1: el monitoreo y las pruebas de contrato pasan a ser diseño, se quita “de inmediato” y se declara que un cambio con datos de forma válida no se detecta.
- Respuesta 3: se declara que la línea base no avisa sobre actuaciones ya existentes y se define “sin novedades” como “no encontramos nada en lo que pudimos leer”.
- Respuesta 4, pitch de 3 minutos y cierre 4: la deduplicación pasa a ser intención; ante la duda se muestran ambas entradas.
- Respuesta 8: el control de dominio no funciona en un reenvío manual; sin control contra la suplantación el canal no se activa.
- Respuesta 9: la marca “para revisar” depende de un clasificador opcional y sin medir.
- Respuesta 10: se corrige “solo se consultan radicados registrados” (excepción de Publicaciones Procesales) y se declara que sí se guardan actuaciones para comparar.
- Respuesta 11 y pitch de 3 minutos: las definiciones mínimas de datos pasan al primer hito; se reconoce que un conector real no se prueba con datos ficticios.
- Respuesta 12: la cuarta regla deja de contradecir el plan (vía autorizada antes de abrir a usuarios reales).
- Respuestas 13, 14, 15, 16, 18, 19, 20 y 25: secreto profesional del cliente, falta de identificación automática de procesos reservados, aviso de no oficialidad sin esperar a la Rama, ciudadano sin abogado, alcance de la comparación con competidores, operador del piloto, carga que se suma a las plataformas, alcance del código abierto y beneficio sin medir.
- Respuesta 23: se advierte que los criterios de salida no tienen umbral.
- Pitches y cierres: se quita “punto único de consulta”, “enlace al expediente” pasa a “enlace a la plataforma oficial”, “no contamos términos” y “no usamos credenciales” pasan a “hoy”, los modelos también clasifican, se unifica la definición de novedad, “los usuarios piden” pasa a “uno de los abogados pidió” y el lema final deja de prometer en absoluto.
- Recuentos de palabras de los pitches actualizados.

Quedaron para el equipo, porque dependían de hechos que el documento no contenía: qué está construido hoy (sección 5), si ya hubo consultas automatizadas de prueba, fuente y fecha de las cifras de despachos y de procesos de SAMAI, umbrales de los criterios de salida y quién opera el piloto. No se aplicó la sugerencia de retirar las notas para el equipo, porque señalan esos vacíos.

## Revisión aplicada

Segunda revisión, hecha por un modelo de lenguaje sobre `defensa-jurado.md` y contrastada con el guion de presentación, la arquitectura de indexación, el análisis de roles y la priorización. El borrador `jurado_v1.out.md` llegó vacío, de modo que esta versión 2 parte de `defensa-jurado.md`. Una corrección se aceptó cuando el propio documento, otro documento del proyecto o una regla del repositorio la respaldan.

**Aceptado y aplicado**

| # | Corrección | Por qué se acepta | Dónde |
|---|---|---|---|
| 1 | El borrador por revisar está vacío | Es un hecho comprobable; se trabajó sobre `defensa-jurado.md` | Todo el documento |
| 2 | Separar lo construido de lo propuesto | La versión 1 lo dejaba sin responder y los pitches hablaban en presente de funciones de diseño | Introducción, sección 5, pitches, respuestas 1, 3, 6, 8 y 14 |
| 4 | Retirar las cifras de despachos y de procesos de SAMAI | El análisis de roles y la arquitectura reconocen que no tienen fuente confirmada | Pregunta y respuesta 2; historial de la versión 1 |
| 6 | Contradicción sobre el registro inicial | El guion muestra un flujo que la versión 1 daba por no definido | Respuesta 7 |
| 7 | Posición única sobre la agenda | El guion y la arquitectura coinciden: fechas publicadas, sin cálculo propio | Respuestas 9, 17 y 25; pitches |
| 8 | Alcance del piloto | La priorización parte el piloto en fases y deja a la ciudadanía como cohorte asistida | Respuestas 14, 16, 18 y 22; pitch de 3 minutos |
| 9 | Condiciones de acceso automatizado | La arquitectura exige aval escrito por fuente antes de cualquier tráfico real, incluidas las pruebas | Respuesta 12; pitches |
| 10 | Sin excepción para datos reales | La arquitectura limita desarrollo y pruebas a datos sintéticos y exige evaluación de impacto antes de la primera ingesta real | Respuesta 11 |
| 11 | Norma con año y marcador | Regla del repositorio; la norma no se cotejó | Respuesta 10 y pitch de 3 minutos. El marcador va entre paréntesis para que no se lea en voz alta |
| 12 | Marcador [ENTIDAD RESPONSABLE] | Instrucción del encargo; se separa de operador y de roles de tratamiento | Introducción, respuestas 10, 15 y 19, pitches |
| 13 | Carácter de la propuesta | Distingue postulación, respaldo y operación. Se cambió “esa entidad” por “la Rama Judicial” para que no se confunda con el marcador | Respuesta 15 |
| 14 | Autenticación del correo | Conservar encabezados o hallar una dirección en un directorio no prueba autenticidad | Respuesta 8 |
| 15 | Fallas silenciosas | La versión 1 decía “no lo detectamos” y la arquitectura propone controles; ninguno está construido | Respuestas 1 y 3; cierre del pitch de 3 minutos |
| 16 | Estados de consulta | La respuesta 3 usaba seis resultados que no coinciden con la arquitectura | Respuesta 3. La etiqueta visible queda como recomendación por cerrar |
| 17 | Alcance de la deduplicación | La arquitectura identifica actuaciones dentro de cada fuente, no entre plataformas | Respuesta 4, pitch de 3 minutos, cierre 4 |
| 18 | Qué se conserva | “No copiamos documentos” no describía actuaciones, metadatos ni respuestas minimizadas | Respuestas 10, 13 y 20 |
| 19 | Métricas | La priorización dice que el uso habitual no cuenta como prueba y que los umbrales se fijan antes del piloto | Respuesta 23; pitch de 3 minutos |
| 20 | Conteo de fuentes | Son seis lugares: correo y cinco plataformas | Pregunta y respuesta 21; pitches |

**Aceptado en parte**

| # | Corrección | Qué se aplicó | Qué no, y por qué |
|---|---|---|---|
| 3 | Papel de Croma | Se quitó la nota “Croma no aparece”; se separó la consulta en vivo de la demostración del contraste por muestreo de la arquitectura | La divergencia sobre el piloto no se puede resolver con los documentos; queda señalada en la nota de la respuesta 1 |
| 5 | Respaldo de testimonios y cantidades | Se rotulan como testimonio u observación única, se añadió la referencia interna que cita la priorización y una nota de cotejo. El testimonio de la firma y el practicante salió del pitch de 3 minutos | No se retiraron los demás. Las tres entrevistas tienen respaldo en la priorización, y existe un documento interno de hallazgos que no revisé; retirarlos sin cotejarlo sería decidir sin evidencia en la otra dirección |
| 21 | Afirmaciones competitivas | El código abierto pasa a ser compromiso hasta tener repositorio y licencia identificados | “La parte que nadie muestra” está en el guion de presentación, que no es este archivo; queda como recomendación en la nota de la respuesta 18 |
| 22 | Datos personales en materiales de apoyo | Este documento no reproduce la firma ni el cargo, y no contiene radicados | El análisis de roles y la priorización son otros archivos. Recomendación: retirar allí la firma personal y validar los radicados de la demostración contra el script de datos ficticios |
| 23 | Cerrar pendientes y retirar notas e historial | No se declara verificado ningún sitio, permiso, norma, función ni condición comercial | Las notas para el equipo se mantienen porque señalan vacíos que solo ustedes pueden cerrar y no forman parte de los textos que se leen. El historial se mantiene porque el encargo pide una sección de revisión al final |

**Rechazado.** Ninguna corrección se rechazó en su fondo.

**Cambios derivados, no pedidos por la revisión**

- Recuentos de palabras de los dos pitches recalculados.
- El pitch de 3 minutos perdió la frase sobre abrir dos estados por despacho, para no subir el ritmo de lectura.
- La respuesta 2 menciona la conclusión del cálculo de capacidad sin sus cifras, porque es un cálculo con supuestos y no una medición.
- El historial de la versión 1 ya no repite las cifras del reto.

**Sin verificar.** No abrí los sitios, el repositorio, `hallazgos-iniciales.md` ni `scripts/verificar_datos_ficticios.py`. Tampoco cotejé la Ley 1581 de 2012.
