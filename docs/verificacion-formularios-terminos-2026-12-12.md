# Verificación de formularios, búsqueda, reintentos y términos

Fecha: 12 de diciembre de 2026. Trabajo exclusivo en la copia wt_form. Sin commit, push ni despliegue.

## Resultado

- Campo común de 52 px para entradas, listas y áreas de texto; casillas de 44 px. Radicado con espacios finos, lectura de bloques, contador y fuente prevista.
- Búsqueda inmediata sin tildes ni distinción entre mayúsculas, con radicados parciales y separadores en bandeja y agenda.
- Ruta pública: ahora también limpia puntos. Regresión explícita de Civil 110013103012… sin llamadas a SAMAI. Se mantienen las partes y anotaciones públicas.
- Página /terminos, resumen y aviso al entrar, cinco estados, cálculo detallado, seis ejemplos, persistencia y edición local, suspensiones registradas, archivo ICS con dos alarmas y notificaciones opcionales mientras permanece abierta la página.
- Agenda y fechas propias utilizan los umbrales del mismo motor. Se retiró el cálculo antiguo de tonos por días calendario.
- Reintentos: corregido el tope absoluto tras la fluctuación; historial ficticio coherente 06:00, 06:20, siguiente 06:50. Política documentada con el mismo presupuesto por fuente.
- Adendas en visión, lenguaje y decisión. Se conservan las etiquetas de demostración y datos ficticios.

## Registro de trabajo y pruebas previas

1. Se revisaron instrucciones y código existente; había funciones puras y campo común, pero faltaban TableroTerminos y DatosPublicos, ya importados en el código.
2. La prueba de seis términos falló por exportación ausente y pasó tras incorporar los ejemplos.
3. La prueba de tope de reintento falló al superar 20 minutos por fluctuación; se limitó el intervalo final y pasó.
4. La prueba de la ruta pública con puntos falló con 422; al limpiar esos separadores devolvió 200 y llamó únicamente a Rama Judicial.
5. Las pruebas de tipos de vacancia fallaron en ambos motores; se agregó validación de entrada.
6. El historial falló por discrepancia 06:12 frente a 06:20; se armonizaron los datos de la fuente caída.
7. Se actualizaron dos expectativas antiguas: ocultamiento de partes públicas y límite por IP implícito. La prueba de cuota fija explícitamente su configuración sin modificar la política del servicio.
8. Se revisaron formularios y tablero con Playwright y se ejecutaron las verificaciones finales que siguen.

## Navegador a 320 × 800

- /registrar: ancho de contenido 320; cuatro campos medidos en 52 px.
- /terminos: ancho de contenido 320. Guardado de un término ficticio, recarga y edición conservando un único registro local.
- Notificación 2026-11-12, dos días hábiles: vencimiento 2026-11-19; detalle muestra la exclusión del 13 al 17 citando PCSJA26-12615. Al editar a tres días, vencimiento 2026-11-20.
- /agenda: un buscador, coincidencia de término propio persistido y ancho 320.
- /bandeja: búsqueda 11001-31 devuelve un proceso; consulta sin coincidencias muestra estado vacío; ancho 320.
- Captura: [detalle del cálculo a 320 px](../output/playwright/terminos-320.png).
- Las alarmas ICS se verificaron por contenido; no se solicitó permiso real de notificaciones del sistema durante la prueba.

## Límites y observaciones

No se editó el código de la portada ni cuentas, roles, perfiles o permisos. La consolidación de bloques de portada queda para el encargo paralelo conforme a la restricción de alcance. Los datos compartidos de fuentes sí se actualizaron para reflejar los reintentos pedidos.

La función de reintentos devuelve un calendario puro; no inicia un ejecutor persistente ni realiza consultas. Los horarios e historial de la interfaz están rotulados como ficticios. Los ejemplos de términos usan el 11 de diciembre como referencia explícita; los registros propios usan la fecha actual de Bogotá.

