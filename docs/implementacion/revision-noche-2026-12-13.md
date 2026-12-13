# Revisión nocturna — 13 de diciembre de 2026

Versión de corrección posterior a `rev_noche_juez.md`. Se contrastaron los hallazgos con el código y con `video_spec.md`. No se reemplazan las especificaciones ni la matriz de verificación aprobadas. Las expectativas corregidas del video quedan versionadas en `web/tests/fixtures/video-revision-noche.json`.

Se conservan la línea de fases, sus colores y nodos; el semáforo y su escala ilustrativa; Buscar proceso; Volver; las dos versiones del video, sus 17 escenas y controles. Los ajustes se limitan a errores de datos, navegación, accesibilidad y atribución de resultados. No se hizo commit, push ni despliegue. No se leyeron archivos de entorno ni los directorios excluidos por el operador. Los registros de ejecución y adaptadores de comprobación se guardaron fuera del repositorio.

## Resultado por hallazgo

| N.º | Gravedad | Resultado y motivo |
| --- | --- | --- |
| 1 | Crítico | Corregido. `estado()` vuelve a rojo con cero o un día hábil y amarillo de dos a cinco. `tonoDias()` conserva la escala ilustrativa y de fechas calendario. Pruebas separan expresamente ambos comportamientos. |
| 2 | Crítico | Corregido. Audiencias e inicios muestran una etiqueta de fecha publicada; únicamente el fin de término seleccionado recibe semáforo. Sin fecha no hay etiqueta. Agenda conserva el tipo de evento y el nombre accesible incluye su estado visible. La ausencia de fecha devuelve gris. |
| 3 | Importante | Corregido. La etapa reconocible de la fuente tiene prioridad y se identifica como tal. Un orden común por fecha, orden publicado e índice resuelve empates. El tipo de actuación tiene prioridad sobre la anotación; señales delimitadas por palabra y textos negativos no acreditan una fase. Laboral precede a ejecutivo. Las señales de tutela impiden deducir penal del despacho. Se identifica cuándo el tipo procede solo del nombre del despacho. Se conserva la inferencia sin fecha cuando no hay hitos fechados, sin asignarle duración: el catálogo contiene una diligencia reconocible cuya fecha de publicación es nula. |
| 4 | Importante | Corregido. `diaColombia` está en `lib/fechas`; fechas, urgencias y plazos usan el mismo día local. Tarjeta y línea comparten `hoy` y el tono del proceso. La ficha comparte el corte entre cabecera y actuaciones. Una línea sin tono recibido no calcula un semáforo alternativo. Prueba con fecha UTC cercana a medianoche. |
| 5 | Importante | Corregido. La ruta antigua redirige a una ficha sintética de presentación. Ficha, documento, alerta, semáforo y nube usan radicados que comienzan por 00000. El documento y la ficha identifican el despacho como ficticio. La prueba verifica también la redirección. |
| 6 | Importante | Corregido. El sello SIRNA dice que es simulación y que no hubo consulta; recupera ámbar. El sello CPNU identifica la consulta simulada, elimina el check, rotula el texto ilustrativo y ofrece abrir el portal. Confirmación por conteo: la cadena de FichaVideo tiene 65 caracteres y la de MontajesVideo 64. Se elimina la afirmación incorrecta sobre la longitud de esta última. |
| 7 | Importante | Corregido. Bandeja cuenta sus pendientes reales en memoria, informa doce expedientes ficticios y ausencia de consultas. La cabecera deja de anunciar respuestas de fuentes inexistentes. Las frases literales del relato y del cierre se conservan con «En el video:» en la misma línea, para preservar el guion protegido sin presentarlas como garantías del producto. |
| 8 | Importante | Corregido. Durante carga, ausencia de resultado o error sin información parcial se muestran radicado y estado, sin cabecera de campos ausentes, fases ni semáforo. El fallback de la ruta solo anuncia carga. Una prueba reproduce también la respuesta fallida. |
| 9 | Importante | Corregido. `SesionCuenta` no usa parámetros de búsqueda y su clave depende de la ruta. Los filtros no remontan todo el contenido; `ConsultaMultiple` conserva su reinicio específico por radicado. Probado con cambios de parámetros. La comprobación adicional del HTML de producción quedó limitada por `spawn EPERM`; véase validación. |
| 10 | Importante | Corregido. Cambiar únicamente parámetros conserva la marca previa del historial; cambiar ruta permite regreso interno. Si se entró directamente a la principal, Volver lleva a portada. Se oculta el enlace redundante al inicio del perfil. Pruebas ejecutan los controles y simulan reemplazos del historial. |
| 11 | Importante | Corregido. Los segmentos compactos son elementos no interactivos y hay un único control para consultar actuaciones cuando hay una fase reconocible. Se conserva la altura mínima de 44 px de los botones y se contiene el desplazamiento horizontal. También se aplica a la secuencia ilustrativa. |
| 12 | Importante | Corregido. Vencido enciende la luz roja; gris mantiene las luces apagadas. Prueba del resultado renderizado. |
| 13 | Menor | No se modifica: el texto es intencional y está expresamente exigido por la especificación protegida. Su apartado final prescribe el mismo diseño con “Días por confirmar” y “Cálculo según datos registrados; confirme el término en el expediente” cuando no hay certeza sobre los días. `SemaforoProceso` no calcula un término hábil cierto y ya muestra la fecha publicada en el detalle. Sustituir el contador por un vencimiento definitivo contradiría esa instrucción. |
| 14 | Menor | Corregido. El detalle se deriva de `SEMAFORO` con el mismo tono. Filtros y notas usan Vence pronto, Atención, A tiempo y Sin confirmar; se mantienen los identificadores de filtrado para no romper su funcionamiento. |
| 15 | Menor | Corregido. Sin fase actual se muestra “Fase por confirmar; sin estimación” y no se estima la suma de todas las fases. |
| 16 | Menor | Corregido. La siguiente fase y la insignia del guion dependen de la posición. Pruebas para primera y última fase. |
| 17 | Menor | Corregido. Agenda incluye el estado visible en el nombre accesible; controles de fases usan `aria-expanded`; el aviso del planeador queda fuera de la lista; Buscar proceso se cierra después de un envío válido y asocia su error mediante `aria-describedby`. |
| 18 | Menor | Corregido. Texto gris cambiado a `#475569` sobre `#F1F5F9`, tanto en el semáforo como en el filtro sin dato. |
| 19 | Menor | Corregido. Buscar otro proceso usa `Link` y el patrón se ancla al comienzo de la ruta; no aparece por coincidencia accidental dentro de presentación. |
| 20a | Menor | No se trasladan las bitácoras: `git ls-files web/QA*` confirma que las tres ya estaban versionadas. No son archivos nuevos de esta entrega y el operador prohibió hacer commit. Moverlas fuera eliminaría documentación existente sin resolver un defecto funcional. |
| 20b | Menor | Corregido. Se eliminaron las reglas `.urgencia-*`; la búsqueda de consumidores en componentes y rutas no encontró usos. |
| 20c | Menor | No se unifican los montajes: el código declara expresamente que son fotografías de estados distintos y mantiene tablas por versión; el componente y su aviso identifican esa diferencia. No son dos cómputos del mismo proceso real. La especificación protegida exige conservar ambos videos y sus variantes. Unificarlos con la tarjeta interactiva alteraría esos estados del guion; se conserva la separación deliberada. |

