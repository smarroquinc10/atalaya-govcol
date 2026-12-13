# Mis procesos y Despacho — 12 de diciembre de 2026

Aplicada la especificación `spec_mis_procesos.md` suministrada para esta tarea.

## Cambios y motivo

- Se reprodujeron con pruebas la fecha abreviada y las ocho barras sin fase antes de corregirlas.
- Se centralizó la presentación de fechas en `lib/formato.ts`, con mes en palabras y zona America/Bogota. Las fechas sin hora conservan su día y no reciben una hora inventada. Se revisaron `web/components` y `web/app`; los valores internos de formularios, enlaces y calendarios conservan su formato técnico.
- Mis procesos y Despacho comparten buscador y cuatro filtros con conteos. Se usa el último vencimiento publicado; una audiencia o un dato ausente no se convierten en plazo. Se conserva la ventana visual de cinco días calendario, explicada en pantalla.
- Las tarjetas presentan plazo, actuación en claro, acción sugerida y tipo/fase antes de los datos complementarios. La tabla fija cubre siete actuaciones; las demás conservan el texto y avisan que no tienen lectura en claro.
- Se añadieron copiar radicado, portal oficial y revisión individual con la bitácora existente. Se retiraron los filtros de jerga y las casillas de esta pantalla.
- Solo se muestran fuentes con una consulta fechada. Las consultas fallidas conservan los datos previos con aviso; una respuesta que declara reserva no conserva la información anterior.
- Se quitaron las barras cuando no hay fase, y se muestran fase actual y siguiente cuando existen datos. Se eliminó el nombre de juzgado fijo del encabezado del Despacho.
- Se ajustaron tamaño de lectura, botones táctiles, colores acompañados de forma y palabra, foco visible y disposición móvil.
- La verificación de sellos muestra la fecha legible y ofrece descargar el registro original sin alterar su contenido técnico.
- Bienvenida.tsx permanece intacto. No se hizo commit, push ni despliegue.

## Verificación

- `pnpm lint`: pasa. El ejecutable pnpm advierte que su entorno usa Node 20; el ejecutor directo de pruebas usa Node 24.16.0.
- `pnpm exec tsc --noEmit`: pasa.
- Suite completa: 126 pruebas en 26 archivos, sin fallas; ejecutadas individualmente con `node --test --test-isolation=none` porque el aislamiento por procesos está bloqueado por el entorno.
- Pruebas nuevas: fecha y hora de Colombia, fase ausente y siguiente, tabla fija, cuatro filtros y conteos, orden, búsqueda con tildes y radicado separado, tarjetas de ambos perfiles, fuentes, ausencia de datos y conservación tras fallo.
- ESLint con `complexity: [error, 9]` sobre el tablero y su módulo nuevo: pasa.
- `git diff --check`: pasa.
- Build de Next.js con webpack: bloqueado al crear un trabajador, `spawn EPERM`. Se utilizó un cargador temporal para impedir que Next leyera archivos `.env`; ese cargador se retiró al terminar.
- No se realizó comprobación visual en navegador. La interfaz se comprobó mediante renderizado de componentes en las pruebas.

## Secuencia de trabajo

Lectura de reglas y especificación; reproducción de fallas; cambios mínimos en formato y fase; implementación de filtros y tabla fija; reconstrucción del tablero compartido; auditoría de fechas; pruebas de componentes y regresión; simplificación de funciones; lint, TypeScript y build aislado; limpieza de archivos temporales de esta tarea.
