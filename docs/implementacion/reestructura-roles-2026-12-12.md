# Reestructura de entrada y roles · 12 de diciembre de 2026

**Estado: implementación local parcial; no aprobada para producción.** Sin commit,
push ni despliegue. No se leyeron archivos privados prohibidos ni archivos de entorno.

## Cambios y evidencia

- Portada y consulta pública comparten entrada múltiple: separadores, Alt+Enter,
  Shift+Enter, Enter, Excel/CSV sin plantilla, arrastre, descarte explicado,
  tres consultas simultáneas, tandas de veinte, continuación y tabla paginada.
- Solo `abogado` y `despacho_judicial` en permisos web/Python y navegación.
  Selector de perfiles habilitados, entrada directa con uno solo y cambio desde
  Mi cuenta. Se retiraron organización, recorrido y pantallas antiguas de ejemplo.
- Tablero, ficha cronológica y agenda comparten el modelo de procesos. Filtros,
  fases normativas reutilizadas, colores con forma/texto, estados vacíos,
  agenda mes/semana/lista y .ics. El Sistema de Audiencias integra resultados
  idempotentes conservando fuente y hora. Popover SIRNA con los dos bloques ordenados.
- Catálogo con diez radicados públicos: los tres de aceptación y ocho identificados
  con el código del despacho solicitado (uno coincide con aceptación). Guarda
  metadatos y enlaces, sin partes, correos personales ni copias de documentos.
  Las referencias históricas no acreditan asignación vigente ni estado activo.
- Se limitó el sondeo de cola: sin solicitudes superpuestas, pausa al terminar,
  fallar o llegar a 24 intentos; reinicio explícito al enviar otro lote. Se conserva
  el modo directo de CargaMasiva y no se modificaron la ruta de consulta en vivo,
  el respaldo CPNU, el cupo en memoria ni fases-normativas.json.
- La corrección SQL y su prueba estática ya estaban en el árbol al iniciar. Se
  conservaron y se añadió prueba ejecutable contra PostgreSQL embebido que rechaza
  cambios de ambos propietarios y comprueba que el propietario original permanece.
- SPEC y diseño tienen una versión nueva con las decisiones definitivas.

