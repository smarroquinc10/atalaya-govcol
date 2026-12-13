# Arquitectura de indexación de Atalaya

Propuesta técnica para centralizar el seguimiento de procesos de las seis fuentes de Atalaya (correo, SGDE, SAMAI, CPNU, Publicaciones Procesales y SIUGJ) a la escala que plantea el operador: del orden de 4 a 5 millones de procesos. Es un diseño para discutir con ingeniería, no una decisión tomada.

**Reglas de lectura.**

- Toda cifra sale de [capacidad-indexacion.md](capacidad-indexacion.md), que es un cálculo con supuestos declarados ([R] dato del reto, [S] supuesto por validar), no una medición. Cuando hago una operación aritmética propia la escribo completa.
- Los hechos sobre las fuentes salen de [fuentes/matriz.md](fuentes/matriz.md) y sus fichas. Lo que allí figura como pendiente sigue pendiente aquí.
- Ninguna fuente recibe tráfico automatizado real sin aval escrito para esa fuente (condición general de la matriz, sección c). El aval del gobierno que menciona el operador no está verificado por escrito y condiciona todo lo que sigue.
- El esquema SQL es una propuesta. No se ha ejecutado.

---

## 0. Resumen para el ingeniero de sistemas

**Qué dicen los números.**

- **El almacenamiento no es el problema.** Con 4 a 5 millones de procesos, la base ocupa entre 251,7 y 810,8 GB con índices, sin WAL, respaldos ni PDF. Cabe en un solo PostgreSQL. Las dos tablas que pesan son `actuacion` (hasta 500.000.000 de filas en el escenario alto de 5 millones) y el historial de `observacion` (hasta 1.185.600.000 filas con 240 días hábiles de retención).
- **La consulta masiva a portales públicos no es viable.** Mantener al día 4 a 5 millones de procesos en la CPNU exige entre 2.132.720 y 5.103.767 peticiones diarias, es decir, entre 74,1 y 177,2 pet/s sostenidas en una ventana de 8 horas. Esas cifras ya incluyen la reconciliación completa periódica que exige la detección por fecha, y siguen siendo un piso (sin reintentos ni señales). El ritmo más alto evaluado es 2 pet/s: el faltante es de 37 a 89 veces (74,1 / 2 ≈ 37; 177,2 / 2 ≈ 89).
- **Los radicados no se pueden enumerar.** Solo el consecutivo da 623.400.000 candidatos por año para 6.234 despachos. La lista de radicados tiene que venir de la Rama Judicial por convenio o de los usuarios.

**Qué se propone.**

1. **Canal oficial para el grueso nacional.** Convenio interadministrativo con el Consejo Superior de la Judicatura y la UTDI: lote inicial delimitado por la finalidad y novedades por despacho y fecha. Lo que se exige es un contrato de datos probado (identificadores, cobertura, paginación, reanudación, correcciones y retiros); el transporte (X-Road, réplica o archivo) es el que ofrezca la entidad.
2. **Consulta a demanda** solo de los radicados que registran los usuarios, en fuentes con aval escrito. Con 5.000 radicados registrados son de 2.666 a 5.104 peticiones diarias en la CPNU según el escenario, que caben a 0,2 pet/s en la madrugada (techo de 5.760 por día), con margen estrecho en el escenario alto.
3. **Barrido de Publicaciones Procesales por despacho** como señal de movimiento, no como verdad: de 18.702 a 81.042 peticiones diarias contando el paso de detalle, de 0,65 a 2,81 pet/s. El escenario alto no cabe en el techo de 2 pet/s.
4. **Correo y SGDE como entradas pasivas**, privadas de cada inquilino: no generan carga sobre los portales.
5. **Croma solo como contraste por muestreo**: su cupo gratuito da 150 consultas al mes, 7,5 procesos por día hábil.

**Cómo se construye.** En el piloto, un solo PostgreSQL con respaldos probados; la réplica de lectura entra cuando la demanda la justifique. Colas dentro de la misma base (`for update skip locked`), sin bus de mensajes aparte. Un proceso de trabajo por fuente, con concurrencia uno y un presupuesto de cortesía que vive en una tabla. Respuestas crudas minimizadas, comprimidas y guardadas por su huella SHA-256 (en el piloto basta un directorio con respaldo; el almacenamiento de objetos llega con el volumen), de modo que el índice se reconstruye sin volver a tocar las fuentes dentro de la ventana de retención. Particionado por fecha para mantenimiento y retención, no por capacidad.

**Qué no se negocia.** No se evade ningún captcha ni control de acceso. Se respeta robots.txt (SAMAI veda las páginas de detalle). User-Agent institucional, IP fija declarada y ritmo moderado. Mínimo dato personal: se conservan datos públicos y se excluye la reserva declarada por la fuente; no hay búsqueda por persona. Cada dato lleva fuente, fecha de consulta y enlace. “Sin novedades” nunca se confunde con “no se pudo consultar”.

**Qué decide el paso a escala.** Un dato que hoy no existe: cuántas peticiones por radicado y por día cuesta de verdad el mantenimiento. El piloto lo mide; con ese dato, el techo de 2 pet/s se traduce en un número de radicados.

**Por dónde empezar.** El [backlog](backlog-indexacion.md) tiene las tareas con criterio de aceptación. Las tres primeras: cotejar la norma del radicado, recalcular la capacidad con dos universos y montar la migración del esquema.

```mermaid
flowchart LR
    subgraph fuentes["Fuentes"]
        oficial["Canal oficial<br/>X-Road o réplica con aval"]
        cpnu["CPNU"]
        pub["Publicaciones Procesales"]
        samai["SAMAI<br/>solo búsqueda"]
        siugj["SIUGJ<br/>publicaciones"]
        correo["Correo"]
        sgde["SGDE<br/>enlace delegado"]
    end
    croma["Croma<br/>contraste por muestreo"]
    plan["Planificador<br/>presupuesto de cortesía por fuente"]
    adapt["Adaptadores por fuente<br/>cliente HTTP cortés"]
    minim["Filtro de minimización"]
    crudos[("Crudos por huella SHA-256<br/>zstd en almacenamiento de objetos")]
    norm["Normalizador versionado"]
    ident["Resolución de identidad"]
    pg[("PostgreSQL<br/>índice canónico")]
    priv[("Esquema privado<br/>RLS por inquilino")]
    agg[("Agregados<br/>sin datos personales")]
    obs["Estado de fuentes"]
    api["Consulta, alertas, API y MCP"]

    oficial --> adapt
    cpnu --> adapt
    pub --> adapt
    samai --> adapt
    siugj --> adapt
    croma -. muestra .-> adapt
    correo --> priv
    sgde --> priv
    plan -- "autoriza cada petición" --> adapt
    adapt --> minim --> crudos --> norm --> ident --> pg
    priv -- "señal" --> plan
    pg --> api
    priv --> api
    pg --> agg
    pg -- "cambios y próximas revisiones" --> plan
    adapt -- "resultado de cada petición" --> obs
    obs -- "pausa o reanuda la fuente" --> plan
```

---

## 1. Dos universos, no uno

El cálculo de capacidad trabaja con 4 a 5 millones de procesos [R]. La evidencia oficial reunida para este diseño indica que el **inventario activo** que reporta la Rama Judicial es menor que esa cifra (Informe de la Rama Judicial al Congreso 2023 y el informe ejecutivo de 2025, tabla de evidencia del material de trabajo). Por eso el diseño separa desde el principio:

| Universo | Qué es | Cómo se alimenta | Dimensionamiento |
|---|---|---|---|
| **Activo oficial** | Procesos en trámite según el inventario de la Rama Judicial | Canal oficial (lote inicial y novedades) | Pendiente: la cifra oficial entra a `scripts/capacidad_indexacion.py` como un universo aparte, con fuente y fecha, antes de comprar infraestructura |
| **Histórico** | El acumulado de 4 a 5 millones que plantea el operador, incluido el “más de 4,9 millones” de SAMAI [R] | Carga por convenio, delimitada por la finalidad, o nada | 251,7 a 810,8 GB según el cálculo actual |

La cifra de SAMAI tampoco tiene fuente identificada: hay que pedir a esa corporación qué cuenta (sección 8). El cálculo usa 6.234 despachos [R]; la cifra oficial difiere en uno y se cotejará al recalcular.

---

## 2. Clave canónica y resolución de identidad

### 2.1 El radicado

El código único de radicación tiene 23 dígitos. Lo define el Acuerdo 201 de 1997 de la Sala Administrativa del Consejo Superior de la Judicatura, con su artículo 4 modificado por el Acuerdo 1412 de 2002; la Circular PCSJC19-7 de 2019 recuerda su cumplimiento. Según esa circular, los 12 primeros dígitos identifican el despacho y los 11 restantes son año (4), consecutivo (5) y consecutivo de recursos (2). El desglose interno de los 12 primeros (departamento 2, municipio 3, entidad 2, especialidad 2, despacho 3) viene del reto y **sigue pendiente de cotejo** con el texto íntegro del Acuerdo 201. Por eso los anchos son parámetros, no constantes.

- **Corrección pendiente.** `docs/arquitectura.md:135` llama “instancia” a los dos últimos dígitos. Son el consecutivo de recursos; el campo se llama `consecutivo_recurso`.
- **No hay dígito de verificación** en la estructura conocida, así que un error de digitación no se detecta por forma. Al registrar un radicado se le muestran al usuario el despacho y el año decodificados para que confirme.

