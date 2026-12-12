# Backlog de indexación

Tareas técnicas para llevar a código la [arquitectura de indexación](arquitectura-indexacion.md). Están en orden de dependencia. Ninguna activa tráfico real contra una fuente: todo se construye y se prueba con fixtures sintéticos hasta que exista el aval escrito de esa fuente (condición general de [fuentes/matriz.md](fuentes/matriz.md), sección c). Las cifras de referencia vienen de [capacidad-indexacion.md](capacidad-indexacion.md).

| # | Tarea | Depende de |
|---|---|---|
| 1 | Cotejar la norma del radicado y decodificarlo | — |
| 2 | Recalcular la capacidad con dos universos | 1 |
| 3 | Migración del esquema inicial | 1 |
| 4 | Reconciliar nombres con el modelo actual | 3 |
| 5 | Cliente HTTP cortés común | — |
| 6 | Planificador con colas y cupo en PostgreSQL | 3, 5 |
| 7 | Filtro de minimización y almacén de crudos | 3 |
| 8 | Huella e inserción idempotente de actuaciones | 3, 7 |
| 9 | Estados de consulta y detector de deriva | 6, 7 |
| 10 | Resolución de identidad y cola de revisión | 3 |
| 11 | Conector CPNU a demanda | 6, 7, 8, 9, 10 |
| 12 | Barrido de Publicaciones Procesales como señal | 6, 10 |
| 13 | Aportes privados de correo y SGDE | 3, 10 |
| 14 | Particionado, retención y medición de bytes por fila | 3, 8, 9 |
| 15 | Observabilidad y estado público de fuentes | 6, 9 |
| 16 | Control de acceso a procesos reservados | 3, 10 |
| 17 | Supresión, rectificación y reaplicación tras restaurar | 3, 7, 14 |

---

## 1. Cotejar la norma del radicado y decodificarlo

Leer el texto íntegro de los Acuerdos 201 de 1997 y 1412 de 2002 y la Circular PCSJC19-7, y confirmar o corregir el desglose de los 12 primeros dígitos (hoy supuesto del reto: departamento 2, municipio 3, entidad 2, especialidad 2, despacho 3).

**Criterios de aceptación.**
- `docs/fuentes/radicado.md` cita cada campo con su norma y artículo; lo no confirmado queda marcado como supuesto.
- `docs/arquitectura.md:135` dice “consecutivo de recursos”, no “instancia”.
- Función `decodificar_radicado` con anchos tomados de una sola tabla de configuración; devuelve `radicado_base` (21), despacho de origen (12), año, consecutivo y `consecutivo_recurso`.
- Pruebas solo con radicados sintéticos: rechaza longitudes distintas de 23, caracteres no numéricos y años fuera de rango.

## 2. Recalcular la capacidad con dos universos

Agregar a `scripts/capacidad_indexacion.py` el universo activo oficial (inventario de la Rama Judicial) junto al histórico de 4 a 5 millones [R], y el peso de los crudos minimizados.

**Criterios de aceptación.**
- Cada cifra nueva lleva marca [V] con fuente, fecha de publicación y enlace en un comentario del script y en el informe.
- `docs/capacidad-indexacion.md` regenerado trae tablas separadas por universo, incluida la de crudos.
- La cifra de despachos usada se coteja con la oficial y se documenta la diferencia.
- El script sigue sin dependencias externas y su salida es determinista (dos corridas, mismo archivo).
- La multiplicidad de registros se define por fuente (hoy se supone que el 1,3 son registros CPNU) y el tiempo de servicio, la frecuencia de reconciliación y los documentos por publicación pasan de [S] a valores medidos en el piloto.
- El dimensionamiento incluye el índice GIN, la columna `tsv`, la cola, la auditoría, WAL, respaldos y réplica, y las horas-persona de revisión humana por día.

## 3. Migración del esquema inicial

