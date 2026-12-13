BORRADOR – requiere revisión de abogado

# Análisis de tratamiento de datos personales: prototipo Atalaya GovCol

**Estado:** pendiente de revisión jurídica. Este documento no es un concepto jurídico. Los puntos dudosos llevan la marca [VERIFICAR] y un código (V0 a V32) que remite a la lista consolidada del final.

**Contexto:** Atalaya GovCol es una propuesta independiente para el reto de la Rama Judicial en el GovTech Hackathon 2026. Ofrece una bandeja única de novedades de procesos que hoy están repartidas entre el correo, SGDE, SAMAI, CPNU, Publicaciones Procesales y el Gestor SIUGJ. El prototipo funciona con datos ficticios; este análisis se refiere al tratamiento de datos reales en un eventual piloto u operación. El responsable se identifica con el marcador [ENTIDAD RESPONSABLE].

**Convención:** el texto distingue hechos (lo que establece el diseño actual o el texto normativo cotejado), supuestos (hipótesis por confirmar, marcadas [VERIFICAR]) y recomendaciones (propuestas para decisión del equipo y de [ENTIDAD RESPONSABLE]).

**Advertencia general:** las citas se redactaron sin cotejar el texto oficial vigente a la fecha de revisión, salvo lo indicado en el Anexo B. Toda norma, numeral y sentencia debe confirmarse, incluidas posibles reformas posteriores a la Ley 1581 de 2012. [VERIFICAR] (V0)

## 1. Marco normativo

| Tema | Ley 1581 de 2012 | Decreto 1377 de 2013 | Decreto 1074 de 2015 [VERIFICAR] (V4) |
|---|---|---|---|
| Ámbito y excepciones | Art. 2 | Art. 2 | 2.2.2.25.1.2 |
| Definiciones | Art. 3 | Art. 3 | 2.2.2.25.1.3 |
| Principios; recolección | Art. 4 | Art. 4 | 2.2.2.25.2.1 |
| Autorización | Arts. 9 y 10 | Arts. 5, 7, 8 y 9 | 2.2.2.25.2.2, 2.2.2.25.2.4, 2.2.2.25.2.5 y 2.2.2.25.2.6 |
| Datos sensibles | Arts. 5 y 6 | Art. 6 | 2.2.2.25.2.3 |
| Niños, niñas y adolescentes | Art. 7 | Art. 12 | 2.2.2.25.2.9 |
| Limitación temporal | Art. 4, lit. b | Art. 11 | 2.2.2.25.2.8 |
| Deber de informar; aviso de privacidad | Art. 12 | Arts. 14 y 15 | 2.2.2.25.3.2 y 2.2.2.25.3.3 |
| Política de tratamiento | Art. 17, lit. k | Art. 13 | 2.2.2.25.3.1 |
| Seguridad | Art. 4, lit. g; art. 17, lit. d; art. 18, lit. b | Art. 19 | 2.2.2.25.3.7 |
| Derechos y su ejercicio; persona o área de protección de datos | Arts. 8, 14, 15 y 16 | Arts. 20 a 23 (el art. 23 exige designar persona o área) | 2.2.2.25.4.1 a 2.2.2.25.4.4 |
| Sanciones | Arts. 22 a 24 | — | — |
| Deberes; responsabilidad demostrada | Arts. 17 y 18 | Arts. 26 y 27 | 2.2.2.25.6.1 y 2.2.2.25.6.2 |
| Transferencia y transmisión internacional | Art. 26 | Arts. 24 y 25 | 2.2.2.25.5.1 y 2.2.2.25.5.2 |
| Registro Nacional de Bases de Datos | Art. 25 | Decreto 886 de 2014 | Capítulo 26 del Título 2, Parte 2, Libro 2 |

El Decreto 1377 de 2013 está compilado en el Decreto 1074 de 2015; en un documento definitivo la cita principal debe ser la del decreto compilatorio. [VERIFICAR] (V4)

Otras normas pertinentes (todas por verificar):

- Constitución Política, arts. 15 (intimidad, habeas data, inviolabilidad de la correspondencia), 74 (secreto profesional), 90 (responsabilidad patrimonial del Estado) y 228 (publicidad de las actuaciones judiciales).
- Ley 1266 de 2008, art. 3, lits. f, g y h (tipología de dato público, semiprivado y privado).
- Ley 1712 de 2014, arts. 5, 18 y 19 (sujetos obligados; información clasificada y reservada). Es directamente aplicable si [ENTIDAD RESPONSABLE] es sujeto obligado de su art. 5. [VERIFICAR] (V10)
- Ley 599 de 2000 (Código Penal), arts. 269A y 269F, adicionados por la Ley 1273 de 2009.
- Ley 2213 de 2022, arts. 8 y 9 (notificaciones y estados electrónicos).
- Ley 1564 de 2012 (Código General del Proceso), art. 123 (examen de expedientes).
- Ley 1098 de 2006, arts. 33, 75 y 153.
- Ley 1123 de 2007, art. 28, num. 9, y art. 34, lit. f.
- Sentencia C-748 de 2011 de la Corte Constitucional (control previo de la ley estatutaria). [VERIFICAR] (V6)

## 2. Qué datos se tratan y de dónde salen

| Categoría | Titular | Origen | Observación |
|---|---|---|---|
| Datos de cuenta (correo, credenciales de Atalaya, preferencias de aviso) | Usuario | El usuario | No se guardan credenciales de las plataformas de la Rama Judicial. |
| Radicados registrados y alias | Usuario; indirectamente, las partes | El usuario | El alias es texto libre y puede contener nombres; conviene advertirlo en la interfaz. |
| Actuaciones de fuentes públicas (CPNU, consulta pública de SAMAI) | Partes, apoderados, funcionarios | Fuente pública | El "texto original" puede traer nombres y hechos del proceso. |
| Estados de Publicaciones Procesales | Partes de procesos propios y ajenos | Fuente pública | Solo se conserva lo del radicado registrado; se enlaza el documento completo. |
| Correos reenviados (remitente, asunto, cuerpo, adjuntos, enlaces) | Usuario, partes, terceros | El usuario, con autorización | Es la categoría de mayor riesgo (sección 10). |
| Registro de consultas y de uso | Usuario | Generado por el sistema | Incluye datos técnicos como la dirección IP. |
| Prueba de autorizaciones | Usuario | Generado por el sistema | Exigida por el art. 8 del Decreto 1377 de 2013. |

