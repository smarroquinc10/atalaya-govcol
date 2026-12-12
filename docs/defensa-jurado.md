# Defensa ante el jurado: Atalaya GovCol

Las respuestas salen de los dos documentos adjuntos; cuando ellos no resuelven algo, la respuesta lo dice como riesgo o pendiente. Son 8 preguntas técnicas, 9 jurídicas y 8 de negocio.

## 1. Preguntas y respuestas

### Jurado técnico

**1. ¿Qué pasa si Croma o una fuente cambia sin aviso?**

El diseño aísla cada fuente detrás del mismo contrato, para que se rompa ese conector y no los demás. El diseño prevé pruebas de contrato y monitoreo; el fallo se vería en la pantalla de estado de fuentes y en cada aviso a partir de la siguiente consulta programada, cuya frecuencia no hemos definido. Una consulta fallida no produce «sin novedades». Hay un límite: un cambio que siga devolviendo datos con forma válida, pero incompletos o mal leídos, no lo detectaríamos. No evitamos la rotura; buscamos que no pase en silencio. El riesgo de fondo sigue: asumimos que las fuentes no tienen contrato técnico publicado.

*Nota para el equipo: Croma no aparece en los adjuntos. Agreguen una frase según el papel que cumpla en su solución.*

**2. ¿Cómo escala a 6.234 despachos?**

La unidad de carga es el radicado registrado por un usuario, no el despacho: no recorremos el universo de procesos. Por eso SAMAI, con más de 4,9 millones de procesos, solo se consulta para radicados registrados. La excepción es Publicaciones Procesales, que se consulta por despacho y fecha. Ahí la carga crece con los despachos donde nuestros usuarios tienen procesos, y una misma lectura debería servir a todos los usuarios de ese despacho. No tenemos pruebas de carga ni frecuencias definidas. Para un uso amplio se necesita una vía de consulta acordada con cada plataforma.

*Nota para el equipo: la cifra 6.234 no está en los adjuntos; verifíquenla contra el planteamiento del reto. Lo mismo con «más de 4,9 millones de procesos» en SAMAI: citen fuente y fecha de consulta o quiten la cifra.*

**3. ¿Cómo distinguen «no pasó nada» de «no pudimos consultar»?**

En el diseño, cada consulta queda registrada con fuente, proceso, hora de inicio y fin, y uno de seis resultados: con datos, sin datos, falló, bloqueada, no cubierta o requiere usuario. El motor solo compara consultas exitosas entre sí; la primera es línea base y no genera avisos. Eso tiene un costo: al registrar un proceso mostramos las actuaciones que ya existen, pero no avisamos sobre ellas, aunque haya un término corriendo; el usuario debe revisarlas. Cada aviso lista las fuentes que fallaron. El otro límite es que una fuente puede responder bien y estar incompleta. Eso no lo detectamos; solo mostramos la cobertura conocida. Por eso «sin novedades» significa «no encontramos nada en lo que pudimos leer», no «no hay nada».

**4. ¿Cómo deduplican y qué hacen si dos fuentes se contradicen?**

Queremos mostrar una sola entrada por actuación: el diseño le asigna a cada una una huella y, si coincide en dos fuentes, muestra una entrada con ambas. La necesidad es real: en el informe de una plataforma comercial que revisamos, la misma actuación aparecía repetida en la consulta unificada y en SAMAI. Si las fuentes difieren, mostramos las dos versiones y marcamos la diferencia; Atalaya no decide cuál es la correcta. Falta definir con qué campos se calcula la huella y, por tanto, cómo reconocer que dos registros distintos son la misma actuación. Ante la duda mostraremos ambas, porque fusionar de más podría ocultar una novedad. También falta validar si el radicado se mantiene cuando el proceso cambia de instancia o de despacho.

**5. Los estados vienen en PDF, algunos escaneados. ¿Y si la extracción omite un radicado?**

Puede pasar, y es de los riesgos más serios, porque se vería como un «sin novedades» de una consulta exitosa. Por eso siempre enlazamos el documento completo. No hemos medido la calidad de la extracción; incluso el formato de los documentos es un supuesto por verificar. Hasta medirla, la interfaz debe advertir que la lectura de esa fuente es automática y puede omitir registros.

**6. ¿Para qué usan modelos de lenguaje y qué pasa si se equivocan?**

