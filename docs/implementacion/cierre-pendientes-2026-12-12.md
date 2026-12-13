# Continuación del encargo · 12 de diciembre de 2026

Se revisaron los cambios ya publicados, incluido `fcdb2c6`, conservando
el respaldo directo de CPNU. El cierre se verificó con HEAD en `5b86f27`, que
incluye los ajustes de accesibilidad ya presentes en el historial. Esta
continuación no ejecutó commits, publicaciones ni despliegues.
`portada-nueva.png` era un archivo previo y no se modificó.

## Resultado comprobado

| Prioridad | Resultado |
|---|---|
| Fases y términos | Plantillas normativas versionadas en Python y web, con las correcciones del insumo. El orden sigue la plantilla normativa, sin añadir fases al final. La anotación de la decisión participa en el reconocimiento y la línea temporal. Artículos visibles; referencias pendientes rotuladas Por verificar con la norma. No se usan plazos pendientes para colorear el semáforo. |
| Semilla y feed | Inicio, fase, duración y fin ilustrativo en los datos ficticios. Cuatro estados visibles: a tiempo, atención, vence pronto y vencido. No se convierten las estimaciones de demostración en plazos legales. |
| Publicaciones Procesales | Consulta HTTP por despacho vigente y fecha; lectura de estados, enlaces de PDF y fechas diferenciadas. Coincidencias por año y consecutivo; sin coincidencia se muestran todos los documentos. Un detalle inaccesible conserva el estado y su enlace oficial. Emparejamiento de varias decisiones por fecha y despacho, identificado como estimado. |
| Documentos SAMAI | Conteo por actuación, enlace oficial y listado público de nombres y fechas. No se automatiza la descarga por postback. Prueba con 85 documentos ficticios. |
| Seguridad | IP centralizada, límite previo por Content-Length y lectura con corte de 8192 bytes, enlaces oficiales HTTPS, reserva de origen y cupo persistente compartido. Las anotaciones y partes públicas se conservan para todos los perfiles. |
| Consulta | Entidad en posiciones 6–7; especialidad en 8–9 no enruta. Paginación CPNU y SAMAI, sin corte de 40, respaldo público CPNU paginado, estado parcial y conteo completo. Margen de 52 segundos en la ruta individual y 55 en servicio y Python; maxDuration 60. |
| Carga masiva | Ruta de lote existente integrada con el cupo común. Guardado separado de consulta, cola persistente, cuatro trabajos simultáneos, seguimiento sin recargar y recuperación del navegador. Prueba de 300 guardados, 20 consultados y 280 pendientes; sin duplicar al reabrir. |
| SEO | Seis rutas públicas con canonical y JSON-LD, metadataBase principal, rutas privadas sin indexación y cabecera en API. Redirecciones 308 solo de los dos hosts indicados; las vistas previas conservan respuesta normal. |
| Sellos | Registro encadenado SHA-256, normalización NFC versionada, fecha UTC, fuente, URL y verificación pública por huella. Actuaciones, estados, metadatos de anexos y audiencias tienen capturas separadas. |
| Agenda y perfiles | Consulta pública de audiencias, ventanas de hoy/semana/30 días, calendario y lista, enlace de sala cuando existe, UID estable y secuencia al reprogramar o cancelar. Perfil público de despacho con consulta del día. |
| Ayuda y navegación | Recorridos por perfil, saltable y repetible, guion y animación; entrada inicial de la cuenta con ayuda. Una barra móvil de cuatro elementos. Abogado entra a revisión y tiene Mis procesos al lado. Filtros de fuente, especialidad, hoy y no revisados en la cartera. |
| Arquitectura | Adenda SQL con identidad interna inmutable, alias externos, NFC y normalizador versionado; correcciones de RLS, auditoría, particiones, referencias, restricciones, índices y recuperación de cola. |

## Casos de aceptación

Los fixtures conservan la estructura de las respuestas y el código institucional;
los radicados están en la lista ficticia y las partes están anonimizadas. El archivo
local de casos está ignorado por git y nunca se copió al repositorio.