Por diseño no se tratan copias del expediente, búsquedas por nombre de persona ni perfiles de personas.

## 3. Roles

**Definiciones.** El responsable es quien "decida sobre la base de datos y/o el Tratamiento" (art. 3, lit. e, Ley 1581 de 2012). El encargado es quien trata datos "por cuenta del Responsable" (art. 3, lit. d).

**Punto previo.** El responsable se designa con el marcador [ENTIDAD RESPONSABLE]. Su identidad y naturaleza jurídica deben confirmarse antes de tratar datos reales; sin ellas no es posible cumplir el art. 12, lit. d, de la Ley 1581 de 2012 ni el art. 13, num. 1, del Decreto 1377 de 2013. [VERIFICAR] (V1)

Supuestos según la naturaleza de [ENTIDAD RESPONSABLE]:

- **Si es una entidad pública** (incluida una dependencia de la Rama Judicial): puede evaluarse el art. 10, lit. a, de la Ley 1581 de 2012 como fundamento del tratamiento de datos de terceros (sección 6); la Ley 1712 de 2014 aplica directamente; la contratación con proveedores sigue el régimen de contratación estatal; y, ante una infracción, la SIC remite la actuación a la Procuraduría (art. 23, parágrafo, Ley 1581 de 2012). [VERIFICAR] (V1) (V10)
- **Si es una persona jurídica privada:** aplica el régimen general, sin el fundamento del art. 10, lit. a.

La falta de formalización no elimina al responsable: la ley lo define como “persona natural o jurídica” (art. 3, lit. e). Si la operación quedara de hecho en cabeza de un equipo sin personería, responderían personalmente las personas naturales que deciden sobre el tratamiento, con exposición a las sanciones del art. 23 (multas de hasta dos mil salarios mínimos mensuales y, tratándose de datos sensibles, cierre inmediato y definitivo de esa operación). Por eso [ENTIDAD RESPONSABLE] debe estar confirmada y formalizada antes de tratar datos reales.

**Hipótesis de trabajo** (por confirmar):

| Tratamiento | Rol preliminar de [ENTIDAD RESPONSABLE] | Fundamento |
|---|---|---|
| Datos de cuenta, registros de uso, prueba de autorizaciones | Responsable | Decide finalidad y medios. |
| Base de actuaciones obtenidas de fuentes públicas | Responsable | Decide qué fuentes consulta, qué conserva y cómo lo presenta. |
| Correos reenviados y lista de radicados de un usuario profesional (abogado, firma, entidad) | Encargado del usuario profesional, o responsable en asocio con él | El usuario decide qué procesos y qué correos entrega; Atalaya define los medios. [VERIFICAR] (V2) |
| Correos reenviados por un ciudadano en causa propia | Responsable | El ciudadano podría estar en el ámbito personal o doméstico (art. 2, lit. a, Ley 1581 de 2012; art. 2, Decreto 1377 de 2013). Esa excepción no cubre a Atalaya. [VERIFICAR] (V3) |

**Tensión en la hipótesis de encargo.** El radicado que registra un usuario profesional dispara una consulta que alimenta la base de actuaciones de Atalaya, compartida entre usuarios que registran el mismo radicado. Ese uso para fines propios es difícil de conciliar con tratar datos solo “por cuenta del Responsable”. La hipótesis más defendible es que [ENTIDAD RESPONSABLE] es responsable de radicados y actuaciones, y que el encargo se limita, si acaso, al contenido de los correos, con aislamiento por usuario. [VERIFICAR] (V2)

**Consecuencias:**

- Si [ENTIDAD RESPONSABLE] actúa como encargado de usuarios profesionales, los términos de uso deben servir como contrato de encargo: instrucciones, seguridad, confidencialidad y devolución o supresión.
- Quien despliegue su propia instancia a partir del repositorio público es responsable de esa instancia. Los contribuyentes del código no adquieren rol alguno por el solo hecho de contribuir.
- Vercel, Supabase, Croma, los proveedores de modelos de lenguaje y el proveedor de correo serían encargados o subencargados (sección 11).

## 4. Finalidad y principios

**Finalidad propuesta** (art. 4, lit. b, Ley 1581 de 2012): permitir al usuario consultar en un solo lugar las novedades de los procesos que registró, con indicación de procedencia, y llevarlo al expediente en la plataforma de la Rama Judicial.

**Finalidades excluidas:** búsqueda por nombre, perfiles de personas, analítica sobre litigantes o partes, mercadeo, y venta o cesión de datos.

**Aplicación de los principios del art. 4:**

- **Legalidad y libertad (lits. a y c):** autorización previa, expresa e informada del usuario (art. 9); la del reenvío de correos se pide por separado.
- **Necesidad** (art. 4, Decreto 1377 de 2013): el modelo de datos no incluye un campo de "partes" y conviene mantenerlo así. Los avisos llevan solo alias y radicado.
- **Veracidad (lit. d):** se conserva el texto original y la fuente. Las discrepancias entre fuentes se muestran sin resolverlas. La copia se desactualiza si el despacho corrige, anula o retira una actuación, incluida una publicada por error en un proceso reservado; deben revalidarse las actuaciones contra la fuente y propagarse los retiros (art. 17, lits. f y g; art. 18, lits. c y d). Las explicaciones generadas por modelos de lenguaje agravan este riesgo.
- **Transparencia (lit. e):** procedencia visible y política pública.
- **Acceso y circulación restringida (lit. f):** la información solo se muestra al usuario autenticado que registró el radicado. Atalaya no debe exponer contenido indexable por buscadores. Ese control de acceso no basta: cualquiera puede registrar cualquier radicado, y el lit. f limita el acceso a titulares y terceros autorizados. Atalaya permitiría vigilar de forma persistente procesos ajenos (un empleador, un arrendador, una contraparte). Medidas recomendadas: declaración de la calidad en que se actúa al registrar, límites de volumen por cuenta, detección de patrones de monitoreo y prohibición expresa en los términos de uso. [VERIFICAR] (V7)
- **Seguridad y confidencialidad (lits. g y h):** sección 13.

