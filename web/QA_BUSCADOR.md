# Corrección local del buscador — 13 de diciembre de 2026

Se revisaron las líneas FALLA de `qa_buscador1.txt`: 89 de búsqueda y regreso,
322 de consola, cuatro de fichas, cinco de finalización y una de procesos del perfil.

## Cambios y motivo

- El formulario nativo recargaba el documento al buscar. Se usa `next/form`, sin
  precarga automática, conservando la casilla, la validación y el envío por Enter.
- La consulta leía los parámetros solo al montarse. Ahora cambia de formulario
  cuando cambia la consulta de la URL, incluso dentro de `/consulta`.
- El regreso solo observaba el nombre de la ruta y confiaba en `document.referrer`.
  Ahora observa también los parámetros y usa la marca del historial interno;
  una entrada directa vuelve a la página principal del perfil.
- El identificador de consulta solo existía en memoria: una recarga impedía
  reutilizar respuestas recientes del servidor y podía consumir otra unidad de
  cupo. Se conserva en la sesión de la pestaña, validándolo al leer y renovándolo
  cuando cambia la cuenta. Si el almacenamiento está bloqueado, funciona en memoria.

No se modificaron el semáforo, los componentes del video, los límites de consulta,
los datos de las fuentes ni las reglas de acceso. No se incorporaron funciones de IA.

## Verificación

Las pruebas de navegación y regreso fallaron antes de la corrección. La prueba de
persistencia del identificador también falló antes de cambiar ese comportamiento.
Se añadió cobertura del cambio de radicado dentro de la misma página.

- `npm run lint`: correcto.
- `npx --no-install tsc --noEmit`: correcto.
- `node --test --test-isolation=none tests/*.test.mjs`: 211 correctas.
- Pytest: 167 correctas. La ejecución directa encontró permisos denegados al crear
  temporales con modo 0700 en Windows. Se repitió mediante `pytest.main`, haciendo
  que esas carpetas heredaran permisos (0777) y ubicándolas en el temporal del
  sistema, fuera del repositorio. No se modificaron las pruebas. Usar un temporal
  dentro del repositorio también altera la prueba del verificador que enumera
  archivos mediante Git; por eso la repetición final se hizo fuera de él.

## Alcance pendiente de aceptación

El informe registra respuestas 429 en `/consulta` y `/proceso/...`, no solamente
en la API. El código revisado devuelve 429 desde las API; no se encontró un límite
local de solicitudes de páginas que explique esos rechazos. No se puede certificar
su desaparición sin observar el entorno que los sirve. Tampoco se certifica que
las cinco fallas de finalización ni las cinco de fichas y procesos hayan desaparecido:
el cupo agotado y los rechazos del entorno siguen siendo condiciones externas.

La sesión estable elimina una causa local de consumo repetido, pero no recupera
un cupo ya gastado, no aumenta su límite ni prolonga la vigencia de las respuestas.
No se repitió el recorrido contra producción ni una comparación visual con el video.
No hubo commit, push ni despliegue.