## Hallazgos ya descartados en el informe original

| Referencia | Resultado de esta revisión |
| --- | --- |
| A2, B19, C5: imports de `data/demo.ts` | No se cambia. TypeScript y las pruebas de Node resuelven los imports; no apareció la rotura anunciada. |
| A4, B22: reescritura de `sembrarEntidad` | No se cambia. No hay evidencia nueva de bucle; las pruebas de entidad y recorrido pasan. |
| C4: hidratación de `useSyncExternalStore` | No se cambia. Se conserva el snapshot de servidor y las pruebas de renderizado. |
| B7: mínimo de cinco muestras | No se cambia. `estimarDuracion` exige cinco procesos distintos; prueba existente lo confirma. |
| C8, B17: carril inaccesible por teclado | No se elimina el carril. La vista completa mantiene botones; la compacta reduce las paradas de teclado como corrección del n.º 11. |
| A10: centrado de `summary` | No se cambia. No se demostró un defecto funcional; la alineación forma parte del diseño conservado. |
| B17: cabecera de video a 390 px | No se cambia. El informe no aporta reproducción confirmada; no se afirma haber comprobado visualmente todos los anchos en esta revisión. |
| B1: hoy vencido en texto/color | No se cambia por ese motivo. Hoy sigue siendo Vence pronto; únicamente fechas anteriores son Vencido. |
| B20: radicado repetido entre videos | No se cambia. Son versiones ilustrativas separadas, identificadas como tales. |

