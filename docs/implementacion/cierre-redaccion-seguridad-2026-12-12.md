# Cierre de redacción y seguridad — 12 de diciembre de 2026

Continuación desde `5662b5d`. Se revisaron los commits publicados desde
`9197cd0`; no se repitió la implementación de ingreso, perfiles, fases ni semáforo.
Durante la ejecución aparecieron tres commits externos, hasta `934b986`, sobre
carga masiva y respaldo del cupo en memoria. Se conservaron y se repitieron las
comprobaciones sobre ese estado combinado. Esta ejecución no hizo commits, push
ni despliegues. La ruta
`web/app/api/consulta/route.ts` conserva íntegro su contenido y el respaldo público
de CPNU.

## Cambios funcionales

- Documentos SAMAI: antes de sellar, la ruta exige que la identificación visible
  de la página oficial corresponda al radicado solicitado. Rechaza ausencia,
  discrepancia, identificadores de más de 23 dígitos y datos presentes solo en
  elementos ocultos o scripts. No usa el radicado aportado por el usuario como
  prueba de correspondencia. Si la página no permite confirmar la identidad,
  devuelve un error y no sella.
- Cola: cada lote conserva la IP obtenida mediante `ipCliente`. Cada radicado
  que el trabajador intenta consultar reserva una unidad contra esa IP en el
  contador configurado; dos radicados consumen dos unidades, sin sumar una reserva
  adicional al crear el lote. Se admiten hasta cinco lotes nuevos por IP y día
  de Colombia. Reenviar el mismo lote no lo duplica; no permite cambiar su IP ni
  superar 300 radicados mediante adiciones sucesivas. Los lotes heredados sin IP
  no se ejecutan automáticamente: requieren crear un lote nuevo. Un cuerpo
  excesivo devuelve 413; el límite de lotes devuelve 429.
- Políticas: la migración correctiva `202612120004_carteras_aisladas.sql` exige
  pertenencia o administración previa del caso y asignaciones al propio usuario
  o a miembros activos de su organización. También protege las actualizaciones.
  La lectura de casos queda ligada a carteras propias o de la organización.
  Se probó en PostgreSQL embebido; no se aplicó a un servicio externo.
- Acceso a expedientes: `/solicitar-acceso` prepara un borrador y abre la
  aplicación de correo del abogado. No envía mensajes, no guarda el formulario
  y no crea un directorio. La bandeja del despacho explica la recepción en su
  correo institucional y las comprobaciones previas a decidir el acceso. La
  bandeja de Atalaya sigue mostrando ejemplos ficticios; no se conectó un buzón.
- Accesibilidad: se conservó la barra existente y se actualizó el enlace del
  Centro de Relevo al servicio vigente, Signos en Red. El dominio anterior no
  resolvió; el nuevo respondió HTTP 200.

