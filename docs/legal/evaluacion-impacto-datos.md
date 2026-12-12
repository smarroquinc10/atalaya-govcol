BORRADOR – requiere revisión de abogado

# Evaluación de impacto en protección de datos (EIPD) de Atalaya GovCol

**Estado:** borrador para revisión jurídica. No es un concepto jurídico ni autoriza el tratamiento de datos reales.

**Objeto:** el diseño del piloto de Atalaya GovCol, propuesta oficial para el reto de la Rama Judicial en el GovTech Hackathon 2026. Sitio: https://atalayagovcol.tech (respaldo: https://atalaya-govcol.vercel.app).

**Responsable del tratamiento:** [ENTIDAD RESPONSABLE].

**Insumos:** `docs/legal/tratamiento-datos.md`, `docs/arquitectura.md`, `docs/fuentes/matriz.md` y las fichas de roles (`fichas.md`), con corte al 12 de diciembre de 2026. Esta evaluación no revisó el código ni cotejó normas por su cuenta.

**Por qué se hace:** como medida de responsabilidad demostrada (Decreto 1377 de 2013, arts. 26 y 27, por verificar).

**Convención:**

- **[H]** hecho documentado en los insumos o en el contexto del reto.
- **[D]** decisión de diseño documentada; su implementación no se comprobó aquí.
- **[S]** supuesto por verificar.
- **[R]** recomendación de esta evaluación.
- **V0 a V32:** pendientes jurídicos de la lista consolidada de `tratamiento-datos.md`.
- **«por verificar»:** norma no cotejada con el texto oficial (sección 15).

## 1. Conclusión

- **Prototipo.** [H] Funciona con datos ficticios y sin usuarios reales, así que hoy el riesgo para los titulares es bajo. Quedan dos puntos por cerrar: el incidente del reconocimiento de fuentes y la consulta en vivo que la arquitectura admite en la demostración (sección 2.2).
- **Piloto con datos reales.** [R] No debe empezar todavía. Tres riesgos siguen en nivel alto aunque se apliquen todos los controles técnicos, porque dependen de decisiones externas al diseño:
  1. No hay fundamento confirmado para tratar los datos de las partes que aparecen en las actuaciones (RG1; V5 y V8).
  2. No está definido quién es el responsable (RG7; V1).
  3. No hay autorización para consultar las plataformas de forma automatizada ni condiciones escritas con el intermediario de datos (RG8; V22).
- **Lo que el diseño sí resuelve.** [D] Con los controles ya decididos, los demás riesgos quedan en nivel medio o bajo (sección 9). Los principales son:
  - consulta solo por radicado, sin búsqueda por nombre;
  - separación entre datos de fuente y aportes privados;
  - descarte del cuerpo y los adjuntos de los correos;
  - exclusión de penal, familia y menores;
  - modelos de lenguaje fuera de la primera versión.
- **Decisión que se pide.** [ENTIDAD RESPONSABLE] debe aceptar o rechazar por escrito el riesgo residual de la sección 9 antes de tratar datos reales.

## 2. Descripción del tratamiento

### 2.1 Qué hace Atalaya

[H] Reúne en una bandeja las novedades de los procesos que cada usuario registró por radicado. Hoy esas novedades están en seis lugares: correo, SGDE, SAMAI, CPNU, Publicaciones Procesales y Gestor SIUGJ. Cada dato se muestra con su procedencia y con el enlace a la plataforma oficial.

[D] Se presenta al usuario como herramienta independiente: no es un servicio de la Rama Judicial ni un canal de notificación.

### 2.2 Estado actual

- [H] El prototipo usa datos ficticios y una cuenta de demostración aislada, sin usuarios reales.
- [H] En el reconocimiento de fuentes, un radicado de prueba que se creía ficticio resultó real. Los datos recibidos se borraron, pero la matriz de fuentes exige una revisión documentada que sigue pendiente. [R] Cerrarla antes de cualquier solicitud formal a la Rama Judicial.
- [D] La arquitectura admite «como máximo, una consulta en vivo» en la demostración. Esa consulta trae datos reales de un proceso real. [R] Omitirla, o limitarla a un proceso propio de quien presenta, sin mostrar nombres de partes y sin dejar rastro en capturas, videos ni en el repositorio.
- [S] El sitio público genera registros técnicos de sus visitantes en el proveedor de alojamiento. Falta el inventario de cookies (V24).

### 2.3 Responsable y roles