Convertir el bloque SQL de la sección 5.1 de la arquitectura en una migración Alembic sobre PostgreSQL 16 o superior.

**Criterios de aceptación.**
- `alembic upgrade head` y `alembic downgrade base` corren limpios sobre una base vacía en un contenedor de pruebas.
- Pruebas que confirman que la base rechaza: un radicado de 22 dígitos; una fuente con ritmo mayor que cero ligada a una autorización sin `cubre_acceso`; un `ritmo_max_pet_s` mayor que cero sin `autorizacion_id`; más de 2 pet/s en una fuente que no sea canal oficial; un `resultado` fuera de la lista; una observación `ok_sin_cambios` sin crudo; dos despachos con el mismo código y vigencias solapadas.
- `estado_usuario` sale `NO_SE_PUDO_CONSULTAR` para todo resultado distinto de `ok_con_cambios` y `ok_sin_cambios`.
- La política de seguridad por filas de `privado.aporte` impide que un inquilino lea filas de otro (prueba con dos roles).

## 4. Reconciliar nombres con el modelo actual

`src/atalaya/modelo/entidades.py` usa `consultas`, `observaciones` (versiones de una actuación) y `actuaciones` con otro significado que el esquema propuesto.

**Criterios de aceptación.**
- Tabla de equivalencias en `docs/arquitectura-indexacion.md` o en un documento aparte, con la decisión tomada para cada nombre.
- Ningún término queda con dos significados en el código y la documentación (búsqueda en el repositorio sin coincidencias ambiguas).
- Las pruebas existentes del modelo siguen en verde después del cambio.

## 5. Cliente HTTP cortés común

Un único cliente para todos los conectores.

**Criterios de aceptación.**
- User-Agent institucional con contacto técnico tomado de `operacion.fuente`; concurrencia uno por fuente; respeta `Retry-After`.
- Suspende la fuente ante 401, 403, 429, captcha o cambio de acceso, y no reintenta esa petición.
- Lee robots.txt con la periodicidad configurada y rechaza una ruta vedada antes de salir a la red (prueba: una URL de detalle de SAMAI falla sin petición registrada en el servidor simulado).
- No existe en el código ninguna opción para rotar identidad, IP o cookies ajenas (revisión de código y prueba de configuración).

## 6. Planificador con colas y cupo en PostgreSQL

Cola `operacion.tarea` reclamada con `for update skip locked` y cupo diario por fuente en `operacion.cupo_diario`.

**Criterios de aceptación.**
- Con varios trabajadores concurrentes sobre la misma fuente, ninguna tarea se ejecuta dos veces (prueba de concurrencia).
- Encolar dos veces la misma (`fuente`, `tipo`, `objetivo`, `ventana`) no duplica.
- Con reloj simulado, el ritmo emitido nunca supera `ritmo_max_pet_s` ni el tope diario, reintentos incluidos.
- Respeta el orden de clases: interactiva, señal, mantenimiento, relleno, con cupo mínimo diario y envejecimiento para que mantenimiento y relleno no queden sin turno.
- Un trabajador que muere con una tarea tomada: al vencer `tomada_hasta`, la tarea vuelve a pendiente y se completa una sola vez.
- Una señal posterior a una tarea ya hecha del mismo objetivo y día abre una nueva generación; dos encolados mientras la tarea está viva no duplican.
- Con una autorización vencida o revocada, la fuente no emite peticiones.
- Un 429 simulado pasa la fuente a `pausada` y deja sus tareas en `en_pausa`.

## 7. Filtro de minimización y almacén de crudos

El adaptador quita campos de partes y anotaciones no cubiertas antes de calcular la huella y guardar el crudo comprimido con zstd en una ruta direccionada por contenido.