### 2.2 Tres niveles de identidad

| Nivel | Clave | Qué representa |
|---|---|---|
| `proceso` | `radicado_base` de 21 dígitos (12 del despacho de origen, 4 de año, 5 de consecutivo) | El litigio |
| `radicacion` | `radicado` de 23 dígitos | El proceso en un recurso dado |
| `registro_fuente` | (`fuente`, `id_en_fuente`) | Lo que cada fuente llama “un proceso” |

Un radicado puede devolver varios registros en una misma fuente: en la CPNU se verificó que `idConexion` varía y que un radicado puede traer varios procesos (ficha de la CPNU). Por eso `id_en_fuente` en la CPNU es el par `idConexion:idProceso`. En SAMAI, qué identificador devuelve `Jprocesos.ashx` y si es estable **no está verificado** (la prueba dio cero ítems): se trata como supuesto.

El despacho de origen se decodifica del radicado y no cambia. El despacho actual se observa en la fuente y se guarda aparte, por tramos.

```mermaid
erDiagram
    proceso ||--|{ radicacion : "tiene"
    radicacion ||--o{ registro_fuente : "aparece como"
    despacho ||--o{ proceso : "es origen de"
    despacho ||--o{ registro_fuente : "lo lleva hoy"
    despacho ||--o{ despacho_codigo_fuente : "se llama en cada fuente"
    radicacion ||--o{ radicacion_despacho : "pasa por"
    despacho ||--o{ radicacion_despacho : "recibe"
    registro_fuente ||--o{ actuacion : "aporta"
    registro_fuente ||--o{ observacion : "se consultó"
    proceso ||--o{ proceso_vinculo : "se acumula o se separa"
    radicacion ||--o{ aporte_privado : "recibe correo o enlace"

    proceso {
        bigint proceso_id PK
        char radicado_base UK "21 dígitos"
        bigint despacho_origen_id FK
        boolean es_reservado
    }
    radicacion {
        char radicado PK "23 dígitos"
        char radicado_base FK
        char consecutivo_recurso "2 dígitos"
    }
    registro_fuente {
        bigint registro_fuente_id PK
        text fuente
        text id_en_fuente "idConexion:idProceso en CPNU"
        char radicado FK
        bigint despacho_actual_id FK
        text enlace_origen
    }
    despacho {
        bigint despacho_id PK
        char codigo12
        daterange vigencia
    }
    despacho_codigo_fuente {
        text fuente
        text codigo
        bigint despacho_id FK
    }
    radicacion_despacho {
        char radicado FK
        bigint despacho_id FK
        daterange tramo
        text motivo
    }
    actuacion {
        bigint registro_fuente_id FK
        date fecha
        bytea huella
        text tipo
        text enlace_evidencia
        timestamptz observada_en
    }
    observacion {
        bigint registro_fuente_id
        timestamptz observada_en
        text resultado
        text estado_usuario
    }
    aporte_privado {
        bigint inquilino_id
        text canal "CORREO o SGDE"
        char radicado FK
    }
```

### 2.3 Reglas de resolución

| Caso | Regla |
|---|---|
| Varios registros de una fuente para el mismo radicado | Un `registro_fuente` por cada uno, todos colgados de la misma `radicacion`. No se colapsan. |
| Recurso (cambian los 2 últimos dígitos) | Nueva `radicacion` bajo el mismo `proceso`, porque comparte los 21 dígitos. |
| Cambio de despacho (reparto, competencia, descongestión) | El radicado no cambia. Se cierra el tramo en `radicacion_despacho` y se abre otro. Los tramos son por radicación, no por litigio: un recurso puede estar en el superior mientras la primera instancia sigue en su despacho. Cada tramo guarda la fuente y la observación que lo respaldan. |
| Despacho suprimido o transformado | Vigencias en `despacho` y mapa del código anterior al nuevo en `despacho_codigo_fuente`. |
| Mismo proceso en CPNU y en SAMAI | Dos `registro_fuente` unidos solo por radicado exacto. |
| Radicado sin 23 dígitos, o con despacho ausente del catálogo | Cuarentena: no crea proceso. |
| Publicación o correo con radicado corto (año y consecutivo) y nombre del despacho | Candidato de cotejo: se traduce el despacho a su código de 12 dígitos con el catálogo. El despacho que publica es el actual, no necesariamente el de origen, así que una coincidencia única tampoco confirma la identidad: el candidato solo se asocia tras evidencia independiente (consulta por el radicado completo en una fuente con aval, o confirmación humana). Más de una coincidencia va a revisión humana. |
| Acumulación o ruptura de procesos | Vínculo explícito en `proceso_vinculo`. Los procesos no se fusionan. |
| La fuente cambia su identificador | Nuevo `registro_fuente`; el anterior se marca como reemplazado tras revisión humana. |

**Tres principios.**

- **Coincidencia exacta.** Nunca se une por nombre de las partes: los homónimos producirían uniones falsas, y sería un tratamiento de datos personales innecesario.
- **Los conflictos no se resuelven solos.** Van a una cola de revisión. Cada unión o separación queda en `identidad_evento` con el estado anterior, de modo que se puede deshacer.
- **Despacho de origen y despacho actual son datos distintos.** Ninguno sustituye al otro.

---

## 3. Estrategias de ingesta

| Estrategia | Para qué sirve | Cuándo se usa | Límite según el cálculo |
|---|---|---|---|
| Canal oficial: lote o réplica con aval para la línea base; novedades por el transporte que ofrezca la entidad (X-Road si está disponible) | Es el único camino a cobertura nacional y la única fuente legítima de la lista de radicados | Desde que haya convenio; es requisito de la fase nacional | Sin él, la línea base de la CPNU toma de 53,2 a 4.253,5 días de operación, y la búsqueda en SAMAI de 28,4 a 850,7 días |
| A demanda por radicados registrados | Seguir lo que los usuarios pidieron | Desde el piloto, en fuentes con aval | 2.666 a 5.104 pet/día con 5.000 radicados; con 5 millones serían 5.103.767 en el escenario alto |
| Barrido por despacho de Publicaciones Procesales | Señal de movimiento: indica qué procesos revisar hoy | Piloto: solo despachos con radicados registrados. Nacional: todos | 18.702 a 81.042 pet/día con listado, detalle y un documento por publicación; necesita de 0,65 a 2,81 pet/s: el escenario alto supera el techo de 2 |
| Publicaciones del SIUGJ | Señal a nivel de despacho para despachos migrados | Solo si hay despachos migrados con radicados registrados, y con aval | Sin cálculo: no hay supuestos en el modelo de capacidad |
| Correo y SGDE | Señal inmediata, sin costo para las fuentes | Siempre que el titular la delegue | No generan peticiones a portales |
| Croma | Contraste por muestreo | Control de calidad del índice | 150 consultas al mes; la línea base costaría de 40 a 50 millones de créditos |
| Barrido total por radicado | Ninguno | Descartado | Exige conocer los radicados y de 2.132.720 a 5.103.767 peticiones diarias |

```mermaid
flowchart TD
    a{"¿Hay convenio vigente<br/>que cubra este proceso?"}
    a -- Sí --> b["Canal oficial:<br/>lote inicial y novedades"]
    a -- No --> c{"¿Lo registró un usuario?"}
    c -- No --> d["No se indexa:<br/>los radicados no se enumeran"]
    c -- Sí --> e{"¿La fuente tiene aval escrito<br/>para consulta automatizada?"}
    e -- No --> f["Solo señales pasivas<br/>correo y SGDE del titular"]
    e -- Sí --> g["A demanda,<br/>con prioridad por actividad"]
    h["Barrido de Publicaciones<br/>por despacho"] -- "señal" --> g
    i["Correo o enlace SGDE"] -- "señal" --> g
    g -- "muestra" --> j["Contraste con Croma"]
```

**Las señales no son verdad.** Una publicación, un correo o un enlace del SGDE adelantan la revisión del proceso en la fuente, pero no la reemplazan. El piloto debe medir qué proporción de los cambios venía anunciada en Publicaciones Procesales; ese dato dice cuánto se puede espaciar la revisión periódica.

**Radicados vistos en el barrido que nadie registró.** Por omisión no se guardan. Solo se cuentan por despacho, sin radicado ni partes, hasta que el convenio defina la finalidad.

**SGDE.** No tiene consulta pública y no está acreditado que la invitación nominal permita acceso delegado o automatizado (ficha del SGDE). Entra como aporte privado: Atalaya detecta en el correo del titular la invitación, registra el enlace y la vigencia que declare, y avisa. Quien accede y descarga es la persona destinataria, según sus permisos. Todo vive en el esquema privado con seguridad por filas.

**SIUGJ.** La consulta de procesos tiene reCAPTCHA y queda manual; nunca se automatiza. Las publicaciones del SIUGJ no tienen captcha (verificado en el reconocimiento), pero el endpoint es interno: conector tardío, solo con aval y solo con las funciones revisadas.

**Prioridad por actividad.**

