# Segunda ronda: correcciones locales — 13 de diciembre de 2026

Se revisaron las 28 líneas FALLA del informe indicado y las capturas, incluida la pantalla de Entidad con sus procesos presentes. Se contrastaron los cambios con la especificación visual. No se hicieron commits, push ni despliegues. Se conservaron perfiles, Entidad, recorrido, avisos y las pantallas de la presentación.

## Causas y cambios

| Grupo del informe | Causa comprobada | Cambio |
| --- | --- | --- |
| Entidad, escritorio y celular: 2 fallas | La etiqueta envolvía el selector y sus opciones; el nombre completo no era exactamente Dependencia. La captura sí contenía las dependencias y sus procesos. | Etiquetas explícitas con `htmlFor` e identificadores estables de React para Dependencia y Filtrar por abogado. La prueba comprueba los controles renderizados y sus opciones. |
| Navegación móvil: 11 fallas | La prueba abría el diálogo y enumeraba también enlaces visibles del fondo. El registro de Playwright confirma que el diálogo interceptaba esos clics. | Se recorre primero el menú y luego la navegación secundaria con el menú cerrado. Se localizan destinos por href, no por índices que pueden cambiar. Se conserva la cobertura de ambos grupos. |
| Carga y cupo: 15 fallas | Las tandas iniciaban solicitudes sin conocer el saldo; tres trabajadores podían recibir 429. Reimportar descartaba resultados y la cola directa guardaba filas, pero no su progreso. El agotamiento generaba fallas posteriores de despacho y finalización. | Lectura del saldo sin consumirlo, tanda limitada al saldo, pausa explícita, persistencia de cada resultado y restauración validada. Una carga repetida conserva sus resultados y fechas. Iniciar nueva consulta permite solicitar datos nuevos deliberadamente. Se muestra la fecha de consulta junto a la fuente. |

El cupo en memoria también cambiaba de día a medianoche UTC, a diferencia del cupo persistente. Ahora ambos usan la fecha de Colombia. No se aumentaron ni eliminaron los límites.

## Cambios justificados en la prueba de aceptación

Además del error objetivo del menú, exigir una nueva solicitud por cada reimportación contradecía la conservación del progreso. Ahora se admite un resultado previo únicamente cuando existe una respuesta real recibida para ese radicado en la misma sesión y el despacho coincide con la fila. No se acepta el catálogo precargado como evidencia de consulta.

Una carga en pausa se sigue reportando como finalización fallida: no se convierte en éxito ni se ocultan errores de consola. La prueba deja de insistir automáticamente y evita la cascada de verificaciones de despachos que no llegaron a consultarse. Una simulación controlada del recorrido confirmó que se pulsan los enlaces del menú y del fondo en sus momentos respectivos; esto no sustituye una prueba de navegador.

## Registro de verificación

1. Se observó fallar la prueba de la etiqueta de Entidad antes de separar etiqueta y selector; luego pasó.
2. Se añadieron y observaron fallar pruebas de disponibilidad, límites global e individual y cambio de día; luego pasaron con la lectura de saldo implementada.
3. Se añadieron y observaron fallar pruebas de carga sin cupo, conservación de resultados, pausa por 429 concurrente, reanudación y formato inválido; luego pasaron con el ejecutor de carga.
4. La restauración se probó con datos corruptos, resultados ajenos, reservas y una consulta interrumpida. Esta última falló mostrando Consultando después de recargar; ahora se restaura como En cola.
5. Se redujeron las funciones nuevas hasta pasar la regla de complejidad máxima 9 de ESLint. La búsqueda en el catálogo no encontró las herramientas adicionales mencionadas por ub-mode.
6. `pnpm lint`: pasa. El lanzador informa Node 20, aunque `node --version` devuelve v24.16.0; ESLint termina correctamente.
7. `pnpm exec tsc --noEmit`: pasa.
8. `node --test --test-isolation=none`: **172 pruebas pasan**.
9. `uv run pytest`: el comando original no puede abrir la caché de uv por permisos. Con `UV_CACHE_DIR=tmp/uv-qa`, `PYTHONPATH=tmp` y el adaptador temporal ya existente, `uv run pytest -p qa_rutas_pytest -p no:cacheprovider` ejecuta **162 pruebas, todas pasan**. No se modificaron sus aserciones.
10. Se comprobó la sintaxis de `scripts/qa_rama.py` y se ejecutó `git diff --check`.

Evidencia: `qa-ronda2-lint.txt`, `qa-ronda2-tsc.txt`, `qa-ronda2-node.txt` y `qa-ronda2-pytest.txt`, en esta carpeta.

## Límites pendientes

No se certifica que las 28 fallas hayan desaparecido en un recorrido completo de navegador. El servidor local no pudo arrancar: Windows denegó la creación de procesos con `EPERM`. El intento se configuró para impedir que Next abriera archivos de entorno. Producción permanece intacta.

La comprobación de saldo evita solicitudes rechazadas cuando el agotamiento ya es conocido. No constituye una reserva: otros clientes o un límite del proveedor todavía pueden provocar un 429 concurrente; ese error no se oculta y detiene nuevas consultas de la tanda. El respaldo del cupo en memoria sigue siendo por instancia, como antes. La indisponibilidad externa y la falta real de cupo no se pueden transformar en datos judiciales ni en una aceptación completa. La ronda integral requiere una versión que contenga estos cambios y cupo disponible.
