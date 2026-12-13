# Correcciones de la revisión de línea de fases — 13 de diciembre de 2026

Versión nueva; se conserva `QA_BUSCADOR.md`. Trabajo local, sin commit, push ni despliegue.

## Informe revisado

`qa_linea1.txt`: 323 FALLA, distribuidas en 71 de Buscar proceso y Volver,
206 de consola, 40 de línea de fases, cuatro de fichas de primer nivel y dos
de finalización de consultas. El registro de consola identifica la página
abierta, no necesariamente la URL de la solicitud rechazada: así lo registra
`scripts/qa_rama.py`.

## Acciones y causas corregidas

1. Se leyeron las reglas de `ub-mode`, `web/AGENTS.md`, la documentación instalada
   de Next sobre Suspense, formularios y Activity, y la matriz existente del video.
2. Se reprodujeron con pruebas las carencias del radicado inicial, la separación
   entre rutas, las fases de presentación y de carga, la disponibilidad del regreso,
   la consulta sin cupo y el reintento de filas pendientes. Se observaron fallar antes
   de corregir cada comportamiento.
3. El respaldo de Suspense del diseño principal repetía el contenido de la página.
   Se reemplazó por un estado de carga. El contenido de sesión se identifica por
   ruta y parámetros: se desmonta el cuerpo anterior al navegar, evitando que
   Activity retenga formularios y fichas anteriores en el DOM. Esto reinicia el
   estado transitorio del cuerpo al cambiar de dirección; la cartera persistida
   no se modifica.
4. La consulta inicia con el radicado de la dirección, sin esperar al temporizador.
   La inicialización automática se ejecuta una sola vez por montaje. Las filas
   pendientes por cupo permiten reintentar, en lugar de deshabilitar el botón.
5. Volver queda deshabilitado durante la hidratación y registra el cambio de
   dirección antes de la interacción. Conserva el historial y el destino por
   perfil. Se agregó un enlace explícito al inicio del perfil, disponible también
   en celular fuera del menú principal.
6. La ficha de presentación ahora contiene su propia línea de fases; antes podía
   confundirse con la de una ficha real oculta. Las fichas reales conservan una
   línea por confirmar durante la carga y el semáforo mientras consultan la fuente.
   No se inventan fases ni vencimientos. Se reutiliza el componente aprobado, sus
   colores, textos de incertidumbre y metodología.
7. La consulta pública prepara la solicitud con el mismo identificador de sesión
   que usa para consultar: recupera respuestas completas recientes antes de gastar
   cupo y evita enviar una consulta que ya sabe que será rechazada por cupo cero.
   Se conserva la vigencia de cinco minutos y la validación existente que excluye
   reservas, errores y respuestas parciales. No se cambian límites ni credenciales.

## Verificación

- Lint: `node node_modules/eslint/bin/eslint.js .`, aprobado.
- TypeScript: `node node_modules/typescript/bin/tsc --noEmit`, aprobado.
- `node --test --test-isolation=none tests/*.test.mjs`: 225 aprobadas.
- Pytest: 169 aprobadas con el Python del entorno virtual del proyecto. El Python
  global tiene un plugin Tavern incompatible; no se usa para la ejecución final.
  La ejecución final mediante `pytest.main` deshabilitó la caché y dejó heredar
  permisos a las carpetas temporales bajo `output/qa-linea1-pytest-heredado`.
  El ajuste de `os.mkdir` se limitó a ese directorio en el proceso de pruebas;
  no se modificó el código Python ni las pruebas.
- Registros: `output/qa-linea1-node.txt` y `output/qa-linea1-pytest.txt`.

## Límites de la aceptación

Se intentó iniciar Next para verificar con Playwright desde una copia de código
aislada, sin archivos `.env`. El entorno rechazó la creación del proceso con
`spawn EPERM`. No se certifica el recorrido completo en navegador, la desaparición
de todas las FALLA en producción ni igualdad visual con el video. Se conservó el
diseño existente; no se contó con un archivo audiovisual nuevo para compararlo.
La revisión automática de aprobación bloqueó por política la eliminación de la
copia temporal; permanece en `output/playwright/linea1-web`.

Un cupo agotado legítimamente sigue dejando las filas pendientes: esta corrección
no repone unidades consumidas ni garantiza completar las dos cargas del informe
sin capacidad disponible. También siguen siendo posibles rechazos de la fuente
o una carrera entre solicitudes concurrentes por el último cupo; no se ocultan.

No se leyeron los directorios prohibidos ni archivos `.env`, no se enviaron datos
a servicios externos y no se incorporaron funciones de IA.
