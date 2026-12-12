# Capacidad de indexación: cálculo con supuestos declarados

Generado por `scripts/capacidad_indexacion.py`. No es una medición: todo número sale de los supuestos de la tabla siguiente. Marcas: **[R]** dato del reto u operador, no verificado; **[V]** verificado; **[S]** supuesto de este modelo, por validar en el piloto. Unidades: GB decimales (10^9 bytes). Formato numérico colombiano.

## 1. Supuestos

| Supuesto | Valor | Origen |
|---|---|---|
| Procesos totales | 4.000.000 a 5.000.000 | [R] |
| Procesos en SAMAI según el reto | 4.900.000 | [R] |
| Despachos | 6.234 | [R] |
| Actuaciones por proceso (bajo / medio / alto) | 15 / 40 / 100 | [S] |
| Registros de fuente por proceso | 1,3 | [S] |
| Registros CPNU por radicado (historial paginado propio) | 1,3 | [S] se supone igual al anterior |
| Proporción de activos (bajo / medio / alto) | 30 % / 50 % / 70 % | [S] |
| Actuaciones nuevas por proceso activo al mes | 1,5 | [S] |
| Revisión de activos / inactivos | diaria / semanal (días hábiles) | operador |
| Bytes por fila: procesos, registros, actuaciones, observaciones, consultas | 120, 220, 520, 180, 200 | [S] |
| Cabecera por fila en Postgres | 28 B | [S] |
| Sobrecarga por entrada de índice B-tree | 16 B | [S] |
| Factor de llenado de páginas | 90 % | [S] |
| Días hábiles al año / al mes | 240 / 20 | [S] el mes se deriva del año |
| Reconciliación completa del historial CPNU | cada 20 días hábiles | [S] |
| Retención de observaciones / consultas (días hábiles) | 240 / 60 | [S] |
| Publicaciones diarias por despacho (bajo / medio / alto) | 1 / 3 / 6 | [S] |
| Peticiones de listado por despacho y día en Publicaciones Procesales | 1 | [S] |
| Peticiones por publicación: detalle + documentos descargados | 1 + 1 | detalle [V]; documentos [S] (un estado puede traer 12 adjuntos) |
| Actuaciones por página en la CPNU | 40 | [S] paginación [V], tamaño no confirmado |
| Ritmos evaluados (peticiones/s, concurrencia 1) | 0,2, 0,5, 1,0, 2,0 | [S] ninguna fuente publica límite |
| Ventanas de operación | madrugada (8 h), día completo (24 h) | [S] |
| Tiempos de servicio por petición evaluados (s) | 0,5, 1,0, 2,0 | [S] por medir |
| Créditos Croma por consulta por radicado | 10 | [R] |
| Créditos Croma al mes (plan gratuito) | 1.500 | [R] |

Radicado único de 23 dígitos: definido por el Acuerdo 201 de 1997 de la Sala Administrativa del Consejo Superior de la Judicatura (título verificado en el repositorio oficial de actos administrativos de la Rama Judicial). Estructura usada aquí, tomada del reto y pendiente de cotejo con el texto del acuerdo: departamento 2, municipio 3, entidad 2, especialidad 2, despacho 3, año 4, consecutivo 5, recurso 2 = 23 dígitos.

## 2. Filas y almacenamiento por tabla

Observaciones y consultas se cuentan en estado estable, con la retención declarada. No incluye TOAST, WAL, réplicas, respaldos ni PDF (que no se guardan: solo enlace). Tampoco el índice GIN y la columna `tsv` de actuaciones, los crudos, la cola, la auditoría ni las tablas de identidad del esquema de la arquitectura: es un piso, no el tamaño a aprovisionar.

**4.000.000 procesos, escenario bajo**

