# Corrección local del informe qa_video2 — 13 de diciembre de 2026

## Hallazgos y acciones

- V-050, escritorio y celular: la marca ya es un SVG visible. `Locator.inner_text()` solo admite elementos HTML. No se reemplazó el dibujo de la marca para acomodarlo a esa llamada incorrecta.
- V-074, escritorio: el verificador incurre en el mismo error al leer un `path` SVG. Además, dos trazos horizontales tienen alto geométrico cero: su visibilidad no se debe juzgar únicamente con `is_visible()` del trazado. La prueba comprueba el SVG visible, seis trazos con longitud y un trazo pintado (`stroke`).
- V-074, celular: el CSS ocultaba todo el SVG y apilaba las fuentes. Se conserva la distribución de tres columnas con tamaños adaptados al celular y seis conexiones visibles.
- Versiones y montaje Hoy, escritorio y celular: la etiqueta envolvía el selector y sus opciones. El nombre incorporaba “Primer videoSegundo video”, por lo que la búsqueda exacta no encontraba el control. `aria-labelledby` lo asocia exclusivamente con el texto visible “Video de referencia”. Se conservan las opciones y sus manejadores.
- Semáforo, escritorio/Abogado: la tarjeta profesional ya incluye el indicador. El registro muestra una bandeja de solo 536 caracteres inmediatamente antes del error; el verificador espera 700 ms fijos y consulta `count()` sin esperar las tarjetas. Se reprodujo el caso con una tarjeta real renderizada que llega a los 900 ms: esperar su presencia permite comprobar el semáforo y los 11 nodos de la línea de fases.

No se modificaron el guion, las fases, los indicadores, Buscar proceso ni Volver. No se agregaron servicios ni textos de inteligencia artificial. Los cambios están limitados a `web/`; no hubo commit, push ni despliegue.

## Verificación

Se reprodujeron en navegador el nombre incorrecto del selector y las conexiones ocultas a 390 px antes del cambio. Después se verificaron el nombre corregido, la marca, seis conexiones y ausencia de desbordamiento del diagrama a 390 y 1440 px. Se usaron componentes renderizados localmente y el CSS real; esta comprobación no equivale a una prueba integral de navegación e hidratación de Next.

El auxiliar `tests/fixtures/video-qa.mjs` renderiza componentes sin iniciar Next ni cargar archivos de entorno. `tests/test_qa_video_browser.py` contiene las regresiones de navegador. Su lanzamiento local fue bloqueado por permisos de Windows al abrir los canales de Playwright; las comprobaciones equivalentes se ejecutaron con la conexión de navegador disponible. La ejecución de código Playwright y el cambio de tamaño por esa conexión también fueron rechazados por la política automática; se usaron marcos de los anchos indicados y evaluación del DOM.

- Lint: `npm run lint -- --ignore-pattern output/playwright/**`. Se excluyen únicamente los artefactos temporales de esta verificación, una de cuyas carpetas quedó inaccesible por los permisos de creación de pytest.
- TypeScript: `node node_modules/typescript/bin/tsc --noEmit`.
- Node: `node --test --test-isolation=none tests/*.test.mjs`.
- Pytest: 172 pruebas aprobadas con el Python de `.venv`, caché desactivada y carpeta temporal fuera del repositorio. Para evitar el error de permisos de Windows al crear directorios con modo `0700`, el proceso de prueba usó `os.mkdir` con modo `0777`, heredando los permisos del directorio temporal. No se modificaron las pruebas ni la aplicación para ese ajuste de ejecución.

## Límite del informe original

`scripts/qa_rama.py` está fuera de `web/` y quedó intacto. Para repetir ese informe sin falsos negativos, su verificador debe comprobar gráficos SVG sin `inner_text()` y esperar las tarjetas antes de contar semáforos. Estas correcciones de comprobación están reflejadas en las nuevas pruebas de navegador; no se afirma que el script original produzca cero FALLA.
