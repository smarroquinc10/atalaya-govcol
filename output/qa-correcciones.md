# Correcciones de la primera ronda — 13 de diciembre de 2026

Cambios locales, sin commit, push ni despliegue. Se conservaron perfiles, Entidad, recorrido, avisos y módulos de la presentación. Se revisaron el informe original, su JSON, las capturas y la especificación del video. No se accedió a los directorios ni archivos prohibidos por el operador.

| Falla observada | Causa y cambio |
| --- | --- |
| Alt+Enter desordena los radicados | La selección del textarea se restauraba en un fotograma posterior y podía adelantarse la escritura. El estado y el cursor ahora se actualizan de forma síncrona. |
| El informe se interrumpe con `charmap` | El diagnóstico de Playwright incluye Unicode. `scripts/qa_rama.py` configura stdout y stderr como UTF-8. Es el único cambio en esa prueba; no se eliminaron comprobaciones. |
| Tarjeta sin despacho | El panel de priorización enlazaba procesos sin mostrar sus despachos. Cada entrada incluye ahora el despacho del catálogo. |
| Dos botones Lista | La agenda y el componente de audiencias tenían el mismo nombre accesible. El segundo se llama Lista de audiencias. |
| Entidad no encuentra dependencias | Asignación y filtro compartían la etiqueta Dependencia. La asignación tiene ahora una etiqueta propia y el filtro conserva Dependencia. |
| Juzgado sin enlaces de navegación | Una regla de la presentación ocultaba toda la cabecera global. Se eliminó esa regla. |
| Enlace inferior inaccesible con el menú abierto | La barra inferior permanecía detrás del diálogo y entraba en la enumeración de enlaces visibles. Se retira mientras el menú está abierto. |
| Nota SIRNA ausente | Dependía de que la fuente publicara un apoderado. La revisión manual ofrece también una nota general, pendiente y sin afirmar verificación. |
| Cola devuelve 503 sin estar configurada | Se añadió consulta de capacidades. La carga y la restauración eligen el modo directo antes de intentar abrir una cola ausente. Los fallos reales de una cola configurada siguen siendo errores. |
| 429 al navegar a la portada | Cada visita iniciaba una consulta automática. Ahora se presenta la copia del catálogo con fecha y aviso; Actualizar consulta permite solicitar una nueva consulta. |
| Repeticiones consumen cupo y la carga continúa tras 429 | Resultados públicos completos se reutilizan por IP y radicado durante cinco minutos, con fecha y sello originales y máximo 100 entradas por instancia. No se reutilizan resultados reservados, parciales, no encontrados ni errores. La carga deja de iniciar solicitudes nuevas al recibir 429 y conserva las pendientes. |
| Final de carga poco claro | El resumen distingue filas procesadas, consultas respondidas y sin respuesta, tanto en modo directo como persistente. No presenta fallas de fuente como resultados encontrados. |
| Error de consola en desarrollo local | React necesita eval para depuración. La política lo permite exclusivamente en desarrollo; producción conserva la prohibición. |

Se observaron primero las fallas de las nuevas pruebas de interfaz, repetición de consulta, portada y política de scripts, antes de sus respectivas correcciones. Se añadieron comprobaciones de caducidad, aislamiento, concurrencia, exclusión de reservas y límite de memoria. No había herramientas crapper, dryer o mutator disponibles en el catálogo consultado.

Verificación final:

- `pnpm lint`: pasa. El lanzador de pnpm advierte una diferencia de versión de Node; eslint termina con código 0.
- `pnpm exec tsc --noEmit`: pasa.
- `node --test --test-isolation=none`: 165 pruebas pasan.
- `uv run pytest`: la ejecución inicial falla por permisos de caché y temporales. Con caché de uv dentro del proyecto y una fixture temporal alternativa, las mismas 162 pruebas pasan, sin modificar sus aserciones.
- `git diff --check`: pasa.
- Navegador local, escritorio de 1040 px: portada y bandeja sin errores de consola ni desbordamiento horizontal; portada sin solicitudes automáticas a `/api/consulta`; 14 artículos con procesos en bandeja, ninguno sin despacho. Se verificaron navegación de Juzgado, apertura de la nota SIRNA, opciones de dependencia y los dos nombres diferenciados de lista.
- Se comprobó en el navegador que el cursor queda al final inmediatamente después de agregar un renglón. No se certifica una ejecución completa del recorrido de teclado original: la herramienta bloqueó la pulsación Alt+Enter.

Evidencia: `qa-lint.txt`, `qa-tsc.txt`, `qa-node.txt`, `qa-pytest.txt`, `qa-rojo.txt` y `qa-portada-rojo.txt` en esta carpeta; `qa-local-portada.png` y `qa-local-bandeja.png` en `qa_capturas/`.

Para la ejecución Python se usaron `UV_CACHE_DIR=tmp/uv-qa`, `PYTHONPATH=tmp` y `uv run pytest -p qa_rutas_pytest -p no:cacheprovider`. El adaptador temporal `tmp/qa_rutas_pytest.py` crea carpetas únicas fuera del repositorio con permisos heredados de Windows; no sustituye las aserciones ni las dependencias de las pruebas.

Pendiente: repetir la ronda completa contra una versión que contenga estos cambios y comprobar celular. Producción permanece intacta. Los cupos diarios y las restricciones de las fuentes siguen vigentes: estas correcciones evitan consumo innecesario, pero no garantizan consultas ilimitadas ni eliminan una indisponibilidad externa. La revisión automática de permisos rechazó redimensionar el navegador porque requiere aprobación y la política del entorno no la permite.