- **Base.** La del cálculo: activos cada día hábil, inactivos cada semana. La probabilidad diaria de cambio de un proceso activo es 7,23 % (Poisson con tasa 1,5 / 20 días hábiles) según el supuesto de 1,5 actuaciones nuevas al mes [S].
- **Señales que adelantan la revisión.** Publicación del despacho, correo, enlace del SGDE, radicado recién registrado o usuario que abre el proceso.
- **Intervalo adaptativo.** Entre un día y una semana: se alarga sin cambios y vuelve a diario con cualquier cambio.
- **Si el presupuesto no alcanza.** Se aplazan primero los inactivos sin suscriptores. El atraso se registra como deuda de frescura y se muestra.
- **Umbral entre activo e inactivo.** Sale del piloto. El cálculo solo supone 30 %, 50 % o 70 % de activos.

---

## 4. Planificador

### 4.1 Presupuesto de cortesía

Ninguna fuente publica un límite, así que el presupuesto es política propia, guardada en `operacion.fuente`. Cada fuente tiene ritmo, ventana horaria, tope diario, concurrencia de uno y la autorización escrita con su alcance (`operacion.autorizacion`: acceso, tratamiento, comunicación, campos, finalidad, vigencia y revocación). Una restricción de la tabla impide un ritmo mayor que cero sin autorización registrada, y el planificador no emite peticiones si está vencida o revocada.

| Fuente | Modo permitido | Presupuesto inicial |
|---|---|---|
| CPNU | A demanda, con aval | 0,2 pet/s en la madrugada; techo de 2 pet/s solo con autorización escrita |
| Publicaciones Procesales | Barrido por despacho, con aval | En piloto, solo despachos con radicados registrados; el barrido nacional necesita de 0,65 a 2,81 pet/s autorizados; el escenario alto excede el techo |
| SAMAI | Solo búsqueda por radicado y corporación, con aval; o canal oficial | Cero hasta tener aval. Nunca páginas de detalle (robots.txt) |
| SIUGJ | Consulta de procesos: manual. Publicaciones: con aval | Cero en consulta de procesos; el captcha nunca se evade |
| SGDE y correo | Entrada pasiva del titular | No aplica |
| Croma | Contraste | 150 consultas al mes |

Con 0,2 pet/s en una ventana de 8 horas el techo nominal es de 5.760 peticiones diarias; las 2.666 a 5.104 del piloto con 5.000 radicados caben en el ritmo más bajo. Es un techo, no una capacidad garantizada: con concurrencia uno el ritmo efectivo no supera 1 / tiempo de servicio (a 2 pet/s, con 2 s por petición, el efectivo es la mitad), y pausas, caídas y reintentos lo reducen más. El piloto mide el tiempo de servicio de cada fuente.

**Identificación.** User-Agent institucional con contacto técnico, IP fija declarada ante la UTDI y el Consejo de Estado, sin rotación de identidad ni de IP. El cliente vuelve a leer el robots.txt de cada fuente con una periodicidad que fija el operador (columna `robots_revisar_cada`) y rechaza, antes de salir a la red, cualquier ruta vedada.

### 4.2 Colas

Viven en PostgreSQL, en `operacion.tarea`, y se reclaman con `for update skip locked`. Con un techo de 2 pet/s por fuente, un bus de mensajes o un almacén en memoria aparte no aportan nada. Hay cuatro clases por fuente, en este orden:

1. Interactiva (radicado recién registrado).
2. Señal (publicación, correo o enlace).
3. Mantenimiento (revisión periódica).
4. Relleno (historia).

Los reintentos gastan del mismo presupuesto.

```mermaid
stateDiagram-v2
    [*] --> pendiente
    pendiente --> en_curso: hay cupo en la fuente
    en_curso --> hecha: respuesta válida
    en_curso --> pendiente: error transitorio, espera creciente
    en_curso --> en_pausa: 429, 403 o captcha
    en_pausa --> pendiente: la fuente se reanuda
    en_curso --> revision: el analizador no reconoce el formato
    en_curso --> descartada: se agotaron los intentos
    hecha --> [*]
    revision --> [*]
    descartada --> [*]
```

### 4.3 Reintentos

| Resultado | Qué se hace | Estado para el usuario |
|---|---|---|
| Tiempo agotado o error 5xx | Reintento con espera exponencial y variación aleatoria; el número de intentos es configuración. Al agotarse, la tarea va a descartadas | No se pudo consultar |
| 429, 403 o captcha | Se pausa toda la fuente y se reduce el ritmo al reanudar. Nunca se insiste ni se rodea el bloqueo | No se pudo consultar |
| “No encontrado” | Observación negativa, no error. Se vuelve a revisar con intervalo espaciado | No se pudo verificar, con la explicación |
| El analizador no reconoce el formato | Se guarda el crudo minimizado, se detiene ese analizador y se alerta. No se reintenta | No se pudo consultar |
| HTTP 200 con cero registros donde suele haberlos | Alerta de deriva estructural (sección 6). La observación no cuenta como “sin novedades” | No se pudo consultar |

### 4.4 Estados de consulta

Cada petición deja una fila en `observacion` con un resultado técnico fino y un estado para el usuario derivado de él. Ningún resultado técnico ambiguo se traduce en “sin novedades”.

| Resultado técnico | Estado para el usuario |
|---|---|
| `ok_con_cambios` | `CON_NOVEDADES` |
| `ok_sin_cambios` | `SIN_NOVEDADES` |
| `parcial`, `fallo_fuente`, `bloqueo_control`, `formato_desconocido`, `deriva_sospechada`, `sin_cupo`, `sin_cobertura`, `no_encontrado` | `NO_SE_PUDO_CONSULTAR`, con el detalle |

Los resultados técnicos amplían los de `docs/arquitectura.md` 2.4 (`ok_con_cambios`, `ok_sin_cambios`, `parcial`, `fallo_fuente`, `sin_cobertura`, `no_encontrado`, `sin_cupo`).

### 4.5 Idempotencia

- **Tarea.** Única por (`fuente`, `tipo`, `objetivo`, `ventana`) mientras esté viva (pendiente, en curso o en pausa). Encolar dos veces no duplica, pero una señal posterior a una tarea ya hecha abre una nueva generación.
- **Recuperación.** La toma lleva arriendo (`tomada_hasta`); si el trabajador muere, al vencer la tarea vuelve a pendiente y se reintenta de forma idempotente.
- **Sin inanición.** El orden por clase no es absoluto: el mantenimiento y el relleno tienen un cupo mínimo diario y la prioridad sube con la antigüedad.
- **Crudo.** Se identifica por su SHA-256. La misma respuesta se guarda una sola vez.
- **Actuación: identidad separada de versión** (corregido tras la revisión adversarial). Si la fuente corrige la fecha o el texto de una actuación, una huella que los incluya la convertiría en una actuación nueva. Por eso:
  - **Identidad.** Si la fuente entrega un identificador estable, `clave = SHA-256(registro_fuente_id | id_actuacion_fuente)`. Si no lo entrega, `clave = SHA-256(registro_fuente_id | fecha | tipo normalizado | ordinal entre idénticas del mismo día)` y la fila queda con `identidad_debil = true`.
  - **Versión.** `huella_version = SHA-256(contenido normalizado)`. Una clave conocida con otra versión no crea fila: actualiza la actuación y guarda la versión anterior en `indice.actuacion_version`.
  - **Identidad débil.** Sin identificador, una corrección es indistinguible de una actuación nueva más un retiro, y el ordinal no es estable entre ventanas parciales. Esas claves solo se concilian contra un conjunto completo (reconciliación), nunca contra una página aislada, y el caso se marca como ambiguo en lugar de afirmar identidad.
  - No se usa la posición en la lista, porque cada actuación nueva la desplazaría.
- **Analizadores versionados.** El índice se puede rehacer desde los crudos sin tocar las fuentes, pero solo dentro de lo que se conserve (sección 5.2): el último crudo de una reconciliación completa por registro, más los crudos con cambios dentro de la retención. Lo anterior a esa ventana no se puede reconstruir y se dice así.

### 4.6 Detección de cambios, de lo más barato a lo más caro

1. **Resumen.** Se compara `fechaUltimaActuacion` o el conteo que devuelve la fuente, y las actuaciones se piden solo si cambió. Es una optimización por validar: requiere reconciliación periódica completa, porque una fecha sin cambios no acredita ausencia de actuaciones (matriz, paso 1). Si la CPNU entrega 40 actuaciones por página [S] con las más recientes primero (orden por validar), la mayoría de las revisiones cuesta una petición.
2. **Huella.** Sobre la respuesta canonizada y minimizada, sin campos volátiles. Si coincide con la anterior, se anota `ok_sin_cambios` y nada más.
3. **Diferencia por actuación.** Produce eventos de nueva, modificada o retirada. Una actuación que la fuente retira no se borra: se marca con `retirada_en`. Si la fuente entrega una ventana parcial, nunca se declara retirada una actuación por ausencia.

---

## 5. Almacenamiento

Un PostgreSQL primario; la réplica de lectura se agrega cuando la demanda la justifique, no en el piloto. El rango de 251,7 a 810,8 GB es un piso: no incluye WAL, respaldos, PDF, el índice GIN y la columna `tsv`, los crudos, la cola ni la auditoría; el disco se dimensiona con ese margen y los PDF quedan fuera del índice (solo enlace). El particionado sirve para mantenimiento y retención.