Último resultado verificado por caso, sin exponer identificadores ni partes:

```text
Caso 1: correcto; CPNU; 7 actuaciones
Caso 2: correcto; CPNU; 5 actuaciones
Caso 3: correcto; SAMAI; 67 actuaciones
```

La primera ejecución completa pasó. Al ampliar las aserciones, dos consultas
civiles no pasaron en un intento; ambas pasaron al repetir únicamente esos casos.
No se atribuye aquel fallo a una causa que el registro genérico no conservó.
El comprobador ahora distingue fallos HTTP, de formato y de aserción. La prueba
local de lote verifica los tres perfiles juntos y su enrutamiento separado.

El insumo administrativo disponible trae **50 de 67 actuaciones** y registra
**Admisión**. Se conserva esa etapa: no se cambia por Pruebas para satisfacer una
expectativa contradictoria. El reconocimiento de la etapa Pruebas tiene una prueba
separada. La segunda página del ensayo local de 67 elementos contiene 17 actos
sintéticos identificados como tales; no se presenta como copia de la página real.
La ejecución en vivo sí comprobó 67 actuaciones recibidas.

La suspensión general de noviembre ya estaba implementada en los calendarios y
sus pruebas; se conservó. También se conservaron las funciones previas de roles,
revisión, tablero y cálculo de términos.

## Hallazgos aplicados y descartados

- Seguridad 1–6: reserva persistente e IP de confianza; respuestas envueltas o
  directas; esquema estricto; configuración numérica validada; paginación y
  truncado; rechazo de radicado distinto. La cuota cuenta procesos, no garantiza
  equivalencia con créditos comerciales de páginas y reintentos.
- Seguridad 7: la ruta individual ya protegía la reserva; se conservó y se añadió
  cobertura en los conectores Python. No se retiró el espejo de datos públicos.
- Seguridad 8: no se aplica la recomendación de ocultar anotaciones o partes por
  rol, por la decisión posterior del operador.
- Seguridad 9–11: cuerpo nulo/inválido, tamaño y separadores acotados; errores de
  transporte y decodificación se convierten en fallos del contrato.
- Seguridad 12: Python solo reintenta errores HTTP transitorios 502/503/504. La
  ruta individual conserva el reintento exigido expresamente por el operador.
- Seguridad 13: no se devuelve automáticamente cupo ante resultado incierto,
  porque podría haberse consumido un crédito. Se conserva el intento y se informa.
- Seguridad 14–15: historial completo y metadatos normalizados; el orden y las
  columnas civiles se verifican con fixtures y en vivo.
- Seguridad 16: se mantienen los mensajes de la ruta individual por instrucción
  expresa de conservarlos. No se imprime la credencial.
- Seguridad 17–18: los encabezados de protección y el tratamiento de fechas
  civiles ya existían. Se conserva la zona de Bogotá; audiencias sin zona se
  exportan con su desplazamiento colombiano.
- Seguridad 19 y revisión final de anexos: validación de hosts oficiales HTTPS
  compartida en web y equivalente en los conectores Python.
- Revisión SQL: correcciones incorporadas al documento como versión nueva. No se
  afirma ejecución del diseño particionado en PostgreSQL 16; la prueba Alembic
  ejecutada corresponde a las migraciones del proyecto sobre una base temporal.
- Documentación: se actualizaron las referencias al modelo, conectores, motor,
  arquitectura y perfiles. Se descartan supuestos de aval institucional sin
  soporte, cambios de nombre no autorizados y aparentes hallazgos que la propia
  revisión identificó como coherentes. Croma se describe como intermediario.

## Pendientes que impiden declarar cerrado todo el encargo

