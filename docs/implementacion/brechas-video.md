# Brechas frente a los dos videos de presentación

Versión 3 · Decisión del operador de las 02:23 · 13 de diciembre de 2026. Cambios locales; sin commit, push ni despliegue. La versión anterior se conserva en [brechas-video-v2.md](brechas-video-v2.md).

## Alcance y bloqueo de la lista maestra

**No se puede cerrar la auditoría contra la lista maestra:** `video_maestro.md`, en la ruta temporal suministrada, tiene **0 bytes**. Se comprobó al iniciar y durante el trabajo y se solicitó aclaración. No se inventó su contenido ni su numeración. Esta matriz provisional desglosa las dos especificaciones detalladas, `video_spec.md` (incluido el anexo de fotogramas) y `video2_spec.md`. Queda pendiente conciliar cada fila con los identificadores y elementos de la lista maestra cuando tenga contenido.

Se examinaron visualmente los nueve JPG de `docs/diseno/video-referencia/`. Estos confirman la línea de fases, el semáforo, la cabecera, las estadísticas, el sello y la reserva. No contienen las tomas completas de personas, las fotografías de los cuatro perfiles ni la pista de audio. No se certifica igualdad de cada fotograma.

La matriz contiene **245 comprobaciones de presencia**, más 24 filas de alcance, diferencias y pendientes.

La columna **igual al video** se refiere al elemento indicado, no a la totalidad de su pantalla ni a una certificación de producción. «Sí con aviso» identifica piezas de presentación, datos ficticios o promesas cuya disponibilidad no se acredita. La igualdad de geometría y movimiento se registra por separado en las limitaciones. Cada ID V tiene selector y criterio de presencia en [video-verificable.json](video-verificable.json); el script no confunde texto oculto con presencia visible ni sustituye respuestas de las fuentes.

## Implementación y conservación

- Se restituyeron el sello con fuente, hora, enlace y huella; el estampado con extracto; SIRNA con resultado y sello verde; las cifras 82, 12 y 2; la cabecera y la ficha de tutela, con sus avisos dentro de las piezas.
- Se repusieron los radicados y metadatos ilustrativos, el cierre, el manifiesto, el reloj, la nube de números de ambos videos, la dispersión y las tarjetas sobre el calendario. El selector de video conserva las dos cronologías y variantes de bandeja. Se añadió un control de tiempo para inspeccionar tomas intermedias.
- «Ver todas las escenas» ahora incluye las tomas internas, documento, ficha y sello. El modo de movimiento reducido también permite leerlas.
- Los montajes de ambos videos se muestran en la escena de filtros: cuatro tarjetas por versión, variantes Hoy, No revisados, fases y estados. La búsqueda operativa de la bandeja ilustrativa sigue siendo funcional y no mezcla los montajes con su cartera.
- La secuencia ilustrativa de nueve etapas y las barras de ocho se separaron de la metodología normativa mediante `LineaGuion`. `LineaFases`, `SemaforoPlazo`, Buscar proceso, Volver, los cuatro perfiles, Entidad y el recorrido operativo se conservan. «Firma» y «Abogada» figuran como denominaciones del video junto a los perfiles existentes.
- Las fichas numéricas de presentación mantienen su propio radicado y metadatos; el extracto de tutela se identifica como ejemplo independiente. `/proceso/tutela-cartagena-003` vuelve a mostrar la ficha ficticia del guion. Ningún ejemplo desencadena una consulta ni se guarda en la cartera.

## Matriz provisional de presencia