- [S] [ENTIDAD RESPONSABLE] sería responsable de los datos de cuenta, los registros de uso, la prueba de autorizaciones y la base de actuaciones.
- [S] Su naturaleza jurídica, pública o privada, no está definida (V1). Si la Rama Judicial adopta el servicio, cambian el responsable, el fundamento y el régimen contractual.
- [S] Frente al contenido de los correos de un usuario profesional, Atalaya podría ser encargada (V2). La base de actuaciones se comparte entre usuarios, así que ahí no cabe el encargo.
- [R] Designar la persona o área de protección de datos (Decreto 1377 de 2013, art. 23, por verificar): [ÁREA DE PROTECCIÓN DE DATOS].
- Los proveedores se tratan en la sección 11.

### 2.4 Titulares

| Grupo | Relación con Atalaya |
|---|---|
| Usuarios: abogados, dependientes, practicantes y funcionarios de oficinas jurídicas | Autorizan el tratamiento de sus propios datos. |
| Partes e intervinientes de los procesos vigilados | No son usuarios, no han autorizado nada y no saben que su proceso se vigila. Es el grupo más expuesto. |
| Apoderados y funcionarios judiciales mencionados en actuaciones | Igual que el grupo anterior. |
| Terceros mencionados en correos reenviados | Sus datos llegan por decisión del usuario. |
| Titulares que presentan solicitudes | Entregan datos de identificación para ejercer sus derechos. |

### 2.5 Alcance evaluado

- **Incluido** [H, fichas de roles, fases 1a y 1b]: abogados independientes, firmas pequeñas y medianas, dependientes y practicantes, consultorios jurídicos en cohorte asistida y oficinas jurídicas de entidades públicas con acuerdo de tratamiento. [D] El registro es por invitación.
- **Excluido** [D]: penal, familia y procesos con menores. [H] Las fichas también dejan fuera a víctimas, adolescentes en el sistema de responsabilidad penal, personas privadas de la libertad, personas con medidas de protección, y comisarías y defensores de familia.
- **Exige una evaluación nueva** [R]: acceso directo de la ciudadanía, entidades de litigio masivo, consulta por lotes para bancos y proveedores, avisos por SMS, lectura directa de buzones y modelos de lenguaje.

## 3. Inventario de datos

| # | Categoría | Titulares | Origen | Dónde queda | Observación |
|---|---|---|---|---|---|
| 1 | Cuenta: correo, nombre, tipo de usuario, organización, rol, versión y fecha de la autorización | Usuario | El usuario | `usuarios`, `organizaciones`, `membresias` | [D] Ingreso con código por correo. No se guardan credenciales de plataformas oficiales. |
| 2 | Seguimientos: radicado, alias, prioridad, inicio de vigilancia | Usuario; indirectamente, las partes | El usuario | `seguimientos` (privado) | La lista de radicados de un abogado es su cartera y está cubierta por el secreto profesional. El alias es texto libre y puede traer nombres. |
| 3 | Datos del proceso: despacho, clase, cobertura, actuaciones (fecha, texto original, huella) y resultado de cada consulta | Partes, apoderados, funcionarios | Fuente o intermediario | `procesos`, `registros_fuente`, `observaciones`, `actuaciones` (compartido entre quienes siguen el mismo radicado) | El texto original puede traer nombres, hechos y datos sensibles. [D] El modelo no tiene campo de partes. |
| 4 | Novedades: antes y después de un cambio | Los mismos del n.º 3 | Generado por el sistema | `novedades` (privado por seguimiento) | Hereda el contenido de las actuaciones. |
| 5 | Correos reenviados: remitente declarado, coincidencia con el directorio de despachos, radicado candidato, URL, dominio y fecha | Usuario, partes, terceros | El usuario | `correos_entrantes`, `enlaces` (privado) | Categoría de mayor riesgo; hoy simulada. Al llegar, el correo trae también asunto, cuerpo y adjuntos. |
| 6 | Informes y entregas: conteos, estado de entrega, dirección de destino | Usuario | Generado por el sistema | `informes`, `entregas` | [R] El informe lleva alias y radicado, no nombres de partes. |
| 7 | Auditoría y registros técnicos: actor, acción, objeto, fecha, dirección IP | Usuario | Generado por el sistema | `auditoria` y registros del alojamiento | [D] Esquema cerrado, sin nombres de partes. |
| 8 | Solicitudes de titulares: canal, identidad verificada, decisión, propagación | Usuarios y terceros | El titular | `solicitudes_titular` | Incluye datos de identificación de quien reclama. |
| 9 | Documento para importar procesos de entidades: NIT | Entidad (persona jurídica) | El usuario | No definido | [D] Búsqueda por cédula deshabilitada. |

**Por diseño no se tratan** [D]:

- copias del expediente ni PDF de estados;
- cuerpo y adjuntos de correos;
- la respuesta cruda del proveedor;
- búsquedas por nombre, perfiles o índices por persona.

**Datos sensibles y de menores.** Atalaya no los pide ni los infiere, pero pueden llegar dentro del texto de una actuación, de un correo o de un alias. Las fichas de roles anticipan afiliación sindical, diagnósticos de salud, situación financiera de deudores, condición migratoria y discapacidad.