| Tabla | Clave | Particionado | Índices |
|---|---|---|---|
| `indice.despacho`, `indice.despacho_codigo_fuente` | `despacho_id`; (`fuente`, `codigo`, vigencia) | No | Exclusión por `codigo12` y vigencia solapada |
| `indice.proceso` | `proceso_id`; único `radicado_base` | No (4 a 5 millones de filas) | `despacho_origen_id` |
| `indice.radicacion` | `radicado` | No | `radicado_base` |
| `indice.registro_fuente` | Único (`fuente`, `id_en_fuente`) | No | Parcial (`fuente`, `proxima_revision`) para los vigentes |
| `indice.actuacion` | (`registro_fuente_id`, `fecha`, `huella`) | Rango anual por `fecha` | GIN sobre `tsv` |
| `indice.observacion` | (`observada_en`, `observacion_id`) | Rango mensual; se sueltan particiones al cumplir 240 días hábiles | (`registro_fuente_id`, `observada_en desc`); BRIN por `observada_en` |
| `indice.crudo` | `sha256` | No | Solo metadatos; el cuerpo va fuera |
| `operacion.tarea` | Único (`fuente`, `tipo`, `objetivo`, `ventana`) | No | Parcial sobre pendientes |
| `privado.aporte` | `aporte_id`; único (`inquilino_id`, `huella_mensaje`) | No | RLS por inquilino |
| `indice.identidad_evento`, `operacion.acceso_auditoria` | Solo inserción | Rango mensual | Árbol B por fecha de la clave primaria |

**Particionado de `actuacion`.** Se propone rango anual por fecha, que facilita retención y archivo. Particionar por hash del radicado agruparía el expediente completo en una sola partición; solo se evalúa si el piloto muestra que la lectura del expediente completo pesa más que la purga por fecha.

### 5.1 Esquema SQL inicial propuesto

PostgreSQL 16 o superior. No se ha ejecutado; la tarea 3 del backlog lo convierte en migración Alembic con pruebas. Convive con el modelo actual de `src/atalaya/modelo/entidades.py`, cuyos nombres hay que reconciliar (tarea 4).

```sql
-- Esquema inicial propuesto para la indexación de Atalaya. NO EJECUTADO.
-- Anchos del radicado: supuesto del reto pendiente de cotejo con el Acuerdo 201 de 1997.

create extension if not exists unaccent;
create extension if not exists btree_gist;
create extension if not exists pg_trgm;        -- solo para nombres de despachos

create schema if not exists indice;      -- datos obtenidos de fuentes, compartibles
create schema if not exists operacion;   -- planificador, cupos, estado de fuentes
create schema if not exists privado;     -- aportes de cada inquilino (correo, SGDE)
create schema if not exists agregados;   -- sin datos personales; lo único publicable

create text search configuration indice.es_sin_tildes (copy = spanish);
alter text search configuration indice.es_sin_tildes
  alter mapping for word, hword, hword_part with unaccent, spanish_stem;

-- Autorizaciones con alcance (revisión adversarial) -------------------------
-- Un aval técnico de acceso no autoriza por sí solo el tratamiento ni la conservación.

create table operacion.autorizacion (
  autorizacion_id     bigint generated always as identity primary key,
  otorgante           text not null,
  acto_referencia     text not null,    -- radicado o acto del documento escrito
  cubre_acceso        boolean not null, -- consulta automatizada al sistema
  cubre_tratamiento   boolean not null, -- conservar y procesar los datos obtenidos
  cubre_comunicacion  boolean not null, -- mostrar a terceros (usuarios de Atalaya)
  finalidad           text not null,
  campos_permitidos   text[] not null,
  ritmo_max_pet_s     numeric(5,2),
  vigente             daterange not null,
  revocada_en         timestamptz
);

-- Fuentes y presupuesto de cortesía ----------------------------------------

create table operacion.fuente (
  fuente              text primary key
                      check (fuente in ('CPNU','SAMAI','PUBLICACIONES','SIUGJ_PUBLICACIONES',
                                        'CANAL_OFICIAL','CROMA')),
  modo                text not null
                      check (modo in ('apagada','a_demanda','barrido','canal_oficial','contraste')),
  ritmo_max_pet_s     numeric(5,2) not null default 0 check (ritmo_max_pet_s >= 0),
  ventana_inicio      time,
  ventana_fin         time,
  tope_diario         integer not null default 0 check (tope_diario >= 0),
  concurrencia        smallint not null default 1 check (concurrencia = 1),
  autorizacion_id     bigint references operacion.autorizacion,  -- alcance vigente, no solo una referencia
  user_agent          text not null,
  robots_revisar_cada interval,                   -- periodicidad que fija el operador
  robots_huella       bytea,
  robots_revisado_en  timestamptz,
  estado              text not null default 'pausada'
                      check (estado in ('operativa','degradada','pausada','formato_cambiado')),
  -- Sin autorización con alcance registrado, ritmo cero. En portales públicos, nunca más de 2 pet/s.
  -- La vigencia y la revocación las verifica el planificador antes de cada tanda (no caben en un check).
  check (ritmo_max_pet_s = 0 or autorizacion_id is not null),
  check (modo = 'canal_oficial' or ritmo_max_pet_s <= 2)
);

create table operacion.cupo_diario (
  fuente   text not null references operacion.fuente,
  dia      date not null,
  usadas   integer not null default 0,
  tope     integer not null,
  primary key (fuente, dia),
  check (usadas <= tope)
);

-- Despachos ---------------------------------------------------------------

create table indice.despacho (
  despacho_id      bigint generated always as identity primary key,
  codigo12         char(12) not null check (codigo12 ~ '^[0-9]{12}$'),
  nombre           text not null,
  vigencia         daterange not null,
  fuente_catalogo  text not null,
  consultado_en    timestamptz not null,
  enlace           text not null,
  exclude using gist (codigo12 with =, vigencia with &&)
);
create index on indice.despacho using gin (nombre gin_trgm_ops);

create table indice.despacho_codigo_fuente (
  fuente       text not null,
  codigo       text not null,
  vigencia     daterange not null,
  despacho_id  bigint not null references indice.despacho,
  primary key (fuente, codigo, vigencia),
  exclude using gist (fuente with =, codigo with =, vigencia with &&)
);

-- Identidad ---------------------------------------------------------------

create table indice.proceso (
  proceso_id          bigint generated always as identity primary key,
  radicado_base       char(21) not null unique check (radicado_base ~ '^[0-9]{21}$'),
  despacho_origen_id  bigint not null references indice.despacho,
  anio                smallint generated always as (substr(radicado_base, 13, 4)::smallint) stored,
  especialidad        char(2)  generated always as (substr(radicado_base, 8, 2)) stored,  -- [S]
  es_reservado        boolean not null default false,
  excluido_motivo     text,          -- lista de exclusión por especialidad o clase
  creado_en           timestamptz not null default now()
);
create index on indice.proceso (despacho_origen_id);

create table indice.radicacion (
  radicado             char(23) primary key check (radicado ~ '^[0-9]{23}$'),
  radicado_base        char(21) generated always as (left(radicado, 21)) stored
                       references indice.proceso (radicado_base),
  consecutivo_recurso  char(2)  generated always as (substr(radicado, 22, 2)) stored
);
create index on indice.radicacion (radicado_base);

create table indice.registro_fuente (
  registro_fuente_id  bigint generated always as identity primary key,
  fuente              text not null references operacion.fuente,
  id_en_fuente        text not null,     -- CPNU: 'idConexion:idProceso'
  radicado            char(23) not null references indice.radicacion,
  despacho_actual_id  bigint references indice.despacho,
  enlace_origen       text not null,
  primera_vista       timestamptz not null,
  reemplazado_por     bigint references indice.registro_fuente,
  intervalo_revision  interval not null default interval '1 day',
  proxima_revision    timestamptz,
  ultima_huella       bytea,
  unique (fuente, id_en_fuente)
);
create index on indice.registro_fuente (radicado);
create index on indice.registro_fuente (fuente, proxima_revision) where reemplazado_por is null;

-- Tramos por radicación (revisión adversarial): un litigio puede estar en dos despachos a la vez
-- (recurso en el superior y primera instancia en curso). La exclusión aplica por radicación y fuente.
create table indice.radicacion_despacho (
  radicado         char(23) not null references indice.radicacion,
  despacho_id      bigint not null references indice.despacho,
  tramo            daterange not null,
  motivo           text not null,
  fuente           text not null,
  observacion_ref  bigint,          -- observación que respalda el tramo
  exclude using gist (radicado with =, fuente with =, tramo with &&)
);

create table indice.proceso_vinculo (
  proceso_a  bigint not null references indice.proceso,
  proceso_b  bigint not null references indice.proceso,
  tipo       text not null check (tipo in ('acumulacion','ruptura','otro')),
  desde      date not null,
  primary key (proceso_a, proceso_b, tipo)
);

create table indice.identidad_evento (
  evento_id     bigint generated always as identity,
  ocurrido_en   timestamptz not null default now(),
  actor         text not null,
  accion        text not null check (accion in ('unir','separar','reemplazar','cuarentena','deshacer')),
  objeto        jsonb not null,      -- referencias internas, nunca nombres
  estado_previo jsonb not null,      -- permite deshacer
  primary key (ocurrido_en, evento_id)
) partition by range (ocurrido_en);
create table indice.identidad_evento_resto partition of indice.identidad_evento default;

-- Crudos minimizados ------------------------------------------------------

create table indice.crudo (
  sha256            bytea primary key check (octet_length(sha256) = 32),
  fuente            text not null,
  ruta_objeto       text not null,   -- s3://<bucket>/{fuente}/{hex[0:2]}/{hex[2:4]}/{hex}.zst
  bytes_comprimidos integer not null,
  minimizado_con    text not null,   -- versión del filtro que quitó campos de partes
  primera_vez       timestamptz not null,
  conservar_hasta   date,            -- null: es el último crudo completo de algún registro
  cuerpo_borrado_en timestamptz      -- el objeto se purgó; quedan metadatos y huella
);

-- Actuaciones -------------------------------------------------------------

create table indice.actuacion (
  registro_fuente_id     bigint not null references indice.registro_fuente,
  fecha                  date not null,
  -- Identidad (sección 4.5): con id estable, SHA-256(registro_fuente_id | id_actuacion_fuente);
  -- sin él, SHA-256(registro_fuente_id | fecha | tipo normalizado | ordinal) e identidad_debil.
  huella                 bytea not null check (octet_length(huella) = 32),
  identidad_debil        boolean not null,
  huella_version         bytea not null check (octet_length(huella_version) = 32),
  id_actuacion_fuente    text,
  tipo                   text not null,
  anotacion              text,          -- vacía por omisión; solo si la finalidad lo cubre
  fecha_inicia_termino   date,          -- tal como la publica la fuente; Atalaya no computa términos
  fecha_finaliza_termino date,
  enlace_evidencia       text not null,
  observada_en           timestamptz not null,   -- fecha de consulta en que se vio por primera vez
  crudo_sha256           bytea not null references indice.crudo,
  retirada_en            timestamptz,
  tsv tsvector generated always as (
    to_tsvector('indice.es_sin_tildes'::regconfig,
                coalesce(tipo, '') || ' ' || coalesce(anotacion, ''))
  ) stored,
  primary key (registro_fuente_id, fecha, huella)
) partition by range (fecha);

create table indice.actuacion_2026 partition of indice.actuacion
  for values from ('2026-01-01') to ('2027-01-01');
create table indice.actuacion_resto partition of indice.actuacion default;
create index on indice.actuacion using gin (tsv);

-- Inserción idempotente de una actuación nueva:
-- insert into indice.actuacion (...) values (...)
--   on conflict (registro_fuente_id, fecha, huella) do nothing;
-- Una clave ya conocida con otra huella_version se actualiza y la versión previa va a
-- indice.actuacion_version. Con id estable, si la fuente corrige la fecha la fila cambia de
-- partición (update entre particiones); la unicidad de la clave entre años la verifica el
-- normalizador, porque una clave única global no cabe en una tabla particionada por fecha.

create table indice.actuacion_version (
  registro_fuente_id  bigint not null,
  huella              bytea not null,
  huella_version      bytea not null,
  vigente_hasta       timestamptz not null,
  crudo_sha256        bytea references indice.crudo,
  primary key (registro_fuente_id, huella, huella_version)
);

-- Observaciones: una fila por petición y registro ---------------------------

create table indice.observacion (
  observacion_id       bigint generated always as identity,
  registro_fuente_id   bigint references indice.registro_fuente,
  despacho_id          bigint references indice.despacho,
  fuente               text not null,
  solicitada_en        timestamptz not null,
  observada_en         timestamptz not null,
  resultado            text not null check (resultado in (
                         'ok_con_cambios','ok_sin_cambios','parcial','fallo_fuente',
                         'bloqueo_control','formato_desconocido','deriva_sospechada',
                         'sin_cupo','sin_cobertura','no_encontrado')),
  estado_usuario       text generated always as (
                         case resultado
                           when 'ok_con_cambios' then 'CON_NOVEDADES'
                           when 'ok_sin_cambios' then 'SIN_NOVEDADES'
                           else 'NO_SE_PUDO_CONSULTAR'
                         end) stored,
  codigo_http          smallint,
  latencia_ms          integer,
  registros_recibidos  integer,
  detalle              text,
  enlace_consultado    text not null,
  crudo_sha256         bytea references indice.crudo,
  version_normalizador text not null,
  -- Una respuesta válida siempre deja evidencia.
  check (resultado not in ('ok_con_cambios','ok_sin_cambios') or crudo_sha256 is not null),
  check (num_nonnulls(registro_fuente_id, despacho_id) = 1),
  check (solicitada_en <= observada_en),
  primary key (observada_en, observacion_id)
) partition by range (observada_en);

create table indice.observacion_resto partition of indice.observacion default;
create index on indice.observacion (registro_fuente_id, observada_en desc);
-- El árbol B de la clave primaria cubre rangos; no duplicar con BRIN.

-- Colas -------------------------------------------------------------------

create table operacion.tarea (
  tarea_id        bigint generated always as identity primary key,
  fuente          text not null references operacion.fuente,
  tipo            text not null,
  objetivo        text not null,     -- registro_fuente_id, o despacho y fecha
  ventana         date not null,
  clase           smallint not null check (clase between 1 and 4),
  prioridad       smallint not null default 0,
  estado          text not null default 'pendiente'
                  check (estado in ('pendiente','en_curso','hecha','en_pausa','revision','descartada')),
  intentos        smallint not null default 0,
  ejecutar_desde  timestamptz not null default now(),
  tomada_en       timestamptz,
  tomada_hasta    timestamptz,   -- arriendo: vencido, la tarea vuelve a pendiente
  generacion      smallint not null default 0  -- una señal posterior abre otra generación
);
-- La deduplicación aplica solo a tareas vivas: una señal posterior puede reabrir el mismo
-- objetivo el mismo día aunque ya exista una tarea hecha.
create unique index on operacion.tarea (fuente, tipo, objetivo, ventana)
  where estado in ('pendiente','en_curso','en_pausa');
create index on operacion.tarea (fuente, clase, prioridad desc, ejecutar_desde)
  where estado = 'pendiente';

-- Reclamo de una tarea por el trabajador de la fuente $1:
-- select tarea_id from operacion.tarea
--  where fuente = $1 and estado = 'pendiente' and ejecutar_desde <= now()
--  order by clase, prioridad desc, ejecutar_desde
--  limit 1
--  for update skip locked;

-- Aportes privados: correo y SGDE -------------------------------------------

create table privado.aporte (
  aporte_id                     bigint generated always as identity primary key,
  inquilino_id                  bigint not null,
  canal                         text not null check (canal in ('CORREO','SGDE')),
  radicado                      char(23) references indice.radicacion,
  recibido_en                   timestamptz not null,
  remitente_coincide_directorio boolean,
  enlace                        text,
  vigencia_declarada            text,     -- puede ser 'indefinido'
  huella_mensaje                bytea not null,
  unique (inquilino_id, huella_mensaje)
);
alter table privado.aporte enable row level security;
alter table privado.aporte force row level security;
create policy aporte_por_inquilino on privado.aporte
  using (inquilino_id = nullif(current_setting('atalaya.inquilino_id', true), '')::bigint)
  with check (inquilino_id = nullif(current_setting('atalaya.inquilino_id', true), '')::bigint);

-- Auditoría de acceso -----------------------------------------------------

create table operacion.acceso_auditoria (
  auditoria_id bigint generated always as identity,
  ocurrido_en  timestamptz not null default clock_timestamp(),
  actor        text not null,
  accion       text not null,
  objeto       text not null,     -- referencia interna
  primary key (ocurrido_en, auditoria_id)
) partition by range (ocurrido_en);
create table operacion.acceso_auditoria_resto partition of operacion.acceso_auditoria default;
-- Sin partición, toda inserción en una tabla particionada falla. Las particiones mensuales las
-- crea la tarea 14; las de omisión evitan que la migración inicial quede inservible.
```

