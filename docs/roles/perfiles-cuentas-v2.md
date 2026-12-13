# Perfiles y cuentas — versión 2

Entrega local del 12 de diciembre de 2026. No se hicieron commits, push ni despliegues.

## Resultado

Ingreso por correo sin selector de rol; registro ciudadano corto y solicitud profesional desplegable; cuenta con permisos en lenguaje sencillo; ocho usuarios de ejemplo; navegación y bloqueo por URL; vista ciudadana básica; auditor de solo lectura; panel de equipo para socio y jefe; retiro con confirmación o solicitud; despacho con consolidado sin duplicados, solicitudes ficticias y verificador en memoria.

Las carteras, fechas, enlaces y términos se separan por cuenta. Reingresar no repone los procesos eliminados ni reinicia las revisiones. Se conservan los documentos previos de metodología y formato.

## Verificación profesional y alcance

La demostración usa exclusivamente correos @example.com y deja la verificación pendiente. Los ejemplos no se envían a Croma. El ingreso local no acredita identidad ni es autenticación para un servicio público.

La ruta `web/app/api/cuentas/verificar/route.ts` valida entradas y mantiene `CROMA_API_KEY` en el servidor. El adaptador contempla tarjeta, registro de abogado y directorio de despachos, con pruebas simuladas de coincidencia, falta de coincidencia, caída y respuesta incompleta.

El contrato publicado de [SIRNA en Croma](https://docs.usecroma.com/guides/colombia/sirna.md) exige documento de identidad en `/co/sirna/lawyer/v1`; para tarjeta profesional ofrece `/co/sirna/card/v1`. El formulario conserva el requisito de no pedir cédula y usa la variante por tarjeta. El adaptador también admite la variante por documento, sin guardarlo. La respuesta documentada no prueba la titularidad de un correo: el verificador del despacho está rotulado como simulación y no acredita representación procesal.

El [directorio de despachos](https://docs.usecroma.com/guides/colombia/rama-judicial.md) se contrasta por código y correo, no solamente por dominio. Una coincidencia de directorio tampoco acredita control del buzón. No se ejecutaron consultas reales a estos servicios.

## Validación

- `pnpm install`: correcto.
- `pnpm lint`: correcto, sin errores ni advertencias de ESLint.
- `pnpm build`: correcto. Persiste la advertencia previa de `metadataBase` para imágenes sociales.
- `pnpm test`: 59 pruebas correctas, incluida la matriz de rutas de los 20 roles.
- `uv run ruff check src tests scripts`: correcto.
- `uv run pytest -q`: 139 pruebas correctas.
- `uv run python scripts/verificar_datos_ficticios.py`: sin radicados ni correos reales.
- Complejidad de los nuevos módulos de acceso, sesión, verificación y retiro comprobada con ESLint: máximo 9.
- Playwright: ingreso y bloqueo por URL de los siete perfiles solicitados; alta ciudadana, cierre y reingreso; alta de abogado pendiente; verificador positivo/negativo sin escritura en almacenamiento; capturas a 390 y 1440 px sin desborde horizontal.

## Registro de cambios y motivos

1. Se revisaron las cuentas, formularios, permisos, documentos de roles y reglas de Next.js instaladas.
2. Se escribieron y observaron fallar pruebas de acceso e ingreso antes de implementar las funciones.
3. Se centralizaron permisos de navegación y destino inicial; se agregó el registro local de cuentas para permitir reingreso.
4. Se separaron el alta ciudadana y la solicitud profesional; se documentó la diferencia contractual entre tarjeta y documento en Croma.
5. Se aplicaron vistas y controles por perfil; pruebas previas reprodujeron asignación indebida de rol, escritura del auditor y falta de aislamiento.
6. La inspección visual detectó duplicados del consolidado por carteras de usuarios distintos; una prueba reprodujo 28 entradas para nueve radicados y se corrigió la causa.
7. Se sincronizó la matriz Python con la web. Se actualizó la prueba existente de consulta para contemplar el contraste público ya presente, sin editar su ruta. Se ajustó la prueba de barra móvil para la sesión anónima.
8. Se reemplazó el radicado no reconocido de la portada por uno ficticio permitido y se corrigió su enlace de ingreso.
9. Se ejecutaron los controles, los recorridos de navegador y la revisión visual. Los cinco archivos excluidos del encargo permanecen sin cambios.

## Capturas

- ingresar: [390 px](../../output/playwright/perfiles/ingresar-390.png) · [1440 px](../../output/playwright/perfiles/ingresar-1440.png).
- crear-cuenta: [390 px](../../output/playwright/perfiles/crear-cuenta-390.png) · [1440 px](../../output/playwright/perfiles/crear-cuenta-1440.png).
- mi-cuenta: [390 px](../../output/playwright/perfiles/mi-cuenta-390.png) · [1440 px](../../output/playwright/perfiles/mi-cuenta-1440.png).
- despacho: [390 px](../../output/playwright/perfiles/despacho-390.png) · [1440 px](../../output/playwright/perfiles/despacho-1440.png).

## Archivos tocados

- `src/atalaya/permisos.py`
- `web/app/api/cuentas/verificar/route.ts`
- `web/app/consulta/page.tsx`
- `web/app/crear-cuenta/page.tsx`
- `web/app/despacho/page.tsx`
- `web/app/ingresar/page.tsx`
- `web/app/layout.tsx`
- `web/app/mi-cuenta/page.tsx`
- `web/app/page.tsx`
- `web/components/AgendaLectura.tsx`
- `web/components/CarteraLocal.tsx`
- `web/components/CrearCuenta.tsx`
- `web/components/Despacho.tsx`
- `web/components/EntrarDemo.tsx`
- `web/components/Ingresar.tsx`
- `web/components/MiCuenta.tsx`
- `web/components/Navegacion.tsx`
- `web/components/Organizacion.tsx`
- `web/components/Planeador.tsx`
- `web/components/ProcesosBasicos.tsx`
- `web/components/Registro.tsx`
- `web/components/RetiroProceso.tsx`
- `web/components/SesionCuenta.tsx`
- `web/components/TableroTerminos.tsx`
- `web/data/permisos.json`
- `web/lib/acceso.ts`
- `web/lib/cartera.ts`
- `web/lib/cuentas.ts`
- `web/lib/demo-cuentas.ts`
- `web/lib/despacho-demo.ts`
- `web/lib/retiros.ts`
- `web/lib/verificacion-profesional.ts`
- `web/package.json`
- `web/tests/consulta.test.mjs`
- `web/tests/cuentas-perfiles.test.mjs`
- `web/tests/feed.test.mjs`
- `docs/roles/perfiles-cuentas-v2.md` (este informe).
- `output/playwright/perfiles/` (ocho capturas y guiones de comprobación).