Son opcionales y hacen dos cosas: clasificar el tipo de actuación y redactar una explicación en lenguaje claro, solo sobre texto ya público. La detección de novedades no depende de ellos, porque es una comparación entre consultas. La explicación lleva marca visible y el texto original al lado. Un error de clasificación podría dejar sin la marca «para revisar» una actuación importante, pero la novedad aparecería de todas formas. No tenemos mediciones de acierto y no vamos a citar ninguna.

**7. ¿Cómo entra la cartera inicial? Nadie va a digitar cincuenta radicados.**

Es una pregunta abierta, y nos la hizo una usuaria. El diseño dice que el usuario registra sus radicados una sola vez, pero no hemos definido la carga inicial ni cómo se asocian los despachos. Es lo primero por resolver en la investigación del Hito 1, porque sin incorporación de procesos no hay novedades que mostrar. Pegar una lista o subir un archivo son opciones por evaluar, no decisiones.

**8. El correo es el canal más sensible. ¿Cómo lo protegen y qué pasa con la suplantación?**

No pedimos acceso al buzón ni contraseñas. El usuario reenvía a una dirección propia en Atalaya, con autorización expresa y revocable, y la finalidad se limita a detectar avisos judiciales. Contra la suplantación pensábamos verificar el dominio institucional del remitente, pero en un reenvío manual el remitente que recibe Atalaya es el propio usuario y el dominio del despacho queda como texto que cualquiera puede escribir. Solo una redirección automática que conserve los encabezados permitiría esa verificación, y no la hemos probado. Hoy no tenemos un control contra la suplantación; sin él, el canal no se activa. Tampoco están resueltos los formatos distintos por despacho ni los enlaces que vencen. Por eso el correo entra en el Hito 3 y no antes.

### Jurado jurídico

**9. ¿Cómo garantizan que no se pierda un término?**

No lo garantizamos. Atalaya no es canal de notificación y no cuenta términos; cada aviso lleva el texto «Aviso informativo; no reemplaza la notificación del despacho». Lo que hacemos es reducir la omisión silenciosa: fuente y hora de consulta en cada dato, fuentes fallidas visibles y marca «para revisar» en autos, sentencias y traslados. Esa marca depende de la clasificación por modelos de lenguaje, que es opcional y cuyo acierto no hemos medido; sin ella, la novedad aparece igual, pero sin prioridad. El riesgo de confianza excesiva existe y lo tenemos documentado. Los abogados con quienes hablamos coinciden en que la revisión de fondo sigue siendo de una persona.

**10. Habeas data: las partes de un proceso no les han dado autorización. ¿Con qué base tratan sus datos?**

Es el punto jurídico menos resuelto. Partimos de que un dato consultable en una fuente pública no habilita cualquier uso. Las decisiones tomadas reducen el tratamiento:

- No hay búsqueda por nombre ni se arman perfiles.
- En CPNU y SAMAI solo se consultan radicados registrados. La excepción es Publicaciones Procesales: ahí se lee el estado completo del despacho, que trae procesos de terceros. No hemos definido qué se descarta ni cuándo.
- Los avisos no llevan nombres de partes.
- No se copian los documentos del expediente. Sí se guardan las actuaciones de cada radicado registrado, porque sin ellas no se puede comparar.

Falta definir con asesoría jurídica el responsable del tratamiento, la política, el texto de autorización y la atención a titulares. Todavía no tenemos un concepto jurídico sobre la base del tratamiento bajo la Ley 1581 de 2012.

**11. La política de tratamiento aparece en el Hito 3, pero desde el Hito 1 un usuario registra radicados. ¿Van a tratar datos sin política?**

Tal como está escrito el plan, la objeción es válida. El documento de política se entrega en el Hito 3, pero las definiciones mínimas (responsable, finalidad, autorización) deben existir antes de que un usuario real registre un radicado real. Mientras tanto, las pruebas automatizadas del repositorio usan datos ficticios. Probar un conector real exige consultar radicados reales de procesos públicos; eso debe hacerlo solo el equipo, sin usuarios externos. Es un ajuste que le debemos al plan, y el pitch ya lo refleja.

**12. ¿Tienen permiso para consultar de forma automatizada CPNU, SAMAI y Publicaciones Procesales?**

No lo sabemos todavía. No conocemos términos de uso que lo permitan o lo prohíban. En Publicaciones Procesales, el archivo robots.txt no restringe rutas, pero eso no equivale a un permiso, y los términos del portal están pendientes de revisión. Nuestras reglas son cuatro:

- Detenernos ante cualquier captcha.
- Consultar con frecuencia conservadora.
- Identificar cada petición con el contacto del proyecto.
- Pedir una vía autorizada antes de abrir la consulta automatizada a usuarios reales.

Las tres primeras reglas valen para las pruebas que hace el equipo; la cuarta dice que, sin una vía acordada, los hitos 1 y 2 quedan como prototipo. Hoy no tenemos autorización de ninguna plataforma. En SAMAI no usamos la cuenta del usuario sin aval del Consejo de Estado.

*Nota para el equipo: digan con exactitud si ya hicieron consultas automatizadas de prueba a CPNU u otra fuente; el jurado lo va a preguntar.*

**13. Un abogado les reenvía correos con información de sus clientes. ¿Y el secreto profesional?**

Es un riesgo identificado: esos correos pueden traer datos de terceros, datos sensibles e información cubierta por secreto profesional. Las salvaguardas diseñadas son la finalidad limitada a detectar avisos judiciales, la autorización expresa y revocable, y una pantalla para revocar, exportar y borrar. Pero esa autorización es del abogado: no cubre a su cliente ni a los terceros que aparecen en el correo, y el deber de secreto es del abogado. No sabemos si reenviar esos correos es compatible con el secreto profesional; necesitamos concepto jurídico antes de ofrecer el canal. Tampoco está definido qué parte del correo se conserva ni por cuánto tiempo. Eso debe quedar en la política antes de activar el canal.

**14. ¿Qué pasa con los procesos con reserva o con menores de edad?**

Atalaya no copia documentos: enlaza a la plataforma oficial, que es la que controla el acceso. Eso reduce la exposición, pero no resuelve el problema, porque las actuaciones de esos procesos también pueden ser sensibles. Su manejo está pendiente de definir con asesoría jurídica. Además, no tenemos forma automática de saber si un radicado es reservado o involucra menores. Nuestra posición es no incluirlos en un piloto, y para lograrlo evaluaríamos excluir especialidades completas y pedir una declaración del usuario al registrar el radicado. Eso no está diseñado.

**15. El nombre «GovCol» suena oficial. ¿No induce a error?**

Sí puede, y lo tenemos como riesgo. El nombre y una identidad parecida a la de gov.co sugieren un servicio del Estado. Atalaya no es un servicio oficial y la interfaz debe decirlo desde ya; para eso no necesitamos permiso de nadie. Si el nombre o la identidad visual generan confusión, los cambiamos.

**16. Atalaya dice «sin novedades», el abogado confía y había un auto. ¿Quién responde?**

El régimen de responsabilidad y los términos de uso de Atalaya no están definidos; es trabajo pendiente con asesoría jurídica. Lo que sí está en el diseño es que cada aviso dice que no reemplaza la notificación del despacho e indica qué fuentes se consultaron, a qué hora y cuáles fallaron. No presentamos a Atalaya como sustituto de la revisión profesional; los tres abogados con quienes hablamos dijeron que esa revisión sigue siendo suya. Para un ciudadano en causa propia, que no tiene esa revisión de respaldo, la advertencia no basta, y todavía no sabemos cómo resolverlo. Antes de un piloto deben existir términos de uso.

**17. Los usuarios piden vencimientos y ustedes dicen que no cuentan términos. ¿En qué quedan?**

Es una decisión abierta. Un abogado nos pidió un planeador que avise cuánto falta para contestar, y eso choca con el principio de no contar términos. Hay tres opciones:

- No mostrar vencimientos.
- Mostrar el término que publica la fuente, sin calcularlo.
- Calcular una fecha estimada con advertencia visible.

Hoy el producto no cuenta términos. Decidiremos según el riesgo para el usuario: contar mal un término puede hacer perder un plazo.

### Jurado de negocio

**18. ¿Por qué no usar Monolegal o Litiga?**

Quien ya paga un servicio privado y le funciona puede seguir con él. No hemos hecho una comparación formal y no afirmamos nada sobre productos que no evaluamos. Sabemos dos cosas. Una firma nos contó que paga dos plataformas privadas y además le asigna la revisión diaria a un practicante. Y el informe comercial que revisamos repetía la misma actuación en dos fuentes; es un solo informe y no sirve para generalizar. Ese informe incluye agenda de términos y calendario de audiencias, que Atalaya no tiene. No sabemos si esos productos ya muestran procedencia y fallos de consulta. Nuestra apuesta es otra: procedencia de cada dato, vacíos de consulta declarados, código abierto y un público que incluye a ciudadanos en causa propia. La diferencia que hoy podemos comprobar es el código abierto.