## 4. Finalidades

**Finalidad principal** [H]: mostrar al usuario, en una sola bandeja y dentro de una cobertura declarada, las novedades de los procesos que registró, con su procedencia, y llevarlo al expediente en la plataforma oficial.

**Finalidades de soporte:**

- enviar el informe de cada día hábil;
- acreditar las autorizaciones;
- proteger el servicio (auditoría, límites de uso, detección de cargas masivas);
- atender solicitudes de titulares.

**Finalidades excluidas** [D]:

- búsqueda de personas por nombre o documento, y perfiles de personas;
- analítica sobre litigantes, partes o deudores;
- clasificación de despachos por desempeño;
- mercadeo, venta o cesión de datos.

[R] Añadir a la lista de exclusiones el entrenamiento de modelos de lenguaje con datos del servicio.

**Necesidad** [R]:

- La finalidad se cumple con radicado, despacho, clase, fecha y tipo de actuación, y enlace a la fuente.
- El texto original de la actuación mejora la utilidad, pero concentra el riesgo (RG1 y RG2). Debe poder apagarse por especialidad.
- Los nombres de partes, el cuerpo de los correos y sus adjuntos no son necesarios.

## 5. Base legal

| Datos | Fundamento propuesto | Estado |
|---|---|---|
| Cuenta, preferencias y registros de uso del usuario | Autorización previa, expresa e informada (Ley 1581 de 2012, art. 9), con prueba conservada (Decreto 1377 de 2013, art. 8, por verificar). [D] Casilla no premarcada, con versión del texto y fecha. | Viable. Falta el texto de la autorización y validar el mecanismo (V32). |
| Radicados, alias y seguimientos | La misma autorización. [H] Registrar un radicado no prueba que el usuario sea parte o apoderado. | Viable para los datos del usuario. No cubre a las partes. |
| Actuaciones de procesos en curso (datos de las partes) | Excepción de dato público (Ley 1581 de 2012, art. 10, lit. b, por verificar). Está en duda: solo ampara datos públicos «por su naturaleza» (Decreto 1377 de 2013, art. 3, num. 2, y art. 5, inciso 2). El ejemplo de la norma son las sentencias ejecutoriadas, no las actuaciones en trámite. Según el análisis jurídico, Colombia no prevé el interés legítimo. | **Sin fundamento confirmado (V5).** Alternativa si opera una entidad pública: art. 10, lit. a (por verificar). |
| Datos sensibles dentro de actuaciones o correos | Tratamiento prohibido salvo excepción (Ley 1581 de 2012, art. 6, por verificar). Un dato sensible no es dato público, así que la excepción anterior no aplica. La excepción de defensa judicial (art. 6, lit. d) es de alcance dudoso para un proveedor tecnológico. | **Sin fundamento confirmado (V8).** [R] No almacenar el texto donde abunden. |
| Datos de niños, niñas y adolescentes | Exigen autorización del representante legal (Decreto 1377 de 2013, art. 12), que no existe. | Fuera del piloto [D]. |
| Contenido de correos reenviados (datos de terceros) | La autorización del usuario no suple la de los terceros. Depende de la legitimación del usuario como parte o apoderado y de la calificación de roles (V2). Para abogados, autorización escrita del cliente (Ley 1123 de 2007, art. 34, lit. f; alcance por verificar, V11). | Pendiente. [R] Autorización separada y opcional. |

## 6. Flujos por fuente