| Tabla | Filas | Datos | Índices | Total |
|---|---|---|---|---|
| `procesos` | 4.000.000 | 0,7 GB | 0,3 GB | 0,9 GB |
| `registros_fuente` | 5.200.000 | 1,4 GB | 0,6 GB | 2,0 GB |
| `actuaciones` | 60.000.000 | 36,5 GB | 7,2 GB | 43,7 GB |
| `observaciones` | 549.120.000 | 126,9 GB | 34,2 GB | 161,1 GB |
| `consultas` | 137.280.000 | 34,8 GB | 9,2 GB | 43,9 GB |
| **Total** |  | **200,3 GB** | **51,4 GB** | **251,7 GB** |

Crecimiento anual de `actuaciones`: 21.600.000 filas, 15,7 GB.

**4.000.000 procesos, escenario medio**

| Tabla | Filas | Datos | Índices | Total |
|---|---|---|---|---|
| `procesos` | 4.000.000 | 0,7 GB | 0,3 GB | 0,9 GB |
| `registros_fuente` | 5.200.000 | 1,4 GB | 0,6 GB | 2,0 GB |
| `actuaciones` | 160.000.000 | 97,4 GB | 19,2 GB | 116,6 GB |
| `observaciones` | 748.800.000 | 173,1 GB | 46,6 GB | 219,6 GB |
| `consultas` | 187.200.000 | 47,4 GB | 12,5 GB | 59,9 GB |
| **Total** |  | **320,0 GB** | **79,2 GB** | **399,2 GB** |

Crecimiento anual de `actuaciones`: 36.000.000 filas, 26,2 GB.

**4.000.000 procesos, escenario alto**

| Tabla | Filas | Datos | Índices | Total |
|---|---|---|---|---|
| `procesos` | 4.000.000 | 0,7 GB | 0,3 GB | 0,9 GB |
| `registros_fuente` | 5.200.000 | 1,4 GB | 0,6 GB | 2,0 GB |
| `actuaciones` | 400.000.000 | 243,6 GB | 48,0 GB | 291,6 GB |
| `observaciones` | 948.480.000 | 219,2 GB | 59,0 GB | 278,2 GB |
| `consultas` | 237.120.000 | 60,1 GB | 15,8 GB | 75,9 GB |
| **Total** |  | **524,9 GB** | **123,7 GB** | **648,6 GB** |

Crecimiento anual de `actuaciones`: 50.400.000 filas, 36,7 GB.

**5.000.000 procesos, escenario bajo**

| Tabla | Filas | Datos | Índices | Total |
|---|---|---|---|---|
| `procesos` | 5.000.000 | 0,8 GB | 0,4 GB | 1,2 GB |
| `registros_fuente` | 6.500.000 | 1,8 GB | 0,8 GB | 2,5 GB |
| `actuaciones` | 75.000.000 | 45,7 GB | 9,0 GB | 54,7 GB |
| `observaciones` | 686.400.000 | 158,6 GB | 42,7 GB | 201,3 GB |
| `consultas` | 171.600.000 | 43,5 GB | 11,4 GB | 54,9 GB |
| **Total** |  | **250,4 GB** | **64,3 GB** | **314,6 GB** |

Crecimiento anual de `actuaciones`: 27.000.000 filas, 19,7 GB.

**5.000.000 procesos, escenario medio**

| Tabla | Filas | Datos | Índices | Total |
|---|---|---|---|---|
| `procesos` | 5.000.000 | 0,8 GB | 0,4 GB | 1,2 GB |
| `registros_fuente` | 6.500.000 | 1,8 GB | 0,8 GB | 2,5 GB |
| `actuaciones` | 200.000.000 | 121,8 GB | 24,0 GB | 145,8 GB |
| `observaciones` | 936.000.000 | 216,3 GB | 58,2 GB | 274,6 GB |
| `consultas` | 234.000.000 | 59,3 GB | 15,6 GB | 74,9 GB |
| **Total** |  | **400,0 GB** | **98,9 GB** | **498,9 GB** |

Crecimiento anual de `actuaciones`: 45.000.000 filas, 32,8 GB.

**5.000.000 procesos, escenario alto**