**19. ¿Quién paga?**

No está definido, y es el vacío más grande del lado de negocio. El código abierto baja el costo de adoptar, pero operar conectores, monitoreo y soporte cuesta. Vemos dos caminos por validar: que la Rama lo opere como servicio propio o que lo opere un tercero mediante convenio. Ninguno está conversado. Para el piloto mismo alguien debe operar el servicio, y eso tampoco está resuelto. Proponemos que el informe del piloto incluya la recomendación de operación, junto con la de conectores autenticados, que solo se abrirían con aval de la entidad dueña de cada plataforma.

**20. ¿Por qué la Rama adoptaría esto?**

Porque atiende un problema que la propia Rama planteó, sin modificar sus plataformas, aunque les suma consultas y necesita trabajo de sus equipos para acordar el acceso. Atalaya solo lee, no copia los documentos del expediente y devuelve al usuario a la plataforma oficial. El código abierto reduce la dependencia del código, no de quien lo opere. El modelo de datos común y el contrato de conectores le sirven aunque no adopte el resto. No podemos afirmar que vaya a adoptarlo: depende de que sus equipos acuerden una vía de consulta, y eso hoy es un supuesto.

**21. ¿No sería mejor que la Rama integre sus cinco plataformas en lugar de sumar una sexta?**

Sí, a largo plazo esa es la mejor solución. Atalaya es una capa de lectura para el entretanto: no gestiona procesos ni recibe memoriales. Si las plataformas llegan a ofrecer una consulta integrada, los conectores se simplifican o desaparecen. Lo aprendido sobre qué necesita ver el usuario sigue sirviendo. Preferimos ser prescindibles a competir con las plataformas oficiales.

**22. Hablaron con tres abogados. ¿Cómo saben que el problema es real para los cuatro perfiles?**

No lo sabemos todavía. Son tres conversaciones iniciales, todas con abogados. No hemos hablado con ciudadanos en causa propia, entidades públicas ni otros intervinientes. Lo recogido es consistente (revisión manual proceso por proceso, castigo por atraso en Publicaciones Procesales, una firma que paga vigilancia privada), pero no es representativo. La investigación con los cuatro perfiles es la primera tarea del Hito 1.

**23. ¿Cómo van a medir el impacto?**

No tenemos métricas de impacto y no vamos a inventarlas. Tenemos criterios de salida observables:

- Un usuario ve sus actuaciones con fuente y fecha de consulta.
- Los usuarios distinguen sin ayuda entre novedad, sin novedad y fuente fallida.
- Los participantes del piloto usan Atalaya en su revisión habitual.

Para hablar de impacto necesitamos primero una línea base, que saldrá del mapa del recorrido actual. Estos criterios todavía no tienen umbral (cuántos participantes, en qué proporción), y el tercero no basta solo: usarlo a diario también puede reflejar confianza excesiva.

*Nota para el equipo: fijen un umbral concreto para cada criterio antes de la defensa.*

**24. ¿Cuándo está listo y quién lo mantiene después del hackathon?**

No damos fecha. Los hitos se cierran por criterio de salida, y la duración depende de verificar los supuestos de cada fuente. Para el mantenimiento, el repositorio tendrá guía de contribución, integración continua y una guía para crear conectores. Pero una comunidad no aparece por publicar el código. Hace falta un responsable de la operación, y eso está atado a la pregunta de quién paga.

**25. El MVP no tiene conector de SGDE ni de SIUGJ, ni vencimientos. ¿Por qué alguien lo usaría?**

Porque atiende la parte más repetitiva: saber dónde mirar primero sin entrar proceso por proceso, con enlace a la plataforma oficial, algo que uno de los abogados destacó. Sirve para priorizar, no para dejar de revisar, y no hemos medido cuánto tiempo ahorra. En Publicaciones Procesales, donde no existe búsqueda por radicado, es donde más ayudaríamos y donde menos certeza tenemos: hasta medir la extracción, ahí Atalaya solo acerca el documento y el usuario debe leerlo completo. Para SGDE y SIUGJ solo habrá enlace e indicación de cobertura, porque no usamos credenciales ni sabemos si existe una consulta pública. La cobertura es parcial, y la interfaz lo dice proceso por proceso.