| Fuente | Cómo llegarían los datos | Datos personales que trae | Qué conserva Atalaya | Estado |
|---|---|---|---|---|
| Correo | [D] El usuario reenvía el correo del despacho a una dirección propia de Atalaya. Lo recibe Resend y lo entrega por un webhook firmado. | Remitente, asunto, cuerpo, adjuntos y enlaces. Puede traer datos de partes, terceros y menores. | [D] Solo los campos extraídos del n.º 5 del inventario. Cuerpo y adjuntos se descartan. | Simulado hoy. [S] Resend almacena los correos recibidos; retención y borrado sin verificar. |
| SGDE | [H] No tiene consulta pública. El despacho comparte el expediente con un enlace y un token enviados al correo del destinatario. | El expediente completo, al que Atalaya no entra. | El enlace que llegó por correo y la vigencia que declare. [D] El servidor nunca abre el enlace. | Sin conector. La persona destinataria abre el expediente con sus propios permisos. |
| CPNU | [D] Hoy, a través de Croma (`cases-by-radicado`). [H] La consulta pública directa responde por radicado sin autenticación. | Despacho, clase, actuaciones y sujetos procesales. [H] Entrega nombres de partes sin autenticación. | Despacho, clase, actuaciones y resultado de cada consulta. [R] Sin sujetos procesales. | Vía Croma en la arquitectura y el código. Conector directo apagado hasta tener autorización. |
| SAMAI | [H] Búsqueda directa por radicado y corporación, sin autenticación. [S] Cobertura a través de Croma sin establecer. | Datos básicos del proceso; los resultados traen nombres de partes. No hay acceso verificado a las actuaciones. | Existencia del proceso y despacho. | Conector de solo búsqueda, apagado hasta tener autorización. Hoy un proceso de SAMAI aparece como «fuera de cobertura». |
| Publicaciones Procesales | [H] Páginas por despacho y rango de fechas, con PDF de estados. No hay búsqueda por radicado. | Estados, traslados, avisos y edictos con nombres de partes de procesos propios y ajenos. | [D] Nada en la primera versión: Atalaya vigila actuaciones, no estados. [R] Si se construye, sin guardar el PDF ni su texto y con confirmación humana de cada coincidencia. | No construido. |
| Gestor SIUGJ | [H] La consulta de procesos exige captcha y permite buscar por nombre o cédula. Las publicaciones por despacho no tienen captcha. | Estados por despacho con número, fecha y total de providencias. | Nada de la consulta de procesos. De las publicaciones, solo un aviso a nivel de despacho. | Consulta de procesos: manual, sin conector. Publicaciones: conector tardío y condicionado. |
| Croma (intermediario, no es una de las seis fuentes) | [D] API comercial con clave. Atalaya le envía radicados y, para entidades, NIT o nombre. | [S] Procesos y hasta cuarenta actuaciones por radicado, según su documentación. | Lo indicado para CPNU. | Ruta principal hoy. Origen de sus datos, condiciones y rol jurídico sin establecer. |

**Salidas:**

- [D] El informe diario sale por Resend al buzón del usuario.
- Hacia Croma salen radicados. [S] Debe confirmarse que la consulta no lleva identificadores del usuario.
- [D] La exportación la pide el usuario y exige reautenticación.

## 7. Riesgos

**Escala** [R]: valoración de este borrador, por validar con [ENTIDAD RESPONSABLE].

- **Probabilidad:** baja (exige que falle un control ya decidido o que se active algo hoy apagado), media (previsible en la operación normal del piloto) o alta (ocurre si nada cambia frente al estado actual).
- **Impacto sobre los titulares:** bajo (molestia reversible), medio (afectación reparable de la intimidad o de la defensa) o alto (exposición de datos sensibles, de menores o cubiertos por secreto profesional; pérdida de una oportunidad procesal; o afectación de muchos titulares a la vez).
- **Nivel:** combina ambos; cuando difieren, pesa más el impacto.

| ID | Riesgo | Probabilidad | Impacto | Nivel |
|---|---|---|---|---|
| RG1 | Tratar datos de las partes sin fundamento: las actuaciones de procesos en curso pueden no ser dato público (V5). | Alta | Alto | Alto |
| RG2 | Datos sensibles, de menores o de procesos con reserva dentro de actuaciones, correos o alias (V8, V9, V10). Las tutelas de salud y los procesos laborales no quedan cubiertos por la exclusión por especialidad. | Media | Alto | Alto |
| RG3 | Vigilancia de procesos ajenos y perfilamiento: cualquiera puede registrar cualquier radicado (V7) y el intermediario ofrece búsqueda por documento. | Media | Alto | Alto |
| RG4 | Acceso de un usuario u organización a la cartera, los alias o los enlaces de otro, o acceso que sobrevive a la salida de una persona. | Media | Alto | Alto |
| RG5 | Correos reenviados: contenido excesivo, secreto profesional (V11), correspondencia de terceros (V12) y copia retenida por el proveedor de correo. | Alta | Alto | Alto |
| RG6 | Exposición de enlaces al expediente que funcionan como medio de acceso. | Media | Alto | Alto |
| RG7 | Responsable sin definir: nadie responde por derechos, incidentes ni contratos (V1, V25). | Alta | Alto | Alto |
| RG8 | Consulta automatizada sin autorización de las plataformas y uso de un intermediario cuyo título de acceso a los datos no se conoce (V22; Ley 599 de 2000, arts. 269A y 269F, por verificar). | Alta | Alto | Alto |
| RG9 | Envío de datos a proveedores en otros países sin contrato de transmisión revisado ni región elegida (V14 a V17). | Media | Medio | Medio |
| RG10 | Datos inexactos: copia de una actuación ya corregida o retirada en la fuente, o un «sin cambios» que en realidad fue una consulta fallida o incompleta. | Media | Alto | Alto |
| RG11 | Apariencia de servicio oficial que vicia la autorización (V23). | Alta | Medio | Medio |
| RG12 | Incidente de seguridad: llave expuesta, acceso indebido a la base o datos reales en el repositorio público. | Media | Alto | Alto |
| RG13 | Partes de un proceso sin vía para ejercer sus derechos (V7). | Alta | Medio | Medio |
| RG14 | Conservación sin plazo y datos personales en registros técnicos, cachés y copias de proveedores (V19). | Alta | Medio | Medio |
| RG15 | Modelos de lenguaje, si se activan: envío de texto con datos personales a un proveedor que lo reutilice, y explicaciones erróneas (V18). | Baja | Alto | Medio |