| Tabla | Filas | Datos | Índices | Total |
|---|---|---|---|---|
| `procesos` | 5.000.000 | 0,8 GB | 0,4 GB | 1,2 GB |
| `registros_fuente` | 6.500.000 | 1,8 GB | 0,8 GB | 2,5 GB |
| `actuaciones` | 500.000.000 | 304,4 GB | 60,0 GB | 364,4 GB |
| `observaciones` | 1.185.600.000 | 274,0 GB | 73,8 GB | 347,8 GB |
| `consultas` | 296.400.000 | 75,1 GB | 19,8 GB | 94,8 GB |
| **Total** |  | **656,2 GB** | **154,6 GB** | **810,8 GB** |

Crecimiento anual de `actuaciones`: 63.000.000 filas, 45,9 GB.

## 3. Peticiones diarias por fuente y estrategia

Tasa diaria de actuaciones de un proceso activo: 1,5 / 20 = 0,075. Probabilidad de al menos un cambio en el día, bajo supuesto de Poisson: 1 - e^(-0,075) = 7,23 %. Ante cambio de `fechaUltimaActuacion` se pide una página de actuaciones por registro CPNU (optimización por validar, arquitectura 4.6). Como una fecha sin cambios no acredita ausencia de actuaciones, se suma una reconciliación completa del historial cada 20 días hábiles. No se cuentan reintentos, revisiones adelantadas por señales ni reactivaciones de inactivos: las cifras son un piso.

**Estrategia A. A demanda: solo radicados registrados por usuarios (CPNU)**

| Radicados registrados | Peticiones/día (bajo) | Peticiones/día (medio) | Peticiones/día (alto) |
|---|---|---|---|
| 5.000 | 2.666 | 3.560 | 5.104 |
| 50.000 | 26.659 | 35.598 | 51.038 |
| 500.000 | 266.590 | 355.983 | 510.377 |
| 4.000.000 | 2.132.720 | 2.847.867 | 4.083.014 |
| 5.000.000 | 2.665.900 | 3.559.834 | 5.103.767 |

**Estrategia B. Barrido diario por despacho en Publicaciones Procesales**

| Escenario | Publicaciones por despacho al día | Peticiones/día (listado + detalle + documento) |
|---|---|---|
| bajo | 1 | 18.702 |
| medio | 3 | 43.638 |
| alto | 6 | 81.042 |

Si se descargaran todos los adjuntos de cada estado (la ficha vio uno con 12), la cifra se multiplica; el número de documentos necesarios por publicación se mide en el piloto.

Este barrido no da el radicado: produce candidatos de cotejo por despacho y fecha que deben confirmarse (matriz de fuentes, paso 4).

**Estrategia C. Barrido total por radicado (CPNU) y mantenimiento posterior**

| Procesos | Escenario | Peticiones línea base (única vez) | Peticiones/día después |
|---|---|---|---|
| 4.000.000 | bajo | 9.200.000 | 2.132.720 |
| 4.000.000 | medio | 9.200.000 | 2.847.867 |
| 4.000.000 | alto | 19.600.000 | 4.083.014 |
| 5.000.000 | bajo | 11.500.000 | 2.665.900 |
| 5.000.000 | medio | 11.500.000 | 3.559.834 |
| 5.000.000 | alto | 24.500.000 | 5.103.767 |

Desglose del mantenimiento diario (vale igual para la estrategia A, a su escala):

| Procesos | Escenario | Resumen por radicado | Actuaciones ante cambio | Reconciliación periódica | Total |
|---|---|---|---|---|---|
| 4.000.000 | bajo | 1.760.000 | 112.720 | 260.000 | 2.132.720 |
| 4.000.000 | medio | 2.400.000 | 187.867 | 260.000 | 2.847.867 |
| 4.000.000 | alto | 3.040.000 | 263.014 | 780.000 | 4.083.014 |
| 5.000.000 | bajo | 2.200.000 | 140.900 | 325.000 | 2.665.900 |
| 5.000.000 | medio | 3.000.000 | 234.834 | 325.000 | 3.559.834 |
| 5.000.000 | alto | 3.800.000 | 328.767 | 975.000 | 5.103.767 |