## 5. Legitimación del tratamiento

- **Datos del usuario:** autorización (art. 9, Ley 1581 de 2012; arts. 5 y 7, Decreto 1377 de 2013). El silencio no vale como autorización (art. 7 del Decreto) y debe conservarse prueba (art. 8).
- **Datos de terceros tomados de fuentes públicas:** se analizan en la sección 6. No existe autorización de esos titulares.
- **Datos de terceros contenidos en correos reenviados:** la autorización del usuario no suple la de los terceros. La legitimación dependería de la que tenga el usuario como parte o apoderado y de la calificación de roles. [VERIFICAR] (V2)

## 6. Datos de terceros que aparecen en procesos públicos

**Si son datos públicos.**

- El art. 10, lit. b, de la Ley 1581 de 2012 exime de autorización el tratamiento de "datos de naturaleza pública".
- El art. 3, num. 2, del Decreto 1377 de 2013 define dato público como “el dato que no sea semiprivado, privado o sensible” (con remisión a la tipología del art. 3 de la Ley 1266 de 2008) y menciona como ejemplo las "sentencias judiciales debidamente ejecutoriadas que no estén sometidas a reserva".
- Las actuaciones, autos y estados de procesos en curso no son sentencias ejecutoriadas. La lista es enunciativa ("entre otros"), pero no es seguro que el contenido de una actuación en trámite sea dato público para estos efectos. [VERIFICAR] (V5)
- Que un dato sea accesible no lo vuelve público. El art. 5, inciso 2, del Decreto 1377 de 2013 permite tratar los datos de fuentes de acceso público “siempre y cuando, por su naturaleza, sean datos públicos”. El art. 123 del Código General del Proceso, que restringe quién puede examinar el expediente, pesa contra la tesis del dato público. [VERIFICAR] (V5)
- Colombia no prevé una base de legitimación por interés legítimo. Si V5 se resuelve en contra, la base de actuaciones, que es el núcleo del producto, carecería de fundamento. La alternativa por evaluar es el art. 10, lit. a, de la Ley 1581 de 2012 (información requerida por una entidad pública en ejercicio de sus funciones legales), viable solo si [ENTIDAD RESPONSABLE] es una entidad pública con funciones que cubran esta finalidad. Por eso V5 es condición previa del piloto (sección 17). [VERIFICAR] (V1) (V5)

**Aunque lo fueran, los principios siguen aplicando.**

- La excepción del art. 10 solo releva de la autorización. Quien accede a los datos sin autorización previa debe cumplir las demás disposiciones de la ley (art. 10, inciso final).
- Entendemos que la Corte Constitucional ha limitado el uso de información judicial accesible al público cuando afecta desproporcionadamente al titular. Deben confirmarse las referencias (SU-458 de 2012, T-020 de 2014, T-277 de 2015, T-729 de 2002 y C-1011 de 2008) y su pertinencia; la T-277 de 2015 podría tener pertinencia solo indirecta. [VERIFICAR] (V6)

**Medidas ya previstas en el diseño:**

- Solo se consultan radicados registrados por usuarios.
- No hay búsqueda por nombre ni perfiles.
- De los estados se conserva únicamente lo del radicado registrado.
- Los avisos no llevan nombres de partes.
- Atalaya no decide entre versiones discrepantes ni copia el expediente.

**Medidas adicionales recomendadas:**

- No crear índices por nombre ni permitir exportaciones masivas.
- Suprimir las actuaciones de un radicado cuando ningún usuario lo tenga registrado, tras [PLAZO DE CONSERVACIÓN]. [VERIFICAR] (V19)
- Publicar un canal para que las partes de un proceso ejerzan sus derechos del art. 8, y definir cómo se verifica su identidad y qué se les responde sin revelar quién registró el radicado. [VERIFICAR] (V7)

**Deber de informar a terceros.** El art. 12 de la Ley 1581 de 2012 se activa al solicitar autorización. Para las partes del proceso no hay tal momento. Debe definirse si la política pública basta frente al principio de transparencia. [VERIFICAR] (V7)

## 7. Datos sensibles

- **Definición y regla** (arts. 5 y 6, Ley 1581 de 2012): el tratamiento está prohibido salvo las excepciones del art. 6.
- **Dónde pueden aparecer:** en el texto de actuaciones de procesos de familia, laborales, penales o de responsabilidad médica, y en los correos reenviados y sus adjuntos.
- **Fuentes públicas no lo resuelven:** por definición, un dato sensible no es dato público (art. 3, num. 2, Decreto 1377 de 2013), así que al texto de esas actuaciones no le aplica la excepción del art. 10, lit. b, de la Ley 1581 de 2012, y tampoco hay autorización del titular (art. 6, lit. a). El riesgo sancionatorio incluye el cierre de la operación con datos sensibles (art. 23, lit. d).
- **Excepción posible** (art. 6, lit. d): datos "necesarios para el reconocimiento, ejercicio o defensa de un derecho en un proceso judicial". Parece cubrir al abogado o a la parte. Es dudoso que cubra a un proveedor tecnológico que actúa por cuenta de ellos. [VERIFICAR] (V8)
- **Autorización** (art. 6, Decreto 1377 de 2013): debe informarse que el titular no está obligado a autorizar y cuáles datos son sensibles, y obtener consentimiento expreso. Ninguna actividad puede condicionarse al suministro de datos sensibles. Por eso el reenvío de correos debe ser opcional y el servicio debe funcionar sin él.

**Recomendaciones:**

- En especialidades donde abundan datos sensibles (familia, laboral, penal, responsabilidad médica), no almacenar el texto de la actuación, sino solo fecha, tipo y enlace, o excluirlas del piloto, salvo concepto jurídico favorable sobre el art. 6, lit. d. [VERIFICAR] (V8)
- No conservar adjuntos de correos.
- Extraer solo radicado, despacho, fecha, tipo de aviso y enlace. [VERIFICAR] (V13)
- No enviar a proveedores externos de modelos de lenguaje texto proveniente de correos.
- Permitir que el usuario marque un proceso como "tratamiento restringido".

## 8. Niños, niñas y adolescentes