## 2. Pitch de 90 segundos

Unas 255 palabras; ensáyenlo con cronómetro. Si pasa de 90 segundos, recorten el párrafo de qué no somos.

> Una abogada nos contó que sigue alrededor de cincuenta procesos y entra a las plataformas uno por uno. La información está repartida entre el correo y cinco plataformas que no se comunican, y hay que buscarla a diario. Al terminar, no hay certeza de haberlo visto todo.
>
> Atalaya GovCol reúne en una pantalla lo que logra leer de CPNU, Publicaciones Procesales y la consulta pública de SAMAI. El usuario registra sus radicados; Atalaya consulta las fuentes y le muestra qué cambió desde la consulta anterior. Cada dato dice de qué fuente salió y cuándo se consultó, y enlaza a la plataforma oficial. Para SGDE, SIUGJ y el correo, la primera versión solo indica que no los cubre.
>
> Si una consulta falla o una fuente no cubre un proceso, lo decimos de forma expresa. «Sin novedades» nunca significa «no se pudo consultar».
>
> También decimos qué no somos. No reemplazamos a SGDE, SAMAI, CPNU, Publicaciones Procesales ni SIUGJ. No notificamos, hoy no contamos términos y no copiamos los documentos del expediente. No evadimos captchas, hoy no usamos credenciales de plataformas oficiales y no hay búsqueda por nombre de persona.
>
> El código es abierto. Los modelos de lenguaje son opcionales: clasifican el tipo de actuación y la explican en lenguaje claro, con el texto original al lado.
>
> Tenemos pendientes y los nombramos: verificar el acceso a cada fuente, definir con asesoría jurídica el tratamiento de datos personales y acordar quién opera el servicio.
>
> Atalaya no revisa por el abogado: le dice dónde mirar y le avisa cuando no pudo mirar.

## 3. Pitch de 3 minutos

Unas 525 palabras. Los títulos en negrilla son guías para ustedes; no se leen.

> **El problema.** En nuestras primeras conversaciones, una abogada litigante nos contó que sigue alrededor de cincuenta procesos y entra a las plataformas uno por uno. La información judicial está repartida entre el correo y cinco plataformas que no se comunican. En Publicaciones Procesales no se puede buscar por radicado: se consulta por despacho y fecha, y después hay que buscar el proceso dentro de cada estado. Quien deja de revisar dos días debe abrir dos estados por cada despacho. Otro abogado nos contó que su firma paga dos plataformas privadas de vigilancia y, aun así, le asigna la revisión diaria a un practicante.
>
> **La propuesta.** Atalaya GovCol reúne en una pantalla lo que logra leer de las fuentes públicas: en la primera versión, CPNU, Publicaciones Procesales y la consulta pública de SAMAI. El usuario registra sus radicados. Atalaya consulta las fuentes, compara con la consulta anterior y muestra solo lo que cambió. Desde cada novedad, un enlace lleva a la plataforma oficial.
>
> **Tres decisiones de diseño.** La primera es la procedencia: cada dato indica de qué fuente salió, cuándo se consultó y enlaza al original. La segunda es mostrar lo que no se pudo ver: cada consulta queda registrada con su resultado, y una consulta fallida nunca produce un «sin novedades». La tercera es una actuación, varias fuentes: queremos que la misma actuación vista en dos plataformas se muestre una sola vez con ambas. Ante la duda mostramos las dos, porque fusionar de más puede ocultar una novedad. Si las fuentes difieren, mostramos las dos versiones; Atalaya no decide cuál es la correcta.
>
> **Los límites.** Atalaya no reemplaza ninguna plataforma de la Rama. No es canal de notificación, hoy no cuenta términos y no sirve para radicar memoriales. No copia los documentos del expediente ni guarda credenciales de plataformas oficiales. Si aparece un captcha, el conector se detiene y lo reporta. No hay búsqueda por nombre de persona ni se arman perfiles. Los modelos de lenguaje son opcionales: clasifican el tipo de actuación y explican en lenguaje claro, con marca visible y el texto original al lado.
>
> **El plan.** Son tres hitos que se cierran por criterio de salida, no por fecha. Primero, definiciones mínimas de tratamiento de datos y un proceso visible con su procedencia, empezando por CPNU. Segundo, saber qué cambió y qué no se pudo ver, con Publicaciones Procesales y la consulta pública de SAMAI. Tercero, usarlo a diario, con piloto, auditoría de accesibilidad y la política de tratamiento de datos completa.
>
> **Lo que falta.** Hablamos con tres abogados; nos faltan ciudadanos, entidades públicas y otros intervinientes. Varios accesos a las fuentes son supuestos por verificar. El tratamiento de datos personales bajo la Ley 1581 necesita asesoría jurídica. Uno de los abogados pidió vencimientos y aún no decidimos si mostrarlos ni cómo. Y no hemos definido quién opera y financia el servicio.
>
> **Lo que pedimos.** Como el reto es de la propia Rama, pedimos una conversación con los equipos de cada plataforma para acordar una vía de consulta autorizada antes de automatizar la lectura de páginas.
>
> No prometemos que con Atalaya no se pierdan términos. Prometemos decir qué vimos, de dónde salió y cuándo una consulta falló. Lo que una fuente omite sin fallar, todavía no lo detectamos, y también lo decimos.

