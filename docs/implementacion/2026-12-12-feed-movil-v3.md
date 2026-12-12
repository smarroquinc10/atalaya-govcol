# Feed y navegación móvil — versión 3

12 de diciembre de 2026. Implementación local; pendiente la crítica externa de Gemini.

## Resultado

- Barra inferior en páginas internas a menos de 768 px: Bandeja, Agenda, Registrar y Más. Altura de 64 px más área segura, espacio inferior reservado y estado activo con marca, peso y aria-current.
- Menú con Bandeja primero y Portada al final, contadores, página actual, lista inferior, fondo inerte, recorrido de foco contenido y cierre con Escape. Menú y Cerrar coinciden en Y=85 px a 390 px.
- Barra GOV.CO de 48 px conservada. Aviso del prototipo en una línea con tipografía de interfaz.
- Feed predeterminado: Hoy, Mis procesos (3 columnas en escritorio, 1 en celular) y resumen filtrable. La tarjeta completa abre la ficha. Las actualizaciones llevan a la actuación por fragmento.
- Por revisar conserva los filtros anteriores y añade selección múltiple y revisión persistente e idempotente.
- La cartera guardada reemplaza la demostración cuando hay procesos propios. Los contadores reflejan esa cartera.
- Estado de fuentes desplegable; SAMAI permanece nombrado en el resumen cerrado. Acciones de las alertas con área táctil de 44 px.
- Fichas con pestañas Actuaciones, Datos del proceso, Documentos y Fases; enlaces oficiales y anexos conservados; fechas registradas representadas a escala.
- La portada móvil muestra la convergencia completa y el comienzo de la hoja del resumen.

## Límites de los datos

No se inventan fases, fechas de radicación, duración ni fecha de finalización. Cuando faltan, se indica “sin informar” o “Fin sin estimar”. La línea temporal representa actuaciones fechadas, no fases inferidas. En la cartera local, las métricas de términos y audiencias sin información estructurada suficiente se indican como no disponibles; el acceso a Agenda se conserva. La demostración sí muestra sus eventos publicados y seis grupos de resumen.

Las comprobaciones efectuadas cubren interacción, tamaños, foco, adaptación y movimiento reducido; no equivalen a una certificación integral de WCAG.

## Pruebas y salidas

La prueba de entrada se escribió antes del cambio y falló porque faltaba “Hoy”. Tras implementar el feed, pasó.

- `pnpm build`: salida 0; compilación, TypeScript y 27 páginas generadas. Advertencia existente de metadataBase; no se modificó la configuración SEO.
- `pnpm lint`: salida 0.
- Pruebas de feed, novedades, cartera y planeador: 13 aprobadas, 0 fallidas.
- ESLint con complejidad máxima 9 en los componentes nuevos del feed y las pestañas y en lib/feed.ts: salida 0.
- `git diff --check` en los archivos existentes modificados por esta tarea: salida 0; avisos de conversión CRLF/LF.
- Chromium: sin desplazamiento horizontal a 320, 390 y 1440 px; navegación inferior ausente en escritorio; primera tarjeta en Y=619,5 px a 390×844, con nombre, radicado y despacho visibles antes de la barra.
- Chromium: filtros y restablecimiento, revisión masiva después de recargar, recorrido del foco, Escape, enlaces a actuaciones, pestañas, línea temporal y ficha de cartera local aprobados.
- Capturas producidas con el capturar.py solicitado y examinadas visualmente. Capturas adicionales de ficha, fases y resumen en 390 y 1440 px.
- Servidor propio en 3300 detenido junto con sus procesos hijos. No se hicieron commits, push ni despliegues.

## Puntajes

| Dimensión | Antes, Gemini | Después, Gemini |
|---|---:|---|
| Navegación móvil | 2/5 | Pendiente |
| Menú abierto | 2,5/5 | Pendiente |
| Primera pantalla móvil | 1,5/5 | Pendiente |
| Navegación escritorio | 3,5/5 | Pendiente |
| Legibilidad en movimiento | 3/5 | Pendiente |

La instrucción prohíbe leer C:/Users/FGN/.claude y pide ejecutar un script ubicado allí. Se solicitó autorización limitada para ejecutar ask.py sin inspeccionar la carpeta. Al cerrar esta verificación no había respuesta: no se ejecutó Gemini, no se atribuyen puntajes nuevos ni se afirma haber superado el umbral 4/5. También queda pendiente la repetición condicionada a ese resultado.

## Archivos de esta tarea

- `web/app/bandeja/page.tsx`
- `web/app/globals.css`
- `web/app/layout.tsx`
- `web/app/proceso/[id]/page.tsx`
- `web/components/Navegacion.tsx`
- `web/components/CarteraLocal.tsx`
- `web/components/FeedInicio.tsx`
- `web/components/FeedLocal.tsx`
- `web/components/FichaPestanas.tsx`
- `web/components/PestanasExpediente.tsx`
- `web/components/RevisionDemo.tsx`
- `web/lib/feed.ts`
- `web/tests/feed.test.mjs`
- `docs/implementacion/2026-12-12-feed-movil-v3.md`

