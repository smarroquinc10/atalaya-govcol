# Producto, arquitectura y plan

## A. Propuesta de producto

1. **Qué es:** Atalaya GovCol es un punto único de consulta que reúne, para cada usuario, lo que pasó en sus procesos judiciales y lo lleva al expediente en la plataforma oficial.
2. **Para quién:** abogados litigantes y firmas, entidades públicas, ciudadanos en causa propia y demás intervinientes.
3. **El problema:** la información está repartida entre el correo y cinco plataformas que no se comunican; hay que buscarla a diario, proceso por proceso, sin certeza de haberlo visto todo.
4. **Cómo funciona:** el usuario registra sus radicados una sola vez; Atalaya consulta las fuentes y le muestra qué cambió desde su última visita.
5. **Procedencia:** cada dato indica de qué fuente salió, cuándo se consultó y enlaza al original.
6. **Lo que no se pudo ver:** si una fuente falló o no cubre un proceso, se dice de forma expresa; "sin novedades" nunca significa "no se pudo consultar".
7. **Acceso al expediente:** un enlace directo a la plataforma oficial donde reposa; Atalaya no guarda copia del expediente.
8. **Qué no es:** no reemplaza a SGDE, SAMAI, CPNU, Publicaciones Procesales ni SIUGJ; no es canal de notificación, no cuenta términos y no sirve para radicar memoriales.
9. **Límites de acceso:** solo lee fuentes públicas o las que el usuario autoriza expresamente; no evade captchas ni otros controles de acceso.
10. **Cómo se construye:** código abierto en un repositorio público; los modelos de lenguaje, si se usan, solo explican en lenguaje claro, con marca visible y el texto original al lado.

## C. Arquitectura mínima viable

**Convenciones:** **[Reto]** es un dato tomado del planteamiento, **[Supuesto]** es algo que asumimos y falta verificar, y **[Decisión]** es una elección de diseño para el MVP.

```
Fuentes → Conectores → Modelo de datos común → Motor de novedades → Notificaciones e interfaz
               └────── Registro de consultas (qué, cuándo, resultado) ──────┘
```

### 1. Conectores por fuente

Todos cumplen el mismo contrato: reciben un radicado (o un despacho y una fecha) y devuelven actuaciones normalizadas más un resultado de consulta tipificado. Reglas comunes [Decisión]:

- Si aparece un captcha u otro control de acceso, el conector se detiene y lo reporta.
- No se guardan credenciales de plataformas oficiales.
- Solo se consultan radicados registrados por usuarios, con frecuencia conservadora y configurable.
- Cada petición se identifica con el contacto del proyecto.

| Fuente | Aporta | Acceso en el MVP | Riesgo legal | Riesgo técnico |
|---|---|---|---|---|
| Correo electrónico | Avisos, citaciones y enlaces de los despachos [Reto] | Reenvío a una dirección propia del usuario en Atalaya, con autorización expresa y revocable [Decisión] | Datos personales de terceros, posibles datos sensibles y secreto profesional; la finalidad se limita a detectar avisos judiciales | Formatos distintos por despacho; enlaces que vencen; correos que suplantan a un despacho [Supuesto: los despachos escriben desde dominios institucionales verificables] |
| CPNU | Actuaciones por radicado; no cubre todos los procesos [Reto] | Consulta pública sin autenticación [Supuesto] | No conocemos términos de uso que permitan o prohíban la consulta automatizada; por verificar | Sin contrato técnico publicado [Supuesto]: puede cambiar sin aviso; posibles límites de frecuencia |
| Publicaciones Procesales | Estados y autos, uno a uno [Reto] | Lectura de las publicaciones de los despachos del usuario [Supuesto: se organizan por despacho y fecha, no por radicado] | Cada estado trae partes de procesos ajenos; se conserva solo lo del radicado registrado | Documentos en PDF, algunos escaneados [Supuesto]: la extracción puede omitir un radicado, así que se enlaza siempre el documento completo |
| SAMAI | Actuaciones y expediente de lo contencioso administrativo; acceso pedido uno por uno [Reto] | Solo consulta pública de actuaciones [Supuesto: existe sin autenticación]; el expediente se abre en SAMAI | El acceso al expediente es individual; no se automatiza con la cuenta del usuario sin aval del Consejo de Estado | Controles de acceso desconocidos; por volumen (más de 4,9 millones de procesos [Reto]) solo se consultan radicados registrados |
| SGDE | Expediente electrónico, sin tiempo real [Reto] | Sin conector: enlace al expediente y registro de los enlaces que lleguen por correo [Decisión] | Piezas con reserva, datos sensibles y de menores de edad; Atalaya no copia documentos | No sabemos si hay interfaz de consulta ni cuánto duran los enlaces [Supuesto: el acceso es por enlace o cuenta que entrega el despacho] |
| SIUGJ | Gestión de procesos de la especialidad laboral [Reto] | Sin conector: enlace e indicación "este proceso se gestiona en SIUGJ" [Decisión] | Requiere usuario autenticado [Supuesto]; aplica la regla de no usar credenciales | Cobertura limitada a laboral [Reto]; la plataforma puede cambiar [Supuesto] |