La tarjeta vigente no prueba por sí sola el control del correo ni la
representación en un expediente. La solicitud preparada no presenta esas
comprobaciones como realizadas. El procedimiento conserva el envío desde la
cuenta del abogado y la decisión del despacho, conforme a la orientación de
[la Rama Judicial sobre solicitudes de acceso](https://www.ramajudicial.gov.co/documents/7878225/32669557/ACCESO%2BA%2BEXPEDIENTES.pdf/937f26ad-35ba-4bac-8e2b-2955fc47286e).
El servicio de interpretación vigente se contrastó con
[MinTIC: Signos en Red](https://ticsinbarreras.mintic.gov.co/791/w3-propertyvalue-339742.html)
y con su [portal oficial](https://signosenred.gov.co/).

## Revisión editorial

Se extrajo `inner_text` de las ocho rutas solicitadas con Playwright en Python.
Se revisaron tanto la entrada sin cuenta como las vistas internas con la cuenta
ficticia de abogado. La agenda incluye su vista propia y su demostración.
Se ejecutó `ask.py --corregir ... --idioma es` sobre cada archivo y sobre
README, SPEC, visión, transparencia y defensa ante el jurado.
Los textos y revisiones se conservan fuera del repositorio en:

```text
C:/Users/FGN/AppData/Local/Temp/claude/s/452108493658/scratchpad/textos/
```

Se aplicaron correcciones de puntuación, concordancia, referencias ambiguas,
registro y coherencia con el código. Se eliminaron afirmaciones de oficialidad
sin soporte y contradicciones sobre términos, datos públicos y almacenamiento.
Se conservaron los nombres oficiales, los identificadores de código y los
marcadores de entidad y contacto pedidos por el operador. Se descartó una
sugerencia de cambiar 2026 por 2025 sin fundamento. No se sustituyeron las
comillas inglesas por las angulares sugeridas por algunos informes.

## Comprobaciones

```text
pnpm lint: salida 0
pnpm build: salida 0; 53/53 páginas generadas
pnpm test: 90 aprobadas; 0 fallidas
uv run pytest: 155 aprobadas
uv run python scripts/verificar_datos_ficticios.py: Sin radicados ni correos reales.
Búsqueda de comillas angulares en las rutas solicitadas: 0 coincidencias.
Complejidad de las funciones nuevas y de seguridad modificadas: máximo 9.
```

Las pruebas de regresión fallaron antes de corregir los comportamientos:
radicado sin verificar aceptado; IP ausente; asociación de caso ajeno permitida;
migración de cola incompleta; reinicio diario fuera de la medianoche colombiana;
cuerpo excesivo confundido con cupo agotado. La prueba del flujo de solicitud
se añadió antes del componente. Las pruebas SQL cubren además asignaciones
activas, vencidas y ajenas, actualizaciones y repetición de la migración.

Se ejecutó axe con criterios WCAG 2.1 AA en nueve rutas, sin cuenta y con cuenta
ficticia, y en el formulario de solicitud: sin infracciones detectadas. Se
comprobaron teclado, persistencia, alto contraste y letra al 150 %. Las capturas
cubren inicio, bandeja, ficha y agenda a 390 y 1440 píxeles, sin desbordamiento
horizontal ni infracciones automáticas en la comprobación de contraste ampliada.
Este recorrido no equivale a una certificación integral de accesibilidad.

El recorrido no cargó recursos de analítica ni rastreadores externos. Las fuentes
tipográficas se sirvieron localmente. `curl -I` confirmó CSP con
`frame-ancestors 'none'`, HSTS, `nosniff`, Referrer-Policy, Permissions-Policy y
X-Frame-Options. El puerto 3400 estaba ocupado; se usó el 3401 y se detuvo
únicamente el servidor creado para esta revisión.

Evidencias locales, excluidas de git:

- `output/verificacion/lint-cierre.txt`, `build-cierre.txt`, `web-test-cierre.txt`
  y `pytest-cierre.txt`.
- `output/verificacion/axe-cuenta-antes.json`, `contraste-150.json`,
  `peticiones-externas.json` y `cabeceras.txt`.
- `output/playwright/cierre-*-390-contraste-150.png` y
  `cierre-*-1440-contraste-150.png`.
- `output/playwright/cierre-solicitud-390.png` y `cierre-solicitud-1440.png`.

## Lo que requiere operación externa

No se declara habilitado el cifrado de las escrituras privadas de cuentas reales:
el servicio autenticado y la migración de datos existentes no están en operación.
La cola y el registro necesitan almacenamiento persistente común y un
trabajador continuo. El respaldo del cupo en memoria incorporado por los commits
externos funciona por proceso; no sustituye un contador persistente compartido
entre instancias. No se desplegaron servicios ni se instaló un programador. Se conserva
la información pública existente sobre estas limitaciones.

Se repitió el ensayo RFC 3161 con una captura exclusivamente ficticia. FreeTSA
respondió HTTP 500; no hay firma externa verificada. Este ensayo externo fallido
se registra por separado de las suites locales aprobadas. No se atribuye valor
probatorio al resultado. La aceptación de acceso SIRNA real y de recepción en
un buzón requiere identidad, correo y representación comprobados por el despacho;
no se simularon como hechos.

## Archivos y número de correcciones

El conteo editorial registra cada sustitución aplicada; una adenda se cuenta
como un bloque. No cuenta líneas reformateadas ni sugerencias descartadas.
Los archivos nuevos de implementación, pruebas y soporte figuran con cero
correcciones editoriales: su incorporación se describe como cambio funcional.


| Archivo | Correcciones editoriales |
|---|---:|
| `README.md` | 18 |
| `SPEC.md` | 25 |
| `docs/defensa-jurado.md` | 15 |
| `docs/implementacion/cierre-redaccion-seguridad-2026-12-12.md` | 0 |
| `docs/legal/politica-tratamiento.md` | 1 |
| `docs/legal/tratamiento-datos.md` | 7 |
| `docs/transparencia.md` | 14 |
| `docs/vision.md` | 18 |
| `supabase/migrations/202612120004_carteras_aisladas.sql` | 0 |
| `supabase/tests/carteras.sql` | 0 |
| `web/app/api/consulta/cola/route.ts` | 0 |
| `web/app/api/documentos-samai/route.ts` | 0 |
| `web/app/como-funciona/page.tsx` | 4 |
| `web/app/despacho/[codigo]/page.tsx` | 0 |
| `web/app/fuentes/page.tsx` | 3 |
| `web/app/mapa-del-sitio/page.tsx` | 1 |
| `web/app/page.tsx` | 7 |
| `web/app/proceso/[id]/page.tsx` | 2 |
| `web/app/seguridad/page.tsx` | 1 |
| `web/app/solicitar-acceso/page.tsx` | 0 |
| `web/components/Actuacion.tsx` | 1 |
| `web/components/AgendaVista.tsx` | 3 |
| `web/components/BarraAccesibilidad.tsx` | 4 |
| `web/components/CargaMasiva.tsx` | 1 |
| `web/components/Despacho.tsx` | 0 |
| `web/components/FeedLocal.tsx` | 1 |
| `web/components/MiCuenta.tsx` | 0 |
| `web/components/Pie.tsx` | 6 |
| `web/components/Planeador.tsx` | 1 |
| `web/components/Recorrido.tsx` | 1 |
| `web/components/Registro.tsx` | 1 |
| `web/components/SolicitudAcceso.tsx` | 0 |
| `web/components/TableroTerminos.tsx` | 1 |
| `web/components/portada/Convergencia.tsx` | 1 |
| `web/content/legal/politica-tratamiento.md` | 1 |
| `web/data/demo.ts` | 9 |
| `web/lib/cola-configurada.ts` | 0 |
| `web/lib/cola-servidor.ts` | 0 |
| `web/lib/samai-documentos.ts` | 0 |
| `web/lib/solicitud-acceso.ts` | 0 |
| `web/package.json` | 0 |
| `web/pnpm-lock.yaml` | 0 |
| `web/tests/cola-persistente.test.mjs` | 0 |
| `web/tests/politicas-sql.test.mjs` | 0 |
| `web/tests/samai-documentos.test.mjs` | 0 |
| `web/tests/solicitud-acceso.test.mjs` | 0 |

Total: 147 correcciones editoriales en 46 archivos modificados o nuevos.
