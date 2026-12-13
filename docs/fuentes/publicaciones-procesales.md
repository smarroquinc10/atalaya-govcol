# Publicaciones Procesales: revisión del 12 de diciembre de 2026

## Resultado y decisión

El [portal público](https://publicacionesprocesales.ramajudicial.gov.co/) presenta filtros de departamento, municipio, entidad, especialidad, despacho y fechas inicial y final. La página usa Liferay y un portlet de Publicaciones Efectos Procesales V2. La portada se pudo leer sin sesión ni captcha. Esto no acredita que todos los documentos sean accesibles.

El [robots.txt](https://publicacionesprocesales.ramajudicial.gov.co/robots.txt) observado responde `User-Agent: *` y `Disallow:` vacío; declara un sitemap en localhost. No impide el rastreo, pero tampoco reemplaza las condiciones de uso.

Las [políticas de privacidad y condiciones de uso](https://www.ramajudicial.gov.co/portal/politicas-de-privacidad-y-condiciones-de-uso), enlazadas por el pie del portal, incluyen restricciones a consultas automatizadas y robots, además de exigir consentimiento previo escrito para copiar, recopilar o reutilizar contenido en servicios derivados. No se presume autorización por la accesibilidad pública. Se detuvo la investigación antes de consultar publicaciones o descargar documentos.

**Implementación autorizada por estas condiciones: navegación del usuario al portal oficial, con filtros.** No hay extracción automática de estados o PDF, lectura de PDF en servidor, caché de documentos ni alojamiento de anexos. No se puede informar “No menciona su proceso” sin haber leído el estado. La interfaz informa la falta de lectura y conserva el enlace. Para activar un conector de extracción se requiere aclaración o autorización del titular del sitio; no es una limitación que se resuelva eludiendo captcha o autenticación.

## Formulario y enlace comprobados

El script inline del formulario crea una URL bajo `/web/publicaciones-procesales/inicio` con:

- `p_p_id=co_com_avanti_efectosProcesales_PublicacionesEfectosProcesalesPortletV2_INSTANCE_BIyXQFHVaYaq`.
- `p_p_lifecycle=0`, `p_p_state=normal`, `p_p_mode=view`.
- Prefijo de parámetros: `_` + identificador del portlet + `_`.
- Parámetros prefijados `action=busqueda`, `idDespacho`, `fechaInicio`, `fechaFin`.
- Las opciones HTML de despacho usan el código del despacho como valor. Se pasan los primeros 12 dígitos del radicado; las fechas usan AAAA-MM-DD.

`web/lib/publicaciones.ts` construye ese enlace sin enviar solicitudes desde el servidor. Se conserva el código del despacho y la fecha visibles para que el usuario pueda corregir los filtros si el portal cambia. No se inventan enlaces profundos a PDF ni se presenta el portal general como documento.

## Servicios observados, sin consumirlos

El script de la portada usa `fetch` para completar listas de filtros con `p_p_lifecycle=2`, parámetros `tipoFiltro`, `idFiltro` e `id` bajo el mismo prefijo. Espera propiedades JSON `filtros` y `despachos`. Esto es un servicio de listas del formulario; no es evidencia de un servicio público autorizado de estados o anexos. No se invocó.

## Pruebas y límites

Los ejemplos de estados y anexos de la interfaz son ficticios, rotulados como tales y enlazados a example.com. Las pruebas de presentación cubren novedades con cero, uno y varios anexos, sin ocultar los que no pudieron leerse. No se descargaron HTML de publicaciones ni PDF judiciales para generar fixtures. No se implementó un rastreador ni una prueba ficticia que simule haber autorizado esa extracción.

Una eventual versión autorizada deberá mantener separación de metadatos y documentos, un mínimo global de dos segundos entre peticiones, identificación del cliente, parada ante controles de acceso y caché solo de metadatos. “No se pudo leer” debe conservarse cuando el texto no sea verificable; el enlace oficial y los anexos conocidos deben permanecer visibles.

---

## Reconocimiento anterior conservado

La nota siguiente se conserva como antecedente; la decisión operativa vigente está arriba y reemplaza la propuesta anterior de extracción HTTP.

# Ficha técnica: Publicaciones Procesales

> Síntesis del 12-dic-2026 a partir de los reconocimientos técnicos de esa fecha. **V** = verificado en el reconocimiento; **P** = pendiente (supuesto, inferencia o no revisado). Sin datos de personas. Matriz general en [matriz.md](matriz.md).

- **Plataforma (V):** `https://publicacionesprocesales.ramajudicial.gov.co/web/publicaciones-procesales/inicio`. Liferay CE 7.1.3 GA4 (2019, sin soporte) detrás de Azure Application Gateway, con un portlet propio (NS). `/o/api/doc` responde 403: no se identificó una API accesible, lo que no prueba que no exista.
- **Flujo (V):**
  1. Catálogos: JSON de filtros en cascada (`p_p_lifecycle=2`, `_NS_tipoFiltro`, `_NS_idFiltro`). La página de inicio trae 34 departamentos, 19 entidades, 46 especialidades y 5.689 despachos con código de 12 dígitos.
  2. Búsqueda: `GET` HTML con `_NS_action=busqueda`, fechas, departamento, municipio, entidad, especialidad y despacho. Se pagina con `_NS_cur` y `_NS_delta` (5–75) y se filtra por tipo con `_NS_idStructure`.
  3. Detalle: `detail.jsp` con `_NS_articleId` y tabla de adjuntos.
  4. Documento: `GET /c/document_library/get_file?uuid&groupId` devuelve el PDF.
- **Observado (V):**
  - un juzgado civil de circuito de Bogotá, del 1 al 11 de diciembre de 2026, dio 16 resultados;
  - un estado tenía 12 adjuntos: el listado más un PDF por auto, con nombres “AAAA-NNNNN TipoDeAuto.pdf”;
  - los PDF examinados traen texto nativo, sin necesidad de OCR; no consta que todos los despachos publiquen así.
- **Cruce con el proceso:** código de despacho (12 primeros dígitos del radicado), rango de fechas y patrón “AAAA-NNNNN” (dígitos 13 a 21) en títulos y nombres de archivo. La equivalencia es inferencia (P), y no se hallaron radicados de 23 dígitos en los PDF revisados.
- **Pendiente:**
  - cobertura, porque cada despacho decide qué publica;
  - `portalhistorico.ramajudicial.gov.co`, con 6.560 despachos enlazados y sin explorar;
  - estabilidad de `articleId` y `uuid`;
  - términos de uso.
- **Lección de cumplimiento:** la sesión con Playwright disparó Analytics de terceros y superó las 20 peticiones. El conector va con HTTP directo.

## Conector HTTP v2 · 12 de diciembre de 2026

El reconocimiento anterior queda como antecedente. La implementación actual
consulta por HTTP el portlet público con despacho vigente y fecha, recorre el
listado y extrae los enlaces de documentos del estado. No requiere navegador
ni automatiza controles de acceso. Si un detalle no se puede leer conserva el
estado y su enlace oficial. Una coincidencia de nombre es una ayuda de búsqueda,
no una certificación del contenido. Sin coincidencia se muestran todos los PDF.

Se distinguen fecha del estado, publicación e incorporación del anexo cuando
la página las informa. Cada captura puede registrarse con su huella y hora UTC;
el sello cubre los metadatos recibidos, no afirma haber descargado el PDF.
