# Ficha técnica: Croma (intermediario comercial)

> Síntesis del 12-dic-2026 a partir de los reconocimientos técnicos de esa fecha. **V** = verificado en el reconocimiento; **P** = pendiente (supuesto, inferencia o no revisado). Sin datos de personas. Matriz general en [matriz.md](matriz.md).

- **Verificado en vivo:** nada; no hubo reconocimiento técnico de la plataforma.
- **Documentado por el proveedor (P, guía pública consultada el 12-dic-2026, según `src/atalaya/conectores/croma.py` y `docs/arquitectura.md`):**
  - autenticación con clave `Authorization: Bearer`;
  - rutas `cases-by-radicado`, `cases-by-document`, `cases-by-entity` y `emails-by-court`;
  - `cases[]` y `primary_case`: un radicado puede traer varios registros;
  - hasta 40 actuaciones, sin orden confirmado;
  - las rutas dependen de una fuente en vivo y pueden responder `502 upstream_error`;
  - créditos: cupo reportado de 1.500 al mes y 10 por consulta en vivo; la tarifa de lotes, caché y fallos es contradictoria en la propia documentación.
- **Por averiguar y obtener por escrito:**
  - qué registros cubre y con qué actualidad frente a la fuente oficial;
  - de dónde y con qué título de acceso obtiene los datos, y si la Rama Judicial lo autoriza;
  - rol en el tratamiento por operación (no se presume solo encargado), retención, subcontratistas y transferencias;
  - condiciones para almacenar, mostrar, deduplicar entre clientes y borrar;
  - tarifa definitiva, cupos y límites;
  - responsabilidad por datos errados o desactualizados.
- **Riesgos propios:** dependencia fuerte del proveedor del reto; `cases-by-document` permite búsqueda por cédula; los resultados traen nombres de partes.
- **Decisión:** pendiente del operador. La arquitectura y el código ya lo usan como fuente principal; la versión anterior de esta ficha lo dejaba fuera del piloto. Mientras se concilia: búsqueda por documento apagada, tope de créditos y ensayo de operación sin Croma.