- **Regla:** el art. 7 de la Ley 1581 de 2012 proscribe el tratamiento, salvo datos de naturaleza pública. El art. 12 del Decreto 1377 de 2013 lo admite si responde al interés superior y asegura los derechos fundamentales del menor; cumplidos esos requisitos, la autorización la otorga el representante legal, previo ejercicio del derecho del menor a ser escuchado. Frente a menores que aparecen en correos reenviados, esa autorización no existe.
- **Usuarios:** el servicio debe dirigirse a mayores de edad. [VERIFICAR] (V26)
- **Fuentes públicas:** el art. 9 de la Ley 2213 de 2022 dispone que no se insertarán en el estado electrónico las providencias que decretan medidas cautelares o hagan mención a menores, o cuando la autoridad judicial así lo disponga por estar sujetas a reserva legal. La norma excluye la providencia, no el registro: el estado puede seguir publicando radicado, partes y clase de proceso. Debe asumirse que los datos de identificación sí aparecen y aplicarse el modo restringido por especialidad o despacho, sin confiar en el filtro de la fuente; la práctica de los despachos también puede variar. [VERIFICAR] (V9)
- **Correos reenviados:** sí pueden contener datos de menores (familia, responsabilidad penal para adolescentes). Aplican los arts. 33 y 153 de la Ley 1098 de 2006. [VERIFICAR] (V10)

**Recomendación:** modo de tratamiento restringido para estos procesos, con cuatro reglas:

- Sin modelos de lenguaje.
- Sin texto de la actuación en los avisos.
- Conservación mínima.
- Sin ingreso de correos, como regla firme, por la falta de autorización del representante legal (art. 12, Decreto 1377 de 2013).

## 9. Procesos con reserva

- **Fuentes:** la reserva puede venir de la ley o de orden judicial (Ley 1712 de 2014, arts. 18 y 19; Ley 1098 de 2006, arts. 75 y 153; Ley 906 de 2004, art. 18; art. 123 del Código General del Proceso sobre quiénes pueden examinar el expediente). [VERIFICAR] (V10)
- **Regla de diseño:** Atalaya solo lee lo que la fuente publica sin autenticación. Si la fuente no muestra el proceso, el resultado es "no cubierta" y no se intenta otro acceso.
- **Riesgo residual:** un usuario legitimado puede reenviar correos de un proceso reservado, y la información saldría del entorno del despacho y del apoderado.

**Opciones** (decisión jurídica y de producto pendiente) [VERIFICAR] (V10):

- Prohibir en los términos de uso el reenvío de correos de procesos reservados.
- Admitirlo solo en modo restringido.
- Excluir del prototipo las especialidades con reserva frecuente.

**Enlaces a SGDE.** Los enlaces al expediente que llegan por correo funcionan como medio de acceso. Deben tratarse como información confidencial, mostrarse solo al usuario que los recibió y no compartirse entre usuarios que tengan el mismo radicado. [VERIFICAR] (V13)

## 10. Correo reenviado y secreto profesional

- **Correspondencia:** el usuario es destinatario legítimo de los mensajes. El reenvío a un tercero es decisión suya, pero puede estar limitado por políticas de su firma o entidad y por el art. 15 de la Constitución respecto de otros intervinientes. [VERIFICAR] (V12)
- **Secreto profesional:** el abogado debe guardarlo (Constitución, art. 74; Ley 1123 de 2007, art. 28, num. 9, y art. 34, lit. f). El art. 34, lit. f, de la Ley 1123 de 2007 sanciona revelar o utilizar los secretos confiados por el cliente “a menos que haya recibido autorización escrita de aquel”. El estándar por analizar es esa autorización escrita, no un simple aviso. Debe confirmarse si entregar correos a un proveedor tecnológico con obligación de confidencialidad constituye revelación, y preverse una cláusula modelo de autorización del cliente. [VERIFICAR] (V11)
- **Finalidad limitada:** detectar avisos judiciales. Los mensajes que no provengan de dominios institucionales verificables deben descartarse sin análisis de contenido. Un correo reenviado a mano llega desde el dominio del usuario, así que esa verificación exige analizar encabezados o una redirección automática que los conserve, y no está probada.
- **Revocatoria** (art. 9, Decreto 1377 de 2013): el responsable y el encargado deben ofrecer “mecanismos gratuitos y de fácil acceso”; la solicitud se tramita como reclamo (art. 15, Ley 1581 de 2012) y no procede si el titular tiene un deber legal o contractual de permanecer en la base. Como buena práctica, no como exigencia legal colombiana, conviene que sea tan sencilla como la autorización y que desactive la dirección de reenvío y suprima lo ingresado.

## 11. Proveedores y flujo internacional de datos

**Distinción clave** (art. 3, nums. 4 y 5, Decreto 1377 de 2013):

- **Transferencia:** el receptor es responsable. Rige el art. 26 de la Ley 1581 de 2012, que la prohíbe hacia países sin nivel adecuado, salvo excepciones como la autorización expresa e inequívoca del titular (lit. a) o la declaración de conformidad de la SIC (parágrafo 1).
- **Transmisión:** el receptor es encargado. No requiere informar al titular ni obtener su consentimiento si existe un contrato en los términos del art. 25 del Decreto 1377 de 2013 (art. 24, num. 2).

| Proveedor | Función presunta | Datos que recibiría | Calificación preliminar |
|---|---|---|---|
| Vercel | Alojamiento de la aplicación y ejecución de funciones | Peticiones, registros técnicos, datos en tránsito | Encargado; transmisión |
| Supabase | Base de datos, autenticación y almacenamiento | Todos los datos persistentes | Encargado; transmisión |
| Croma | No descrita en la arquitectura; se presume almacenamiento de representaciones vectoriales de texto | Fragmentos de actuaciones y sus representaciones | Si se aloja en infraestructura propia no hay tercero; si es servicio administrado, encargado |
| Proveedores de modelos de lenguaje | Clasificación y explicación en lenguaje claro | Texto de actuaciones | Encargado solo si el contrato excluye usos propios; de lo contrario, transferencia |
| [PROVEEDOR DE CORREO] | Recepción de reenvíos y envío de resúmenes | Correos completos | Encargado; transmisión |

La función, la identidad jurídica y los datos que recibe cada proveedor de la tabla deben confirmarse. [VERIFICAR] (V14)