**Criterios de aceptación.**
- Con un fixture sintético que trae `sujetosProcesales`, el crudo guardado no contiene ese campo ni sus valores (prueba que busca las cadenas en el objeto descomprimido).
- La misma respuesta recibida dos veces produce un solo objeto y una sola fila en `indice.crudo`.
- `minimizado_con` registra la versión del filtro; cambiar el filtro cambia la versión.
- Comando que reconstruye el índice desde los crudos conservados y produce el mismo conteo de actuaciones y observaciones válidas dentro de la ventana de retención, probado después de una purga.
- El último crudo de una reconciliación completa de cada registro nunca se purga; un crudo purgado deja `cuerpo_borrado_en` y ninguna referencia rota.

## 8. Identidad, versión e inserción idempotente de actuaciones

Identidad separada de versión (arquitectura 4.5): con identificador estable de la fuente, la clave es `SHA-256(registro_fuente_id | id_actuacion_fuente)`; sin él, `SHA-256(registro_fuente_id | fecha | texto normalizado | ordinal)` con `identidad_debil = true`. La versión es `SHA-256(contenido normalizado)`.

**Criterios de aceptación.**
- Con identificador estable, corregir la fecha o el texto actualiza la misma actuación y guarda la versión anterior en `indice.actuacion_version`; no crea una fila nueva.
- Sin identificador, una clave débil solo se concilia contra un conjunto completo; una página aislada no declara identidad ni retiro.
- Procesar el mismo crudo dos veces deja el mismo número de filas.
- Dos actuaciones idénticas el mismo día se conservan como dos filas.
- Una actuación nueva al inicio de la lista no cambia la huella de las demás.
- Una actuación ausente en una ventana parcial no se marca como retirada.
- La normalización (espacios, mayúsculas, tildes) está documentada y cubierta por pruebas.

## 9. Estados de consulta y detector de deriva

**Criterios de aceptación.**
- Pruebas de inyección de fallos: tiempo agotado, 5xx, 429, 403, captcha, HTML o JSON con estructura cambiada, respuesta parcial y HTTP 200 vacío. Ninguno produce `SIN_NOVEDADES`.
- Un HTTP 200 con cero registros en un despacho o radicado de control que suele tenerlos queda como `deriva_sospechada` y dispara alerta.
- El umbral de “suele tenerlos” es configuración, no constante en código.
- La interfaz y la API muestran para cada fuente la fecha de la última verificación exitosa y el motivo de la última falla.

## 10. Resolución de identidad y cola de revisión

**Criterios de aceptación.**
- Una prueba por cada fila de la tabla de reglas de la sección 2.3 de la arquitectura.
- Un recurso en el superior y la primera instancia en curso conviven como dos tramos de `radicacion_despacho` sin violar la exclusión.
- Un radicado inválido o con despacho fuera del catálogo va a cuarentena y no crea `proceso`.
- Unir y luego deshacer deja la base en el estado previo, verificado contra `identidad_evento`.
- Ninguna regla compara nombres de partes (revisión de código).

## 11. Conector CPNU a demanda

Solo por radicado registrado; `id_en_fuente` = `idConexion:idProceso`. Se construye con fixtures; el tráfico real espera el aval escrito.

**Criterios de aceptación.**
- Pide actuaciones solo si cambió `fechaUltimaActuacion`, y programa una reconciliación completa periódica con frecuencia configurable.
- Un radicado con varios registros en la fuente crea varios `registro_fuente`.
- Nunca llama la búsqueda por nombre ni guarda `sujetosProcesales`.
- Métrica de peticiones por radicado y por día disponible para el informe del piloto.
- Con `ritmo_max_pet_s = 0` en la fuente, el conector no emite ninguna petición.

## 12. Barrido de Publicaciones Procesales como señal

**Criterios de aceptación.**
- Produce candidatos de cotejo por despacho y fecha, nunca actuaciones. Una coincidencia única tampoco se asocia sin evidencia independiente.
- Cuenta por separado listados, detalles y documentos descargados, para medir peticiones por publicación.
- Un candidato con más de una coincidencia va a confirmación humana.
- Radicados que nadie registró solo se cuentan por despacho, sin guardar radicado ni partes.
- Los PDF y su texto no se persisten, tampoco en registros técnicos ni cachés.
- En piloto recorre solo despachos con radicados registrados; el alcance es configuración.