| ID | Elemento | Referencia | Evidencia local / criterio de producción | igual al video: sí / sí con aviso / no (motivo) |
|---|---|---|---|---|
| V-001 | Reloj con manecillas y segundero | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-reloj` · mínimo 1 visible(s) | sí |
| V-002 | 6 plataformas | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-problema` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-003 | 20 correos sin leer | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-problema` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-004 | 1.000 páginas | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-problema` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-005 | Un plazo que vence mañana | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-problema` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-006 | Diciembre 2026 | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-problema` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-007 | CPNU | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-portales` · mínimo 1 visible(s) | sí |
| V-008 | SAMAI | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-portales` · mínimo 1 visible(s) | sí |
| V-009 | Publicaciones Procesales | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-portales` · mínimo 1 visible(s) | sí |
| V-010 | SGDE | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-portales` · mínimo 1 visible(s) | sí |
| V-011 | SIUGJ | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-portales` · mínimo 1 visible(s) | sí |
| V-012 | Portal de consulta | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-portales` · mínimo 1 visible(s) | sí |
| V-013 | Consulta de procesos | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-portales` · mínimo 1 visible(s) | sí |
| V-014 | Número de radicado... | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-portales` · mínimo 1 visible(s) | sí |
| V-015 | Consultar | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-portales` · mínimo 1 visible(s) | sí |
| V-016 | Notificación por estado | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-correos` · mínimo 1 visible(s) | sí |
| V-017 | Traslado de la demanda | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-correos` · mínimo 1 visible(s) | sí |
| V-018 | Auto interlocutorio | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-correos` · mínimo 1 visible(s) | sí |
| V-019 | Se fija fecha | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-correos` · mínimo 1 visible(s) | sí |
| V-020 | Requerimiento | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-correos` · mínimo 1 visible(s) | sí |
| V-021 | Memorial recibido | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-correos` · mínimo 1 visible(s) | sí |
| V-022 | Notificación electrónica | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-correos` · mínimo 1 visible(s) | sí |
| V-023 | Actuación registrada | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-correos` · mínimo 1 visible(s) | sí |
| V-024 | Copia del expediente | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-correos` · mínimo 1 visible(s) | sí |
| V-025 | Oficio remisorio | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-correos` · mínimo 1 visible(s) | sí |
| V-026 | Juzgado · sin leer | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-correos` · mínimo 1 visible(s) | sí |
| V-027 | Días 1 a 14 tachados | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-dia-tachado` · mínimo 14 visible(s) | sí |
| V-028 | Día 15 destacado | V1 escena 1 / V2 escena 1 | `[data-escena="1"] [data-marcado="true"]` · mínimo 1 visible(s) | sí |
| V-029 | Factura | V1 escena 2 / V2 escena 2 | `[data-escena="2"] .v-facturas` · mínimo 1 visible(s) | sí |
| V-030 | Enero | V1 escena 2 / V2 escena 2 | `[data-escena="2"] .v-facturas` · mínimo 1 visible(s) | sí |
| V-031 | Febrero | V1 escena 2 / V2 escena 2 | `[data-escena="2"] .v-facturas` · mínimo 1 visible(s) | sí |
| V-032 | Marzo | V1 escena 2 / V2 escena 2 | `[data-escena="2"] .v-facturas` · mínimo 1 visible(s) | sí |
| V-033 | Abril | V1 escena 2 / V2 escena 2 | `[data-escena="2"] .v-facturas` · mínimo 1 visible(s) | sí |
| V-034 | Mayo | V1 escena 2 / V2 escena 2 | `[data-escena="2"] .v-facturas` · mínimo 1 visible(s) | sí |
| V-035 | Junio | V1 escena 2 / V2 escena 2 | `[data-escena="2"] .v-facturas` · mínimo 1 visible(s) | sí |
| V-036 | Plataforma privada de consulta judicial | V1 escena 2 / V2 escena 2 | `[data-escena="2"] .v-facturas` · mínimo 1 visible(s) | sí |
| V-037 | Suscripción mensual / Se renueva automáticamente | V1 escena 2 / V2 escena 2 | `[data-escena="2"] .v-facturas` · mínimo 1 visible(s) | sí |
| V-038 | $ ••• | V1 escena 2 / V2 escena 2 | `[data-escena="2"] .v-facturas` · mínimo 1 visible(s) | sí |
| V-039 | Revisar portales, uno por uno | V1 escena 2 / V2 escena 2 | `[data-escena="2"] .v-contenido` · mínimo 1 visible(s) | sí |
| V-040 | Correo institucional | V1 escena 2 / V2 escena 2 | `[data-escena="2"] .v-contenido` · mínimo 1 visible(s) | sí |
| V-041 | ¿CPNU? | V1 escena 2 / V2 escena 2 | `[data-escena="2"] .v-contenido` · mínimo 1 visible(s) | sí |
| V-042 | ¿SAMAI? | V1 escena 2 / V2 escena 2 | `[data-escena="2"] .v-contenido` · mínimo 1 visible(s) | sí |
| V-043 | ¿SIUGJ? | V1 escena 2 / V2 escena 2 | `[data-escena="2"] .v-contenido` · mínimo 1 visible(s) | sí |
| V-044 | ¿Publicaciones? | V1 escena 2 / V2 escena 2 | `[data-escena="2"] .v-contenido` · mínimo 1 visible(s) | sí |
| V-045 | ¿Juzgado 12? | V1 escena 2 / V2 escena 2 | `[data-escena="2"] .v-contenido` · mínimo 1 visible(s) | sí |
| V-046 | ¿SGDE? | V1 escena 2 / V2 escena 2 | `[data-escena="2"] .v-contenido` · mínimo 1 visible(s) | sí |
| V-047 | Todo a la vista. | V1 escena 3 / V2 escena 3 | `[data-escena="3"] .v-manifiesto` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-048 | Todo en un solo lugar. | V1 escena 3 / V2 escena 3 | `[data-escena="3"] .v-manifiesto` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-049 | Todo a tiempo. | V1 escena 3 / V2 escena 3 | `[data-escena="3"] .v-manifiesto` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-050 | Marca Atalaya GovCol | V1 escena 4 / V2 escena 3 | `[data-escena="4"] .v-marca svg[aria-label="Atalaya GovCol"]` · mínimo 1 visible(s) | sí |
| V-051 | Haz amarillo | V1 escena 4 / V2 escena 3 | `[data-escena="4"] .v-haz` · mínimo 1 visible(s) | sí |
| V-052 | Nube de radicados y novedades | V1 escena 4 / V2 escena 3 | `[data-escena="4"] .v-nube` · mínimo 1 visible(s) | sí |
| V-053 | Registrar varios procesos | V1 escena 5 / V2 escena 4 | `[data-escena="5"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-054 | Hasta 20 consultas inmediatas y 300 procesos guardados por carga. | V1 escena 5 / V2 escena 4 | `[data-escena="5"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-055 | El servidor consulta una tanda y conserva el resto en cola. | V1 escena 5 / V2 escena 4 | `[data-escena="5"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-056 | Solo se envían los radicados al consultar; los demás campos se guardan en su navegador. | V1 escena 5 / V2 escena 4 | `[data-escena="5"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-057 | Pegue los radicados | V1 escena 5 / V2 escena 4 | `[data-escena="5"] .v-dos` · mínimo 1 visible(s) | sí |
| V-058 | Uno por línea o separados por coma, con o sin guiones. | V1 escena 5 / V2 escena 4 | `[data-escena="5"] .v-dos` · mínimo 1 visible(s) | sí |
| V-059 | Revisar radicados | V1 escena 5 / V2 escena 4 | `[data-escena="5"] .v-dos` · mínimo 1 visible(s) | sí |
| V-060 | Subir archivo .xlsx, .xls o .csv | V1 escena 5 / V2 escena 4 | `[data-escena="5"] .v-dos` · mínimo 1 visible(s) | sí |
| V-061 | Seleccionar archivo · Sin archivos seleccionados | V1 escena 5 / V2 escena 4 | `[data-escena="5"] .v-dos` · mínimo 1 visible(s) | sí |
| V-062 | La columna radicado debe ser de texto para conservar los 23 dígitos. | V1 escena 5 / V2 escena 4 | `[data-escena="5"] .v-dos` · mínimo 1 visible(s) | sí |
| V-063 | Plantilla .xlsx | V1 escena 5 / V2 escena 4 | `[data-escena="5"] .v-dos` · mínimo 1 visible(s) | sí |
| V-064 | Plantilla .csv | V1 escena 5 / V2 escena 4 | `[data-escena="5"] .v-dos` · mínimo 1 visible(s) | sí |
| V-065 | Formato del archivo | V1 escena 5 / V2 escena 4 | `[data-escena="5"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-066 | mis_radicados.xlsx · 300 radicados | V1 escena 5 / V2 escena 4 | `[data-escena="5"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-067 | Radicados animados de importación | V1 escena 5 / V2 escena 4 | `[data-escena="5"] .v-radicados-volando span` · mínimo 12 visible(s) | sí |
| V-068 | Diagrama: CPNU | V1 escena 6 / V2 escena 5 | `[data-escena="6"] .v-fuente` · mínimo 1 visible(s) | sí |
| V-069 | Diagrama: SAMAI | V1 escena 6 / V2 escena 5 | `[data-escena="6"] .v-fuente` · mínimo 1 visible(s) | sí |
| V-070 | Diagrama: Publicaciones Procesales | V1 escena 6 / V2 escena 5 | `[data-escena="6"] .v-fuente` · mínimo 1 visible(s) | sí |
| V-071 | Diagrama: SIUGJ | V1 escena 6 / V2 escena 5 | `[data-escena="6"] .v-fuente` · mínimo 1 visible(s) | sí |
| V-072 | Diagrama: SGDE | V1 escena 6 / V2 escena 5 | `[data-escena="6"] .v-fuente` · mínimo 1 visible(s) | sí |
| V-073 | Diagrama: Correo | V1 escena 6 / V2 escena 5 | `[data-escena="6"] .v-fuente` · mínimo 1 visible(s) | sí |
| V-074 | Seis conexiones con pulsos | V1 escena 6 / V2 escena 5 | `[data-escena="6"] .v-conexiones path.v-pulso` · mínimo 6 visible(s) | sí |
| V-075 | Seis checks ilustrativos | V1 escena 6 / V2 escena 5 | `[data-escena="6"] .v-check` · mínimo 6 visible(s) | sí |
| V-076 | Aviso de integración | V1 escena 6 / V2 escena 5 | `[data-escena="6"] .v-panel` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-077 | Ingresar | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-header` · mínimo 1 visible(s) | sí |
| V-078 | Consulta | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-header` · mínimo 1 visible(s) | sí |
| V-079 | Ayuda | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-header` · mínimo 1 visible(s) | sí |
| V-080 | Bandeja · 82 | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-header` · mínimo 1 visible(s) | sí |
| V-081 | Mi cartera | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-header` · mínimo 1 visible(s) | sí |
| V-082 | Mi cuenta | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-header` · mínimo 1 visible(s) | sí |
| V-083 | Agenda | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-header` · mínimo 1 visible(s) | sí |
| V-084 | Términos | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-header` · mínimo 1 visible(s) | sí |
| V-085 | Fuentes · 0 sin respuesta | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-header` · mínimo 1 visible(s) | sí |
| V-086 | Registrar | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-header` · mínimo 1 visible(s) | sí |
| V-087 | Cómo funciona | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-header` · mínimo 1 visible(s) | sí |
| V-088 | Abogado independiente · Cartera personal | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-role` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-089 | Cambiar | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-role` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-090 | Mi bandeja | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-091 | Modo demostración · Datos ficticios · 2026-12-12 | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-092 | 82 para revisar | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-093 | Cargar varios procesos (Excel o CSV) | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-094 | 12 de 12 procesos consultados · Fuentes respondieron | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-095 | Buscar en esta vista | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-096 | Resultados instantáneos. | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-097 | Hoy | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-098 | No revisados | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-099 | Especialidad | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-100 | Fuente | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-101 | Mis procesos | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-102 | Por revisar · 82 | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-103 | 2 actualizaciones | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-104 | Hoy hay novedades en 2 de sus procesos. Última consulta exitosa: 2026-12-12. | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-105 | Ver todos · 12 | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-106 | 06:15 | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-107 | Cambió hoy | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-108 | Tres tarjetas iniciales | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-tarjeta` · mínimo 3 visible(s) | sí |
| V-109 | Ejemplo · civil | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-tarjetas` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-110 | 00000 31 03 000 2025 90001 00 | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-tarjetas` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-111 | 00000 31 03 000 2025 90002 00 | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-tarjetas` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-112 | 00000 31 03 000 2025 90003 00 | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-tarjetas` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-113 | Despacho Ficticio de Ejemplo 1 | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-tarjetas` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-114 | Fase 6 de 8 | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-tarjetas` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-115 | Fase 8 de 8 | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-tarjetas` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-116 | Inicio: 2025-05-13 | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-tarjetas` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-117 | Inicio: 2025-01-16 | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-tarjetas` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-118 | 5 meses y 29 días | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-tarjetas` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-119 | 9 meses y 26 días | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-tarjetas` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-120 | Fin estimado de demostración: 2026-06-30 | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-tarjetas` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-121 | Encontrado | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-tarjetas` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-122 | Abrir ficha → | V1 escena 7 / V2 escena 6 | `[data-escena="7"] .v-tarjetas` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-123 | Cartera masiva ilustrativa | V1 escena 8 / V2 escena 6 | `[data-escena="8"] .v-escala` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-124 | Badges de novedades sin revisar | V1 escena 9 / V2 escena 6 | `[data-escena="9"] .v-sin-revisar` · mínimo 4 visible(s) | sí |
| V-125 | Novedad · hoy, 06:15 | V1 escena 10 / V2 escena 7 | `[data-escena="10"] .v-alerta` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-126 | Auto que fija fecha de audiencia | V1 escena 10 / V2 escena 7 | `[data-escena="10"] .v-alerta` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-127 | 11001 31 03 012 2025 90456 00 | V1 escena 10 / V2 escena 7 | `[data-escena="10"] .v-alerta` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-128 | Abrir documento | V1 escena 10 / V2 escena 7 | `[data-escena="10"] .v-alerta` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-129 | JUZGADO 12 CIVIL DEL CIRCUITO | V1 escena 10 / V2 escena 7 | `[data-escena="10"] .v-documento` · mínimo 1 visible(s) | sí |
| V-130 | Bogotá, D. C., once (11) de diciembre de 2026 | V1 escena 10 / V2 escena 7 | `[data-escena="10"] .v-documento` · mínimo 1 visible(s) | sí |
| V-131 | Asunto: Fija fecha de audiencia inicial | V1 escena 10 / V2 escena 7 | `[data-escena="10"] .v-documento` · mínimo 1 visible(s) | sí |
| V-132 | NOTIFÍQUESE Y CÚMPLASE | V1 escena 10 / V2 escena 7 | `[data-escena="10"] .v-documento` · mínimo 1 visible(s) | sí |
| V-133 | Anexos: tres (3) archivos | V1 escena 10 / V2 escena 7 | `[data-escena="10"] .v-documento` · mínimo 1 visible(s) | sí |
| V-134 | Documento ficticio de demostración | V1 escena 10 / V2 escena 7 | `[data-escena="10"] .v-documento` · mínimo 1 visible(s) | sí |
| V-135 | Fecha de audiencia resaltada | V1 escena 10 / V2 escena 7 | `[data-escena="10"] .v-documento mark` · mínimo 1 visible(s) | sí |
| V-136 | Anexo 1 | V1 escena 10 / V2 escena 7 | `[data-escena="10"] .v-documentos aside article` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-137 | Constancia de traslado · PDF | V1 escena 10 / V2 escena 7 | `[data-escena="10"] .v-documentos aside article` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-138 | Anexo 2 | V1 escena 10 / V2 escena 7 | `[data-escena="10"] .v-documentos aside article` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-139 | Enlace de la audiencia · PDF | V1 escena 10 / V2 escena 7 | `[data-escena="10"] .v-documentos aside article` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-140 | Anexo 3 | V1 escena 10 / V2 escena 7 | `[data-escena="10"] .v-documentos aside article` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-141 | Lista de asistentes · PDF | V1 escena 10 / V2 escena 7 | `[data-escena="10"] .v-documentos aside article` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-142 | contencioso | V1 escena 11 / V2 escena 8 | `[data-escena="11"] .v-panel` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-143 | Proceso de ejemplo | V1 escena 11 / V2 escena 8 | `[data-escena="11"] .v-panel` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-144 | 00000 33 03 000 2025 90012 00 | V1 escena 11 / V2 escena 8 | `[data-escena="11"] .v-panel` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-145 | Audiencia inicial | V1 escena 11 / V2 escena 8 | `[data-escena="11"] .v-panel` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-146 | Vas en la mitad | V1 escena 11 / V2 escena 8 | `[data-escena="11"] .v-panel` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-147 | Sigue: | V1 escena 11 / V2 escena 8 | `[data-escena="11"] .v-panel` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-148 | faltan 4 etapas | V1 escena 11 / V2 escena 8 | `[data-escena="11"] .v-panel` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-149 | Nueve fases | V1 escena 11 / V2 escena 8 | `[data-escena="11"] [data-nodo-fase]` · mínimo 9 visible(s) | sí |
| V-150 | Una fase actual | V1 escena 11 / V2 escena 8 | `[data-escena="11"] [aria-current="step"]` · mínimo 1 visible(s) | sí |
| V-151 | civil | V1 escena 12 / V2 escena 9 | `[data-escena="12"] .v-semaforo` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-152 | Contestación de la demanda | V1 escena 12 / V2 escena 9 | `[data-escena="12"] .v-semaforo` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-153 | para que venza el término | V1 escena 12 / V2 escena 9 | `[data-escena="12"] .v-semaforo` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-154 | Cálculo según datos registrados | V1 escena 12 / V2 escena 9 | `[data-escena="12"] .v-semaforo` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-155 | No es un cómputo oficial | V1 escena 12 / V2 escena 9 | `[data-escena="12"] .v-semaforo` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-156 | Tres luces del semáforo | V1 escena 12 / V2 escena 9 | `[data-escena="12"] .v-luz` · mínimo 3 visible(s) | sí |
| V-157 | Procesos por tipo | V1 escena 13 / V2 escena 10 | `[data-escena="13"] section` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-158 | Procesos por fuente | V1 escena 13 / V2 escena 10 | `[data-escena="13"] section` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-159 | Qué atender primero | V1 escena 13 / V2 escena 10 | `[data-escena="13"] section` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-160 | Atienda este primero | V1 escena 13 / V2 escena 10 | `[data-escena="13"] section` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-161 | Cinco barras de tipos | V1 escena 13 / V2 escena 10 | `[data-escena="13"] .v-barra` · mínimo 5 visible(s) | sí |
| V-162 | Dona de doce procesos | V1 escena 13 / V2 escena 10 | `[data-escena="13"] .v-dona` · mínimo 1 visible(s) | sí |
| V-163 | Cuatro filas de prioridad | V1 escena 13 / V2 escena 10 | `[data-escena="13"] .v-prioridad` · mínimo 4 visible(s) | sí |
| V-164 | Volver a la bandeja | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-165 | Copiar radicado | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-166 | Marta Demo Salas | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-167 | EPS Ficticia del Caribe | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-168 | Partes ficticias de demostración | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-169 | Tutela en salud, Cartagena | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-170 | Acción de tutela | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-171 | Constitucional (tutela) | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-172 | Fuentes de este proceso | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-173 | FECHA DE ACTUACIÓN | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-174 | 002 | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-175 | 10 dic. 2026 | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-176 | Fallo de tutela de primera instancia | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-177 | Para revisar | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-178 | No leída · Abrir novedad | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-179 | cuarenta y ocho (48) horas | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-180 | tres (3) días | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-181 | Explicación en lenguaje claro: El juez decidió la tutela a favor de la accionante. | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-182 | Puede contener errores. | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-183 | CPNU ¹ · CORREO ² | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-184 | Abrir portal oficial de CPNU | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-185 | Ver la procedencia completa | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-186 | Misma actuación en 2 fuentes | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-187 | 06:02 (simulado) | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-188 | Original en su buzón de correo | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-contenido` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-189 | Sello de procedencia | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-sello-procedencia` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-190 | CPNU | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-sello-procedencia` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-191 | Consultado | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-sello-procedencia` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-192 | 11 dic. 2026 · 06:15 | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-sello-procedencia` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-193 | Verificar en la fuente oficial | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-sello-procedencia` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-194 | Huella digital SHA-256 | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-sello-procedencia` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-195 | 76fa1be14951ac2c247b64161820a8cb5ff0d3863576e7ba1deb4f6b25b427926 | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-sello-procedencia` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-196 | Decisión registrada · 10 dic. 2026 | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-estampado` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-197 | FECHA • HORA • HUELLA • FUENTE | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-estampado` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-198 | Ejemplo, no es constancia | V1 escena 14 / V2 escena 11 | `[data-escena="14"] .v-estampado` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-199 | Abogado | V1 escena 15 / V2 escena 12 | `[data-escena="15"] .v-perfiles` · mínimo 1 visible(s) | sí |
| V-200 | Ciudadano | V1 escena 15 / V2 escena 12 | `[data-escena="15"] .v-perfiles` · mínimo 1 visible(s) | sí |
| V-201 | Entidad | V1 escena 15 / V2 escena 12 | `[data-escena="15"] .v-perfiles` · mínimo 1 visible(s) | sí |
| V-202 | Juzgado | V1 escena 15 / V2 escena 12 | `[data-escena="15"] .v-perfiles` · mínimo 1 visible(s) | sí |
| V-203 | Su cartera completa | V1 escena 15 / V2 escena 12 | `[data-escena="15"] .v-perfiles` · mínimo 1 visible(s) | sí |
| V-204 | Su propio proceso | V1 escena 15 / V2 escena 12 | `[data-escena="15"] .v-perfiles` · mínimo 1 visible(s) | sí |
| V-205 | Un tablero para el equipo | V1 escena 15 / V2 escena 12 | `[data-escena="15"] .v-perfiles` · mínimo 1 visible(s) | sí |
| V-206 | Los procesos de su despacho | V1 escena 15 / V2 escena 12 | `[data-escena="15"] .v-perfiles` · mínimo 1 visible(s) | sí |
| V-207 | Público, sin cuenta | V1 escena 15 / V2 escena 12 | `[data-escena="15"] .v-perfiles` · mínimo 1 visible(s) | sí |
| V-208 | Firma en el video | V1 escena 15 / V2 escena 12 | `[data-escena="15"] .v-perfiles` · mínimo 1 visible(s) | sí |
| V-209 | Visible para su perfil | V1 escena 15 / V2 escena 12 | `[data-escena="15"] .v-reserva` · mínimo 1 visible(s) | sí |
| V-210 | Proceso reservado | V1 escena 15 / V2 escena 12 | `[data-escena="15"] .v-reserva` · mínimo 1 visible(s) | sí |
| V-211 | ***** ** ** *** **** ***** ** | V1 escena 15 / V2 escena 12 | `[data-escena="15"] .v-reserva` · mínimo 1 visible(s) | sí |
| V-212 | Ejemplo · laboral | V1 escena 15 / V2 escena 12 | `[data-escena="15"] .v-reserva` · mínimo 1 visible(s) | sí |
| V-213 | Simulación · Integración propuesta con SIRNA | V1 escena 16 / V2 escena 13 | `[data-escena="16"] #sirna-video` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-214 | Verificar correo entrante | V1 escena 16 / V2 escena 13 | `[data-escena="16"] #sirna-video` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-215 | Remitente | V1 escena 16 / V2 escena 13 | `[data-escena="16"] #sirna-video` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-216 | Radicado ficticio | V1 escena 16 / V2 escena 13 | `[data-escena="16"] #sirna-video` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-217 | Verificar remitente | V1 escena 16 / V2 escena 13 | `[data-escena="16"] #sirna-video` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-218 | Abogado inscrito y vigente · Resultado simulado. | V1 escena 16 / V2 escena 13 | `[data-escena="16"] #sirna-video` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-219 | Solicitud de acceso | V1 escena 16 / V2 escena 13 | `[data-escena="16"] #sirna-video` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-220 | Acceso a expediente | V1 escena 16 / V2 escena 13 | `[data-escena="16"] #sirna-video` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-221 | Solicitante ficticio 1 | V1 escena 16 / V2 escena 13 | `[data-escena="16"] #sirna-video` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-222 | Verificado por SIRNA | V1 escena 16 / V2 escena 13 | `[data-escena="16"] #sirna-video` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-223 | Sin consulta a SIRNA | V1 escena 16 / V2 escena 13 | `[data-escena="16"] #sirna-video` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-224 | Todo su proceso. | V1 escena 17 / V2 escena 14 | `[data-escena="17"] .v-cierre` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-225 | Un solo lugar. | V1 escena 17 / V2 escena 14 | `[data-escena="17"] .v-cierre` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-226 | Ningún plazo perdido. | V1 escena 17 / V2 escena 14 | `[data-escena="17"] .v-cierre` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-227 | Atalaya no garantiza | V1 escena 17 / V2 escena 14 | `[data-escena="17"] .v-cierre` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-228 | atalayagovcol.tech · Proyecto independiente · Prototipo con datos ficticios | V1 escena 17 / V2 escena 14 | `[data-escena="17"] .v-cierre` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-229 | Portales que cubren el calendario | V1 escena 1 / V2 escena 1 | `[data-escena="1"] .v-calendario-portales` · mínimo 1 visible(s) | sí |
| V-230 | Lunes | V1 escena 2 / V2 escena 2 | `[data-escena="2"] .v-dias-completos` · mínimo 1 visible(s) | sí |
| V-231 | Martes | V1 escena 2 / V2 escena 2 | `[data-escena="2"] .v-dias-completos` · mínimo 1 visible(s) | sí |
| V-232 | Miércoles | V1 escena 2 / V2 escena 2 | `[data-escena="2"] .v-dias-completos` · mínimo 1 visible(s) | sí |
| V-233 | Jueves | V1 escena 2 / V2 escena 2 | `[data-escena="2"] .v-dias-completos` · mínimo 1 visible(s) | sí |
| V-234 | Viernes | V1 escena 2 / V2 escena 2 | `[data-escena="2"] .v-dias-completos` · mínimo 1 visible(s) | sí |
| V-235 | Cuatro tarjetas del primer montaje | V1 escena 9 / V2 escena 6 | `[data-escena="9"] [data-montaje="video1"] article` · mínimo 4 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-236 | Cuatro tarjetas del segundo montaje | V1 escena 9 / V2 escena 6 | `[data-escena="9"] [data-montaje="video2"] article` · mínimo 4 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-237 | 5 meses y 28 días | V1 escena 9 / V2 escena 6 | `[data-escena="9"] .v-montajes` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-238 | 2026-06-10 | V1 escena 9 / V2 escena 6 | `[data-escena="9"] .v-montajes` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-239 | 10 meses y 25 días | V1 escena 9 / V2 escena 6 | `[data-escena="9"] .v-montajes` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-240 | 2025-07-16 | V1 escena 9 / V2 escena 6 | `[data-escena="9"] .v-montajes` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-241 | Sigue: Alegatos de conclusión | V1 escena 9 / V2 escena 6 | `[data-escena="9"] .v-montajes` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-242 | Inicio: 2025-09-12 | V1 escena 9 / V2 escena 6 | `[data-escena="9"] .v-montajes` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-243 | arts. 181 | V1 escena 9 / V2 escena 6 | `[data-escena="9"] .v-montajes` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-244 | Vencido | V1 escena 9 / V2 escena 6 | `[data-escena="9"] .v-montajes` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |
| V-245 | no tiene 64 caracteres | V1 escena 9 / V2 escena 6 | `[data-escena="9"] .v-montajes` · mínimo 1 visible(s) · aviso visible dentro de la pieza | sí con aviso |

## Elementos que requieren comprobación adicional o no coinciden literalmente

| ID | Elemento | Alcance | igual al video: sí / sí con aviso / no (motivo) |
|---|---|---|---|
| P-01 | Lista maestra completa | Archivo suministrado vacío; no es posible enumerar sus elementos ni asegurar que esta matriz los cubra todos. | no (falta contenido de la lista maestra) |
| P-02 | Fotografías de los cuatro perfiles | Se conservan fondos neutros con los cuatro nombres y sus alcances; no se inventan imágenes de los protagonistas. | no (no se suministraron las fotografías originales) |
| P-03 | Tomas cinematográficas de personas y cierre del portátil | Se conserva el relato textual y sus componentes; no hay clips originales completos. | no (faltan los recursos audiovisuales) |
| P-04 | Voz y pista originales | Subtítulos legibles; sin audio sustituto. | no (pista original no disponible) |
| P-05 | Dispersión tridimensional de tarjetas de 00:18 | Dispersión de tarjetas con perspectiva y rotación; su geometría no se certifica idéntica al original. | sí con aviso |
| P-06 | Geometría, tipografía y ritmo exactos de los dos videos | Paleta y componentes contrastados con los nueve fotogramas; selector de primer y segundo video con sus cronologías de 89 segundos. | no (no se certificó reproducción exacta de cada fotograma ) |
| P-07 | Bandeja: nombre del buscador | Se conserva «Buscar en esta vista» del fotograma y primer video, frente a «Buscar en este listado» del segundo. | no (se conserva el rótulo aprobado del primer video) |
| P-08 | Hoy: una tarjeta en V1 y cuatro en V2 | Ambos montajes están en la escena 9. El filtro funcional de la bandeja muestra una coincidencia inicial y permite «Ver todos». | sí con aviso |
| P-09 | Primera bandeja: radicados, duraciones y fechas diferentes | El selector de video cambia la bandeja completa: radicados 90001/90003/90005 y duraciones de V1, frente a 90001/90002/90003 y duraciones de V2. También se conservan los montajes de filtros. | sí con aviso |
| P-10 | Huellas distintas entre transcripciones | Huella de V2 en el sello; transcripción de V1 en la escena 9, con aviso de longitud inválida. | sí con aviso |
| P-11 | Fuentes y consultas automáticas | Seis tarjetas, checks, estado 12 de 12 y avisos; no garantizan conectividad ni consulta de correo, SIUGJ o SGDE. | sí con aviso |
| P-12 | Vigilancia matutina a las 06:15 | Texto, hora, resumen y dos tarjetas destacadas. No hay vigilancia programada acreditada. | sí con aviso |
| P-13 | Escalabilidad de mil procesos | Mosaico y contador ilustrativos; no es una prueba de carga ni mil expedientes consultados. | sí con aviso |
| P-14 | Cola, hasta 20 consultas y 300 guardados | Formulario y capacidades existentes conservados; límites y disponibilidad dependen del servicio. | sí con aviso |
| P-15 | Archivos anexos PDF | Tres tarjetas y títulos como en el video; no hay originales PDF para descargar. | sí con aviso |
| P-16 | Sello y valor probatorio | Aspecto, fecha y huella del guion con advertencia; no constituye certificación, prueba de una captura ni notificación judicial. | sí con aviso |
| P-17 | Verificación automática SIRNA | Formulario validado, resultado positivo/negativo y sello visible; sin llamada a SIRNA ni concesión de acceso. | sí con aviso |
| P-18 | Reserva legal | Fila enmascarada con candado; la consulta pública conserva su exclusión de datos reservados. | sí con aviso |
| P-19 | Nombres de los perfiles | Abogado, Ciudadano, Entidad y Juzgado conservados por instrucción; «Abogada» y «Firma» aparecen como referencia. | sí con aviso |
| P-20 | Etapas y plazos del guion | Secuencia ilustrativa con avisos; no altera reglas normativas ni calcula plazos de expedientes reales. | sí con aviso |
| P-21 | Explicación clara | Extracto y explicación fijos junto a nota de posibles errores; se omite el vocabulario excluido por el operador. | sí con aviso |
| P-22 | Trato al usuario | «Su», «usted» y «Atienda»; se conserva el literal «Vas en la mitad» de la línea aprobada. | sí con aviso |
| P-23 | Producción tras los cambios | No hubo despliegue. El comando de comprobación debe ejecutarse después del despliegue autorizado. | no (los cambios solo están en el árbol local) |
| P-24 | Revisión integral de interacciones en navegador y celular | El script contempla ambos tamaños y prueba búsqueda, filtros, documento y SIRNA; su ejecución quedó bloqueada por permisos de Windows. | no (verificación integrada pendiente) |

## Verificación y registro

1. Se leyeron las reglas del proyecto, `ub-mode` y la guía instalada de Client Components de Next. No se cambiaron dependencias ni metodología normativa.
2. Se reprodujeron fallos mediante pruebas antes de restituir sello, promesas, visibilidad completa, cifras, ficha y montajes. Las comprobaciones del render revisan cada ID del manifiesto, no solo constantes del código.
3. `qa_rama.py` conserva las comprobaciones operativas anteriores y añade la matriz de presencia y cinco recorridos interactivos en escritorio (1366 × 900) y celular (390 × 844). `--solo-video` evita consultas de expedientes. Un fallo de preparación se informa por cada elemento, sin declarar aprobados elementos no examinados.
4. Comando preparado para producción: `python scripts/qa_rama.py --url https://atalayagovcol.tech --solo-video`. Requiere las dependencias Playwright, Chromium y openpyxl ya presentes en el Python del sistema. La ejecución de esta sesión falló al abrir los canales del controlador de Playwright (WinError 5); no constituye aprobación de la matriz.
5. Revisión de lectura del sitio publicado mediante el navegador conectado: `/presentacion` respondió y contiene 17 escenas y sus controles. Esto no acredita los cambios locales. La captura fuera del repositorio fue rechazada por las raíces permitidas del conector; no se generó una captura alternativa dentro del repositorio.
6. `pnpm lint`: aprobado. pnpm advierte que usa Node 20 frente al mínimo 24 del proyecto; las pruebas `node` admiten la opción solicitada.
7. `pnpm exec tsc --noEmit --incremental false`: aprobado; se evitó crear caché incremental adicional.
8. `node --test --test-isolation=none tests/*.test.mjs`: 233 pruebas aprobadas en conjunto. La expectativa anterior que prohibía cualquier enlace `/proceso/` se actualizó para admitir exclusivamente la ficha ilustrativa solicitada; continúa rechazando enlaces a expedientes reales desde la ficha del guion.
9. Python: `uv run --offline --no-sync pytest -p no:cacheprovider` detectó cinco errores de preparación por permisos de las carpetas temporales de Windows. En una segunda ejecución mediante `uv run --offline --no-sync python`, `pytest.main` ejecutó la suite completa con la misma configuración, carpeta externa nueva y adaptación de modo 0700 a 0777 exclusivamente dentro de esa carpeta: 171 pruebas aprobadas. No se relajaron aserciones ni se cambió el código productivo para superar esos permisos.
10. Temporales y registros se mantienen fuera del repositorio. No hubo commit, push ni despliegue; no se accedió a las rutas personales excluidas ni a archivos de entorno.

La tarea queda pendiente de recibir la lista maestra con contenido, resolver los elementos marcados «no» que requieran recursos del operador y ejecutar la aceptación integrada después del despliegue autorizado. Esta versión no se presenta como una auditoría exhaustiva cerrada contra un archivo vacío.
