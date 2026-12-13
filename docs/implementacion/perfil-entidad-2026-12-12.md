# Perfil Entidad: continuación y verificación

Fecha: doce de diciembre de dos mil veintiséis.

Se conservaron los cambios sin commit de la ejecución interrumpida. Se revisaron permisos, cuentas, navegación, bienvenida, cartera compartida y las pantallas de entidad.

## Trabajo realizado

1. Se reprodujo la ausencia de la migración con pytest y la ausencia de la cuenta de entidad con Node. Se completaron ambos elementos.
2. Se añadió Entidad pública de ejemplo con Dirección Jurídica y Seccional Caldas, dos abogados con correos @example.com y procesos del catálogo público. La siembra conserva las modificaciones entre ingresos.
3. Se comprobó que entidad y abogado comparten las actualizaciones del proceso y que un abogado no puede modificar las asignaciones de otro.
4. Se reprodujo y corrigió el permiso de juez sobre un recurso de entidad cuando el contexto indicaba propio. Se validan los datos del almacenamiento antes de mostrarlos o guardarlos.
5. Se preparó la migración sin aplicarla. Las pruebas ejecutan RLS, claves compuestas y disparadores en PostgreSQL desechable mediante PGlite. Comprueban aislamiento, cambios de propietario rechazados, renombrado, traslado de abogado y eliminación de dependencia.
6. Se ajustó el ingreso para abrir siempre el selector de perfiles habilitados, sin conceder perfiles adicionales.
7. Se actualizó SPEC.md y se añadió una versión de diseño para Entidad, conservando los antecedentes.

## Verificación

- TypeScript: `npx tsc --noEmit`, correcto.
- Lint: `npm run lint`, correcto.
- Complejidad: ESLint con límite 9 en Entidad.tsx, entidades.ts y demo-cuentas.ts, correcto tras separar la validación de duplicados.
- Node: todos los archivos se ejecutaron por separado con `node --test --test-isolation=none`. La ejecución conjunta mezcla los cargadores TypeScript y las sustituciones globales de pruebas existentes; se evitó esa interferencia usando un proceso por archivo. Las pruebas modificadas después se volvieron a ejecutar y pasaron.
- Python: 162 pruebas aprobadas. Se usó `.venv/Scripts/python.exe`, sin caché de pytest. Para los temporales se usó una carpeta del proyecto y un ajuste de `os.mkdir` solo en el proceso de verificación: Windows crea con modo 0700 una carpeta inaccesible para este entorno; se usó 0777. No se modificó el código del producto por este problema.
- Build: compiló correctamente; el paso posterior se detuvo con `spawn EPERM`. La comprobación independiente de TypeScript sí pasó. Una precarga desactivó la carga automática de archivos `.env` y bloqueó su lectura.

La migración permanece sin aplicar. La interfaz es una demostración con almacenamiento local; no se afirma integración de producción con Supabase. Sin commit, push ni despliegue. No se leyeron las rutas prohibidas.

La revisión automática bloqueó la eliminación recursiva de carpetas temporales de pruebas por una política del entorno. Se conservaron esas carpetas; los dos archivos auxiliares de esta ejecución se retiraron individualmente.