## 8. Controles

| ID | Control | Estado | Riesgos |
|---|---|---|---|
| C1 | Datos ficticios en prototipo, repositorio, capturas y videos; radicados solo de la lista de `scripts/verificar_datos_ficticios.py`. | [H] Regla del repositorio | RG12 |
| C2 | Consulta solo por radicado registrado. Sin búsqueda por nombre ni índices por persona. Búsqueda por documento deshabilitada y bloqueada en servidor. | [D] | RG3 |
| C3 | Registro por invitación, tope de altas diarias y detección de cargas masivas. Declaración de la calidad en que se actúa y prohibición de vigilar procesos ajenos en los términos de uso. | [D] los límites; [R] la declaración y la prohibición | RG3 |
| C4 | Separación entre datos de fuente y aportes privados; seguridad por fila en todas las tablas; llave de servicio solo en trabajos internos; deduplicación que no amplía permisos; pruebas con dos organizaciones. | [D] | RG4 |
| C5 | Caducidad y revocación de sesiones, reautenticación para exportar y segundo factor para administradores. | [D] Solo en el piloto | RG4 |
| C6 | Correo: reenvío opcional con autorización separada; solo remitentes comprobados; se guardan campos extraídos y se descartan cuerpo y adjuntos. Borrado configurado en el proveedor y cláusula modelo de autorización escrita del cliente. | [D] el descarte y los remitentes; [R] lo demás | RG5 |
| C7 | Enlaces: el servidor nunca los abre; la URL con token se trata como secreto y solo la ve quien la recibió. | [D] | RG6 |
| C8 | Exclusión de penal, familia y procesos con menores; clasificación por contenido e indicadores de reserva en cualquier especialidad. | [D] | RG2 |
| C9 | Modo restringido donde abunden datos sensibles (laboral, responsabilidad médica, tutelas de salud): solo fecha, tipo y enlace; sin correos. | [R] | RG1, RG2 |
| C10 | Minimización: sin campo de partes; sin nombres en registros, cachés ni telemetría; respuesta cruda apagada. | [D] | RG1, RG2, RG14 |
| C11 | Exactitud: tres estados que no se mezclan, procedencia y hora de obtención visibles, «historial parcial». Revalidación contra la fuente y propagación de retiros. | [D] los estados y la procedencia; [R] la revalidación | RG10 |
| C12 | Aviso de herramienta independiente y de no notificación; sin identidad visual oficial; «GovCol» fuera de lo visible. | [D] | RG11 |
| C13 | Secretos fuera del código y revocación inmediata; cifrado en tránsito; auditoría con esquema cerrado. Procedimiento de incidentes y de reporte a la SIC (V20). | [D] lo técnico; [R] el procedimiento; [S] cifrado en reposo a cargo de cada proveedor | RG12 |
| C14 | Canal de titulares sin necesidad de cuenta, verificación proporcional y registro de solicitudes. Procedimiento para partes que no son usuarias. | [D] el canal; [R] el procedimiento | RG13 |
| C15 | Plazos por categoría, supresión de actuaciones que nadie sigue e inventario de copias por proveedor. | [R] | RG14 |
| C16 | Conectores directos apagados hasta tener autorización; identificación veraz y suspensión automática ante bloqueo; interruptor global. Convenio o vía autorizada con la Rama Judicial y condiciones escritas con Croma. | [D] lo técnico; [R] el convenio y las condiciones | RG8 |
| C17 | Contrato de transmisión con cada proveedor, elección de región y autorización de subencargados. | [R] | RG9 |
| C18 | Modelos de lenguaje fuera de la primera versión. | [D] | RG15 |
| C19 | Vehículo jurídico, responsable identificado y canales de atención. | [R] | RG7 |
| C20 | Concepto jurídico sobre V5 y V8. | [R] | RG1, RG2 |

## 9. Riesgo residual

El residual supone que los controles [D] funcionan y que los [R] se adoptan. Cuando un control depende de un pendiente abierto, el riesgo se mantiene en su nivel inicial.

