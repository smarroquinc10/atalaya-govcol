# Recorrido para revisores — 12 de diciembre de 2026

## Resultado

Implementación local; sin commit, push ni despliegue. La producción no contiene estos cambios hasta que se desplieguen.

- Barra persistente debajo del aviso independiente, cuatro perfiles, estado activo expresado en texto, botones de 44 px y desplazamiento horizontal.
- Ciudadano cierra la sesión y abre `/consulta` con `17001310300520260010500` precargado. La consulta conserva su llamada real a `/api/consulta`.
- Abogado abre `/bandeja`; Juzgado abre `/despacho`, con código `170013103005` y sus ocho procesos del catálogo.
- Entidad conserva dos dependencias y tiene cuatro abogados de ejemplo, con dos procesos públicos asignados a cada uno. Las asignaciones no acreditan pertenencia ni representación.
- Navegación por dependencia y abogado mediante parámetros de URL reactivos.
- Explicación Qué está viendo en las cuatro pantallas principales. El resumen explica por qué puede faltar un vencimiento.
- Si faltan carteras, procesos, dependencias o miembros de ejemplo, se completan sin reemplazar las anotaciones conservadas. Reiniciar recorrido, en Ayuda, restaura los ejemplos y elimina sus datos privados auxiliares, sin borrar otras cuentas.
- Bienvenida cambia con el perfil y puede reabrirse desde Ayuda; se eliminó la segunda instancia que duplicaba la bienvenida de Entidad.
- Se conservaron las pantallas del video, los avisos legales, las fuentes y las rutas del servicio de consulta.

## Registro de trabajo y motivo

1. Se leyeron `web/AGENTS.md`, la skill `ub-mode` y las guías locales de Next para componentes cliente y navegación. Se aplicó también la skill `playwright` para la revisión visual y de navegación.
2. Se comprobó la siembra inicial: dos abogados en Entidad y paso obligatorio por el selector. Se añadió primero una prueba del recorrido directo, reparación e idempotencia; falló porque no existía el servicio de recorrido.
3. Se implementó el servicio y se amplió la siembra; la prueba pasó. Se agregaron cobertura de migración de la siembra anterior, conservación de anotaciones y reinicio.
4. Se integraron barra, explicaciones, consulta precargada y filtros. La prueba en navegador detectó una bienvenida desactualizada al cambiar de perfil; se corrigió su ciclo de montaje por cuenta y parámetros.
5. Se probó el renderizado de las páginas reales para todos los enlaces de la navegación de cada perfil. Las pruebas solo sustituyen la frontera `connection()` de Next y suministran el almacenamiento del navegador; no sustituyen la lógica ni el contenido de las páginas.
6. La ejecución de Node sin aislamiento reveló contaminación entre pruebas: adaptadores TypeScript con opciones incompatibles y objetos `window` simulados que afectaban a PGlite. `tests/00-entorno.test.mjs` restablece esas fronteras antes de cada prueba. No se relajaron las aserciones de permisos ni las pruebas SQL.
7. Una prueba exigió explicación de Sin dato en el resumen de Entidad, falló por ausencia del texto y pasó después de añadirlo.
8. Se recorrieron las rutas con el navegador, se probaron los botones de perfil, dependencia, abogado y reinicio y se verificó la reparación tras borrar exclusivamente los datos del origen local de prueba.
9. Se hizo una consulta pública de lectura en producción: HTTP 200, `ok: true`, `encontrado: true`, fuente Rama Judicial vía Croma, siete actuaciones. No se copiaron datos personales de la respuesta al informe.
10. No se leyeron los archivos ni directorios prohibidos por el operador. El servidor de revisión omitió la carga de archivos de entorno. No se instalaron plugins. No se encontraron herramientas crapper/dryer/mutator en las herramientas disponibles ni en la búsqueda puntual del catálogo.

## Verificación

- `pnpm lint`: correcto.
- `pnpm exec tsc --noEmit`: correcto.
- `node --test --test-isolation=none`: 153 pruebas aprobadas.
- `uv run pytest`: se intentó; la caché y los directorios temporales predeterminados fallaron por permisos de Windows. Se ejecutaron las mismas 162 pruebas con `uv run python`, caché dentro del proyecto, caché de pytest desactivada y creación temporal de directorios con el modo predeterminado de Windows, evitando el modo 0700 que quedaba inaccesible al proceso de pruebas: 162 aprobadas. El ajuste fue solo del proceso de pruebas, sin cambios al backend ni a las pruebas Python.
- `git diff --check`: correcto.

Rutas con contenido verificadas en navegador local:

| Perfil | Rutas |
| --- | --- |
| Ciudadano | `/`, `/consulta`, `/fuentes`, `/ayuda`, `/ingresar`, `/privacidad`, `/terminos-de-uso`, `/accesibilidad`, `/mapa-del-sitio`, `/estado-fuentes`, `/seguridad`, `/crear-cuenta`, `/transparencia` |
| Abogado | `/bandeja`, `/consulta`, `/agenda`, `/terminos`, `/ayuda`, `/registrar`, `/cartera`, `/mi-cuenta`, `/fuentes`, `/como-funciona`, `/proceso/17001310300520260010500` |
| Entidad | `/entidad`, `/entidad/dependencias`, `/entidad/procesos`, `/agenda`, `/consulta`, `/ayuda`, `/mi-cuenta`, ficha pública; filtros `dependencia=juridica` y `abogado=juridica2@example.com` |
| Juzgado | `/despacho`, `/consulta`, `/agenda`, `/ayuda`, `/mi-cuenta`, `/seleccionar-perfil`, `/registrar`, `/cartera` |

La ficha pública inicialmente falló porque el entorno no permite crear procesos secundarios de Node. Se verificó después con trabajadores de Next en hilos, sin cambios en la configuración del proyecto. Las rutas tuvieron contenido real de la aplicación y barra visible.

## Límites de la revisión

- La revisión automática rechazó `browser_run_code_unsafe` y el cambio de tamaño de la ventana porque requieren aprobación, deshabilitada en esta sesión. Se continuó con navegación, clics y lectura del DOM permitidos. No se afirma una prueba completa con viewport móvil: se midieron los cuatro botones (44 px), la posición persistente al desplazarse y `overflow-x: auto`.
- React en desarrollo emitió su aviso de `eval` bloqueado por la política del sitio. Se mantuvo esa política; Turbopack permitió probar la aplicación. React indica que no usa esa función de depuración en producción.
- pnpm anunció que su lanzador utiliza Node 20, aunque el comando `node` de las pruebas utiliza Node 24.16.0. Lint, TypeScript y las pruebas finalizaron correctamente.
- Los datos reales siguen siendo copias parciales con fuente y fecha. No se inventaron actuaciones, partes, audiencias ni plazos faltantes.

- La política automática bloqueó la limpieza recursiva de los temporales generados por esta revisión. Quedaron sin eliminar: .tmp-recorrido-pytest-3, .tmp-recorrido-tests-2, .tmp-uv-recorrido, pytest-cache-files-9c9pofzz, pytest-cache-files-wbyw0r_8 y web/.tmp-recorrido-node.log (según existencia). No se intentó eludir el bloqueo. El servidor local de prueba se detuvo.
