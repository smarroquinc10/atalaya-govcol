# Cuentas y cartera: estado de implementación

Fecha: 12 de diciembre de 2026. Entrega parcial; no es un piloto listo para datos reales.

## Cambios verificables

- Modelo SQLAlchemy y migración 0002: usuarios, organizaciones, membresías, vigencia, revocación, responsable, suplente, casos multiradicado, revisiones y bitácora. La migración 0001 permanece intacta.
- Matriz de permisos en Python y copia comprobada para el navegador; pruebas de lectores, asignados, reserva, vigencia y revocación.
- Registro local, administración local de miembros y cuentas de ejemplo. Adaptadores de repositorio local y Supabase preparados; SQL y semilla remotos sin aplicar.
- Lectura Excel/CSV en Web Worker, aislamiento de filas inválidas, exportación neutralizada y fecha de corte. Se conserva SheetJS 0.20.3, licencia Apache-2.0, ya presente en el trabajo inicial.
- Actuaciones identificadas por fuente e identificador externo cuando existe, con huella SHA-256 en la web, historial de correcciones y detección de desaparición solo ante respuestas completas. El motor Python deja de fusionar identidades de fuentes diferentes por coincidencia textual.
- Reserva de origen excluida de la consulta individual y por lotes, con respuesta distinta de no encontrado. Se mantienen partes y anotaciones públicas.
- Línea base de importación y revisión en lote con deshacer y bitácora local. Abrir enlaces conserva una marca de lectura independiente de la revisión.
- Fases y percentiles en Python y TypeScript; línea proporcional en la ficha local y estimación a partir de cinco procesos cerrados de la cartera de ejemplo.
- Tablero con filtros combinables, conteos, chips, URL y lista virtualizada. Exporta la lista filtrada. Prueba de índice con 10.000 procesos.
- Semilla determinista: tres abogados, doce procesos por abogado y tres por fuente; ciudadano con dos procesos. Cinco procesos civiles cerrados permiten mostrar la estimación de ejemplo. Doce PDF ficticios generados localmente.
- Analizador de correo en memoria y comprobaciones puras de respuestas SIRNA ficticias. No realizan consultas ni envían mensajes.

## Pendientes del encargo

1. Integrar el repositorio Supabase en todos los flujos; completar sesión autenticada, sincronización entre navegadores, operaciones transaccionales, políticas de escritura, pruebas RLS en PostgreSQL y autorización de la API por usuario. La web aún persiste localmente. Las cuentas y roles locales no son una barrera de seguridad para uso real.
2. Integrar la matriz en todos los controles y las respuestas privadas; completar equipos, asignaciones, bajas con aprobación, vigencia con reasignación y revocación efectiva de sesiones. Los controles de organización actuales solo simulan la administración local.
3. Completar el perfil de despacho, su verificador web, SIRNA real, directorio oficial, códigos de correo, reverificación y aprobación institucional. No hay una identidad verificada real. La documentación SIRNA indicada no fue accesible en la consulta realizada.
4. Conectar íntegramente la configuración de perfiles a los feeds y a la API privada; completar el portal ciudadano, su glosario y cuotas autenticadas. La consulta ciudadana y las cuentas de ejemplo no constituyen todavía todo ese flujo.
5. Completar filtros de términos, antigüedad, ubicación, jurisdicción, fechas, etiquetas, vistas guardadas y panel inferior móvil; gráficos de ocho semanas, todos los indicadores pedidos y comparación de procesos en una misma escala.
6. Completar la relación fase-término, franjas por fase y visualización multiradicado. El agrupamiento de casos existe en el modelo, no en la interfaz. Las fases se integraron en fichas locales; las fichas antiguas de demostración conservan su estructura.
7. Completar atajos con foco, revisión en fuente oficial, boletín, recordatorios y diferenciación visual integral Nuevo/Visto/Revisado. No hay envíos automáticos.
8. Completar la semilla con estados publicados, audiencias, términos, novedades de hoy y bitácoras por usuario; conectar esa semilla a la API autenticada. Las pruebas actuales validan propiedad en base, no aislamiento de una API de cuentas terminada.
9. Auditar accesibilidad completa. Las comprobaciones móviles realizadas no equivalen a certificación WCAG 2.2 AA.

## Encargo interrumpido

Se encontraron referencias a dos componentes inexistentes: DatosPublicos y TableroTerminos. Se añadieron sus implementaciones mínimas para restablecer la compilación. En el módulo Python de términos se sustituyeron dos construcciones de diccionario señaladas por Ruff. No se terminó el alcance del encargo de formularios y términos.

## Verificación ejecutada

```text
uv run ruff check src tests
All checks passed!

uv run pytest -q
137 passed in 5.90s

uv run alembic upgrade head  [SQLite temporal]
Código de salida 0
uv run alembic current
0002 (head)
uv run alembic check
No new upgrade operations detected.

cd web; node --test tests/*.test.mjs
tests 38; pass 38; fail 0

cd web; pnpm lint
Código de salida 0; 0 errores, 3 advertencias preexistentes en Campo.tsx (_como).

cd web; pnpm build
Compiled successfully; Finished TypeScript; Generating static pages (32/32).
Código de salida 0. Advertencia de metadataBase no configurada.
Se estableció __NEXT_PROCESSED_ENV para evitar que Next cargara archivos .env.

uv run python scripts/verificar_datos_ficticios.py
Sin radicados ni correos reales.

rg: búsqueda de comillas angulares en web/app, web/components y web/lib, archivos .ts/.tsx
Sin coincidencias. Los documentos históricos y comentarios CSS preexistentes aún las contienen.
```

Pruebas de navegador en sesión aislada: entrar como abogado, cartera con doce procesos, ficha con anexos y estimación basada en cinco procesos cerrados. A 390 px, el ancho de la página y el del contenido fueron ambos 390 px. Se revisaron capturas de cartera en escritorio y ficha móvil. Se corrigió una advertencia de navegación de Next colocando los parámetros dinámicos de la ficha dentro de Suspense.

Se ejecutó `ask.py --corregir --solo-local` sobre los textos principales nuevos y los documentos de perfiles y despachos. Los textos de interfaz terminaron con cero hallazgos. Se conservaron los identificadores técnicos que LanguageTool marcó como posibles errores. No se consultaron cuentas ni expedientes reales.

## Límites respetados

Sin commits, push, despliegues ni conexión al proyecto Supabase. No se leyeron archivos .env ni las rutas prohibidas. En la carpeta restringida únicamente se ejecutó ask.py, según la excepción del operador. Se preservó el trabajo previo sin confirmar.