**Pendientes:**

- Ubicación de servidores y regiones elegibles de cada proveedor. Debe preferirse una región en un país con nivel adecuado. [VERIFICAR] (V15)
- Listado vigente de países con nivel adecuado (Circular Única de la SIC, Título V, Capítulo Tercero, adicionado por la Circular Externa 005 de 2017). Según nuestra información ha incluido a Estados Unidos de América, pero debe confirmarse. [VERIFICAR] (V16)
- Si los acuerdos estándar de tratamiento de datos de cada proveedor satisfacen el art. 25 del Decreto 1377 de 2013: alcance, actividades, obligaciones frente al titular y al responsable, seguridad y confidencialidad. [VERIFICAR] (V17)
- Si [ENTIDAD RESPONSABLE] es una entidad pública, la vinculación de proveedores debe además ajustarse a su régimen de contratación. [VERIFICAR] (V1)
- Las representaciones vectoriales derivadas de texto con datos personales deben tratarse como datos personales mientras permitan reconstruir o asociar el contenido.

**Punto crítico.** Los terceros que figuran en los procesos no han autorizado nada. Respecto de sus datos no puede invocarse el art. 26, lit. a. Solo sería viable la transmisión a encargados con contrato o el envío a países con nivel adecuado. La excepción del art. 26, lit. f (transferencias legalmente exigidas para un proceso judicial), no parece aplicable y debe descartarse expresamente. Los subencargados deben contar con autorización del responsable. [VERIFICAR] (V17)

## 12. Modelos de lenguaje

- **Condición del diseño:** son opcionales y operan "solo sobre texto ya público". El texto público sigue conteniendo datos personales (sección 6).
- **Premisa por revisar:** “texto ya público” no equivale a dato público (sección 6). Según nuestra lectura, la Circular Externa 002 de 2024 de la SIC sostiene que la información accesible al público no es por eso de naturaleza pública. Si se confirma, la premisa del diseño cae por la misma razón que V5. [VERIFICAR] (V18)
- **Riesgo principal:** si el proveedor conserva o reutiliza el texto para fines propios, por ejemplo para entrenar sus modelos, deja de ser encargado y habría transferencia. [VERIFICAR] (V18)

**Condiciones mínimas antes de activarlos:**

- Contrato que prohíba usos propios y fije la supresión.
- No enviar contenido de correos ni de procesos en modo restringido.
- Enviar solo el texto de la actuación, sin radicado ni identificadores del usuario.
- Evaluar la ejecución del modelo en infraestructura propia.

**Lineamientos de la SIC.** La Circular Externa 002 de 2024 contiene lineamientos sobre tratamiento de datos personales en sistemas de procesamiento automatizado de este tipo. Deben confirmarse su número, fecha y exigencias, entre ellas el estudio de impacto de privacidad. [VERIFICAR] (V18)

**Transparencia.** Marca visible de texto generado y texto original al lado, como ya prevé el producto.

## 13. Seguridad, conservación e incidentes

- **Seguridad** (art. 4, lit. g; art. 17, lit. d; art. 18, lit. b, Ley 1581 de 2012; art. 19, Decreto 1377 de 2013): cifrado en tránsito y en reposo, control de acceso por usuario, registro de accesos, secretos fuera del código y datos ficticios en el repositorio público.
- **Conservación** (art. 11, Decreto 1377 de 2013): solo el tiempo razonable y necesario para la finalidad. Los plazos por categoría están sin definir. [VERIFICAR] (V19)
- **Incidentes:** deber de informar a la SIC las violaciones a los códigos de seguridad (art. 17, lit. n, y art. 18, lit. k, Ley 1581 de 2012). Según nuestra información, la Circular Única de la SIC fija un plazo de quince días hábiles desde la detección, con reporte a través del Registro Nacional de Bases de Datos; deben confirmarse el plazo, el numeral y el canal para quienes no están obligados a registrarse. Antes del piloto debe existir un procedimiento de gestión de incidentes. [VERIFICAR] (V20)

## 14. Derechos de los titulares

- **Derechos** (art. 8, Ley 1581 de 2012): conocer, actualizar, rectificar, solicitar prueba de la autorización, ser informado del uso, quejarse ante la SIC, revocar, pedir supresión y acceder gratuitamente.
- **Consultas** (art. 14): respuesta en máximo diez (10) días hábiles, prorrogables por cinco (5) días hábiles.
- **Reclamos** (art. 15): respuesta en máximo quince (15) días hábiles, prorrogables por ocho (8) días hábiles. Si el reclamo está incompleto, se requiere al interesado dentro de los cinco (5) días siguientes; recibido completo, se incluye la leyenda “reclamo en trámite” en máximo dos (2) días hábiles.
- **Acceso gratuito** (art. 21, Decreto 1377 de 2013): al menos una vez cada mes calendario y cada vez que cambien sustancialmente las políticas.
- **Legitimación** (art. 20, Decreto 1377 de 2013): titulares, causahabientes, representantes y apoderados.
- **Queja ante la SIC** (art. 16): procede después de agotar el trámite ante el responsable o encargado.
- **Pantalla "Mis autorizaciones y datos":** cubre revocar, exportar y borrar para usuarios.
- **Terceros:** falta el procedimiento para titulares que no son usuarios. [VERIFICAR] (V7)
- **Rectificación de actuaciones:** Atalaya no puede corregir lo que publica la fuente. Debe poder suprimir su copia y remitir al titular al despacho competente.

## 15. Registro y responsabilidad demostrada

- **Registro Nacional de Bases de Datos** (art. 25, Ley 1581 de 2012; Decreto 886 de 2014, modificado por el Decreto 090 de 2018): la obligación depende de la naturaleza y de los activos del responsable; debe analizarse frente a [ENTIDAD RESPONSABLE]. [VERIFICAR] (V21)
- **Responsabilidad demostrada** (arts. 26 y 27, Decreto 1377 de 2013): se recomienda documentar un estudio de impacto de privacidad, el inventario de datos, los contratos con encargados y este análisis.

## 16. Otros riesgos jurídicos conexos

