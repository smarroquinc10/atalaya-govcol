# Revisión adicional del perfil Juzgado

## Desbordamiento

El elemento que se sale es la tabla alternativa del gráfico de fuentes, en
`TablaAlternativa` de `web/components/PanelResumen.tsx`. Aplicar `sr-only` a la
tabla no vence su ancho mínimo intrínseco: los nombres largos de fuentes ensanchan
la página aunque la tabla esté recortada visualmente.

Se reprodujo antes del cambio con una fuente larga de prueba (502 px sobre 390)
y con el nombre real que devuelve la consulta directa:
«Consulta de Procesos de la Rama Judicial» (418 px en el navegador disponible).
No se reprodujeron los 422 px exactos del informe. El contenedor adicional de
`/despacho` desplaza la tabla 16 px respecto a `/resumen`.

La corrección mueve `sr-only` a un contenedor de la tabla. Se conservan el título,
los encabezados y todas las cantidades para lectores de pantalla. No se aplica
recorte horizontal a la página ni se modifican los datos o los gráficos.

Las pruebas ahora renderizan las rutas completas, con sus contenedores reales,
datos del recorrido y una fuente directa sobre un expediente ficticio. Incluyen
320, 390, 640 y 1366 px, con los paneles cerrados y abiertos. Las 32 combinaciones
se comprobaron mediante documentos aislados en el navegador conectado: el ancho
de desplazamiento coincide con el disponible. La prueba larga también pasó de
502 a 390 px después del cambio.

## Error HTTP 429

No se reprodujo el 429 de `/proceso/17001310300520260010200` en esta sesión. La
carga observada mostró el aviso de cupo agotado; la preparación de consulta
respondió HTTP 200 sin lanzar una consulta posterior rechazada.

El informe original no identifica la solicitud fallida: el observador guardaba
siempre `page.url`, incluso cuando el error provenía de una API u otro recurso.
Ahora conserva la URL de origen que proporciona la consola y usa la página solo
si no existe esa ubicación. Una prueba falló antes del cambio y pasó después;
comprueba también que el 429 sigue registrado íntegramente.

Esto corrige la atribución del error en la prueba, no acredita la resolución del
429 original. Para determinar su causa falta la solicitud concreta de aquella
ejecución. No se cambiaron los límites ni se silenciaron errores reales.

## Verificación y límites

- `pnpm lint`: correcto.
- `node --test --test-isolation=none tests/*.test.mjs`: 291 pruebas correctas.
- `tsc --noEmit`: correcto con los tipos oficiales de rutas generados fuera del
  repositorio. La ejecución inicial encontró ausentes `PageProps` y `LayoutProps`:
  esta copia no contiene `next-env.d.ts` ni los tipos generados de Next. Se usaron
  el descubridor y el generador de tipos de la versión instalada, con una
  configuración temporal externa que extiende la original y desactiva la caché
  incremental. No se cargaron archivos de entorno ni se crearon temporales aquí.
- Pruebas del observador: seis correctas. Se desactivó la carga automática de
  plugins de Pytest porque el plugin global Tavern es incompatible con el Pytest
  instalado.
- Las comprobaciones de diseño se ejecutaron en el navegador conectado. El
  lanzador local de Playwright falla por permisos de Windows; por ello no se
  presenta la ejecución de Pytest del navegador como aprobada.

Se conservaron las correcciones existentes. No hubo commit, push ni despliegue.