| ID | Controles | Residual | De qué depende |
|---|---|---|---|
| RG1 | C9, C10, C20 | **Alto** | Ningún control técnico lo baja. Sin concepto favorable sobre V5, el piloto no debe tratar actuaciones reales. |
| RG2 | C8, C9, C10, C20 | Medio | Que exista un mecanismo para rechazar radicados de especialidades excluidas y que el modo restringido cubra laboral y tutelas de salud. Vuelve a alto si se guarda el texto sin concepto sobre V8. |
| RG3 | C2, C3 | Medio | Válido solo con registro por invitación. Con registro abierto vuelve a alto. |
| RG4 | C4, C5 | Bajo | Que las pruebas con dos organizaciones pasen y quede evidencia. Hasta entonces, medio. |
| RG5 | C6 | Medio | Verificar retención y borrado en el proveedor y cerrar V11 a V13. Hasta entonces, alto. [R] Mantener el correo simulado. |
| RG6 | C7 | Medio | Guardar una URL con token siempre deja exposición. [R] Evaluar guardar solo el aviso de que llegó un enlace. |
| RG7 | C19 | **Alto** | Baja a bajo cuando exista el vehículo jurídico y se publiquen los canales. |
| RG8 | C16 | **Alto** | Autorización o convenio con la Rama Judicial y condiciones escritas con Croma. |
| RG9 | C17 | Bajo | Contratos revisados y región elegida. Hasta entonces, medio. El rol de Croma sigue sin calificar. |
| RG10 | C11 | Medio | La ventana de cuarenta actuaciones y la caché limitan lo que puede afirmarse. [D] El piloto corre en paralelo a la revisión habitual del abogado. |
| RG11 | C12 | Medio | Decisión sobre el nombre y el dominio (sección 14). Después, bajo. |
| RG12 | C1, C13 | Medio | Procedimiento de incidentes ensayado. |
| RG13 | C14 | Medio | Procedimiento para terceros definido. Después, bajo. |
| RG14 | C15 | Bajo | Plazos definidos. Hasta entonces, medio. |
| RG15 | C18 | Bajo | Solo mientras estén apagados. |

**Bloquean el piloto:** RG1, RG7 y RG8.

## 10. Derechos de los titulares

**Usuarios:**

- [D] La pantalla «Mis autorizaciones y datos» permite revocar, exportar y borrar.
- [R] Revocar el reenvío de correos desactiva la dirección y suprime lo ingresado (Decreto 1377 de 2013, art. 9).

**Partes y otros terceros:**

- [D] Canal sin necesidad de cuenta: [CANAL DE ATENCIÓN], con verificación proporcional de identidad y registro en `solicitudes_titular`.
- [R] Falta el procedimiento (V7). Debe definir cómo se verifica que quien reclama es parte del proceso, qué se le responde sin revelar quién registró el radicado y cómo se propaga la supresión a copias y proveedores.
- [H] Atalaya no puede rectificar lo que publica la fuente oficial. Puede suprimir su copia y remitir al despacho competente.
- [R] Para estos titulares no hay momento de autorización. La política pública debe explicar qué se consulta y cómo oponerse.

**Reglas de atención** (Ley 1581 de 2012, arts. 8 y 16, por verificar; arts. 14 y 15, ver sección 14; Decreto 1377 de 2013, arts. 20 y 21):

- **Consultas:** respuesta en máximo diez días hábiles, prorrogables por cinco.
- **Reclamos:** respuesta en máximo quince días hábiles, prorrogables por ocho.
- **Reclamo incompleto:** se requiere al interesado dentro de los cinco días siguientes.
- **Reclamo completo:** se incluye la leyenda «reclamo en trámite» en máximo dos días hábiles.
- **Acceso gratuito:** al menos una vez cada mes calendario.
- **Legitimados:** titulares, causahabientes, representantes y apoderados.
- **Queja ante la SIC:** después de agotar el trámite ante el responsable.

## 11. Transferencias y transmisiones

[H] Con datos ficticios no salen datos reales de procesos hacia ningún proveedor.

**Reglas aplicables al piloto:**

- **Transmisión** (el receptor es encargado): no exige autorización del titular si hay contrato en los términos del Decreto 1377 de 2013, arts. 24 y 25 (por verificar).
- **Transferencia** (el receptor es responsable): prohibida hacia países sin nivel adecuado, salvo excepciones (Ley 1581 de 2012, art. 26).
- **Datos de las partes:** como no han autorizado nada, no puede invocarse la autorización del titular (art. 26, lit. a). Solo cabe la transmisión con contrato o el envío a un país con nivel adecuado.
- **Venta o cesión:** ninguna [D].

