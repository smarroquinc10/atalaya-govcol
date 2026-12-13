# Correcciones de la revisión externa

Fecha: 12 de diciembre de 2026.

Se verificaron los hallazgos en el código antes de modificarlo. Se reprodujeron los defectos con pruebas fallidas y luego se aplicaron correcciones acotadas.

| Hallazgo | Resultado |
| --- | --- |
| 1, 4 | Se descartan fechas AAAA-MM-DD y se exigen separadores para año/consecutivo. Se aceptan radicados completos de 23 dígitos, seguidos o separados. El patrón inverso ya funcionaba; se conserva con prueba explícita. |
| 2 | El código de despacho y el radicado completo del nombre deben corresponder a la consulta. Otro despacho o proceso no entra en coincidencias. Solo año/consecutivo queda como «probable, verifique»; «confirmada» significa identidad numérica, no lectura del contenido. |
| 5, 6 | Enlaces ajenos o malformados, detalles inaccesibles y «Siguiente» inválido, ausente de href o repetido producen «Resultado parcial». La interfaz muestra el aviso y conserva los documentos válidos. |
| 7, 8 | Ambas rutas reservan una unidad del mismo cupo mediante `ipCliente` y `reservarCupoConfigurado`. Entrada inválida: 422; fuente fallida: 502; cupo agotado: 429. Publicaciones: máximo 10 páginas y 50 estados; audiencias: 10 páginas de 10 registros. Los límites producen resultados parciales explícitos. |
| 9, 13 | Se informa «sin sello: almacenamiento no configurado» en producción sin base, incluso en respuestas vacías. Las coincidencias reutilizan el sello del documento. La nueva versión `nfc-v2` incluye el hash del proceso en el contenido firmado; los sellos anteriores siguen consultables. Se conserva la base local por defecto fuera de producción. |
| 10 | **Aplicaba parcialmente:** las fechas ya se validaban con `fechaCivil` y existía un máximo de 100 páginas. Ahora la validación se clasifica como entrada inválida; sin `totalPageOut`, una página corta termina el recorrido y el límite de 10 páginas devuelve resultado parcial. |
| 11, 15 | Los miembros solo admiten roles del tipo de organización identificado por su administrador. El formulario ofrece esos mismos roles. Director legal y docente supervisor acceden a `/organizacion`. |
| 14 | La vigencia del acceso usa el día civil de `America/Bogota`; prueba antes y después de medianoche local. |
| Verificación profesional | La ruta pública rechaza `documento` con 422 y reserva cupo por IP antes de `verificarProfesional`. |

## Validación y registro de trabajo

1. Lectura de instrucciones, fuentes y pruebas relevantes; árbol inicialmente limpio. No se leyeron las rutas prohibidas ni archivos `.env`.
2. Pruebas nuevas en `web/tests/revision-externa.test.mjs`: fechas, identidad, radicado completo, paginación, estados HTTP, cupo real compartido en memoria, sellos, miembros, vigencia y verificación pública. Se observó el fallo antes de cada corrección; se actualizaron las expectativas anteriores de acceso para los dos roles autorizados.
3. Se mantuvieron sin cambios `web/lib/consulta-configurada.ts`, `web/components/CargaMasiva.tsx` y `web/app/api/consulta/route.ts`. Las pruebas de los tres casos de aceptación, CPNU, lotes y cola permanecen verdes. Validación con datos ficticios y fuentes simuladas, sin consultas de producción.
4. Verificación final, todo en verde: `pnpm lint`, `pnpm build`, `pnpm test` (105 pruebas); `uv run ruff check src tests scripts`, `uv run pytest -q` (155 pruebas) y `uv run python scripts/verificar_datos_ficticios.py` (sin datos reales). El build usa una precarga temporal fuera del repositorio que desactiva la carga automática de `.env` y bloquea su lectura. Se corrigió un error de inferencia TypeScript detectado en el primer build.
5. Comprobación adicional de complejidad con ESLint (máximo 9) en coincidencias, paginación, entrada y rutas nuevas. No estaban disponibles las herramientas `crapper`, `dryer` o `mutator`; no se atribuyen resultados a ellas.

Sin commit, push ni despliegue.