**Búsqueda de texto.** La búsqueda nativa de PostgreSQL con la configuración `es_sin_tildes` alcanza para este tamaño, filtrando primero por los procesos del usuario. Un buscador aparte solo se justifica si el piloto muestra que la relevancia o la latencia no cumplen. Como la anotación queda vacía por omisión, la búsqueda opera sobre el tipo de actuación hasta que la finalidad cubra más.

### 5.2 Crudos con huella

- **Reserva antes de publicar.** El adaptador conserva partes y anotaciones públicas, conforme a la decisión del operador. Los campos reservados por la fuente no se publican. Los aportes privados y contactos requieren cifrado y aislamiento por propietario.
- **Dónde.** Comprimido con zstd en almacenamiento de objetos, con ruta direccionada por contenido: `{fuente}/{hex[0:2]}/{hex[2:4]}/{hex}.zst`. En PostgreSQL quedan los metadatos y la referencia desde `observacion` y `actuacion`. La misma respuesta repetida durante semanas existe una sola vez.
- **Retención propuesta.** Se conserva siempre el último crudo de una **reconciliación completa** de cada registro (no basta el último crudo, que puede traer solo una página reciente). Los que produjeron un cambio se conservan un año hábil (240 días hábiles, la misma retención de `observacion`). Después queda la huella y la fila de `indice.crudo` con `cuerpo_borrado_en`, de modo que ninguna referencia apunta a un objeto inexistente sin decirlo. La reconstrucción se promete solo dentro de esta ventana y se prueba después de ejecutar la purga.
- **Divergencia que decide el operador.** `docs/arquitectura.md` 2.4 dice que la respuesta cruda no se guarda por omisión. Este diseño propone guardarla minimizada porque es lo que permite rehacer el índice sin volver a consultar las fuentes. El cálculo de capacidad no dice si los crudos entran en los 251,7 a 810,8 GB; hay que agregarlos al script.

### 5.3 ¿Motor analítico aparte?

No en el piloto ni en la fase regional.