Fuentes del catálogo: enlaces individuales en `web/data/casos-reales.json`.
Entre ellas, el [auto del proceso con diligencia publicada](https://publicacionesprocesales.ramajudicial.gov.co/c/document_library/get_file?groupId=6098902&uuid=d3a19243-68a5-fa27-856e-b27af4c83cd3)
identifica fecha y hora del remate. No se calculó un término a partir de ese aviso.
La consulta directa CPNU desde la terminal fue rechazada por la red del entorno.

## Verificación

| Comprobación | Resultado |
|---|---|
| `web: pnpm lint` | Pasa, sin errores de lint |
| TypeScript directo, después de `next typegen` | Pasa |
| `web: pnpm build` | Compila; bloqueado después por `spawn EPERM` al iniciar TypeScript |
| `web: pnpm test` | Bloqueado por `spawn EPERM` del ejecutor |
| Los 25 archivos `web/tests/*.test.mjs`, ejecutados individualmente con Node | Pasan |
| Política SQL con PGlite y cambios de propietario | Pasa |
| `uv run ruff check src tests scripts` | Bloqueado: acceso denegado a la caché de uv |
| `uv run pytest -q` | Bloqueado por la misma caché; no se certifican pruebas Python |
| `uv run python scripts/verificar_datos_ficticios.py` | Bloqueado por la misma caché |
| `python scripts/verificar_datos_ficticios.py` | Pasa con la excepción acotada del catálogo público |
| Playwright conectado | Perfil del navegador ocupado; no se cerró la sesión ajena |
| Script local de Playwright | Falta el paquete `playwright`; no se instalaron dependencias |

Pruebas nuevas: entrada/separadores, Excel con y sin encabezado, descarte,
consulta automática del lote, concurrencia y continuación; perfiles habilitados;
urgencia por fecha y filtros combinados; bloques SIRNA; agenda, integración
idempotente de audiencias y conservación de hora en .ics. Las primeras pruebas de
acceso público y del contenido de la nota se observaron fallar antes del cambio.

## Pendientes que impiden declarar el encargo terminado

1. Ejecutar los comandos completos con el orquestador y Node compatible. El pnpm
   de esta estación declara Node 20; Node directo declara 24. No se alteró el entorno.
2. Capturas a 390 y 1440 px, prueba de teclado, arrastre y consola real sin errores.
   No hay capturas aprobadas. `web/scripts/verificar-roles.mjs` prepara el recorrido,
   verifica desbordes y genera evidencia cuando haya Playwright y servidor disponibles.
   Ejecutar desde web con `node scripts/verificar-roles.mjs`; ATALAYA_URL permite
   indicar el servidor local. La captura del popover exige abogados publicados
   en la ficha; no se inventa un vínculo para producirla.
3. Completar consultas en vivo de los tres radicados de aceptación y actualizar
   cobertura actual de los ocho procesos del despacho. Dos radicados de aceptación
   siguen pendientes de respuesta en el catálogo; las referencias históricas son parciales.
4. Acreditar representación real como apoderado y abogados vinculados con sus
   verificaciones SIRNA/correo. Los dos orígenes están modelados, pero no se atribuyó
   representación a cuentas de ejemplo. No hay directorio de correos extraído de SIRNA.
5. Proveer datos verificables de autos por proferir, carga activa y nuevas audiencias.
   La vista informa ausencia de datos; no simula esos indicadores. Activo requiere
   confirmación explícita. Las publicaciones recientes usan siete días y las fases
   muestran duración observada sin convertirla en plazo legal.
6. Integrar autenticación real por correo y acreditación del perfil del lado servidor.
   El ingreso actual es local con cuentas @example.com; los permisos visuales y
   localStorage no sustituyen una sesión autenticada. La nota SIRNA está preparada
   para resultados acreditados, pero no ejecuta una verificación nueva por abogado.
7. Revisión visual y de accesibilidad. Las horas de agenda usan Bogotá y los enlaces
   profundos abren la tanda de diez que contiene la actuación. No se afirma
   cumplimiento de accesibilidad ni ausencia de errores de consola sin esa revisión.

## Archivos tocados

Se incluyen los cambios previos de SQL y entrada múltiple conservados al iniciar.

- `SPEC.md`
- `docs/diseno/README.md`
- `docs/diseno/lenguaje.md`
- `docs/diseno/reestructura-roles-2026-12-12.md`
- `docs/implementacion/reestructura-roles-2026-12-12.md`
- `scripts/verificar_datos_ficticios.py`
- `src/atalaya/permisos.py`
- `supabase/migrations/202612120004_carteras_aisladas.sql`
- `supabase/tests/carteras.sql`
- `tests/test_migraciones.py`
- `tests/test_permisos.py`
- `tests/test_verificar_datos_ficticios.py`
- `web/app/agenda/page.tsx`
- `web/app/bandeja/page.tsx`
- `web/app/consulta/page.tsx`
- `web/app/docs/legal/politica-tratamiento/page.tsx`
- `web/app/fuentes/page.tsx`
- `web/app/globals.css`
- `web/app/mapa-del-sitio/page.tsx`
- `web/app/organizacion/page.tsx`
- `web/app/page.tsx`
- `web/app/proceso/[id]/page.tsx`
- `web/app/seguridad/page.tsx`
- `web/app/seleccionar-perfil/page.tsx`
- `web/app/terminos-de-uso/page.tsx`
- `web/app/transparencia/page.tsx`
- `web/components/AgendaConsolidada.tsx`
- `web/components/AgendaLectura.tsx`
- `web/components/AgendaVista.tsx`
- `web/components/AudienciasConsulta.tsx`
- `web/components/CargaMasiva.tsx`
- `web/components/CarteraLocal.tsx`
- `web/components/CasoPortada.tsx`
- `web/components/ConsultaMultiple.tsx`
- `web/components/CrearCuenta.tsx`
- `web/components/Despacho.tsx`
- `web/components/EntrarDemo.tsx`
- `web/components/FeedInicio.tsx`
- `web/components/FeedLocal.tsx`
- `web/components/FichaProceso.tsx`
- `web/components/Ingresar.tsx`
- `web/components/LineaTiempo.tsx`
- `web/components/MiCuenta.tsx`
- `web/components/Navegacion.tsx`
- `web/components/NotaSirna.tsx`
- `web/components/Organizacion.tsx`
- `web/components/Pie.tsx`
- `web/components/Recorrido.tsx`
- `web/components/Registro.tsx`
- `web/components/RevisionDemo.tsx`
- `web/components/SelectorPerfil.tsx`
- `web/components/SesionCuenta.tsx`
- `web/components/TableroCartera.tsx`
- `web/components/TableroProfesional.tsx`
- `web/components/TableroTerminos.tsx`
- `web/data/casos-reales.json`
- `web/data/permisos.json`
- `web/lib/acceso.ts`
- `web/lib/cartera.ts`
- `web/lib/consulta-multiple.ts`
- `web/lib/consulta-publica.ts`
- `web/lib/cuentas.ts`
- `web/lib/demo-cuentas.ts`
- `web/lib/integrar-audiencias.ts`
- `web/lib/modo.ts`
- `web/lib/perfiles.ts`
- `web/lib/seleccion-perfil.ts`
- `web/lib/seo.ts`
- `web/lib/verificacion-profesional.ts`
- `web/lib/vistas-proceso.ts`
- `web/next.config.ts`
- `web/scripts/verificar-roles.mjs`
- `web/tests/confianza.test.mjs`
- `web/tests/cuentas-perfiles.test.mjs`
- `web/tests/entrada-multiple.test.mjs`
- `web/tests/feed.test.mjs`
- `web/tests/nota-sirna.test.mjs`
- `web/tests/reestructura-roles.test.mjs`
- `web/tests/refinamiento.test.mjs`
- `web/tests/revision-externa.test.mjs`
