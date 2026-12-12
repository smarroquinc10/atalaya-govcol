# Atalaya: arquitectura, alimentación de datos y diseño de confianza

## Piloto en Supabase

Decisión del operador, 12 de diciembre de 2026: proyecto `atalaya-govcol-piloto`, referencia `egtlpmamunroiclzwcrf`, región `sa-east-1` (São Paulo), plan gratuito. No se ha establecido conexión ni aplicado SQL durante este trabajo. El proyecto no debe recibir datos reales antes del convenio con el responsable del tratamiento.

`web/lib/cuentas.ts` define una interfaz de repositorio y adaptadores local y Supabase. El segundo se selecciona cuando existen `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Solicita acceso por enlace a cuentas previamente autorizadas. El cliente no lleva claves privilegiadas. Referencia técnica: [acceso sin contraseña de Supabase](https://supabase.com/docs/guides/auth/auth-email-passwordless).

El SQL equivalente al modelo y las políticas propuestas están en `supabase/migrations/`; la semilla ficticia está en `supabase/seed.sql`. La seguridad por fila comprueba usuario, organización, vigencia, revocación, asignación y reserva interna. Por defecto no hay acceso anónimo. Los usuarios del navegador no pueden elegirse un rol ni reactivar membresías. Las escrituras de revisión quedan denegadas hasta disponer de una operación transaccional que registre también la bitácora.

**Estado de integración:** la web de demostración sigue utilizando almacenamiento local. El adaptador remoto todavía no sustituye todos los flujos de cartera, términos y revisión. La sincronización entre navegadores no está terminada ni validada. Faltan las operaciones transaccionales de organización, los estados de revisión y sus políticas de escritura, la autenticación completa, pruebas de RLS en PostgreSQL y el despliegue autorizado. No debe presentarse como piloto operativo.

La migración Alembic `0002` agrega usuarios, organizaciones, membresías, casos multiradicado, carteras, revisiones y bitácora; conserva intacta la `0001`. Se verificó sobre SQLite temporal. La semilla se ejecuta mediante `scripts/sembrar_demo.py --sqlite RUTA` sobre una base ya migrada; `--web` genera el JSON utilizado por las cuentas de ejemplo del navegador. No hay conexión implícita a un servidor.

Versión del 12 de diciembre de 2026. Documento de trabajo para la demostración de hoy y para un eventual piloto.

**Convención de marcas.** **[H]** hecho verificado en el contexto del reto, en la documentación del repositorio o en una consulta hecha por el equipo. **[S]** supuesto pendiente de verificar. **[D]** decisión del equipo. Toda cifra de terceros que no se haya comprobado queda como [S].

**Regla de datos.** Ningún dato real de procesos, partes, cédulas, correos ni enlaces entra a este repositorio. Los ejemplos, capturas y videos usan expedientes ficticios y coherentes.

---

## 0. En corto

1. **[D] Pila:** Next.js en Vercel, Postgres con seguridad por fila en Supabase, datos de la Rama Judicial vía la API de Croma y correo con Resend. Railway queda en reserva y no entra hoy.
2. **[H] El cupo condiciona el diseño.** 1.500 créditos al mes a 10 por consulta en vivo son 150 consultas. Eso alcanza para vigilar a diario unos cinco procesos, no los cincuenta de la abogada entrevistada. Lo decimos en la presentación tal cual.
3. **[D] La demostración usa datos sintéticos** y, como máximo, una consulta en vivo rotulada como tal.
4. **[D] Tres estados que nunca se mezclan:** “no detectamos cambios”, “no pudimos consultar” y “fuera de cobertura”.
5. **[D] De cara al usuario la marca es “Atalaya, herramienta independiente”.** “GovCol” se conserva solo como nombre del repositorio del reto.

---

## 1. Arquitectura e infraestructura

### 1.1 Piezas

| Pieza | Papel | Justificación |
|---|---|---|
| Vercel | Interfaz y rutas de servidor (Next.js, pnpm) | [H] Las plantillas de Croma para el reto usan Next.js y pnpm. Es el camino con menos fricción. |
| Supabase | Postgres, autenticación, RLS, reloj de tareas y cola | [D] Una sola pieza cubre cuatro necesidades. La RLS es necesaria, pero no basta por sí sola (ver 3.2). |
| Croma | Intermediario de datos de la Rama Judicial (`cases-by-radicado`, `cases-by-entity`, `cases-by-document`, `emails-by-court`) | [H] Proveedor del reto. Es el costo variable y la dependencia externa más fuerte. |
| Resend | Envío del informe diario; recepción de correos reenviados en el piloto | [S] La recepción está documentada por el proveedor; falta verificar configuración, condiciones y retención. |
| Railway | Trabajador persistente, solo si el piloto lo exige | [D] Cada pieza adicional es otro encargado de datos, otro secreto y otro punto de falla. |

[D] MotherDuck y ClickHouse quedan fuera del camino crítico. Si se usan, será para analítica agregada sin datos personales.

### 1.2 Dos escenarios

| Aspecto | Demostración de hoy | Piloto |
|---|---|---|
| Alojamiento | Vercel. [S] El plan Hobby se limita contractualmente a uso personal o no comercial; antes de presentar hay que confirmar que la demostración cabe ahí. | Vercel con plan pago. |
| Dominio | Subdominio `*.vercel.app`. No se compra nada hoy. | Dominio propio (ver sección 7). Nunca `.gov.co` ni nada que contenga “ramajudicial”. Subdominios separados para envío y recepción de correo. |
| Base de datos | Supabase gratuito, RLS activa desde el primer commit, proyecto aislado solo para la demostración. | Supabase pago. [H] El plan gratuito pausa proyectos inactivos. Pagar no garantiza continuidad: hay que definir y ensayar la recuperación. |
| Tareas programadas | Una corrida diaria y un botón “Consultar ahora” para la tarima. [H] En el plan gratuito de Vercel el cron es diario y de precisión horaria limitada. | `pg_cron` crea trabajo durable en una cola; consumidores en lotes cortos con recuperación de tareas tomadas. Solo días hábiles, en la madrugada. |
| Colas | Sin cola: tabla `consultas` con estado `pendiente`, procesada en serie. | Cola en Postgres (pgmq) con reintentos, espera creciente y bandeja de fallidos. |
| Correo | Envío del informe solo al buzón de la cuenta. [H] Sin dominio verificado, Resend solo entrega al titular de la cuenta. Correo entrante simulado. | Dominio verificado con SPF, DKIM y DMARC; webhooks de entrega y rebote. |
| Observabilidad | Registros de Vercel, tabla `consultas` como fuente de verdad, contador de créditos. | Supervisión externa de corridas y entregas, alerta si la corrida diaria no terminó, registros sin nombres de partes. |
| Costo | Recursos gratuitos o concedidos por el reto, con sus condiciones anotadas. No se dice “todo gratis”. | Costo completo por proceso vigilado (ver 1.4). |

### 1.3 Cupo de créditos

[H] 1.500 créditos al mes ÷ 10 por consulta en vivo = 150 consultas.

| Escenario | Consultas al mes | Créditos | ¿Cabe? |
|---|---|---|---|
| 5 procesos, cada día hábil (≈22 días) | 110 | 1.100 | Sí, con reserva de 400 |
| 6 procesos, cada día hábil | 132 | 1.320 | Sí; con su carga inicial (60) quedan 120 créditos, doce consultas de reserva |
| 5 procesos, cada día calendario (30 días) | 150 | 1.500 | Sin reserva alguna |
| 50 procesos, tres veces al mes | 150 | 1.500 | Solo sin reserva y sin carga inicial |
| 50 procesos, cada día hábil | ≈1.100 | ≈11.000 | No |

La carga inicial también gasta: cincuenta radicados son 500 créditos, un tercio del mes.

[D] Reglas del planificador:

1. **Libro de créditos** en base de datos. Cada consulta reserva su crédito en una transacción antes de salir; hay reserva fija para tarima, cargas iniciales y reintentos.
2. **Cuotas en tres niveles:** por usuario, por organización y global, con un interruptor que corta toda llamada externa.
3. **Solo días hábiles.** [S] Algunos despachos operan en vacancia judicial.
4. **Deduplicación** de la consulta de un radicado seguido por varios usuarios. La deduplicación nunca amplía permisos (ver 3.2).
5. **Frecuencia explícita por proceso**, visible para el usuario (“próxima revisión: …”). Se admiten nuevas cargas solo si hay capacidad.
6. **Cupo agotado = “No consultado hoy”.** Jamás “sin novedades”.

**Verificaciones pendientes con Croma [S]:** la documentación de créditos indica que los fallos y los aciertos de caché no consumen créditos, y la página de lotes trae un ejemplo incompatible con esa tarifa. Hay que confirmar por escrito el costo de `batch`, de las búsquedas por entidad y documento, el significado de “fallo”, el comportamiento de la caché y los límites de uso. La tabla de arriba es el peor caso.

### 1.4 Costo completo (piloto)

[D] El presupuesto del piloto suma fuentes, infraestructura, correo, observabilidad, operación, cumplimiento y contingencias. Se mide el costo por proceso único y la frecuencia que realmente se cumplió. Asesoría jurídica de protección de datos y atención de titulares entran como costo, no como favor.

### 1.5 Diagrama

```mermaid
flowchart TD
    subgraph U["Abogado (celular primero)"]
        A1["Web Atalaya<br/>/bandeja /proceso /agenda /fuentes /registrar"]
        A2["Buzón: informe diario"]
        A3["Reenvío de correos del despacho<br/>(piloto)"]
    end

    subgraph V["Vercel"]
        B1["Interfaz y rutas de servidor<br/>Next.js, identidad del usuario"]
        B2["Ruta interna protegida<br/>/api/tareas/revisar"]
        B3["Webhook de correo entrante<br/>firma verificada, idempotente"]
    end

    subgraph S["Supabase"]
        C1[("Postgres con RLS<br/>datos públicos y aportes privados separados")]
        C2["Autenticación<br/>código por correo, registro por invitación"]
        C3["pg_cron<br/>crea trabajo"]
        C4["Cola de consultas<br/>libro de créditos"]
        C5["Bandeja de salida<br/>de informes"]
    end

    subgraph X["Servicios externos"]
        D1["API Croma<br/>datos de la Rama Judicial"]
        D2["Resend<br/>envío y recepción"]
    end

    R1["Railway: trabajador persistente<br/>solo si el piloto lo exige"]

    A1 --> B1
    B1 --> C2
    B1 --> C1
    C3 -->|"días hábiles, madrugada"| C4
    B2 -->|"toma lote y reserva créditos"| C4
    B2 -->|"cases-by-radicado"| D1
    D1 -->|"respuesta + hora de obtención"| B2
    B2 -->|"observaciones, actuaciones, novedades"| C1
    B2 -->|"novedades confirmadas"| C5
    C5 -->|"envío"| D2
    D2 --> A2
    A3 --> D2
    D2 -->|"evento firmado"| B3
    B3 -->|"radicado candidato, sin cuerpo ni adjuntos"| C1
    B3 -.->|"solo si el candidato es inequívoco"| C4
    B3 -->|"emails-by-court"| D1
    C4 -.->|"si el volumen lo exige"| R1