La compilación advierte que metadataBase no está configurado; no impide compilar. El navegador emitió advertencias de precarga CSS, sin errores de ejecución observados. Las comprobaciones realizadas no equivalen a una certificación completa WCAG.

## Instalación previa

```text
cd web && pnpm install --frozen-lockfile
Lockfile is up to date, resolution step is skipped
Packages: +344
Done in 26.7s using pnpm v10.33.2
Código de salida: 0
```

## Salidas finales

### pnpm lint && pnpm build

Código de salida: 0

```text
> web@0.1.0 lint C:\Users\FGN\AppData\Local\Temp\claude\s\452108493658\scratchpad\wt_form\web
> eslint


> web@0.1.0 build C:\Users\FGN\AppData\Local\Temp\claude\s\452108493658\scratchpad\wt_form\web
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 54ms
- Cache Components enabled
- Partial Prefetching enabled

  Creating an optimized production build ...
✓ Compiled successfully in 860ms
  Running TypeScript ...
  Finished TypeScript in 5.1s ...
  Collecting page data using 11 workers ...
  Generating static pages using 11 workers (0/28) ...
⚠ metadataBase property in metadata export is not set for resolving social open graph or twitter images, using "http://localhost:3000". See https://nextjs.org/docs/app/api-reference/functions/generate-metadata#metadatabase
⚠ metadataBase property in metadata export is not set for resolving social open graph or twitter images, using "http://localhost:3000". See https://nextjs.org/docs/app/api-reference/functions/generate-metadata#metadatabase
  Generating static pages using 11 workers (7/28) 
  Generating static pages using 11 workers (14/28) 
  Generating static pages using 11 workers (21/28) 
⚠ metadataBase property in metadata export is not set for resolving social open graph or twitter images, using "http://localhost:3000". See https://nextjs.org/docs/app/api-reference/functions/generate-metadata#metadatabase
✓ Generating static pages using 11 workers (28/28) in 1973ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /agenda
├ ƒ /api/consulta
├ ○ /apple-icon.png
├ ○ /bandeja
├ ○ /cartera
├ ○ /como-funciona
├ ○ /fuentes
├ ○ /icon.svg
├ ○ /opengraph-image
├   /proceso/[id]
│ ├ ◐ /proceso/[id]
│ ├ ○ /proceso/verbal-bogota-012
│ ├ ○ /proceso/laboral-medellin-004
│ └ ○ [+8 more paths]
├ ○ /registrar
├ ○ /robots.txt
├ ○ /sitemap.xml
└ ○ /terminos


○  (Static)             prerendered as static content
◐  (Partial Prerender)  prerendered as static HTML with dynamic server-streamed content
ƒ  (Dynamic)            server-rendered on demand
```

### uv run ruff check src tests

Código de salida: 0

```text
All checks passed!
```

### uv run pytest -q

Código de salida: 0

```text
........................................................................ [ 58%]
...................................................                      [100%]
123 passed in 4.48s
```

### uv run python scripts/verificar_datos_ficticios.py

Código de salida: 0

```text
Sin radicados ni correos reales.
```

### node --test tests/*.test.mjs

Código de salida: 0