SAMAI (solo búsqueda, una petición por radicado): línea base de 4.900.000 peticiones; no da actuaciones, así que no sirve para mantenimiento de novedades.

Advertencia: el barrido total exige conocer los radicados de antemano. Adivinarlos no es una opción: solo el consecutivo admite 100.000 valores por despacho y año, es decir 623.400.000 candidatos por año para 6.234 despachos, sin contar el campo de recurso. Enumerar ese espacio contra un portal público sería un uso no pactado del sistema y contrario a las restricciones del proyecto. La lista de radicados debe venir de la Rama Judicial por convenio o de los usuarios.

## 4. Días para una línea base completa a cada ritmo

Días de operación (no calendario) a concurrencia uno, por fuente.

**Ventana: madrugada (8 h)**

| Carga | Peticiones | 0,2 pet/s | 0,5 pet/s | 1,0 pet/s | 2,0 pet/s |
|---|---|---|---|---|---|
| CPNU 4.000.000 (bajo) | 9.200.000 | 1.597,2 | 638,9 | 319,4 | 159,7 |
| CPNU 4.000.000 (medio) | 9.200.000 | 1.597,2 | 638,9 | 319,4 | 159,7 |
| CPNU 4.000.000 (alto) | 19.600.000 | 3.402,8 | 1.361,1 | 680,6 | 340,3 |
| CPNU 5.000.000 (bajo) | 11.500.000 | 1.996,5 | 798,6 | 399,3 | 199,7 |
| CPNU 5.000.000 (medio) | 11.500.000 | 1.996,5 | 798,6 | 399,3 | 199,7 |
| CPNU 5.000.000 (alto) | 24.500.000 | 4.253,5 | 1.701,4 | 850,7 | 425,3 |
| SAMAI búsqueda | 4.900.000 | 850,7 | 340,3 | 170,1 | 85,1 |

Capacidad diaria por fuente en esta ventana. El techo nominal es ritmo × ventana; con concurrencia uno, el efectivo no pasa de 1 / tiempo de servicio, sin contar pausas, indisponibilidad ni reintentos:

| Ritmo (pet/s) | Peticiones/día (techo nominal) | Efectivo con 0,5 s por petición | Efectivo con 1,0 s por petición | Efectivo con 2,0 s por petición |
|---|---|---|---|---|
| 0,2 | 5.760 | 5.760 | 5.760 | 5.760 |
| 0,5 | 14.400 | 14.400 | 14.400 | 14.400 |
| 1,0 | 28.800 | 28.800 | 28.800 | 14.400 |
| 2,0 | 57.600 | 57.600 | 28.800 | 14.400 |

**Ventana: día completo (24 h)**

| Carga | Peticiones | 0,2 pet/s | 0,5 pet/s | 1,0 pet/s | 2,0 pet/s |
|---|---|---|---|---|---|
| CPNU 4.000.000 (bajo) | 9.200.000 | 532,4 | 213,0 | 106,5 | 53,2 |
| CPNU 4.000.000 (medio) | 9.200.000 | 532,4 | 213,0 | 106,5 | 53,2 |
| CPNU 4.000.000 (alto) | 19.600.000 | 1.134,3 | 453,7 | 226,9 | 113,4 |
| CPNU 5.000.000 (bajo) | 11.500.000 | 665,5 | 266,2 | 133,1 | 66,6 |
| CPNU 5.000.000 (medio) | 11.500.000 | 665,5 | 266,2 | 133,1 | 66,6 |
| CPNU 5.000.000 (alto) | 24.500.000 | 1.417,8 | 567,1 | 283,6 | 141,8 |
| SAMAI búsqueda | 4.900.000 | 283,6 | 113,4 | 56,7 | 28,4 |

Capacidad diaria por fuente en esta ventana. El techo nominal es ritmo × ventana; con concurrencia uno, el efectivo no pasa de 1 / tiempo de servicio, sin contar pausas, indisponibilidad ni reintentos:

| Ritmo (pet/s) | Peticiones/día (techo nominal) | Efectivo con 0,5 s por petición | Efectivo con 1,0 s por petición | Efectivo con 2,0 s por petición |
|---|---|---|---|---|
| 0,2 | 17.280 | 17.280 | 17.280 | 17.280 |
| 0,5 | 43.200 | 43.200 | 43.200 | 43.200 |
| 1,0 | 86.400 | 86.400 | 86.400 | 43.200 |
| 2,0 | 172.800 | 172.800 | 86.400 | 43.200 |

**¿Cabe el mantenimiento diario en la ventana de madrugada?**

| Procesos / fuente | Escenario | Peticiones/día | Ritmo necesario en 8 h (pet/s) |
|---|---|---|---|
| 4.000.000 | bajo | 2.132.720 | 74,1 |
| 4.000.000 | medio | 2.847.867 | 98,9 |
| 4.000.000 | alto | 4.083.014 | 141,8 |
| 5.000.000 | bajo | 2.665.900 | 92,6 |
| 5.000.000 | medio | 3.559.834 | 123,6 |
| 5.000.000 | alto | 5.103.767 | 177,2 |
| Publicaciones Procesales | bajo | 18.702 | 0,65 |
| Publicaciones Procesales | medio | 43.638 | 1,52 |
| Publicaciones Procesales | alto | 81.042 | 2,81 |

## 5. Costo en créditos si se usara Croma

Peor caso: cada consulta por radicado cuesta lo mismo, también en lote (tarifa de `batch` sin confirmar, arquitectura 1.3).

| Procesos | Escenario | Créditos línea base | Meses de cupo gratuito | Créditos al mes (mantenimiento) | Veces el cupo gratuito mensual |
|---|---|---|---|---|---|
| 4.000.000 | bajo | 40.000.000 | 26.667 | 352.000.000 | 234.667 |
| 4.000.000 | medio | 40.000.000 | 26.667 | 480.000.000 | 320.000 |
| 4.000.000 | alto | 40.000.000 | 26.667 | 608.000.000 | 405.333 |
| 5.000.000 | bajo | 50.000.000 | 33.333 | 440.000.000 | 293.333 |
| 5.000.000 | medio | 50.000.000 | 33.333 | 600.000.000 | 400.000 |
| 5.000.000 | alto | 50.000.000 | 33.333 | 760.000.000 | 506.667 |

Con el cupo gratuito caben 150 consultas al mes: 7,5 procesos revisados cada día hábil, sin carga inicial ni reserva.

## 6. Lectura

- El almacenamiento no es el cuello de botella: con estos supuestos la base cabe en un servidor Postgres corriente. Lo que domina son `actuaciones` y el historial de `observaciones`; la retención de este último es la palanca principal.
- El cuello de botella es el ritmo de consulta a fuentes que no publican límites. La línea base de la CPNU toma entre 53,2 y 4.253,5 días de operación según escenario, ritmo y ventana. Mantener millones de procesos al día exige al menos 74,1 pet/s sostenidas en la madrugada, frente a los 2,0 pet/s del ritmo más alto evaluado: solo un convenio con la Rama Judicial (o una entrega masiva de datos) lo haría viable.
- El barrido nacional de Publicaciones Procesales, contando el paso de detalle, necesita hasta 2,81 pet/s en la madrugada en el escenario alto, por encima del techo de 2 pet/s: no cabe sin ampliar la ventana o el ritmo pactado.
- Todas las cifras de peticiones son pisos: faltan reintentos, señales, reactivaciones y el tiempo de servicio real de cada fuente.
- Croma no escala a este volumen con el plan gratuito; el número de veces el cupo indica el tamaño del contrato que haría falta.
- La estrategia razonable sin convenio es A (a demanda) con B como señal por despacho. La C solo es viable con una lista oficial de radicados y un ritmo pactado por escrito.