### 2. Modelo de datos común

| Entidad | Campos mínimos |
|---|---|
| Proceso | Radicado (número único de 23 dígitos), despacho, jurisdicción y especialidad, alias que le da el usuario, fuentes aplicables |
| Actuación | Proceso, fecha de la actuación, texto original, tipo normalizado, enlaces a documentos, fuente, consulta que la trajo, huella para detectar duplicados |
| Fuente | Nombre, modo de acceso, cobertura, estado actual |
| Consulta | Fuente, proceso, fecha y hora de inicio y fin, resultado (con datos, sin datos, falló, bloqueada, no cubierta, requiere usuario), detalle del error |
| Novedad | Actuación, tipo (nueva, modificada, ya no aparece), fecha de detección, vista o no por el usuario |

- **Tres fechas que no se mezclan:** la de la actuación, la de la consulta y la de la detección.
- **Coincidencias:** la misma actuación en dos fuentes es una sola entrada con ambas fuentes.
- **Discrepancias:** si las fuentes difieren, se muestran las dos versiones y se marca la diferencia; Atalaya no decide cuál es la correcta.
- **[Supuesto]** El radicado identifica el proceso en todas las fuentes; falta validar qué pasa cuando cambia de instancia o de despacho.

### 3. Motor de novedades

- Compara cada consulta exitosa con la última consulta exitosa de esa fuente y ese proceso.
- La primera consulta es la línea base y no genera avisos.
- Una consulta fallida nunca produce "sin novedades".
- Marca "para revisar" los tipos de actuación que suelen exigir una acción (autos, sentencias, traslados), sin contar términos.
- Los modelos de lenguaje son opcionales: clasifican el tipo de actuación y redactan la explicación en lenguaje claro, solo sobre texto ya público. Si el modelo opera en un servicio externo, hay entrega de datos a un tercero y debe evaluarse bajo la Ley 1581 antes de activarlo.

### 4. Notificaciones

- Resumen por correo con la frecuencia que elija el usuario y aviso opcional para novedades marcadas "para revisar".
- Cada aviso incluye fuente, hora de consulta y la lista de fuentes que fallaron.
- Cada aviso lleva el texto fijo: "Aviso informativo; no reemplaza la notificación del despacho".
- El contenido es mínimo: alias y radicado, sin nombres de partes.

### 5. Interfaz

Aplicación web adaptable con las tres pantallas clave (bandeja de novedades, ficha de proceso, estado de fuentes) más "Mis autorizaciones y datos". Consume una API interna documentada, la misma que usan las notificaciones.

### Riesgos transversales