## 4. Frases de cierre

1. «Sin novedades» nunca significa «no se pudo consultar».
2. Atalaya no revisa por usted: le dice dónde mirar y le avisa cuando no pudo mirar.
3. No prometemos que no se pierdan términos; prometemos decir qué vimos, de dónde salió y cuándo no pudimos consultar.
4. Una actuación, varias fuentes: una entrada cuando estamos seguros, dos cuando no.
5. No reemplazamos ninguna plataforma de la Rama; llevamos al usuario hasta ellas.

## 5. Una pregunta que falta

Dejé por fuera una pregunta casi segura: «¿qué está construido hoy y qué es diseño?». Los adjuntos describen el plan, no el avance, así que esa respuesta deben escribirla ustedes con lo que muestre la demo.

---

## Correcciones aplicadas (2026-12-12)

Revisión adversarial con un modelo de lenguaje externo, en esfuerzo máximo. Cada hallazgo se cotejó contra el propio texto antes de aplicarlo; solo se corrigieron contradicciones internas y afirmaciones que el documento no respalda.

- Respuesta 1: el monitoreo y las pruebas de contrato pasan a ser diseño, se quita «de inmediato» y se declara que un cambio con datos de forma válida no se detecta.
- Respuesta 3: se declara que la línea base no avisa sobre actuaciones ya existentes y se define «sin novedades» como «no encontramos nada en lo que pudimos leer».
- Respuesta 4, pitch de 3 minutos y cierre 4: la deduplicación pasa a ser intención; ante la duda se muestran ambas entradas.
- Respuesta 8: el control de dominio no funciona en un reenvío manual; sin control contra la suplantación el canal no se activa.
- Respuesta 9: la marca «para revisar» depende de un clasificador opcional y sin medir.
- Respuesta 10: se corrige «solo se consultan radicados registrados» (excepción de Publicaciones Procesales) y se declara que sí se guardan actuaciones para comparar.
- Respuesta 11 y pitch de 3 minutos: las definiciones mínimas de datos pasan al primer hito; se reconoce que un conector real no se prueba con datos ficticios.
- Respuesta 12: la cuarta regla deja de contradecir el plan (vía autorizada antes de abrir a usuarios reales).
- Respuestas 13, 14, 15, 16, 18, 19, 20 y 25: secreto profesional del cliente, falta de identificación automática de procesos reservados, aviso de no oficialidad sin esperar a la Rama, ciudadano sin abogado, alcance de la comparación con competidores, operador del piloto, carga que se suma a las plataformas, alcance del código abierto y beneficio sin medir.
- Respuesta 23: se advierte que los criterios de salida no tienen umbral.
- Pitches y cierres: se quita «punto único de consulta», «enlace al expediente» pasa a «enlace a la plataforma oficial», «no contamos términos» y «no usamos credenciales» pasan a «hoy», los modelos también clasifican, se unifica la definición de novedad, «los usuarios piden» pasa a «uno de los abogados pidió» y el lema final deja de prometer en absoluto.
- Recuentos de palabras de los pitches actualizados.

Quedan para el equipo, porque dependen de hechos que este documento no contiene: qué está construido hoy (sección 5), si ya hubo consultas automatizadas de prueba, fuente y fecha de las cifras de 6.234 despachos y 4,9 millones de procesos, umbrales de los criterios de salida y quién opera el piloto. No se aplicó la sugerencia de retirar las notas para el equipo, porque señalan esos vacíos.
