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
  - un estado tenía 12 adjuntos: el listado más un PDF por auto, con nombres «AAAA-NNNNN TipoDeAuto.pdf»;
  - los PDF examinados traen texto nativo, sin necesidad de OCR; no consta que todos los despachos publiquen así.
- **Cruce con el proceso:** código de despacho (12 primeros dígitos del radicado), rango de fechas y patrón «AAAA-NNNNN» (dígitos 13 a 21) en títulos y nombres de archivo. La equivalencia es inferencia (P), y no se hallaron radicados de 23 dígitos en los PDF revisados.
- **Pendiente:**
  - cobertura, porque cada despacho decide qué publica;
  - `portalhistorico.ramajudicial.gov.co`, con 6.560 despachos enlazados y sin explorar;
  - estabilidad de `articleId` y `uuid`;
  - términos de uso.
- **Lección de cumplimiento:** la sesión con Playwright disparó Analytics de terceros y superó las 20 peticiones. El conector va con HTTP directo.