- **Consulta automatizada de plataformas de la Rama Judicial.** No conocemos términos de uso que la permitan o la prohíban. Hay además riesgo penal, que no se limita a evadir controles: el art. 269A del Código Penal (adicionado por la Ley 1273 de 2009) sanciona el acceso “sin autorización o por fuera de lo acordado” a un sistema informático “protegido o no con una medida de seguridad”, y el art. 269F sanciona a quien, sin estar facultado, obtenga o compile datos personales con provecho propio o de un tercero. Recomendación: formalizar con la Rama Judicial, en el marco de la propuesta independiente, una vía autorizada o un convenio antes de consultar con usuarios reales. [VERIFICAR] (V22)
- **Nombre "GovCol", identidad visual y alcance del carácter oficial.** Hecho: Atalaya GovCol es una propuesta independiente para el reto de la Rama Judicial en el GovTech Hackathon 2026. Riesgo: que el usuario entienda un alcance mayor del que tiene en cada etapa (por ejemplo, que es un canal de notificación o que reemplaza a las plataformas de la Rama Judicial). Si la comunicación induce a error, la autorización puede quedar viciada: el art. 4, inciso final, del Decreto 1377 de 2013 prohíbe utilizar medios engañosos o fraudulentos para recolectar datos. También deben evaluarse la publicidad engañosa (Ley 1480 de 2011) y la competencia desleal (Ley 256 de 1996), según la naturaleza de [ENTIDAD RESPONSABLE]. Debe revisarse la regulación de la marca gov.co (entendemos que es la Resolución 2893 de 2020 de MinTIC) y validarse con [ENTIDAD RESPONSABLE] y la Rama Judicial el texto que describe el carácter oficial. [VERIFICAR] (V23)

## 17. Condiciones previas al piloto

1. [ENTIDAD RESPONSABLE] identificada y con canales de atención. (V1, V25)
2. Roles definidos y reflejados en los términos de uso. (V2)
3. Política publicada y autorizaciones implementadas con prueba. (V32)
4. Contratos con encargados revisados y regiones elegidas. (V15, V17)
5. Decisión sobre procesos con reserva y con menores. (V10)
6. Decisión sobre qué se conserva de los correos. (V13)
7. Modelos de lenguaje externos desactivados hasta cerrar V18.
8. Plazos de conservación definidos. (V19)
9. Concepto jurídico sobre la naturaleza de dato público de las actuaciones, sobre la aplicabilidad del art. 10, lit. a, de la Ley 1581 de 2012 y sobre los datos sensibles que contienen. (V5, V8)
10. Vía autorizada o convenio con la Rama Judicial para la consulta automatizada y análisis de los arts. 269A y 269F del Código Penal. (V22)
11. Texto validado en la interfaz sobre el alcance del carácter oficial de la propuesta, la advertencia de que no es canal de notificación y la decisión sobre el nombre y la marca gov.co. (V23)
12. Procedimiento de gestión de incidentes y de atención a terceros titulares. (V20, V7)
13. Naturaleza jurídica de [ENTIDAD RESPONSABLE] confirmada y su designación como responsable formalizada. (V1)


---

## Anexo A. Lista consolidada de puntos [VERIFICAR]