## Trabajo y validación

1. Lectura del informe, especificación, `web/AGENTS.md`, skill `ub-mode` y documentación local de Next sobre `useSearchParams`. Estado inicial de Git sin cambios de archivos.
2. Nueve pruebas nuevas fallaron antes de las correcciones principales por los resultados esperados: umbral, inferencia, huso horario, controles compactos, luz, duración, secuencia y sellos. Luego pasaron. Dos pruebas adicionales reprodujeron el nombre accesible incorrecto de agenda y la cabecera que se montaba ante una consulta fallida; también quedaron corregidas.
3. Se añadieron regresiones de historial, sesión, búsqueda, ficción, redirección y coherencia de tono. Las pruebas anteriores que exigían los errores denunciados se actualizaron para exigir el comportamiento corregido. No se alteró la matriz aprobada del video: las diferencias se aplican desde una nueva versión de expectativas.
4. `pnpm lint`: el primer intento se detuvo al recorrer `web/output/playwright/pytest-temp`, una carpeta preexistente sin permiso de lectura. `pnpm lint --ignore-pattern 'output/**'` pasa; la exclusión se limita a artefactos de salida, sin excluir código. El ejecutable de pnpm anuncia Node 20 interno; las pruebas directas usan Node 24.16.0.
5. `pnpm exec tsc --noEmit`: pasa. También se comprobó `lib/fases.ts` con la regla ESLint `complexity: [error, 9]`.
6. `node --test --test-isolation=none`: 251 pruebas aprobadas, cero fallos, cero omitidas.
7. `uv run --offline pytest`: 172 pruebas pasan. Se usaron caché y base temporal externas; un adaptador externo cambia exclusivamente la creación de directorios temporales de modo 0700 a 0755 para resolver los permisos de esta estación. Hubo una advertencia al escribir la caché de pytest; no afecta las pruebas. El primer intento normal encontró acceso denegado a la caché de uv, y el siguiente a los temporales de pytest. No se crearon carpetas temporales dentro del proyecto.
8. `next build`: el código compila con Turbopack, pero la fase siguiente se detiene con `spawn EPERM`, incluso tras intentar workers de hilo mediante un adaptador externo. No se certifica la presencia de contenido en el HTML de producción de `/` y `/como-funciona`. Se bloqueó desde el proceso de comprobación el acceso a archivos de entorno para respetar la exclusión del operador; no se modificó la configuración del proyecto.
9. `git diff --check`: sin errores de espacios. No se instalaron plugins ni se modificaron configuraciones globales. La búsqueda puntual de las herramientas auxiliares mencionadas por `ub-mode` no encontró entradas en el catálogo; se usaron las comprobaciones disponibles sin atribuir resultados a herramientas ausentes.