- **Por ahora.** Los agregados (conteos por despacho, mes y tipo de actuación; salud de las fuentes) son tablas pequeñas en el esquema `agregados`, calculadas sobre la réplica. Es lo único publicable, porque no trae datos personales, y lleva un umbral mínimo por celda.
- **En la fase nacional.** Solo si esas consultas compiten con la operación: exportar las particiones cerradas a Parquet y consultarlas con DuckDB, sin montar un clúster.
- **Cobertura.** En `agregados` también se carga la estadística oficial por despacho (SIERJU) para medir qué parte del inventario cubre Atalaya.

---

## 6. Observabilidad del estado de fuentes

```mermaid
stateDiagram-v2
    [*] --> pausada
    pausada --> operativa: aval vigente y reanudación gradual
    operativa --> degradada: sube el error o la latencia
    degradada --> operativa: se recupera
    degradada --> pausada: 429, 403 o captcha
    operativa --> formato_cambiado: fallan los radicados de control o hay deriva
    operativa --> pausada: cambia robots.txt o los términos de uso
    formato_cambiado --> operativa: analizador corregido y crudos reprocesados
```

| Señal | Qué responde |
|---|---|
| Cupo usado frente al presupuesto, por fuente y clase | Si se está dentro de la cortesía |
| Deuda de frescura: activos sin revisión exitosa en el día hábil e inactivos sin revisión en la semana | Si se cumple la regla del cálculo |
| Distribución de resultados por fuente (`CON_NOVEDADES`, `SIN_NOVEDADES`, `NO_SE_PUDO_CONSULTAR` y su detalle) | Si la fuente está sana o está frenando |
| **Detector de deriva estructural**: HTTP 200 con cero registros en despachos o radicados que suelen tenerlos | Si cambió el formato sin que fallara la petición. La observación queda como `deriva_sospechada`, nunca como “sin novedades” |
| Radicados de control (del propio portafolio, con permiso) | Si el analizador sigue leyendo bien |
| Cambios detectados por día | Una caída a cero delata una falla silenciosa |
| Huella de robots.txt y de los términos de uso | Si cambiaron las reglas |
| Concordancia entre fuentes (publicación sin actuación; Croma frente al índice) | Calidad y rezago |
| Profundidad de colas y tareas descartadas | Si el planificador da abasto |

**Regla de cara al usuario.** Cada proceso muestra, por fuente, cuándo se verificó por última vez, con su enlace. Si la última revisión falló, dice “no se pudo consultar” y por qué. El estado de las fuentes es público.

---

## 7. Seguridad y datos personales

El análisis jurídico lo valida un abogado; lo que sigue son decisiones de diseño.

- **Finalidad primero.** La Rama Judicial exige principio de finalidad para interoperar. Se indexan solo los procesos y campos que la finalidad cubra.
- **Exclusión por defecto y reserva.** La especialidad del radicado y la clase de proceso alimentan una lista de exclusión: las materias con posible reserva (familia, menores, penal) no entran hasta que jurídica las revise contra el Índice de Información Clasificada y Reservada. Si el convenio permite incluirlas, `es_reservado` las marca: solo se guarda que hubo un movimiento y su fecha, y la anotación queda vacía. **Marcar no basta** (revisión adversarial): conocer o registrar un radicado no prueba derecho de acceso. Ningún metadato de un proceso reservado se sirve sin una autorización por usuario o inquilino y proceso, con denegación por defecto (política de filas sobre `registro_fuente` y `actuacion`, o vista que la aplique), probada entre inquilinos. Hasta que ese control exista y esté probado, los procesos reservados no entran al índice compartido.
- **Sin datos de partes.** No se guardan nombres ni documentos de las partes, tampoco en registros técnicos, cachés ni telemetría. No hay búsqueda por persona ni por cédula; la de Croma (`cases-by-document`) queda deshabilitada.
- **Separación y acceso.** Esquemas separados para índice, operación, aportes privados y agregados. Un rol por función: la ingesta escribe crudos, el normalizador escribe el índice y la consulta solo lee. Seguridad por filas en `privado`, atada al inquilino: lo que llega por correo o SGDE nunca se muestra a otro usuario que siga el mismo radicado. Auditoría de solo inserción sobre quién consultó qué.
- **Cifrado y secretos.** Cifrado en tránsito y en reposo, respaldos cifrados con prueba de restauración, y certificados de X-Road en una bóveda de secretos.
- **Red.** Salida restringida a los dominios de las fuentes, desde la IP declarada.
- **Correo.** Se valida SPF, DKIM y DMARC; el remitente se coteja con los canales oficiales que publica cada despacho; el contenido solo dispara una verificación; los adjuntos no se abren ni se guardan.
- **Derechos de los titulares (Ley 1581 de 2012).** Canal de consultas y reclamos con procedimiento completo:
  - **Supresión o restricción.** Retira el proceso del índice, de las particiones, de la réplica, de los agregados derivados y de los crudos (objetos borrados y `cuerpo_borrado_en` marcado), y lo inscribe en una lista de supresión que bloquea la reingesta. Los respaldos no se editan: la lista se reaplica de forma automática después de cualquier restauración, antes de abrir el servicio.
  - **Rectificación.** Se distingue el error de la fuente (se remite a la fuente y se marca el dato como controvertido) del error propio de Atalaya, del normalizador o de la resolución de identidad (se corrige aquí, se registra en `identidad_evento` y se reprocesa).
  - **Retiro por reserva.** Distinto de una corrección editorial: se aplica la regla de reserva de este apartado, no solo `retirada_en`.
- **Ambientes.** Desarrollo y pruebas solo con radicados sintéticos: ningún radicado de 23 dígitos es seguro como “ficticio” (matriz, paso 0).
- **Exposición.** Páginas no indexables por buscadores web y sin exportación masiva.

---

## 8. Fases y criterios de paso

```mermaid
flowchart LR
    p0["Preparación<br/>sin datos reales"] --> g0{{"Aval escrito por fuente,<br/>norma cotejada,<br/>capacidad recalculada"}}
    g0 --> p1["Piloto<br/>hasta 5.000 radicados registrados"]
    p1 --> g1{{"Supuestos medidos,<br/>cero bloqueos,<br/>convenio radicado"}}
    g1 --> p2["Regional<br/>primer servicio por canal oficial"]
    p2 --> g2{{"Contrato de datos probado y conciliado,<br/>lote inicial probado"}}
    g2 --> p3["Nacional<br/>canal oficial como vía principal"]
```

| Fase | Alcance | Fuentes y ritmo |
|---|---|---|
| Preparación | Sin datos reales | Ninguna; solo fixtures sintéticos |
| Piloto | Hasta 5.000 radicados registrados (2.666 a 5.104 pet/día en la CPNU) | A demanda a 0,2 pet/s en la madrugada; barrido solo de despachos con radicados registrados; correo y SGDE pasivos; Croma con 150 consultas al mes |
| Regional | Un distrito o una jurisdicción | Lo que quepa hasta 2 pet/s con autorización; barrido de los despachos de la región; primer servicio por canal oficial |
| Nacional | Lo que cubra la finalidad del convenio | Canal oficial como vía principal; barrido nacional de Publicaciones (18.702 a 81.042 pet/día, solo con ritmo pactado que lo cubra) como señal redundante; consulta directa solo de respaldo |

**Preparación → piloto.**

- Aval escrito por cada fuente que vaya a recibir tráfico; las demás quedan en ritmo cero.
- Acuerdos 201 de 1997 y 1412 de 2002 leídos y anchos de campo cotejados; `arquitectura.md:135` corregida.
- Script de capacidad corrido de nuevo con dos universos, con fuente y fecha de cada cifra nueva.
- Finalidad redactada y revisada por jurídica, y autorización registrada por fuente que distinga acceso, tratamiento y comunicación a terceros (`operacion.autorizacion`).
- Evaluación de impacto en datos personales hecha antes de la primera ingesta real, no solo antes de la fase nacional.
- Esquema migrado y pruebas de inyección de fallos en verde: ningún fallo produce `SIN_NOVEDADES`.

**Piloto → regional.**

- Supuestos [S] medidos y el informe de capacidad regenerado con ellos: actuaciones por proceso, porcentaje de activos, actuaciones nuevas por mes, bytes por fila y tamaño de página.
- Ningún bloqueo, captcha ni queja de una fuente, y presupuesto nunca excedido, de forma sostenida durante el piloto.
- Activos revisados cada día hábil e inactivos cada semana, sin deuda de frescura sin explicar.
- Auditoría manual de identidad sobre una muestra, sin uniones falsas.
- Índice reconstruido desde los crudos conservados, después de ejecutar la purga, con el mismo resultado dentro de la ventana de retención.
- Horas de revisión humana medidas (candidatos de cotejo y conflictos de identidad) y compatibles con el equipo.
- Proporción de cambios anunciados por el barrido, medida.
- Peticiones por radicado y por día, medidas.
- Convenio radicado formalmente ante la Rama Judicial.

**Regional → nacional.**

- Contrato de datos del canal oficial probado (identificadores, cobertura, paginación, reanudación, correcciones y retiros) y novedades conciliadas contra la consulta directa en el conjunto común, sin diferencias sin explicar. El transporte (X-Road, réplica o archivo) es el que ofrezca la entidad.
- Carga inicial por lote probada.
- Capacidad recalculada dentro de lo aprovisionado.
- Restauración de respaldos probada.
- Evaluación de impacto en datos personales aprobada.