1. **SIRNA y acceso verificado**: no hay una integración oficial documentada ni
   evidencia de correo confirmado y pertenencia autenticada que permita emitir
   la marca pedida. No se generó un PDF ni un borrador que afirme verificación
   inexistente. La bandeja del despacho informa que la integración está pendiente.
   La consulta oficial disponible es
   [Certificados SIRNA](https://sirna.ramajudicial.gov.co/Paginas/Certificado.aspx).
2. **Cifrado activo**: están preparados AES-256-GCM, pruebas de integridad y la
   migración de almacén privado con RLS y permisos restringidos. Falta conectar
   las escrituras privadas autenticadas y migrar datos existentes. La cartera de
   demostración del navegador sigue sin cifrado; /seguridad lo informa.
3. **Operación persistente**: cupo, cola y registro requieren almacenamiento
   persistente común y el trabajador `pnpm worker`. No están desplegados. SQLite
   local no sirve como contador distribuido entre funciones efímeras o regiones.
   La respuesta `after` inicia trabajo, pero no sustituye un trabajador continuo.
   No se configuró un servicio externo contra automatización abusiva.
4. **Firma diaria externa**: script RFC 3161 preparado y servicio investigado con
   datos ficticios. FreeTSA respondió HTTP 500 en el ensayo; no hay firma externa
   verificada ni programador instalado. Valor probatorio: por verificar. El sello
   de un enlace documental cubre sus metadatos, no los bytes de un PDF no leído.
5. **Aceptación visual completa**: hay capturas de nueve pantallas a ambos anchos
   y prueba de documentos con respuesta simulada. No constituyen evidencia de
   un flujo SIRNA inexistente ni de una descarga real de todos los anexos.

## Salidas finales

```text
uv run ruff check src tests scripts: All checks passed!
uv run pytest: 155 passed
uv run python scripts/verificar_datos_ficticios.py: Sin radicados ni correos reales.
pnpm lint: salida 0
pnpm build: salida 0; 48/48 páginas generadas
pnpm test: 71 pruebas; 71 aprobadas; 0 fallidas
Búsqueda de expresiones vetadas en las rutas solicitadas: sin coincidencias
```

También se revisó complejidad máxima 9 en los nuevos módulos de servicio y
componentes. Los registros completos de las suites están en
`output/verificacion/pytest.txt` y `output/verificacion/web-test.txt`.
El ensayo RFC 3161 es una comprobación externa separada y terminó con salida 1,
HTTP 500, sin afirmar una firma válida.

Comprobación HTTP local: las seis páginas indexables devolvieron 200 con canonical,
JSON-LD y permiso de indexación; los dos hosts antiguos devolvieron 308 al principal;
un host de vista previa devolvió 200 sin redirección; API incluye noindex,nofollow.

Capturas locales en `output/playwright/`, sufijos `-390.png` y `-1440.png`:
`bandeja`, `registro`, `agenda`, `ayuda`, `sello`, `seguridad`, `despacho`, `ficha`
y `documentos`. El flujo de documentos usa fixtures ficticios y respuesta HTTP
simulada. Se verificó ausencia de desbordamiento horizontal en las ocho pantallas
base. Se corrigió un fallo de hidratación del título SVG de la ficha y se volvió
a capturar. Las advertencias de precarga de estilo no se presentan como fallos de
consulta ni certificación completa de accesibilidad.

## Archivos tocados

Inventario generado desde git; excluye el archivo previo de portada y artefactos
locales ignorados:

- `.github/workflows/ci.yml`
- `.gitignore`
- `README.md`
- `docs/arquitectura-indexacion.md`
- `docs/diseno/sistema/chequeo-plantilla.mjs`
- `docs/fuentes/publicaciones-procesales.md`
- `docs/implementacion/carga-masiva-v2.md`
- `docs/producto.md`
- `pyproject.toml`
- `scripts/verificar_datos_ficticios.py`
- `src/atalaya/conectores/base.py`
- `src/atalaya/conectores/croma.py`
- `src/atalaya/conectores/samai_croma.py`
- `src/atalaya/fases.py`
- `src/atalaya/semilla.py`
- `tests/test_basico.py`
- `tests/test_croma.py`
- `tests/test_samai_croma.py`
- `uv.lock`
- `web/app/api/consulta/route.ts`
- `web/app/como-funciona/page.tsx`
- `web/app/estado-fuentes/page.tsx`
- `web/app/fuentes/page.tsx`
- `web/app/globals.css`
- `web/app/layout.tsx`
- `web/app/page.tsx`
- `web/app/registrar/page.tsx`
- `web/app/seguridad/page.tsx`
- `web/components/AgendaVista.tsx`
- `web/components/BotonIcs.tsx`
- `web/components/CargaMasiva.tsx`
- `web/components/CarteraLocal.tsx`
- `web/components/DatosPublicos.tsx`
- `web/components/DocumentosConsulta.tsx`
- `web/components/FasesProceso.tsx`
- `web/components/FeedInicio.tsx`
- `web/components/FeedLocal.tsx`
- `web/components/FichaPestanas.tsx`
- `web/components/Navegacion.tsx`
- `web/components/Registro.tsx`
- `web/data/demo.ts`
- `web/data/reglas-fases.json`
- `web/data/semilla.json`
- `web/lib/cartera.ts`
- `web/lib/consulta-configurada.ts`
- `web/lib/consulta-servidor.ts`
- `web/lib/demo-cuentas.ts`
- `web/lib/fases.ts`
- `web/lib/feed.ts`
- `web/lib/publicaciones.ts`
- `web/lib/seo.ts`
- `web/next.config.ts`
- `web/package.json`
- `web/pnpm-lock.yaml`
- `web/tests/consulta.test.mjs`
- `web/tests/feed.test.mjs`
- `docs/implementacion/cierre-pendientes-2026-12-12.md`
- `docs/implementacion/sellos-v1.md`
- `scripts/aceptacion_en_vivo.py`
- `scripts/sellar_raiz_diaria.py`
- `src/atalaya/cifrado.py`
- `src/atalaya/fases-normativas.json`
- `supabase/migrations/202612120003_almacen_privado_cifrado.sql`
- `tests/fixtures/aceptacion/README.md`
- `tests/fixtures/aceptacion/civil-circuito.json`
- `tests/fixtures/aceptacion/civil-municipal.json`
- `tests/fixtures/aceptacion/contencioso.json`
- `tests/test_aceptacion.py`
- `tests/test_cifrado.py`
- `tests/test_fases_normativas.py`
- `tests/test_migraciones.py`
- `web/app/api/audiencias/route.ts`
- `web/app/api/consulta/cola/route.ts`
- `web/app/api/documentos-samai/route.ts`
- `web/app/api/publicaciones/route.ts`
- `web/app/api/sellos/route.ts`
- `web/app/ayuda/page.tsx`
- `web/app/despacho/[codigo]/page.tsx`
- `web/app/transparencia/page.tsx`
- `web/app/verificar-sello/page.tsx`
- `web/components/AudienciasConsulta.tsx`
- `web/components/ListadoSamai.tsx`
- `web/components/PublicacionesConsulta.tsx`
- `web/components/Recorrido.tsx`
- `web/components/SelloCaptura.tsx`
- `web/components/VerificarSello.tsx`
- `web/data/fases-normativas.json`
- `web/lib/audiencias-servidor.ts`
- `web/lib/audiencias.ts`
- `web/lib/cola-configurada.ts`
- `web/lib/cola-servidor.ts`
- `web/lib/paginacion-consulta.ts`
- `web/lib/publicaciones-servidor.ts`
- `web/lib/resumen-proceso.ts`
- `web/lib/samai-documentos.ts`
- `web/lib/seguridad-consulta.ts`
- `web/lib/sellos-servidor.ts`
- `web/scripts/procesar-cola.mjs`
- `web/tests/aceptacion.test.mjs`
- `web/tests/audiencias.test.mjs`
- `web/tests/cola-persistente.test.mjs`
- `web/tests/paginacion.test.mjs`
- `web/tests/publicaciones.test.mjs`
- `web/tests/samai-documentos.test.mjs`
- `web/tests/seguridad-consulta.test.mjs`
- `web/tests/sellos.test.mjs`