```text
✔ valida todas las filas, conserva errores y no duplica consultas (846.9922ms)
✔ rechaza fecha imposible, correo inválido, tipo desconocido y días negativos (3.3153ms)
✔ una cola de cientos de filas conserva las pendientes al consultar una tanda (0.8658ms)
✔ plantilla Excel conserva 23 dígitos como texto y metadatos al volver a importar (79.8356ms)
✔ CSV conserva ceros iniciales; Excel numérico no se acepta por pérdida de precisión (1.717ms)
✔ acepta XLS y fechas Excel formateadas sin convertir el radicado en número (42.7862ms)
✔ SAMAI normaliza actuaciones y conserva partes públicas (499.3363ms)
✔ CPNU conserva ruta y fuente; found falso no inventa actuaciones (157.5729ms)
✔ la ruta pública consulta Civil en Rama y nunca invoca SAMAI (89.7258ms)
✔ mantiene mismo origen y límites por IP y diarios (83.3172ms)
✔ una respuesta incompleta nunca se anuncia encontrada (52.0871ms)
✔ el cupo global persiste, cuenta ítems y comparte consumo entre conexiones e IP (404.7592ms)
✔ la entrada presenta Hoy, procesos enlazados y resumen después de los procesos (1448.8991ms)
✔ Hoy usa la fecha de consulta y no inventa inicio ni duración (0.8112ms)
✔ la cartera guardada ofrece enlaces directos y no afirma calma si falló la fuente (6.2766ms)
✔ un lote usa el endpoint batch, cuenta ítems y separa error de no encontrado (624.8226ms)
✔ rechaza origen diferente, esquema diferente y tandas excesivas antes de consumir cuota (10.3791ms)
✔ conserva todas las actuaciones y marca documentos conservando las partes y notas públicas (10.4202ms)
✔ respuesta batch incompleta es error, nunca no encontrado (4.5789ms)
✔ SAMAI usa su conector individual y conserva documentos_url sin inventar adjuntos (4.2516ms)
✔ una novedad con cero, uno y varios anexos aparece íntegra en bandeja y ficha (1229.7169ms)
✔ guardar dos veces es idempotente y un anexo nuevo reabre la novedad (1.2448ms)
✔ documentos CPNU no inventan un PDF; SAMAI muestra todos sus adjuntos (5.8466ms)
✔ las fechas registradas usan días hábiles y los umbrales únicos del tablero (611.3143ms)
✔ entidad 31 con especialidad 03 es civil y no enruta a SAMAI (260.1485ms)
✔ exportación neutraliza fórmulas en Excel y conserva fecha de corte (639.9085ms)
✔ una fila corrupta no impide importar las otras 299 (5.1262ms)
✔ cambio de fecha conserva identidad, historial y reabre revisión (65.7638ms)
✔ la reserva de origen no expone metadatos en lotes (76.3274ms)
✔ historial de la fuente caída coincide con el reintento anunciado (465.7347ms)
✔ seis ejemplos cubren los cinco estados y el resumen 2/1 (228.8305ms)
✔ calcula, explica el acuerdo y comparte los cinco estados (13.8853ms)
✔ radicado civil con especialidad 03 se dirige exclusivamente a Rama Judicial (163.6309ms)
✔ formatea progresivamente y busca sin tildes ni separadores (28.4499ms)
✔ alarmas hábiles cruzan vacancia y suspensiones y el calendario las conserva (104.4081ms)
✔ almacenamiento rechaza reglas de tipos inválidos (0.9852ms)
ℹ tests 36
ℹ suites 0
ℹ pass 36
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 2571.3118
```

## Archivos tocados

```text
docs/arquitectura-indexacion.md
docs/decisiones/2026-12-12-huellas-y-vencimientos.md
docs/diseno/lenguaje.md
docs/vision.md
src/atalaya/planificacion.py
src/atalaya/terminos.py
tests/test_planificacion.py
tests/test_terminos.py
web/app/agenda/page.tsx
web/app/api/consulta/route.ts
web/app/fuentes/page.tsx
web/app/globals.css
web/components/BotonIcs.tsx
web/components/Campo.tsx
web/components/CargaMasiva.tsx
web/components/FeedInicio.tsx
web/components/FeedLocal.tsx
web/components/Planeador.tsx
web/components/Registro.tsx
web/components/Revision.tsx
web/data/demo.ts
web/lib/fechas.ts
web/lib/terminos.ts
web/tests/consulta.test.mjs
web/tests/planeador.test.mjs
web/tests/terminos.test.mjs
output/playwright/terminos-320.png
web/app/terminos/page.tsx
web/components/AgendaVista.tsx
web/components/DatosPublicos.tsx
web/components/ReintentosFuente.tsx
web/components/TableroTerminos.tsx
docs/verificacion-formularios-terminos-2026-12-12.md
```

