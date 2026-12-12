# Integración de formularios y términos — 12 de diciembre de 2026

Base: `1c5dcaf8721af7a0ff0f7a4b00bf173856ad0b17`.

El resumen final estaba disponible. Se obtuvo el parche binario del índice de la copia contra la base y se combinaron sus 33 archivos con los cambios locales mediante fusión de tres versiones. El índice del repositorio principal no se modificó. No hubo commit, push ni despliegue.

Se conservaron las prioridades de cuentas, permisos, ingreso y perfiles. El motor de términos proviene de la copia; festivos ya coincidía exactamente con ella. Se guardaron el parche y copias de los archivos afectados en la carpeta temporal `integracion-terminos-20261212`.

## Archivos integrados

- `docs/arquitectura-indexacion.md`
- `docs/decisiones/2026-12-12-huellas-y-vencimientos.md`
- `docs/diseno/lenguaje.md`
- `docs/verificacion-formularios-terminos-2026-12-12.md`
- `docs/vision.md`
- `output/playwright/terminos-320.png`
- `src/atalaya/planificacion.py`
- `src/atalaya/terminos.py`
- `tests/test_planificacion.py`
- `tests/test_terminos.py`
- `web/app/agenda/page.tsx`
- `web/app/api/consulta/route.ts`
- `web/app/fuentes/page.tsx`
- `web/app/globals.css`
- `web/app/terminos/page.tsx`
- `web/components/AgendaVista.tsx`
- `web/components/BotonIcs.tsx`
- `web/components/Campo.tsx`
- `web/components/CargaMasiva.tsx`
- `web/components/DatosPublicos.tsx`
- `web/components/FeedInicio.tsx`
- `web/components/FeedLocal.tsx`
- `web/components/Planeador.tsx`
- `web/components/Registro.tsx`
- `web/components/ReintentosFuente.tsx`
- `web/components/Revision.tsx`
- `web/components/TableroTerminos.tsx`
- `web/data/demo.ts`
- `web/lib/fechas.ts`
- `web/lib/terminos.ts`
- `web/tests/consulta.test.mjs`
- `web/tests/planeador.test.mjs`
- `web/tests/terminos.test.mjs`

## Conflictos resueltos

- `web/app/agenda/page.tsx`: Se usa AgendaVista con buscador y el tablero compartido.
- `web/app/api/consulta/route.ts`: Se conserva la reserva de origen local y la validación; se incorpora la normalización de separadores.
- `web/components/DatosPublicos.tsx`: Prevalece la versión local que respeta la reserva de origen.
- `web/components/FeedLocal.tsx`: Se combina la búsqueda y Campo con la revisión local con autor, fecha, bitácora y deshacer.
- `web/components/TableroTerminos.tsx`: Se incorpora el tablero completo y el aviso integrado con el layout existente.
- `web/tests/consulta.test.mjs`: Se conservan las comprobaciones de reserva y partes públicas; se agregan enrutamiento civil y tamaño de página.

## Corrección adicional

- `web/components/Navegacion.tsx`: la barra móvil presenta Bandeja, Términos, Agenda y Más; Mi cuenta permanece en el menú. La selección usa rutas en vez de posiciones que cambiaban al agregar enlaces.
- `web/tests/feed.test.mjs`: prueba del HTML renderizado de la barra móvil. Antes del ajuste falló porque aparecía `/crear-cuenta` y faltaba `/terminos`; después pasó.

## Verificaciones y salidas

```text
uv run ruff check src tests scripts
All checks passed!

uv run pytest
collected 139 items
139 passed in 3.74s

uv run python scripts/verificar_datos_ficticios.py
Sin radicados ni correos reales.

cd web
pnpm lint
eslint — salida 0

pnpm build
Compiled successfully
Finished TypeScript
Generating static pages (33/33)
Salida 0; incluye /terminos y /agenda.

node --test tests/*.test.mjs
 tests 44
 pass 44
 fail 0
 cancelled 0
 skipped 0
 todo 0

git diff --check
Salida 0
```

No existe script `test` en `web/package.json`; se ejecutó directamente la suite existente con Node. La compilación advierte que falta `metadataBase` y usa `http://localhost:3000` para imágenes sociales. No impide compilar.

Primera verificación: la prueba de consulta falló por los marcadores de fusión, antes de resolverlos. Las verificaciones finales cubren cálculo, festivos, suspensiones, alarmas, reintentos, búsqueda, importación, reserva de origen, permisos, perfiles y revisión con deshacer. No se repitió la comprobación visual de 320 px: la captura integrada pertenece a la copia de origen.