- **Datos personales (Ley 1581 de 2012).** Las partes de un proceso son titulares que no le han dado autorización a Atalaya, y que un dato sea consultable en una fuente pública no habilita cualquier uso. [Decisión] No hay búsqueda por nombre de persona, no se arman perfiles y solo se consultan radicados registrados. Falta definir con asesoría jurídica el responsable del tratamiento, la política, el texto de autorización, la atención a titulares y el manejo de procesos con reserva o con menores de edad.
- **Confianza excesiva.** Si el usuario deja de revisar la fuente oficial y Atalaya omite algo, puede perder un término. Se mitiga con el principio 2, el aviso permanente de que no es canal de notificación y el estado de fuentes siempre visible.
- **Apariencia de oficialidad.** El nombre "GovCol" y una identidad parecida a la de gov.co pueden sugerir un servicio oficial. Hay que definirlo con la Rama Judicial; si no lo es, debe decirse en la interfaz.
- **Fuentes sin contrato técnico.** Cualquier cambio en una plataforma puede romper un conector. Se mitiga con pruebas de contrato por conector, monitoreo y reflejo inmediato en el estado de fuentes.
- **Carga sobre las plataformas.** Como el reto lo plantea la propia Rama Judicial, conviene pedir una vía de consulta autorizada a los equipos de cada plataforma antes de automatizar la lectura de páginas [Supuesto: es viable].
- **Repositorio público.** Los datos de prueba deben ser ficticios; ningún radicado, nombre o correo real entra al repositorio, y los secretos van fuera del código.

## D. Plan de trabajo

Los hitos se cierran por criterio de salida, no por fecha; la duración la estima el equipo.

### Hito 1. Ver un proceso con su procedencia

- Investigación con usuarios de los cuatro perfiles y mapa del recorrido actual.
- Matriz de fuentes con los supuestos de la sección C verificados o descartados.
- Modelo de datos común v1 y contrato de conector.
- Conector CPNU y registro de consultas.
- Prototipo navegable de las tres pantallas clave.
- Guía de lenguaje claro y glosario v1.
- Repositorio listo: guía de contribución, plantillas de issues e integración continua.

**Criterio de salida:** un usuario registra un radicado y ve sus actuaciones con fuente y fecha de consulta.

### Hito 2. Saber qué cambió y qué no se pudo ver

- Motor de novedades.
- Conectores de Publicaciones Procesales y de la consulta pública de SAMAI, sujetos al resultado de la matriz de fuentes.
- Bandeja de novedades, línea de tiempo unificada y pantalla de estado de fuentes en funcionamiento.
- Resumen por correo.
- Sistema de diseño v1 con componentes accesibles.
- Primera ronda de pruebas de usabilidad, con informe.

**Criterio de salida:** con varias fuentes activas, los usuarios distinguen sin ayuda entre novedad, sin novedad y fuente fallida.

### Hito 3. Usarlo a diario con confianza

- Ingreso de correos por reenvío, con autorización.
- Pantalla "Mis autorizaciones y datos" (revocar, exportar, borrar).
- Enlaces a SGDE y SIUGJ con indicación de cobertura.
- Auditoría WCAG 2.2 AA completa, con informe publicado.
- Piloto con usuarios de los cuatro perfiles.
- Documentación: política de tratamiento de datos, manual de uso y guía para crear conectores.
- Informe del piloto y recomendación sobre conectores autenticados mediante convenio.

**Criterio de salida:** los participantes del piloto usan Atalaya en su revisión habitual y los hallazgos críticos de accesibilidad están cerrados.


### Estado técnico actualizado · 12 de diciembre de 2026

El modelo común, las migraciones Alembic y el motor de novedades están
implementados y tienen pruebas locales. CPNU y SAMAI disponen de conectores
mediante Croma; la ruta individual conserva además el respaldo público de CPNU.
Croma es intermediario, no una fuente judicial adicional. Sus límites comerciales
y el alcance contractual deben verificarse por escrito antes de ampliar el piloto.

La [arquitectura del servicio](arquitectura.md) y el diseño de indexación
explican identidad, procedencia, paginación y respuesta parcial. No se afirma un
aval institucional que no esté documentado. Se mantiene el nombre público
Atalaya GovCol y el aviso de proyecto independiente.