- **V0 – Vigencia general.** Cotejar todas las normas, numerales y sentencias con el texto oficial vigente a la fecha de revisión, incluidas posibles reformas a la Ley 1581 de 2012. (Todos los documentos)
- **V1 – Identidad del responsable.** Confirmar la identidad y la naturaleza jurídica de [ENTIDAD RESPONSABLE] (entidad pública, dependencia de la Rama Judicial o persona jurídica privada), formalizar su designación y precisar sus efectos: fundamento del tratamiento (art. 10, lit. a, Ley 1581 de 2012), aplicación de la Ley 1712 de 2014, régimen de contratación y régimen sancionatorio. (DOC1 §3, §6, §11 y §17; DOC2 §1 y §8; DOC3 §2; DOC4 num. 1)
- **V2 – Calificación de roles.** Determinar si [ENTIDAD RESPONSABLE] es responsable, encargado o responsable en asocio frente a los correos y radicados de usuarios profesionales, si los términos de uso bastan como contrato de encargo, y qué legitimación tiene el usuario sobre datos de terceros. (DOC1 §3 y §5; DOC3 §11; DOC4 num. 7)
- **V3 – Ámbito personal o doméstico.** Alcance del art. 2, lit. a, de la Ley 1581 de 2012 y del art. 2 del Decreto 1377 de 2013 para ciudadanos en causa propia. (DOC1 §3)
- **V4 – Equivalencias con el Decreto 1074 de 2015.** Confirmar la numeración del Capítulo 25 (y del Capítulo 26 para el registro) frente a los artículos del Decreto 1377 de 2013. (DOC1 §1; DOC2 encabezado y §20; DOC3 §19)
- **V5 – Naturaleza de dato público.** Establecer si las actuaciones, autos y estados de procesos en curso son "dato público" (art. 3, num. 2, Decreto 1377 de 2013), si aplica el art. 10, lit. b, de la Ley 1581 de 2012 y, en su defecto, si [ENTIDAD RESPONSABLE] puede ampararse en el art. 10, lit. a. (DOC1 §6; DOC2 §8)
- **V6 – Jurisprudencia.** Confirmar referencia, contenido y pertinencia de las sentencias C-748 de 2011, SU-458 de 2012, T-020 de 2014, T-277 de 2015, T-729 de 2002 y C-1011 de 2008. (DOC1 §1 y §6)
- **V7 – Terceros titulares.** Definir cómo se cumple la transparencia frente a las partes de un proceso, y el procedimiento para atender sus derechos: verificación de identidad, alcance de la respuesta y reserva del usuario que registró el radicado. (DOC1 §4, §6 y §14; DOC2 §8)
- **V8 – Datos sensibles.** Alcance del art. 6, lit. d, de la Ley 1581 de 2012 respecto de un proveedor tecnológico, y suficiencia de la autorización del usuario frente a datos sensibles de terceros en correos. (DOC1 §7; DOC2 §9; DOC4 num. 6)
- **V9 – Estados y menores de edad.** Confirmar el texto del art. 9 de la Ley 2213 de 2022 sobre exclusión de providencias que mencionan menores o tienen reserva, y la práctica real de los despachos. (DOC1 §8; DOC2 §10 y §20)
- **V10 – Procesos con reserva y con menores.** Confirmar las normas citadas (Ley 1098 de 2006, arts. 33, 75 y 153; Ley 906 de 2004, art. 18; Código General del Proceso, art. 123; Ley 1712 de 2014, arts. 5, 18 y 19, y su aplicación directa según la naturaleza de [ENTIDAD RESPONSABLE]) y decidir entre prohibición, modo restringido o exclusión de especialidades. (DOC1 §1, §8, §9 y §17; DOC2 §1, §10, §11 y §20; DOC3 §7 y §19; DOC4 num. 6)
- **V11 – Secreto profesional.** Confirmar el art. 28, num. 9, de la Ley 1123 de 2007, si el reenvío a un proveedor constituye revelación en los términos del art. 34, lit. f, y cómo se obtiene la autorización escrita del cliente que esa norma exige. (DOC1 §10; DOC3 §12; DOC4 num. 7)
- **V12 – Reenvío desde cuentas institucionales.** Límites derivados de políticas de firmas y entidades públicas y del art. 15 de la Constitución. (DOC1 §10; DOC4 num. 7)
- **V13 – Contenido de los correos.** Decidir qué se conserva (cuerpo, adjuntos o solo datos extraídos) y cómo se tratan los enlaces al expediente, que funcionan como medio de acceso. (DOC1 §7, §9 y §17; DOC2 §16; DOC4 num. 3)
- **V14 – Proveedores.** Confirmar identidad jurídica, función y datos que recibe cada proveedor: Vercel, Supabase, Croma (no figura en la arquitectura; se presumió almacenamiento vectorial) y el proveedor de correo. (DOC1 §11; DOC2 §13; DOC4 num. 8)
- **V15 – Ubicación del tratamiento.** Países y regiones de servidores de cada proveedor y posibilidad de elegir región. (DOC1 §11 y §17; DOC2 §13; DOC4 num. 8)
- **V16 – Países con nivel adecuado.** Listado vigente de la SIC (Circular Única, Título V, Capítulo Tercero; Circular Externa 005 de 2017 y modificaciones) y aplicación del art. 26 de la Ley 1581 de 2012. (DOC1 §11; DOC2 §13; DOC4 num. 8)
- **V17 – Transmisión o transferencia.** Calificar cada flujo y revisar si los acuerdos estándar de los proveedores cumplen el art. 25 del Decreto 1377 de 2013. (DOC1 §11 y §17; DOC2 §13; DOC4 num. 8)
- **V18 – Modelos de lenguaje.** Condiciones contractuales del proveedor (reutilización, entrenamiento, retención, ubicación) y número, fecha y exigencias de la Circular Externa 002 de 2024 de la SIC, incluido el estudio de impacto de privacidad. (DOC1 §12 y §17; DOC2 §12; DOC4 num. 9)
- **V19 – Plazos de conservación.** Definir plazos por categoría y el período de las bases de datos. (DOC1 §6, §13 y §17; DOC2 §16 y §19; DOC4 num. 12)
- **V20 – Incidentes de seguridad.** Plazo, canal y contenido del reporte a la SIC (art. 17, lit. n, y art. 18, lit. k, Ley 1581 de 2012; Circular Única). (DOC1 §13; DOC2 §15)
- **V21 – Registro Nacional de Bases de Datos.** Determinar si [ENTIDAD RESPONSABLE] está obligada (Decreto 886 de 2014; Decreto 090 de 2018). (DOC1 §15)
- **V22 – Consulta automatizada de fuentes.** Términos de uso de las plataformas de la Rama Judicial, necesidad de convenio o vía autorizada en el marco de la propuesta independiente, y alcance de los arts. 269A y 269F del Código Penal. (DOC1 §16 y §17; DOC3 §8)
- **V23 – Nombre "GovCol" y alcance del carácter oficial.** Validar con [ENTIDAD RESPONSABLE] y la Rama Judicial el texto que describe a Atalaya GovCol como propuesta independiente para el reto de la Rama Judicial en el GovTech Hackathon 2026 y su alcance en cada etapa (prototipo, piloto, operación); regulación de la marca gov.co (confirmar la Resolución 2893 de 2020 de MinTIC) y uso del nombre y la identidad visual. (DOC1 §16 y §17; DOC2 §1; DOC3 §3)
- **V24 – Cookies.** Inventario real de cookies y tecnologías similares y texto correspondiente. (DOC2 §17)
- **V25 – Canales de atención.** Dirección, correo, teléfono y área encargada (art. 12, lit. d, Ley 1581 de 2012; art. 13, nums. 1 y 4, Decreto 1377 de 2013). (DOC1 §17; DOC2 §1; DOC3 §18; DOC4 num. 1)
- **V26 – Capacidad de los usuarios.** Edad mínima, usuarios que actúan por una persona jurídica y régimen aplicable si el usuario es una entidad pública. (DOC1 §8; DOC2 §10; DOC3 §6)
- **V27 – Normas de notificación.** Confirmar los arts. 289 a 295 del Código General del Proceso, los arts. 201 y 205 de la Ley 1437 de 2011 (con la Ley 2080 de 2021) y los arts. 8 y 9 de la Ley 2213 de 2022. (DOC3 §4 y §19)
- **V28 – Vencimientos.** Ajustar la cláusula según la decisión abierta: no mostrar, mostrar el término de la fuente o estimar con advertencia. (DOC3 §5)
- **V29 – Limitación de responsabilidad.** Aplicabilidad de la Ley 1480 de 2011 (arts. 37, 42 y 43) si el servicio es gratuito o si [ENTIDAD RESPONSABLE] es entidad pública, compatibilidad con el art. 90 de la Constitución y validez de la cláusula. (DOC3 §14 y §19)
- **V30 – Términos de código abierto.** Definirlos y revisar su coherencia con los términos de uso. (DOC3 §13)
- **V31 – Ley aplicable y solución de diferencias.** Mecanismo y sede, considerando el régimen legal de [ENTIDAD RESPONSABLE] si es entidad pública. (DOC3 §17)
- **V32 – Aceptación electrónica y prueba.** Validez del mecanismo (Ley 527 de 1999) y suficiencia de la constancia frente al art. 8 del Decreto 1377 de 2013. (DOC1 §17; DOC3 §1 y §19; DOC4 notas para el equipo)