| Receptor | Función | Datos que recibiría | Calificación preliminar | Pendiente |
|---|---|---|---|---|
| Vercel | Alojamiento de la interfaz y rutas de servidor | Peticiones, registros técnicos, datos en tránsito | Encargado; transmisión [S] | País y región (V15); contrato (V17) |
| Supabase | Base de datos, autenticación, tareas y cola | Todos los datos persistentes | Encargado; transmisión [S] | País y región (V15); contrato (V17) |
| Resend | Envío del informe y recepción de reenvíos | Direcciones de usuarios e informes; en el piloto, correos completos | Encargado; transmisión [S] | Lo anterior, más retención y borrado de correos recibidos |
| Croma | Intermediario de datos judiciales | Radicados; NIT o nombre de entidades | **Sin calificar.** No se presume encargado [S]. | Origen y título de acceso a los datos, país, y condiciones para almacenar, mostrar, deduplicar entre clientes y borrar |
| Railway | Trabajador persistente, en reserva | Ninguno hoy | No aplica | Evaluar si se activa |
| Proveedor de modelos de lenguaje | Ninguna en la primera versión [D] | Ninguno | No aplica | Evaluación nueva antes de activar |

**Otros pendientes:**

- [S] La lista vigente de países con nivel adecuado de la SIC no se ha confirmado (Circular Única de la SIC, por verificar; V16).
- [H] Algunos portales cargan analítica de terceros cuando se consultan con navegador. [D] Los conectores usan peticiones directas, sin navegador.

## 12. Retención

[H] No hay plazos definidos (V19). El criterio legal es conservar solo el tiempo razonable y necesario para la finalidad (Decreto 1377 de 2013, art. 11, por verificar). Esta evaluación no propone cifras: las fija [ENTIDAD RESPONSABLE] con su asesor jurídico.

| Categoría | Regla propuesta | Plazo |
|---|---|---|
| Datos de cuenta | Mientras la cuenta esté activa; se suprimen al borrarla. | [PLAZO DE CONSERVACIÓN] |
| Prueba de autorizaciones | [R] Se conserva después de la revocatoria, por el tiempo necesario para acreditarla. | [PLAZO DE CONSERVACIÓN] |
| Seguimientos, alias y novedades | Mientras el seguimiento esté activo; se suprimen al retirarlo o al borrar la cuenta. | [PLAZO DE CONSERVACIÓN] |
| Datos de fuente (procesos, actuaciones, observaciones) | [R] Mientras al menos un usuario siga el radicado; después se suprimen. | [PLAZO DE CONSERVACIÓN] |
| Correos: campos extraídos y enlaces | Mientras exista el seguimiento. [R] La URL con token, solo hasta la vigencia que declare. | [PLAZO DE CONSERVACIÓN] |
| Correos: cuerpo y adjuntos | [D] No se conservan en Atalaya. [S] La copia en Resend debe borrarse al terminar el procesamiento. | Por verificar con el proveedor |
| Informes y entregas | [R] Lo necesario para demostrar que el informe salió. | [PLAZO DE CONSERVACIÓN] |
| Auditoría y registros técnicos | [D] Con retención definida y sin nombres de partes. | [PLAZO DE CONSERVACIÓN] |
| Respuesta cruda del proveedor | [D] No se guarda. Si se habilita para depurar, con vencimiento automático. | [PLAZO DE CONSERVACIÓN] |
| Solicitudes de titulares | [R] Lo necesario para acreditar la respuesta. | [PLAZO DE CONSERVACIÓN] |
| Copias de respaldo y registros en proveedores | [S] Según cada proveedor. Falta el inventario por campo y por proveedor. | Por verificar |

## 13. Plan de revisión

- **Quién revisa:** [ÁREA DE PROTECCIÓN DE DATOS] de [ENTIDAD RESPONSABLE].
- **Revisión previa al piloto (obligatoria):** actualizar esta evaluación cuando se cierren las trece condiciones previas de la sección 17 de `tratamiento-datos.md`, y dejar constancia de la aceptación del riesgo residual.
- **Revisión periódica:** [PERIODICIDAD DE REVISIÓN].
- **Registro:** cada revisión deja versión, fecha, cambios y quién aprobó, en el repositorio y sin datos personales.
- **Otros pendientes de [ENTIDAD RESPONSABLE]:** definir si debe inscribirse en el Registro Nacional de Bases de Datos (V21).

**Eventos que obligan a revisar antes de ejecutar el cambio:**

1. Activar tráfico real en cualquier conector o cambiar el papel de Croma.
2. Activar el reenvío de correos con usuarios reales.
3. Activar modelos de lenguaje.
4. Habilitar la búsqueda por documento, incluir una especialidad excluida o abrir el registro.
5. Incorporar un grupo nuevo de usuarios (ciudadanía, entidades de litigio masivo, consulta por lotes) o un canal nuevo (SMS).
6. Cambiar de proveedor, de región o de plan.
7. Un incidente de seguridad o una solicitud de un titular que revele una falla del diseño.
8. Un cambio normativo, un pronunciamiento de la SIC o la respuesta de la Rama Judicial a las solicitudes formales.
9. Un cambio de operador, incluida la adopción por la Rama Judicial.

