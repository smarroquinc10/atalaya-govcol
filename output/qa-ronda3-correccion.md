# Corrección local de la ronda 3 — 13 de diciembre de 2026

## Evidencia y causa

El informe entregado registra 7443 comprobaciones aprobadas y dos fallas, ambas en celular/Abogado, al importar diez radicados: la carga se detiene en cuatro y luego en ocho filas. No registra fallas de consola. Se revisaron las capturas y la especificación del video. Se conservan la presentación, perfiles, Entidad, recorrido y avisos.

La carga directa limitaba las filas por el cupo de consultas nuevas antes de recuperar respuestas públicas recientes del servidor. Una fila recuperada no consume cupo, pero ocupaba un lugar en esa tanda. Reimportar podía avanzar parcialmente y volver a anunciar una pausa innecesaria.

## Registro de cambios y comprobaciones

1. Se aplicó ub-mode y se leyó la guía local de Route Handlers de Next.js. No se hicieron commits, push ni despliegues.
2. Se agregó una prueba integrada de carga y ruta: con dos resultados recientes y un cupo restante, debía terminar tres filas. Antes del cambio falló con `Carga en pausa: 1 de 3`.
3. La preparación del lote ahora recupera primero las respuestas públicas completas vigentes del mismo cliente. Las devuelve con fecha y sello originales; solo las filas restantes usan el cupo. La operación exige mismo origen, valida hasta 300 radicados y responde sin caché HTTP.
4. Se verificaron la repetición con cupo cero, diez filas con seis copias y cuatro cupos, caducidad de cinco minutos, separación entre clientes, exclusión de reservas incluso en consultas concurrentes y rechazo de entradas inválidas. No se aumentaron límites ni se convirtieron errores de fuente en éxitos.
5. Se adaptó exclusivamente el observador de respuestas de `scripts/qa_rama.py`: además de respuestas individuales, registra las copias recibidas en la preparación. Su supuesto de una sola respuesta por petición había quedado incompleto; sin este ajuste perdería evidencia de consultas válidas al reimportar. Una prueba falló antes del ajuste y pasó después. Se mantienen las exigencias de finalización, despacho, actuaciones y consola.
6. Verificación final de web: `pnpm lint` y `pnpm exec tsc --noEmit` aprobados; `node --test --test-isolation=none`: 177 aprobadas. pnpm informa que su lanzador usa Node 20, mientras el comando directo de Node usa 24.16.0.
7. `uv run pytest` encontró cinco errores de permisos al crear temporales de Windows. Con caché de uv dentro del proyecto, temporales independientes y un adaptador exclusivo del proceso de prueba que permite heredar permisos al crear carpetas, la suite completa terminó con 163 aprobadas. No se modificaron las pruebas existentes ni la configuración de la aplicación para resolver esos permisos.
8. El entorno bloqueó la eliminación de `qa_ronda3_temporales`. Esa carpeta contiene archivos sintéticos de pytest y queda pendiente de limpieza; no forma parte de la aplicación. También se usaron carpetas temporales ignoradas con prefijos `.tmp-qa-ronda3` y `.tmp-uv-qa-cache`.

## Alcance de la verificación

La regresión se verificó localmente con respuestas controladas de la fuente y la ruta real de la aplicación. No se ejecutó nuevamente el recorrido contra producción: no contiene estos cambios y no se autorizó desplegar. El entorno Python del proyecto tampoco tiene Playwright instalado. No se afirma una nueva ronda de producción aprobada.

La memoria temporal sigue siendo por instancia y dura cinco minutos. Una consulta sin copia vigente requiere cupo real; si este se agotó, conserva las filas pendientes. La corrección no elimina esa restricción ni acredita disponibilidad de las fuentes externas.