---

## 9. Solicitudes formales por entidad

La vía (derecho de petición, solicitud de convenio) la define el equipo jurídico. Conviene declarar en cada solicitud el reconocimiento ya hecho y los compromisos de la sección final.

| Entidad | Qué pedir | Para qué |
|---|---|---|
| Consejo Superior de la Judicatura y UTDI | Convenio interadministrativo con acuerdo de confidencialidad, acuerdos de nivel de servicio, diccionario de datos y anexo técnico de X-Road, con la finalidad declarada | Es el camino documentado para interoperar |
| | Tres servicios: consulta por radicado, novedades por despacho y fecha, y lote inicial delimitado por la finalidad | Reemplaza la línea base y el mantenimiento por consulta |
| | Autorización escrita para la consulta automatizada de la CPNU (puerto 448), de Publicaciones Procesales y de las publicaciones del SIUGJ, con ritmo, ventana, IP e identificación del cliente | Ninguna fuente publica un límite |
| | Texto íntegro de los Acuerdos 201 de 1997 y 1412 de 2002; aclaración de por qué un radicado devuelve varios registros y si `idProceso` e `idConexion` son estables | Cierra los pendientes de identidad |
| | Catálogo de despachos con código de 12 dígitos e historial de creaciones, supresiones y transformaciones | Base de `indice.despacho` |
| | Canal sin captcha para consultar en el SIUGJ los procesos de la finalidad, y calendario de migración por despacho | Saber qué fuente manda en cada despacho |
| | Para el SGDE: vigencia por defecto del compartido externo, posibilidad de registrar un buzón institucional como destinatario y copia de los manuales | Flujo pasivo del SGDE |
| | Lista de especialidades y clases con reserva (Índice de Información Clasificada y Reservada) y de remitentes oficiales de notificación | Exclusiones y validación del correo |
| | Cifra oficial del inventario activo por despacho y jurisdicción | Recalcular capacidad con el universo activo |
| Consejo de Estado (SAMAI) | Autorización para `Jprocesos.ashx` o servicio documentado; acceso estructurado a actuaciones, dado que robots.txt veda las páginas de detalle | Sin ella, cero consultas automatizadas |
| | Estabilidad del identificador que devuelve la búsqueda, su relación con el radicado y qué cuenta la cifra de 4,9 millones | Identidad y dimensionamiento |
| Unidad de Desarrollo y Análisis Estadístico (SIERJU) | Ingresos, egresos e inventario por despacho en formato descargable | Medir cobertura y recalcular capacidad |
| Ministerio de Justicia y del Derecho | Indicadores del SEJ en formato procesable y acompañamiento como contraparte, dado su piloto de convenio con la Rama Judicial | Dimensionar y facilitar el convenio |
| MinTIC y Agencia Nacional Digital | Vinculación a X-Road, requisitos del servidor de seguridad y concepto sobre si el Decreto 620 de 2020 obliga a la Rama Judicial | Hoy es un supuesto |
| Operador de Croma | Condiciones por escrito (almacenar, mostrar, borrar), origen de los datos y cupo mayor al gratuito | Con 150 consultas al mes solo alcanza para muestreo |
| Quien otorgó el aval del gobierno | El aval por escrito, con alcance y finalidad | Hoy no está verificado y condiciona todo lo anterior |

**Compromisos que Atalaya puede ofrecer.** Consulta solo por radicado de procesos registrados; User-Agent identificado, IP fija y frecuencia pactada; ningún nombre de parte persistido, tampoco en registros técnicos; suspensión inmediata ante cualquier aviso o bloqueo; un responsable de contacto.

---

## 10. Cómo se decidió

**Dos diseños independientes.** Se pidió la misma arquitectura a dos modelos de lenguaje de fabricantes distintos, cada uno con el material de capacidad y la tabla de evidencia oficial, sin ver el trabajo del otro. Los dos se identifican aquí como primer y segundo texto.

**Juez a ciegas de un tercer fabricante.** Un modelo de lenguaje de un tercer fabricante recibió el contexto, el material y las dos propuestas sin nombre de proveedor ni rutas locales. Juzgó dos veces, con el orden invertido, sobre seis criterios de 1 a 5: exactitud, legalidad y cortesía, escalabilidad, identidad, simplicidad y fases.

| Pasada | Primer texto | Segundo texto | Ganadora |
|---|---|---|---|
| Directa (primer texto en posición A) | 30 | 27 | Primer texto |
| Invertida (segundo texto en posición A) | 27 | 28 | Segundo texto |
| **Total** | **57** | **55** | Primer texto, por margen estrecho |

**Confianza baja en el juez por sí solo.** En las dos pasadas ganó la propuesta que iba en la posición A: es sesgo de posición. Además, en la pasada invertida el juez dio la victoria al segundo texto, pero propuso injertar ideas del primero (colas en PostgreSQL con `skip locked`, eventos de identidad reversibles).

**Lo que inclinó la balanza fuera del juez.** El segundo texto traía cifras sin fuente (latencias, porcentajes de precisión y frescura, ritmos y tamaños de fase, fechas de un cronograma ya vencidas), atribuía mal la fecha de una cifra oficial de despachos y daba por verificados hechos que no lo están (el identificador de SAMAI). Eso choca con la regla de no publicar ninguna cifra sin fuente. El juez no tenía esas notas de verificación.

**Resultado.** Se partió del primer texto y se le injertaron del segundo: los dos universos desde el principio; la fórmula de huella de la actuación con `ON CONFLICT DO NOTHING`; el detector de deriva estructural; los estados de consulta con nombre propio y restricciones en el esquema; el User-Agent institucional con IP fija y la relectura periódica de robots.txt; el SGDE como entrada pasiva con seguridad por filas; la bandera `es_reservado`; y la ruta de crudos direccionada por contenido con zstd. El particionado por hash del radicado queda como opción a evaluar con datos del piloto. Se descartaron las cifras sin fuente, el cronograma y un almacén en memoria para el presupuesto, que sobra con un techo de 2 pet/s. También se corrigió una omisión del primer texto, que no contaba el SGDE y trataba a Croma como una de las seis fuentes.

---

## 11. Revisión adversarial

Revisión del 12-dic-2026 por un modelo de lenguaje de otro fabricante, en modo de solo lectura, sobre este documento, `capacidad-indexacion.md`, `scripts/capacidad_indexacion.py` y `fuentes/matriz.md`. Cada hallazgo se contrastó contra el repositorio antes de aplicarlo. El revisor recalculó el informe y confirmó que las tablas coinciden con el script: los errores estaban en el modelo, no en la transcripción. Las cifras ilustrativas del revisor (por ejemplo, 886.364 peticiones de reconciliación o 16,7 horas-persona de revisión) no se adoptaron como datos: el script las reemplaza por parámetros [S] declarados.

**Aceptado y aplicado**

| # | Severidad | Hallazgo | Verificación | Corrección |
|---|---|---|---|---|
| 1 | Grave | El barrido de Publicaciones omitía el paso de detalle | `fuentes/publicaciones-procesales.md:9` documenta listado → detalle → PDF, y un estado con 12 adjuntos | Script con detalle y documentos por publicación: 18.702 a 81.042 pet/día, hasta 2,81 pet/s; el alto ya no cabe en 2 pet/s (secciones 0, 3, 4.1 y 8) |
| 2 | Grave | El mantenimiento CPNU no cobraba la reconciliación completa que exige la detección por fecha | Sección 4.6 y matriz paso 1 la exigen | Reconciliación cada 20 días hábiles [S] en el script, con desglose; mantenimiento de 2.132.720 a 5.103.767 pet/día (74,1 a 177,2 pet/s) |
| 3 | Medio | El 1,3 de registros se aplicaba al almacenamiento y no a las peticiones | Script: `filas_por_tabla` lo usaba; `peticiones_cpnu_*` no | Historial paginado por registro CPNU; línea base alta de 5 millones: 24.500.000 peticiones |
| 4 | Grave | La huella con fecha y texto convertía una corrección en actuación nueva | Sección 4.5 y PK de `indice.actuacion` | Identidad separada de versión, `identidad_debil`, tabla `indice.actuacion_version` |
| 5 | Grave | Cotejo corto con coincidencia única daba identidad; un solo tramo de despacho por litigio | Sección 2.3 y exclusión de `proceso_despacho` | Candidato hasta evidencia independiente; tramos por radicación y fuente en `radicacion_despacho` |
| 6 | Grave | `es_reservado` marcaba pero no restringía la consulta | Solo `privado.aporte` tenía seguridad por filas | Denegación por defecto con autorización por proceso; reservados fuera del índice compartido hasta tenerla (tarea 16) |
| 7 | Grave | La compuerta solo exigía una referencia no nula al aval | `check` sobre `aval_referencia` | Tabla `operacion.autorizacion` con acceso, tratamiento, comunicación, campos, vigencia y revocación; evaluación de impacto antes de la primera ingesta real |
| 8 | Grave | Supresión y rectificación incompletas (objetos, réplica, respaldos, errores propios) | Sección 7 | Procedimiento con lista de supresión reaplicada tras restaurar y distinción de errores (tarea 17) |
| 9 | Grave | La reconstrucción completa contradecía la retención de crudos | Secciones 4.5 y 5.2 | Se conserva el último crudo de una reconciliación completa; reconstrucción prometida solo dentro de la ventana, probada después de la purga |
| 10 | Medio | Techo de ritmo presentado como capacidad | Script `dias()` | Tabla de capacidad efectiva con tiempo de servicio [S] y texto en 4.1 |
| 11 | Medio | Cola sin recuperación tras caída; unicidad bloqueaba señales; inanición | `operacion.tarea` | Arriendo `tomada_hasta`, unicidad solo sobre tareas vivas, generaciones, cupo mínimo y envejecimiento |
| 12 | Medio | “Cabe en PostgreSQL” no probaba operabilidad para tres personas | El cálculo omitía GIN, crudos, cola y auditoría | El rango se declara piso; piloto sin réplica y con crudos en directorio con respaldo; horas de revisión humana como criterio de paso |
| 13 | Medio | X-Road como requisito sin servicio de datos confirmado | Sección 8 | La compuerta es un contrato de datos probado; el transporte es el que ofrezca la entidad |
| 14 | Menor | 1,5 / 22 no es probabilidad y 22 × 12 = 264 ≠ 240 | Script | Mes de 20 días derivado del año y probabilidad de Poisson: 7,23 % |