---

## Anexo B. Nota de verificación normativa (2026-12-12)

Se cotejaron las citas principales de la Ley 1581 de 2012 con fuentes oficiales (Secretaría del Senado, Función Pública, SUIN-Juriscol, Rama Judicial) mediante consulta automatizada:

- Autorización previa e informada: art. 9. Coincide con el borrador.
- Finalidad legítima e informada: art. 4, lit. b. Coincide.
- Deber de informar la finalidad al solicitar la autorización: art. 12, lit. a (el lit. c se refiere a los derechos del titular). La versión anterior de esta nota decía “lit. c”; queda corregido.
- Transferencia internacional: art. 26 (prohibición hacia países sin nivel adecuado), lit. a (autorización expresa e inequívoca del titular) y parágrafo 1 (declaración de conformidad de la SIC). Coincide.
- Las fuentes consultadas no reportan modificación, derogatoria ni inexequibilidad de esos artículos.

Ese cotejo cubrió solo las cuatro citas anteriores. Todo lo demás debe tratarse como no verificado (V0), incluidas en especial la tabla de equivalencias con el Decreto 1074 de 2015 (V4), las normas de reserva y menores (V9, V10), la Ley 1712 de 2014 (V10), la Ley 2213 de 2022 (V9, V27), la Circular Externa 002 de 2024 de la SIC (V18) y la jurisprudencia citada (V6).

---

## Anexo C. Correcciones aplicadas tras revisión adversarial (2026-12-12)

Revisión con un modelo de lenguaje externo en esfuerzo máximo. Antes de aplicar cada hallazgo se cotejó el texto oficial descargado de la Ley 1581 de 2012, el Decreto 1377 de 2013, la Ley 2213 de 2022 y la Ley 1123 de 2007. Lo que no pudo cotejarse quedó marcado con [VERIFICAR].

Cotejado contra el texto oficial y corregido:

- Anexo B: la finalidad está en el art. 12, lit. a, de la Ley 1581, no en el lit. c. Además se aclara que el cotejo cubrió solo cuatro citas.
- Sección 6: se agrega el art. 5, inciso 2, del Decreto 1377 (“siempre y cuando, por su naturaleza, sean datos públicos”) y la definición de dato público del art. 3, num. 2, que excluye lo sensible. V5 pasa a ser condición previa del piloto.
- Sección 7: un dato sensible no es dato público, así que el art. 10, lit. b, no ampara el texto de actuaciones con datos sensibles. Se recomienda no almacenar ese texto o excluir esas especialidades.
- Sección 8: el art. 9 de la Ley 2213 excluye del estado la providencia, no el registro. Se agrega el supuesto de medidas cautelares. El art. 12 del Decreto 1377 exige la autorización del representante legal, y “sin correos” pasa a ser regla firme.
- Sección 3: un operador sin personería no elimina al responsable. Se agregan las sanciones del art. 23 y la remisión a la Procuraduría para autoridades públicas.
- Sección 10: el art. 34, lit. f, de la Ley 1123 exige autorización escrita del cliente. La revocatoria se ajusta al estándar del art. 9 del Decreto 1377, y la regla de que sea tan sencilla como la autorización queda como buena práctica.
- Sección 14: se agregan la leyenda “reclamo en trámite”, el plazo de cinco días para completar el reclamo, el acceso gratuito mensual y la legitimación de causahabientes y representantes.
- Sección 16: se agrega la prohibición de medios engañosos del art. 4 del Decreto 1377, aplicable al nombre “GovCol”.

Agregado como análisis o riesgo, sin cotejo oficial en esta pasada y marcado [VERIFICAR]:

- La tensión entre el rol de encargado y la base compartida de actuaciones (V2).
- La vigilancia de procesos ajenos y el principio de circulación restringida (V7).
- La veracidad de copias desactualizadas.
- Los arts. 269A y 269F del Código Penal (V22).
- El plazo de reporte de incidentes (V20).
- La Circular Externa 002 de 2024 (V18).
- El art. 26, lit. f, de la Ley 1581 (V17).
- El alcance subjetivo de la Ley 1712 (V10).
- Las sentencias T-729 de 2002 y C-1011 de 2008 (V6).
- La Ley 1266 de 2008, la Ley 1480 de 2011 y la Ley 256 de 1996.
- La cita principal por el Decreto 1074 de 2015 (V4).

No aplicado:

- La cita de los arts. 149 y siguientes de la Ley 906 de 2004: el propio revisor no estaba seguro del rango.
- El Decreto 255 de 2022: tampoco estaba seguro.

---

## Anexo D. Actualización al estado de propuesta independiente ([FECHA])

Cambios aplicados en los cuatro documentos legales. No se hizo cotejo normativo adicional; las normas nuevas o reubicadas quedan marcadas [VERIFICAR].

- Se eliminan las declaraciones de que Atalaya "no es un servicio oficial" (términos de uso §3, política §1, autorización num. 13 y condición 11 de este análisis).
- Se describe a Atalaya GovCol como propuesta independiente para el reto de la Rama Judicial en el GovTech Hackathon 2026, con su sitio y su sitio de respaldo, y se precisa que el prototipo funciona con datos ficticios.
- El responsable pasa a identificarse con el marcador [ENTIDAD RESPONSABLE] en todos los documentos.
- Se mantiene, sin cambios de fondo, la advertencia de que Atalaya no es canal de notificación y de que prevalece la información del despacho y de las plataformas de la Rama Judicial.
- Sección 3: el punto previo se reescribe en función de la naturaleza de [ENTIDAD RESPONSABLE] (entidad pública o persona jurídica privada).
- Sección 6: el art. 10, lit. a, de la Ley 1581 de 2012 se condiciona a que [ENTIDAD RESPONSABLE] sea entidad pública con funciones que cubran la finalidad.
- Sección 16: el riesgo del nombre "GovCol" se replantea como riesgo de comunicar un alcance mayor del que tiene la propuesta en cada etapa.
- Se agregan secciones de base normativa por verificar en los términos de uso (§19), la política (§20) y la autorización (notas para el equipo).
- Se ajustan V1, V4, V5, V10, V21, V22, V23, V29 y V31 del Anexo A.