```

---

## 2. Cómo se alimenta la base

### 2.1 Carga inicial de radicados (`/registrar`)

- **Pegar** es el camino principal: un campo grande, un radicado por línea, tolerante a guiones, espacios y puntos.
- **Subir Excel o CSV** leyendo la columna como texto. Excel convierte números de 23 dígitos a notación científica y pierde precisión; si se detecta algo como `1,10013E+22`, se explica en vez de fallar en silencio.
- **Validación estructural gratuita:** exactamente 23 dígitos tras limpiar. [S] Estructura: departamento (2), municipio (3), entidad (2), especialidad (2), despacho (3), año (4), consecutivo (5) e instancia (2). Se validan año plausible y duplicados.
- **Confirmación contra la fuente:** la primera consulta valida y fija la línea base. [D] La confirmación muestra despacho y clase de proceso; las partes solo aparecen después de confirmar. El radicado no es secreto ni prueba de que el usuario representa a alguien.
- **Revisión inicial obligatoria [D] (corrección de Codex n.º 37):** la línea base no genera novedades, pero el usuario ve las últimas actuaciones disponibles con sus fechas antes de dar por cargado el proceso. Así no queda escondida una actuación reciente y urgente.
- **Alias propio** (“Cliente A – laboral”): reduce la exposición de nombres de partes y se lee mejor en el celular.
- **Límites [D]:** registro por invitación en el piloto, tope de altas por día y detección de cargas masivas.

### 2.2 Entidades públicas: `cases-by-document` y `cases-by-entity`

| Regla | Detalle |
|---|---|
| NIT primero | `cases-by-document` con NIT. Reduce homónimos, pero no garantiza que la lista esté completa. |
| Nombre de entidad | `cases-by-entity`, solo personas jurídicas; el usuario elige, nada se importa solo. |
| Filtro de actividad | [S] Según la documentación de Croma, `active_only` significa actividad en los últimos treinta días. [D] Desactivado por defecto en la carga inicial; si se usa, se explica. |
| Truncamiento | Se revisan paginación y límites; una importación incompleta se marca como tal y se concilia con el inventario del abogado. |
| Cédula | [D] Deshabilitada hoy. En piloto, solo la propia del ciudadano en causa propia, con autorización registrada. |
| Bloqueo en servidor | Los tipos de documento permitidos se fuerzan en la ruta de servidor, no solo en la interfaz. |

### 2.3 Reenvío de correos de despachos (piloto; hoy simulado)

1. **Dirección por usuario** con token aleatorio de alta entropía, revocable, guardado como huella y nunca escrito en registros.
2. **Remitente:** solo se procesan correos que llegan desde buzones del usuario previamente comprobados; lo ambiguo va a revisión sin gastar créditos.
3. **Extracción determinista** de radicados (23 dígitos con o sin separadores), con límites de tamaño y de candidatos. [D] Se asocia automáticamente solo si hay un candidato inequívoco que el usuario ya sigue. Lo demás pide confirmación. Ningún correo crea seguimientos por sí mismo.
4. **Enlaces:** se guardan URL, dominio y fecha. [D] El servidor nunca abre ni previsualiza URL recibidas; se muestran como texto con el dominio real, sin imágenes remotas ni seguimiento de clics. Una URL con token se trata como secreto.
5. **`emails-by-court`:** se compara el remitente declarado con el correo oficial del despacho. La etiqueta correcta es “el remitente coincide con el correo oficial registrado”; es una comparación de texto, no una autenticación.
6. **Mínimo dato:** se guardan solo los campos extraídos. Cuerpo y adjuntos se descartan en Atalaya. [S] Resend almacena los correos recibidos; hay que verificar cómo borrarlos y su retención.
7. **Webhook:** firma verificada sobre el cuerpo original, validación de antigüedad, identificador único de evento, acuse después de persistir y procesamiento posterior.
8. Se recuerda al usuario que conserve el correo original: reenviarlo a Atalaya no cambia sus efectos jurídicos.

### 2.4 Modelo de datos mínimo

[D] Separación central (corrección de Codex n.º 1): **datos obtenidos de la fuente**, que pueden compartirse entre quienes siguen el mismo radicado, y **aportes privados**, que pertenecen a un usuario u organización y nunca se comparten.

| Tabla | Campos clave | Tipo de dato |
|---|---|---|
| `organizaciones`, `membresias` | rol (administrador, abogado, practicante de solo lectura), activo | Cuenta |
| `usuarios` | correo, nombre, tipo, autorizacion_version, autorizacion_fecha | Cuenta |
| `procesos` | radicado (único), estado_cobertura | Fuente |
| `registros_fuente` | proceso_id, sistema, id_en_fuente, es_principal, despacho, clase | Fuente. [S] Croma distingue `cases[]` y `primary_case`: un radicado puede tener varios registros (corrección n.º 24). |
| `observaciones` | registro_id, hora_solicitud, hora_obtencion_proveedor, desde_cache, resultado, creditos, huella_instantanea, version_normalizador | Fuente. Resultados: `ok_con_cambios`, `ok_sin_cambios`, `parcial`, `fallo_fuente`, `sin_cobertura`, `no_encontrado`, `sin_cupo`. |
| `actuaciones` | registro_id, id_fuente (si es estable), huella_contenido, fecha_actuacion (fecha, no instante), texto_original, primera_observacion | Fuente |
| `seguimientos` | organizacion_id, usuario_id, proceso_id, alias, prioridad, origen, inicio_vigilancia, linea_base_observacion | Privado. Aquí vive la RLS. |
| `novedades` | seguimiento_id, tipo, antes, despues, observacion_id | Privado por seguimiento: cada quien ve solo lo nuevo desde que empezó a vigilar (corrección n.º 21). |
| `correos_entrantes`, `enlaces` | organizacion_id, usuario_id, proceso_id, remitente_declarado, coincide_directorio, url, dominio | Privado |
| `informes`, `entregas` | usuario_id, fecha, conteos, estado (generado, enviado, aceptado, rebotado) | Privado |
| `libro_creditos` | reserva, consumo, motivo | Operación |
| `solicitudes_titular` | canal, identidad_verificada, decision, propagacion | Cumplimiento, desde el inicio |
| `auditoria` | actor, accion (esquema cerrado), objeto (referencia interna), fecha | Seguridad, con retención definida |

La respuesta cruda del proveedor no se guarda por defecto. Si se habilita para depurar, es con acceso restringido y vencimiento automático.

### 2.5 Cómo se detecta lo que cambió

1. **Normalizar** espacios, mayúsculas y fechas, sin perder el texto original. Las fechas de calendario se guardan como fechas; UTC solo para instantes con hora y zona.
2. **Identidad:** se usa el identificador de la fuente si se comprueba estable. Si no, la huella de contenido sirve para detectar cambios, no para afirmar identidad.
3. **Atajo:** si la huella de la instantánea es igual a la anterior, el resultado es `ok_sin_cambios`.
4. **Comparar conjuntos, no posiciones ni fechas:** los despachos a veces registran actuaciones con fecha anterior.
5. **Correcciones:** si un emparejamiento es ambiguo (dos actuaciones con igual fecha y nombre), se muestra como “cambio en las actuaciones” con antes y después, sin afirmar cuál corrigió a cuál.
6. **Ventana de 40 [H]:** Croma entrega las primeras cuarenta actuaciones disponibles. [S] El orden no está confirmado. Sin evidencia de continuidad, se muestra “historial parcial” y nunca se declara “retirada” una actuación por ausencia.
7. **Caché:** si la respuesta viene de caché, se dice, con la hora de obtención del proveedor, no la hora actual.
8. **Lotes:** cada resultado de un lote se valida por separado; un HTTP exitoso puede contener fallos individuales.
9. **Idempotencia por capas:** identificadores separados para solicitud, ejecución, observación, novedad y entrega. Observación y novedades se guardan en una transacción; el envío sale después por la bandeja de salida.

---

## 3. Diseño de confianza

### 3.1 Principios de interfaz

- **La bandeja es la pantalla principal** y ordena en tres grupos: con novedades; no pudimos consultar; sin cambios detectados (plegado). El fallo va segundo, nunca escondido al final.
- **Cero jerga:** el abogado no ve “API”, “sincronizar”, “créditos” ni “instantánea”.
- **Ingreso sin contraseña:** código por correo.
- **Estado con texto e ícono,** no solo color. [D] La meta es WCAG 2.2 AA y celular primero; se presenta como objetivo hasta tener evidencia de conformidad.
- **Informe cada día hábil, aun sin novedades,** y salud visible en la aplicación: el correo no es la única prueba de que la vigilancia funcionó.
- **Sin resúmenes generados por modelos de lenguaje en la primera versión.** El texto de la actuación se muestra como viene de la fuente.
- **Sin cálculo de términos.** `/agenda` muestra solo fechas publicadas por la fuente, con la leyenda “Atalaya no la calcula”.
- **[D pendiente] Trato:** las pantallas actuales mezclan “tú” y “usted”. Para abogados se recomienda “usted” en toda la interfaz.

### 3.2 Seguridad

| Control | Implementación |
|---|---|
| Aislamiento | RLS en todas las tablas, vistas y funciones. Aportes privados filtrados por organización en toda relación. Pruebas con dos organizaciones, usuarios retirados y operaciones de escritura, no solo dos lecturas. |
| Llave de servicio | Solo en trabajos internos acotados. Las operaciones del usuario corren con su identidad. Ninguna ruta pública usa privilegios administrativos. |
| Secretos | [D] Cualquier llave expuesta se revoca de inmediato, no después del evento. Credenciales de demostración y de piloto separadas; los despliegues de prueba no reciben secretos productivos. Escaneo del historial y de los artefactos de integración continua. El repositorio público no es en sí una falla. |
| Ruta interna | Credencial exclusiva fuera de la URL y de los registros, rotación, límite de concurrencia y exclusión de corridas solapadas. |
| Sesiones | Caducidad, revocación efectiva al salir de una firma, reautenticación para exportar o cambiar correo; segundo factor obligatorio para administradores en el piloto. Ninguna respuesta privada en cachés compartidas. |
| Contenido | Asunto, anotaciones y partes se muestran como texto escapado. |
| Cifrado en reposo | [S] Administrado por cada proveedor; se confirma en su documentación para el plan contratado. |

### 3.3 Procedencia

- Cada actuación lleva una línea discreta: “Fuente: {sistema}, vía Croma · Obtenido: {fecha y hora} · Ver en la fuente”. Se nombra al intermediario: “Fuente: Rama Judicial” a secas sugiere conexión directa.
- [S] Si la consulta oficial no admite enlace directo por radicado, el botón abre la página oficial y copia el radicado.
- `/fuentes` muestra por fuente: último intento, último éxito y límite conocido.
- Límite que hay que declarar: Atalaya vigila actuaciones, no estados. [S] Publicaciones Procesales no filtra por radicado.

### 3.4 Ley 1581 de 2012

*Orienta el diseño; lo debe validar un abogado de protección de datos antes del piloto.*

| Exigencia | Cómo se atiende |
|---|---|
| Responsable y encargado | [D] Antes del piloto se identifica la persona jurídica operadora y se asignan roles por tratamiento (cuentas, expedientes, seguridad, soporte, analítica). Si Atalaya decide finalidades propias, es responsable de esas operaciones. |
| Autorización | Casilla no premarcada, con versión del texto y fecha. Cubre los datos del usuario, no los de terceros. |
| Datos de terceros | [D] Matriz por dato, finalidad, origen y fundamento jurídico (corrección n.º 11). Que un dato sea consultable en internet no lo vuelve público por sí solo. No se indexa por persona. |
| Información con reserva | [D] Se clasifica por contenido e indicadores de reserva, no solo por jurisdicción. Penal, familia y procesos con menores quedan fuera del piloto inicial, y además se ponen en revisión casos con indicadores de reserva en cualquier especialidad. |
| Derechos del titular | Canal de atención **sin necesidad de cuenta**, verificación proporcional de identidad y registro desde el inicio. [S] Plazos de los artículos 14 y 15 (consultas y reclamos) por confirmar en el texto oficial antes de citarlos. |
| Transmisión y transferencia | [D] Se mapea cada flujo (alojamiento, soporte, registros, copias, correo). El alojamiento con Vercel, Supabase y Resend se analiza como transmisión a encargados, con contrato; la adecuación de países se aplica a la figura que corresponda. [S] Artículos del Decreto 1074 de 2015 por verificar. |
| Registro de bases e incidentes | [S] Inscripción en el RNBD y reporte de incidentes a la SIC: requieren concepto documentado. Umbrales y plazos citados por la revisión externa no se usan hasta verificarlos en la fuente oficial. Un equipo pequeño no queda exento de gestionar incidentes. |
| Retención | Inventario de copias por campo y por proveedor, con plazos. |

### 3.5 Aviso y apariencia no oficial

- El aviso de no notificación va en el registro, en el pie de cada informe y en cada estado de fallo.
- Sin escudo, colores, tipografía ni estructura visual de la Rama Judicial o de portales estatales.
- [D] “GovCol” sale del título, los metadatos y los materiales visibles. El operador y el intermediario se identifican en contexto.
- El remitente del correo es “Atalaya”. El asunto nunca dice “Notificación”.
- [D] El lema cambia: no prometemos “mirar un solo lugar”. Atalaya es un punto de partida para detectar cambios dentro de una cobertura declarada, proceso por proceso.

### 3.6 Microcopias clave

| Momento | Texto |
|---|---|
| Carga | “Pegue aquí sus radicados, uno por línea. No importa si traen guiones o espacios.” |
| Faltan dígitos | “A este radicado le faltan dígitos: tiene {n} de 23.” |
| Excel | “Excel recortó este número. Cópielo como texto o péguelo directamente aquí.” |
| Confirmación | “¿Es este su proceso? {despacho} · {clase}” |
| Revisión inicial | “Estas son las últimas actuaciones que encontramos. Revíselas: desde hoy le avisaremos solo lo que cambie.” |
| Aún sin comparar | “Todavía no hemos comparado dos consultas de este proceso.” |
| Sin cambios | “No detectamos cambios en los datos obtenidos. Obtenido el {fecha}, {hora}.” |
| Caché | “Dato obtenido por el proveedor el {fecha}, {hora}.” |
| Fallo | “No pudimos consultar este proceso hoy. Esto no significa que no haya novedades. Último dato confirmado: {fecha}.” |
| Fuera de cobertura | “Este proceso no aparece en la fuente que consultamos. Puede estar en otro sistema, como SAMAI.” |
| Historial parcial | “Mostramos las actuaciones que entrega la fuente. Para el historial completo, abra el expediente oficial.” |
| Remitente | “El remitente coincide con el correo oficial registrado de {despacho}.” / “No reconocemos este remitente. Revíselo antes de abrir enlaces.” |
| Enlace | “Enlace recibido el {fecha}. Algunos enlaces de despachos vencen.” |
| Personas | “Atalaya no busca personas por nombre.” |
| Términos | “Fecha tomada de la actuación. Atalaya no calcula términos.” |
| Aviso | “Atalaya no es un canal de notificación judicial ni reemplaza la revisión del expediente.” |
| Pie | “Herramienta independiente. No es un servicio de la Rama Judicial.” |

---

## 4. Riesgos y verificaciones

**Tres verificaciones deciden el diseño y se hacen antes de construir más:** el orden y la continuidad de las 40 actuaciones, si un radicado trae varios registros, y el costo real en créditos (caché, fallos, lotes).

| Tipo | Riesgo | Mitigación | Verificación |
|---|---|---|---|
| Técnico | Créditos agotados antes o durante la demostración | Respuestas grabadas sintéticas; reserva para tarima; interruptor | Saldo en el panel de Croma |
| Técnico | Fuga entre organizaciones | Separación fuente/privado; pruebas con dos organizaciones | Intentar leer y escribir datos de la otra organización |
| Técnico | Llave expuesta | Revocación inmediata | Escaneo del historial |
| Técnico | Corrida incompleta que figura como exitosa | Cola durable, alerta si no termina | Matar el proceso a mitad de lote |
| Técnico | Duplicados por reintento | Idempotencia por capas | Procesar dos veces la misma respuesta |
| Datos | Cobertura de Croma ([H] CPNU no tiene todos los procesos) | Estado “fuera de cobertura” | Matriz por especialidad con radicados consultados en cuenta aislada; los resultados no se guardan en el repositorio |
| Datos | Orden de las 40 [S] | “Historial parcial” | Comparar un proceso largo con la consulta oficial |
| Datos | Caché presentada como dato fresco | Hora de obtención del proveedor | Leer el campo de caché en la respuesta |
| Datos | Importación por entidad incompleta | Filtro de actividad desactivado; conciliación | Revisar paginación y truncamiento |
| Legal | Responsable sin definir | Operador identificado antes del piloto | Consulta a mentores jurídicos |
| Legal | Condiciones de Croma (almacenar, mostrar, deduplicar entre clientes, borrar) | Acuerdo escrito | Preguntar en el evento y pedirlo por escrito |
| Legal | Que se entienda como notificación | Aviso en tres lugares | Recorrido completo |
| Producto | Promesa de reporte diario inviable con cupo gratuito | Frecuencia explícita por proceso | Tabla de 1.3 |
| Producto | Exceso de confianza | “Último dato confirmado” siempre visible; piloto paralelo a la revisión habitual | Pedir a un abogado que explique un estado de fallo con sus palabras |
| Dependencia | Croma suspende o cambia condiciones | Interfaz propia de proveedores, exportación de seguimientos, procedimiento manual | Ensayar la interrupción |
| Presentación | La API falla en vivo | Plan B (ver presentacion.md) | Ensayo sin red |

---

## 5. Correcciones de la revisión externa

La versión anterior la revisó Codex (GPT-6 Astra), de otro fabricante. Formuló 38 hallazgos, 32 de ellos marcados como graves. Aceptamos casi todos en el fondo y ajustamos la severidad: varios son requisitos del piloto, no bloqueos de la demostración. Sus citas normativas y de documentación no se verificaron todavía; por eso aparecen como [S].

### Aceptadas y aplicadas en este documento

| N.º | Corrección | Dónde quedó |
|---|---|---|
| 1 | Separar datos de fuente y aportes privados | 2.4 |
| 2 | El radicado no es autorización; registro por invitación y límites | 2.1 |
| 3 | La llave de servicio anula la RLS | 3.2 |
| 4 | Revocar secretos de inmediato, no después del evento | 3.2 |
| 5 | Webhook: firma, idempotencia y acuse después de persistir | 2.3 |
| 6 | Token de reenvío como huella; remitentes comprobados | 2.3 |
| 7 | Asociación automática solo con candidato inequívoco | 2.3 |
| 8 | Frontera explícita: el servidor no visita URL recibidas | 2.3 |
| 9 | Cuotas por usuario, organización y global; reserva transaccional | 1.3 |
| 11 | Matriz de fundamentos para datos de terceros | 3.4 |
| 12 | Clasificar reserva por contenido, no solo por jurisdicción | 3.4 |
| 13 | Roles de responsable y encargado definidos antes del piloto | 3.4 |
| 14 | Distinguir transmisión y transferencia | 3.4 |
| 15 | Retención por campo y proveedor; respuesta cruda apagada | 2.4, 3.4 |
| 16 | Auditoría con esquema cerrado y retención | 2.4 |
| 17 | Canal de titulares sin cuenta | 3.4 |
| 19 | Datos sintéticos en demostración, capturas y video | Regla de datos |
| 20 | Contabilidad de cupo con calendario real y carga inicial | 1.3 |
| 21 | Línea base y novedades por seguimiento | 2.4 |
| 22 | El reloj no garantiza que el lote termine | 1.2 |
| 23 | Idempotencia por capas y bandeja de salida | 2.5 |
| 24 | Varios registros por radicado | 2.4 |
| 25 | La ventana de 40 no permite afirmar retiros | 2.5 |
| 26 | La huella de contenido no es identidad; fechas como fechas | 2.5 |
| 27 | Caché y lotes; “No detectamos cambios en los datos obtenidos” | 2.5, 3.6 |
| 28 | Filtro de actividad y truncamiento en importación por entidad | 2.2 |
| 29 | Condiciones de Croma por escrito; no certificar su método | 4 |
| 30 | Inconsistencia en la documentación de créditos | 1.3 |
| 32 | No decir “gratis”; verificar el plan Hobby y el dominio de prueba de Resend | 1.2 |
| 34 | Recuperación ensayada; pagar no garantiza continuidad | 1.2 |
| 35 | Retirar la promesa de “un solo lugar” | 3.5 |
| 36 | El correo no es la única prueba de vigilancia | 3.1 |
| 37 | Revisión inicial obligatoria al cargar | 2.1 |
| 38 | Retirar “GovCol” de lo visible; WCAG como objetivo | 3.1, 3.5 |

### Aceptadas en parte

| N.º | Qué aceptamos | Qué no, y por qué |
|---|---|---|
| 10 | Revocación de sesiones, reautenticación y segundo factor para administradores | Solo en el piloto. Hoy hay una cuenta de demostración aislada, sin usuarios reales. |
| 18 | Concepto documentado sobre RNBD e incidentes | No citamos el umbral de 100.000 UVT ni el plazo de quince días hábiles hasta verificarlos en el texto oficial. |
| 31 | Interfaz propia de proveedores y procedimiento manual | No construimos hoy una fuente alterna: no hay una con cobertura equivalente demostrada y prometerla sería otra promesa sin respaldo. |
| 33 | Costo completo por proceso | No cotizamos seguros en esta etapa; es una decisión del operador cuando exista persona jurídica. |
| Severidad | Todos los hallazgos se atienden | No compartimos que 32 de 38 sean graves para una demostración con datos sintéticos. Reclasificamos: bloqueos de hoy (secretos, datos sintéticos, promesas visibles, condiciones del plan) y requisitos del piloto (el resto). |

### No aceptadas

- **Ninguna corrección de fondo se rechazó.** Lo que no adoptamos son las cifras y artículos que Codex citó sin que nadie los haya verificado; quedan como [S] hasta confirmarlos en la fuente oficial.

### Divergencia con los referentes

Uno de los diferenciadores propuestos en la investigación de referentes (sección 6) es la lectura asistida de autos con modelos de lenguaje. [D] No entra en la primera versión: un resumen equivocado de un auto destruye la confianza. Se reconsidera después del piloto, con rótulo “resumen, verifique en la fuente” y paso a revisión humana ante duda.

---

## 6. Referentes y diferenciadores

Consultado el 12 de diciembre de 2026 en los sitios públicos de Monolegal y Litiga y en los README de las plantillas de Croma. No se leyeron completos los términos ni la política de datos de Litiga.

### 6.1 Monolegal y Litiga

| Aspecto | Monolegal | Litiga |
|---|---|---|
| Qué ofrece | Consulta automática; avisa antes de las 8 a. m. cambios, audiencias o cambios de instancia. | Monitoreo diario con aviso por correo, panel de equipo, documentos centralizados y conector para asistentes de modelos de lenguaje. |
| Fuentes | Cinco portales de la Rama Judicial (SAMAI, TYBA, Consulta Nacional Unificada, Estados Electrónicos, Siglo XXI); menciona SIUGJ y publicaciones procesales. | Seis fuentes: Consulta Unificada, SAMAI, SPOA, SIC, Superfinanciera y publicaciones procesales; directorio de despachos. |
| Carga | Por radicado en web, app Android o extensión de Excel. | Por radicado; también desde el asistente, con confirmación. |
| Alertas | Correo, web, app y Excel. Reconoce falsos positivos por similitud de radicado y partes. | Correo sin cobro por aviso; asignación de apoderado y notas. |
| Precio | Público: COP 1.404 por proceso al mes, más COP 140 por portal adicional. | No publicado; prueba de 30 días. |
| Confianza | Prensa, premios, canal humano; poco detalle de seguridad. | Transparencia de sincronización, roles, política de datos (la firma es responsable y Litiga encargada), enlace a la fuente oficial. |
| Qué no hace | No calcula términos; interfaz antigua; sin certificaciones visibles. | No calcula términos; sin agenda de audiencias; sin precios ni certificaciones visibles. |

### 6.2 Plantillas de Croma

Las tres plantillas (MotherDuck, ClickHouse y Jev) comparten lenguaje sin jerga, advertencias honestas sobre los límites del dato, enlace a la fuente oficial en cada registro y licencia MIT. Ninguna nombra su proveedor de alojamiento.

### 6.3 Diferenciadores de Atalaya

| # | Diferenciador | Estado |
|---|---|---|
| 1 | Bandeja de novedades, no buscador de procesos: cada novedad se marca leída, requiere acción o archivada. | En la demostración (`/bandeja`) |
| 2 | Procedencia visible en cada actuación y estado de cada fuente. | En la demostración (`/proceso`, `/fuentes`) |
| 3 | Honestidad de estados: “no pudimos consultar” nunca se confunde con “sin cambios”. | En la demostración |
| 4 | Precio público y simple, con la claridad visual que les falta a los referentes. | Piloto |
| 5 | Manejo de datos explícito y mínimo, con exportación y borrado. | Piloto |
| 6 | Acceso para ciudadanos en causa propia y entidades públicas, no solo firmas. | Piloto |

### 6.4 Señales de confianza que un abogado necesita ver

Enlace a la fuente oficial en cada novedad; fecha y hora del último dato confirmado; estado de las fuentes; advertencia de no notificación y de no cálculo de términos; política de datos con responsable identificado; empresa identificable con canal humano; control de roles, exportación y borrado; precio publicado. Testimonios, solo reales; mientras no los haya, no se muestran.

---

## 7. Dominio

Consulta hecha con las herramientas de Vercel el 12 de diciembre de 2026. **No se compró nada ni se pidió cotización de compra.**

| Dominio | ¿Disponible? | USD primer año / renovación | Observación |
|---|---|---|---|
| atalaya.legal | No | n/a | Registrado |
| atalaya.app | No | n/a | Registrado |
| atalayajudicial.co | Sí | 29,99 / 24,80 | Dice lo que hace; “judicial” puede sugerir oficialidad |
| atalayalegal.co | Sí | 29,99 / 24,80 | Mismo precio, menos riesgo de confusión con la Rama Judicial |
| miatalaya.co | Sí | 29,99 / 24,80 | Cercano, menos institucional |
| atalayaprocesos.co | Sí | 29,99 / 24,80 | Descriptivo, menos elegante |
| atalayajuridica.com | Sí | 11,90 / 11,90 | El más barato; no indica Colombia |
| usaatalaya.com | Sí | 11,90 / 11,90 | Se lee “USA Atalaya”; descartado |
| atalaya.law | No verificable | Sin precio | Vercel no vende .law |
| atalaya.com.co | No verificable | Sin precio | Vercel no vende .com.co; requiere registrador colombiano |

[H] Los dominios .gov.co son exclusivos de entidades públicas.

**Recomendación [D, sujeta al operador]:**

1. **Hoy:** subdominio `*.vercel.app`. No hace falta comprar para presentar.
2. **Para el piloto: `atalayalegal.co`.** Mismo precio que `atalayajudicial.co`, se entiende igual de bien y reduce el riesgo de que se lea como servicio de la Rama Judicial, que es justamente lo que el diseño de confianza busca evitar.
3. **Si el nombre corto es prioridad:** verificar `atalaya.com.co` con un registrador colombiano autorizado antes de decidir.