**Hallazgo propio durante la verificación.** `indice.observacion`, `indice.identidad_evento` y `operacion.acceso_auditoria` estaban particionadas sin ninguna partición, así que toda inserción habría fallado tras la migración. Se agregaron particiones por omisión.

**Rechazado.** Ningún hallazgo se rechazó en su fondo. Se rechazó adoptar como datos las cifras ilustrativas del revisor, que dependen de supuestos que él mismo declara no medidos.

**Pendiente.** Los supuestos nuevos (frecuencia de reconciliación, documentos por publicación, tiempo de servicio, multiplicidad por fuente) son [S] y se miden en el piloto (backlog, tarea 2). Esta revisión es de una sola familia externa; el análisis jurídico de los puntos 6 a 8 lo valida un abogado.


## Planificación y fallos · adenda del 12 de diciembre de 2026

Una fuente que falla en la corrida de las 06:00 tiene hasta cinco reintentos
adicionales durante la mañana, en America/Bogota, antes de las 12:00. La función
pura `atalaya.planificacion.calendario_reintentos` devuelve el calendario; no hace
peticiones ni inicia un servicio de planificación. El ejecutor debe detener la
secuencia después de una respuesta satisfactoria.

El intervalo crece exponencialmente: 20 × 1,5^n minutos, con fluctuación de ±10 %
y tope absoluto de 140 minutos incluso después de la fluctuación. Se persiste la
semilla por fuente y corrida: recalcular tras una caída produce las mismas horas.
El cierre de ventana descarta los intentos que quedarían fuera de la mañana.
El parámetro `presupuesto` representa las solicitudes aún disponibles después de
reservar la consulta ordinaria. Nunca se suman cupos: los reintentos consumen el
mismo presupuesto de cortesía por fuente, respetando concurrencia uno, separación
entre solicitudes y pausas indicadas por la fuente. Un 429 o Retry-After debe
posponer el envío; si la espera supera la ventana, se omite ese intento. Cada
página del conector consume su propia reserva, no un único cupo por proceso.

La bandeja y Fuentes muestran un historial ficticio coherente al corte de las
06:40: fallo inicial 06:00, reintento 1 fallido 06:20, siguiente 06:50 (intento 2
de 5). Es una ilustración redondeada del calendario, no evidencia de una corrida
real. La integración del ejecutor persistente queda fuera de esta función pura.


## Adenda de implementación v2 · 12 de diciembre de 2026

Esta adenda reemplaza las instrucciones de identidad, inserción y operación del
borrador SQL anterior. El borrador no es una migración ejecutada en PostgreSQL.

### Identidad y huellas

Cada actuación tiene un identificador interno inmutable. La tabla no particionada
`actuacion_identidad` conserva ese identificador; `actuacion_alias` tiene una
restricción única sobre `(registro_fuente_id, id_actuacion_fuente)` y referencia
la identidad. Cambiar un alias no cambia la identidad ni elimina las versiones.
Fecha, texto y posición nunca integran una identidad fuerte. La identidad débil
usa fecha, tipo y ordinal, y exige conciliación antes de anunciar una actuación
nueva. No se acepta que la unicidad global dependa solo del normalizador.

La huella de versión usa JSON canónico con claves ordenadas, UTF-8, NFC,
`version_normalizador`, tipo, fecha, anotación, fechas de término y enlace.
Se unifican saltos de línea, se colapsan espacios y se eliminan controles y
caracteres de ancho cero. No se quitan tildes ni se modifica el original guardado.
Una nueva versión del normalizador exige reprocesamiento identificado, no una
alerta por supuesto cambio de la fuente. Identidad y versión son huellas distintas.

La ingesta bloquea la identidad, inserta la versión anterior y actualiza la actual
en una transacción. El antiguo `ON CONFLICT DO NOTHING` no es suficiente: oculta
correcciones. El contenido histórico puede particionarse; la identidad permanece
fuera de las particiones. La observación guarda última consulta exitosa y último
intento por proceso/fuente. Una página incompleta es `parcial`.

### Correcciones SQL de operación

1. Crear particiones explícitas antes de ingerir: años históricos requeridos y
   mes vigente más meses futuros en observaciones, identidad y auditoría. Las
   particiones por omisión son cuarentena con alarma de conteo no nulo, nunca
   almacenamiento ordinario. Antes de adjuntar un rango ocupado, desacoplar la
   partición por omisión, mover filas en transacción y volver a adjuntarla. La
   retención elimina solo particiones explícitas cuyo rango expiró.
2. La aplicación no usa el dueño de tablas ni un rol `BYPASSRLS`. El inquilino se
   establece por transacción con `set_config(..., true)`. La política revisada
   incluye `FORCE ROW LEVEL SECURITY`, `USING` y `WITH CHECK`, y deniega cuando
   falta el identificador. La aplicación no acepta ese identificador del cliente.
3. Auditoría usa identidad propia y `clock_timestamp()`; dos accesos en la misma
   transacción no colisionan. Se revocan `UPDATE`, `DELETE` y `TRUNCATE` a todos
   los roles de aplicación sobre auditoría e identidad_evento; solo ingesta
   dispone de `INSERT` y la consulta autorizada de `SELECT`.
4. `despacho_codigo_fuente` excluye vigencias solapadas por fuente/código.
   `radicacion_despacho` requiere clave interna propia y referencia al crudo
   permanente, además de fuente con llave foránea; `observacion_ref` se retira.
   Crear la tabla de crudos antes de declarar esa llave foránea. La retención
   borra el cuerpo del crudo y registra cuándo, pero conserva su fila.
5. `observacion` admite registro o despacho, exactamente uno, con llaves foráneas
   y control `solicitada_en <= observada_en`. Crear índice parcial por despacho
   y fecha. Agregar índices en despacho_codigo_fuente.despacho_id,
   radicacion_despacho.despacho_id, proceso_vinculo.proceso_b y aporte.radicado.
6. Exigir `proceso_a < proceso_b`; `identidad_debil` debe corresponder a ausencia
   de alias estable. Despacho de origen ausente pasa a cuarentena, no a proceso.
7. Instalar extensiones en esquema dedicado no escribible por usuarios,
   calificar funciones y clases de operadores; fijar `search_path` sin esquemas
   escribibles para funciones privilegiadas. Verificar compatibilidad con la
   versión PostgreSQL objetivo antes de ejecutar el borrador.
8. Insertar siempre por la tabla padre particionada; verificar generación de
   identidades y `ATTACH PARTITION` en PostgreSQL 16. El índice BRIN redundante
   de observación se elimina; la tabla de almacenamiento usa el árbol B de la
   clave primaria. La unicidad de tarea es parcial sobre tareas vivas.
9. Un disparador valida que el ritmo de una fuente no supere su autorización
   vigente y no revocada. El trabajador vuelve a validarlo antes de cada petición.

Reclamo atómico y recuperación de tareas:

```sql
alter table operacion.tarea
  add check (estado <> 'en_curso' or tomada_hasta is not null);
create index on operacion.tarea (tomada_hasta) where estado = 'en_curso';
with candidata as (
  select tarea_id from operacion.tarea
  where fuente = $1 and estado = 'pendiente' and ejecutar_desde <= now()
  order by clase, prioridad desc, ejecutar_desde
  limit 1 for update skip locked
)
update operacion.tarea t
set estado = 'en_curso', tomada_en = now(), tomada_hasta = now() + $2::interval
from candidata c where t.tarea_id = c.tarea_id returning t.*;

update operacion.tarea
set estado = 'pendiente', tomada_en = null, tomada_hasta = null, intentos = intentos + 1
where estado = 'en_curso' and tomada_hasta < now();
```

No se reembolsa automáticamente una reserva de crédito después de una respuesta
perdida: primero se concilia el identificador idempotente de trabajo. Un arriendo
vencido permite reanudar almacenamiento, pero no autoriza gastar otra vez el mismo
crédito sin conocer el resultado anterior.

## Alcance de operación de la versión local

La implementación local de cupo, cola y sellos usa SQLite en disco persistente.
No ejecuta todavía el esquema distribuido de este diseño ni reserva por separado
cada página en el contador local: ese contador mide procesos consultados. El
costo efectivo de páginas y reintentos debe limitarse en la cuenta del
intermediario. No confundir el diseño de reservas por petición de esta sección
con una garantía de créditos monetarios ya aplicada por el prototipo.
