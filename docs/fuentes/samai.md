# Ficha técnica: SAMAI (Consejo de Estado y contencioso-administrativo)

> Síntesis del 12-dic-2026 a partir de los reconocimientos técnicos de esa fecha. **V** = verificado en el reconocimiento; **P** = pendiente (supuesto, inferencia o no revisado). Sin datos de personas. Matriz general en [matriz.md](matriz.md).

- **Plataforma (V):** `https://samai.consejodeestado.gov.co/Vistas/Casos/procesos.aspx`, pública (`data-authenticated="false"`); ASP.NET WebForms en Azure App Service; front 8.0.104.
- **Endpoints (V)** bajo `/Vistas/Casos/Jprocesos.ashx`:
  - `GET /corporaciones` (76 corporaciones), `GET /secciones?corporacion`, `GET /ponentes?seccion`.
  - `POST /buscar` con JSON: `tipoBusqueda` (`radicado`, `clase`, `parte`), `criterio`, `fraseExacta`, `ambito`, `corporacion`, `seccion`, `ponente`, `fechaDesde`, `fechaHasta`, `estado`, `tipoParte`, `pagina`, `tamanoPagina: 10`.
  - Respuesta: `{"ok":true,"data":{items,page,pageSize,total,totalPages,ampliacionCorporacion}}`. Errores: 400 con `{"ok":false,"error":{code,message}}`.
- **Prueba (V):** [RADICADO-PRUEBA] con corporación 1100103 dio 200 en unos 0,5 s y total 0.
- **Ítems (P):** el informe lista sus campos (`radicado`, `interno`, `clase`, `asunto`, `demandante`, `demandado`, `ponente`, `identidadDespacho`, `fechaIngreso`, `vigente`, `urlDetalle`) como verificados. Como la única búsqueda en vivo dio total 0, no consta que se haya visto un ítem real, y lo trato como pendiente.
- **Restricciones (V):**
  - para el público el JS exige 23 dígitos y una corporación; es validación en cliente y no debe forzarse;
  - robots.txt veda `/*.aspx?*`, `/*?*page=` y `/*?*sort=`, lo que cubre `urlDetalle`; el `.ashx` no queda cubierto.
- **Pendiente:** actuaciones y detalle, búsqueda por parte, términos de uso. La cobertura es solo contencioso-administrativa.