## 13. Aportes privados de correo y SGDE

**Criterios de aceptación.**
- Valida SPF, DKIM y DMARC y coteja el remitente con el directorio de despachos; el resultado queda en `remitente_coincide_directorio`.
- Detecta la invitación del SGDE, guarda enlace y vigencia declarada (incluido “indefinido”) y avisa al titular; Atalaya no descarga el expediente.
- Los adjuntos no se abren ni se guardan.
- Un mensaje repetido no crea dos aportes (`huella_mensaje`).
- El aporte genera una tarea de clase señal para el registro correspondiente.

## 14. Particionado, retención y medición de bytes por fila

**Criterios de aceptación.**
- Creación automática de particiones anuales de `actuacion` y mensuales de `observacion`, con partición por omisión para fechas imprevistas.
- La purga de `observacion` suelta particiones completas al cumplir la retención de 240 días hábiles, sin `DELETE` masivo.
- Carga sintética que mide bytes reales por fila de cada tabla; los valores medidos reemplazan los supuestos [S] de 120, 220, 520 y 180 bytes en el script de capacidad.
- Prueba de restauración de un respaldo documentada.

## 15. Observabilidad y estado público de fuentes

**Criterios de aceptación.**
- Tablero con las señales de la sección 6 de la arquitectura: cupo frente a presupuesto, deuda de frescura, distribución de resultados, deriva, cambios por día, huellas de robots.txt y términos, concordancia entre fuentes, profundidad de colas.
- Alerta cuando los cambios detectados por día de una fuente caen a cero.
- Página pública con el estado de cada fuente y la hora de su última verificación, sin datos de procesos.
- Prueba de que un cambio en robots.txt pasa la fuente a `pausada`.

## 16. Control de acceso a procesos reservados

**Criterios de aceptación.**
- Ningún metadato de un proceso con `es_reservado` se sirve sin autorización por usuario o inquilino y proceso; la denegación es por defecto.
- Prueba con dos inquilinos: el que no tiene autorización no ve el proceso ni sus movimientos, aunque conozca el radicado.
- Mientras esta tarea no esté en verde, la ingesta descarta procesos reservados.

## 17. Supresión, rectificación y reaplicación tras restaurar

**Criterios de aceptación.**
- Una supresión retira el proceso de índice, particiones, réplica, agregados y crudos, y lo inscribe en la lista que bloquea la reingesta.
- Tras restaurar un respaldo anterior a la supresión, la lista se reaplica antes de abrir el servicio (prueba de restauración).
- La rectificación distingue error de la fuente (se marca como controvertido y se remite) de error propio (se corrige, se registra en `identidad_evento` y se reprocesa).

## Revisión adversarial

Revisión del 12-dic-2026 (modelo de otro fabricante, solo lectura), detallada en la sección 11 de la [arquitectura](arquitectura-indexacion.md). Cambios en este backlog:

- **Aceptado.** Tarea 2: multiplicidad por fuente, supuestos nuevos a medir y dimensionamiento completo con horas de revisión humana. Tarea 3: prueba de autorización con alcance. Tarea 6: arriendo de tareas, generaciones, cupo mínimo contra la inanición y bloqueo con autorización vencida. Tarea 7: reconstrucción probada tras la purga. Tarea 8: identidad separada de versión. Tarea 10: tramos simultáneos por radicación. Tarea 12: candidatos únicos sin asociación automática y conteo por tipo de petición. Tareas nuevas 16 (reserva) y 17 (supresión y rectificación).
- **Rechazado.** Adoptar como datos las cifras ilustrativas del revisor; quedan como parámetros [S] del script.
