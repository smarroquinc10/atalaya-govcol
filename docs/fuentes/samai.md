# Ficha técnica: SAMAI (Consejo de Estado y contencioso-administrativo)

## Versión 2 — actuaciones vía Croma (12-dic-2026)

**SAMAI cubierto con actuaciones vía Croma**, patrocinador del reto. La integración
usa exclusivamente `POST https://api.croma.run/co/samai/actions/v1`, autenticado
con Bearer desde el entorno. No consulta páginas `.aspx`, `Jprocesos.ashx`, ni
resuelve o evade captcha; no hace scraping del portal. La solicitud de acceso
directo al Consejo de Estado continúa como camino institucional independiente.

- **V, prueba en vivo mínima:** una sola petición con el ejemplo de la guía oficial
  y `per_page: 3`: `found: true`, `total: 429`. Solo se reportaron conteos y nombres
  de campos; no se guardó el cuerpo ni se imprimieron nombres o anotaciones.
- **V, campos recibidos de actuación:** `sequence`, `action_date`, `registered_at`,
  `action_type`, `note`, `attachments`, `status`. En `details` se recibió el campo
  `documents_url`; no se navegó a su destino ni se verificó su contenido.
- **V, pruebas sintéticas:** normalización, huella estable, serialización,
  minimización por omisión, ruteo, bloqueo HTTP y fallos de red/formato.
- **Documentado por Croma:** `/co/samai/processes/v1` y `/co/samai/actions/v1`
  cuestan 10 créditos cada uno. La integración utiliza solo el segundo, sin
  reintentos ni paginación automática. La web muestra como máximo 40 actuaciones;
  el conector entrega la página solicitada por defecto al proveedor. No se puede
  inferir ausencia de novedades ni historial completo de esa ventana.
- **Mapeo:** `sequence → orden`, `action_date → fecha_actuacion`,
  `registered_at → registrada`, `action_type → texto_original`, `note → anotacion`,
  `attachments → adjuntos` (conteo), `details.documents_url → url_origen`.
  La web conserva su formato y deriva `conDocumentos` del conteo de adjuntos.
- **Minimización:** `incluir_partes=False`; `process.plaintiff` y
  `process.defendant` nunca se copian. Solo la opción explícita en Python incluye
  `parties` como partes normalizadas. La web nunca las devuelve. Las anotaciones
  se conservan como exige el contrato y pueden contener datos personales.
- **Estados:** `found:false → no_cubierta`; HTTP 401/403/429 → `bloqueada`;
  red, timeout, HTTP restante y formato inválido → `fallo` (error en el contrato
  común). Ningún fallo se presenta como “sin novedades”.
- **Supuesto probado con datos ficticios:** posiciones 6–7 del radicado (base uno):
  `23` tribunales administrativos, `33` juzgados administrativos, `03` Consejo de
  Estado → SAMAI; otras entidades → Rama Judicial/CPNU. Identifica la entidad de
  origen, no acredita cobertura ni despacho actual; Croma resuelve la instancia.
- **P:** cobertura universal anunciada del Consejo de Estado, tribunales y
  juzgados; completitud del historial, condiciones contractuales y disponibilidad
  sostenida. La prueba de un caso no verifica esos extremos.

Referencia: guía oficial de Croma para SAMAI, copia autorizada `croma_samai.md`
suministrada por el operador. No se consultaron otras páginas para esta revisión.

## Versión 1 — antecedente histórico, no ruta operativa

El reconocimiento siguiente se conserva por trazabilidad. Sus marcas V pertenecen
al informe anterior y no fueron reproducidas en esta tarea. La versión 2 sustituye
su propuesta de integración directa.

> Síntesis del 12-dic-2026 a partir de los reconocimientos técnicos de esa fecha. **V** = verificado en el reconocimiento; **P** = pendiente (supuesto, inferencia o no revisado). Sin datos de personas. Matriz general en [matriz.md](matriz.md).

- **Plataforma (V):** `https://samai.consejodeestado.gov.co/Vistas/Casos/procesos.aspx`, pública (`data-authenticated="false"`); ASP.NET WebForms en Azure App Service; front 8.0.104.
- **Endpoints (V)** bajo `/Vistas/Casos/Jprocesos.ashx`:
  - `GET /corporaciones` (76 corporaciones), `GET /secciones?corporacion`, `GET /ponentes?seccion`.
  - `POST /buscar` con JSON: `tipoBusqueda` (`radicado`, `clase`, `parte`), `criterio`, `fraseExacta`, `ambito`, `corporacion`, `seccion`, `ponente`, `fechaDesde`, `fechaHasta`, `estado`, `tipoParte`, `pagina`, `tamanoPagina: 10`.
  - Respuesta: `{"ok":true,"data":{items,page,pageSize,total,totalPages,ampliacionCorporacion}}`. Errores: 400 con `{"ok":false,"error":{code,message}}`.
- **Prueba (V):** [RADICADO-PRUEBA] con corporación 1100103 dio 200 en unos 0,5 s y total 0.
- **Ítems (P):** el informe lista sus campos (`radicado`, `interno`, `clase`, `asunto`, `demandante`, `demandado`, `ponente`, `identidadDespacho`, `fechaIngreso`, `vigente`, `urlDetalle`) como verificados. Como la única búsqueda en vivo dio total 0, no consta que se haya visto un ítem real, y lo trato como pendiente.
- **Restricciones (V):**
  - para el público el JS exige 23 dígitos y una corporación; es validación en cliente y no debe forzarse;
  - robots.txt veda `/*.aspx?*`, `/*?*page=` y `/*?*sort=`, lo que cubre `urlDetalle`; el `.ashx` no queda cubierto.
- **Pendiente:** actuaciones y detalle, búsqueda por parte, términos de uso. La cobertura es solo contencioso-administrativa.