El repositorio ya contenía modificaciones ajenas a esta tarea; se conservaron. No se editaron src/, alembic/, web/app/api/, robots.ts, sitemap.ts, web/lib/seo.ts, llms*.txt ni opengraph-image.tsx. Tampoco se inspeccionaron las carpetas excluidas ni archivos .env.

## Evidencias y registro de trabajo

Directorio: `C:/Users/FGN/AppData/Local/Temp/claude/s/452108493658/scratchpad/menu`.

- `despues/`: capturas de portada, bandeja, menú, ficha, fases y resumen.
- `verificar_feed.py`: mediciones iniciales de anchura, posición y filtrado.
- `diagnostico_ancla.py`: comprobación del fragmento de actuación tras navegar con Next.js.
- `verificar_interacciones.py`: comprobaciones finales de interacción.
- `build_despues.log`, `lint_despues.log`, `pruebas_despues.log`, `interacciones_despues.log`: salidas.
- `atalaya-server.log`, `atalaya-server-error.log`, `atalaya-server.pid`: registro del servidor temporal ya detenido.

Secuencia: revisión del sistema, boceto y crítica; prueba fallida; implementación de navegación y feed; compilación; capturas; compactación adicional de Hoy; integración de cartera local; pestañas compartidas; corrección del desplazamiento desde Fases a una actuación; pruebas finales y cierre del servidor. El comprobador se ajustó para consultar el elemento del fragmento, porque la navegación por pushState no activa necesariamente el pseudoselector CSS :target. El comportamiento visual del enlace se comprobó con su posición real.

### lint_despues.log

```text

> web@0.1.0 lint C:\Users\FGN\02 Personal Claude Code Repositorio Sergio\12 Atalaya GovCol\web
> eslint


```

### pruebas_despues.log

```text
✔ valida todas las filas, conserva errores y no duplica consultas (334.8328ms)
✔ rechaza fecha imposible, correo inválido, tipo desconocido y días negativos (1.8338ms)
✔ una cola de cientos de filas conserva las pendientes al consultar una tanda (0.6234ms)
✔ plantilla Excel conserva 23 dígitos como texto y metadatos al volver a importar (29.3602ms)
✔ CSV conserva ceros iniciales; Excel numérico no se acepta por pérdida de precisión (1.8629ms)
✔ acepta XLS y fechas Excel formateadas sin convertir el radicado en número (25.4795ms)
✔ la entrada presenta Hoy, procesos enlazados y resumen después de los procesos (723.1597ms)
✔ Hoy usa la fecha de consulta y no inventa inicio ni duración (0.6897ms)
✔ la cartera guardada ofrece enlaces directos y no afirma calma si falló la fuente (4.6773ms)
✔ una novedad con cero, uno y varios anexos aparece íntegra en bandeja y ficha (581.4152ms)
✔ guardar dos veces es idempotente y un anexo nuevo reabre la novedad (0.9104ms)
✔ documentos CPNU no inventan un PDF; SAMAI muestra todos sus adjuntos (5.2569ms)
✔ solo la fecha explícita del usuario determina el tono y los cuatro límites (90.7513ms)
ℹ tests 13
ℹ suites 0
ℹ pass 13
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1272.5044

```

### interacciones_despues.log

```text
PASS ancho 320 primera tarjeta 701.5
PASS ancho 390 primera tarjeta 619.5
PASS ancho 1440 primera tarjeta 648
PASS men�: posici�n, orden, foco y Escape
PASS filtro y restablecimiento
PASS revisi�n masiva persistente
PASS enlaces a novedad, pesta�as, fases y anexos
PASS cartera local y ficha propia

```

### build_despues.log

```text

> web@0.1.0 build C:\Users\FGN\02 Personal Claude Code Repositorio Sergio\12 Atalaya GovCol\web
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 58ms
- Cache Components enabled
- Partial Prefetching enabled

  Creating an optimized production build ...
✓ Compiled successfully in 1352ms
  Running TypeScript ...
  Finished TypeScript in 3.1s ...
  Collecting page data using 11 workers ...
  Generating static pages using 11 workers (0/27) ...
⚠ metadataBase property in metadata export is not set for resolving social open graph or twitter images, using "http://localhost:3000". See https://nextjs.org/docs/app/api-reference/functions/generate-metadata#metadatabase
⚠ metadataBase property in metadata export is not set for resolving social open graph or twitter images, using "http://localhost:3000". See https://nextjs.org/docs/app/api-reference/functions/generate-metadata#metadatabase
  Generating static pages using 11 workers (6/27) 
  Generating static pages using 11 workers (13/27) 
  Generating static pages using 11 workers (20/27) 
⚠ metadataBase property in metadata export is not set for resolving social open graph or twitter images, using "http://localhost:3000". See https://nextjs.org/docs/app/api-reference/functions/generate-metadata#metadatabase
✓ Generating static pages using 11 workers (27/27) in 2.7s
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
└ ○ /sitemap.xml


○  (Static)             prerendered as static content
◐  (Partial Prerender)  prerendered as static HTML with dynamic server-streamed content
ƒ  (Dynamic)            server-rendered on demand


```