## 14. Discrepancias entre los documentos de insumo

Los insumos no dicen lo mismo en varios puntos. La tabla indica qué criterio siguió esta evaluación y qué debe corregirse.

| Tema | Discrepancia | Criterio de esta evaluación y acción |
|---|---|---|
| Qué es Croma | El análisis jurídico lo presume almacenamiento vectorial. La arquitectura y la matriz muestran que es el intermediario de datos judiciales. | Se trata como intermediario. [R] Rehacer la sección 11 del análisis jurídico y V14. |
| Ruta de los datos | La arquitectura y el código usan Croma como ruta principal. La matriz ordena conectores directos y deja a Croma como decisión pendiente. | Se evalúan ambas rutas. [R] El operador debe decidir; la calificación de roles y RG8 cambian con la respuesta. |
| Decisiones que el análisis jurídico aún trata como abiertas | Modelos de lenguaje (opcionales frente a fuera de la primera versión), contenido de correos (V13) y especialidades excluidas (V10). | Se sigue la arquitectura, que es la decisión más reciente y la más restrictiva. [R] Cerrar formalmente V10 y V13. |
| Nombres de partes y anotaciones | El modelo de datos no tiene campo de partes y la matriz pide no guardar sujetos procesales ni anotaciones. La arquitectura muestra las partes tras confirmar el proceso y guarda el texto original de la actuación. | Se asume que no se persisten nombres de partes. [R] Definir qué campos de la fuente componen el texto original. |
| Búsqueda por cédula | La arquitectura la admite en el piloto para el ciudadano en causa propia. La matriz la excluye. | Deshabilitada. La autorización del solicitante no cubre a las demás personas que devuelva la búsqueda. |
| Nombre y dominio | La arquitectura retira «GovCol» de lo visible y dice que no se compró dominio. El sitio vigente es atalayagovcol.tech, con respaldo en atalaya-govcol.vercel.app. | RG11 queda en medio. [R] Decidir nombre y dominio con la Rama Judicial (V23). |
| Términos de los arts. 14 y 15 | El anexo C del análisis jurídico los da por cotejados. La arquitectura los mantiene como pendientes. | Se citan con la marca «por verificar». [R] Que el revisor jurídico cierre el punto. |
| Cohorte del piloto y exclusiones | Las fichas ponen en fase 1a a abogados y consultorios que llevan procesos de familia. La arquitectura excluye familia. | [R] Rechazar o restringir esos radicados al registrarlos. [S] Los dígitos de especialidad del radicado lo permitirían; las tutelas exigen clasificación por contenido. |
| Modo de acceso al correo | La arquitectura prevé el reenvío por el usuario. La matriz describe la lectura directa del buzón institucional. | Solo se evaluó el reenvío. La lectura directa exige credenciales y una evaluación nueva. |
| Firma en las fichas | `fichas.md` termina con el nombre y el cargo de una persona. | [R] Confirmar si es un dato real y, si lo es, retirarlo del repositorio público. |

## 15. Normas citadas y estado de cotejo

El estado se toma de los anexos B y C de `tratamiento-datos.md`. Esta evaluación no hizo un cotejo propio, y todas las citas siguen sujetas a la verificación general de vigencia (V0).

| Norma | Estado |
|---|---|
| Ley 1581 de 2012, art. 9; art. 26, lit. a | Cotejadas (anexos B y C) |
| Ley 1581 de 2012, arts. 14 y 15 | Cotejadas según el anexo C; la arquitectura las mantiene pendientes. Por verificar |
| Ley 1581 de 2012, arts. 6, 8, 10 y 16 | Por verificar |
| Decreto 1377 de 2013, art. 3, num. 2; art. 5, inciso 2; arts. 9, 12, 20 y 21 | Cotejadas (anexo C) |
| Decreto 1377 de 2013, arts. 8, 11, 23, 24, 25, 26 y 27 | Por verificar |
| Decreto 1074 de 2015, que compila el Decreto 1377 de 2013 | Equivalencias por verificar (V4) |
| Ley 1123 de 2007, art. 34, lit. f | Texto cotejado (anexo C); alcance frente a proveedores por verificar (V11) |
| Ley 599 de 2000, arts. 269A y 269F, adicionados por la Ley 1273 de 2009 | Por verificar (V22) |
| Circular Única de la SIC (países con nivel adecuado y reporte de incidentes) | Por verificar (V16, V20) |
| Decreto 886 de 2014 y Decreto 090 de 2018 (Registro Nacional de Bases de Datos) | Por verificar (V21) |
