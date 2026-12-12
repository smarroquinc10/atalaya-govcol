# Ficha técnica: CPNU (Consulta de Procesos Nacional Unificada)

> Síntesis del 12-dic-2026 a partir de los reconocimientos técnicos de esa fecha. **V** = verificado en el reconocimiento; **P** = pendiente (supuesto, inferencia o no revisado). Sin datos de personas. Matriz general en [matriz.md](matriz.md).

- **Plataforma (V):** interfaz `https://consultaprocesos.ramajudicial.gov.co/` (SPA Vue + Vuetify). API en `https://consultaprocesos.ramajudicial.gov.co:448/api/v2`, sobre Microsoft-IIS/10.0, con CORS `*` y timeout de cliente de 50 s.
- **Endpoints probados en vivo (V):**
  - `GET /Procesos/Consulta/NumeroRadicacion?numero&SoloActivos&pagina` → 200 con `procesos[]` (`idProceso`, `idConexion`, `llaveProceso`, `fechaProceso`, `fechaUltimaActuacion`, `despacho`, `departamento`, `sujetosProcesales`, `esPrivado`) y `paginacion` de 20 registros por página. Sin 23 dígitos responde 404 con mensaje.
  - `GET /Proceso/Detalle/{idProceso}` → 200 con despacho, ponente, tipo, clase, subclase, recurso, ubicación y `ultimaActualizacion`. Si no existe, 404.
  - `GET /Proceso/Actuaciones/{idProceso}?fechaIni&fechaFin&pagina` → solo se vio el 404 «No se encontraron Actuaciones».
- **Deducidos del JS, sin probar (P):**
  - forma de actuaciones (`fechaActuacion`, `actuacion`, `anotacion`, `fechaInicial`, `fechaFinal`, `fechaRegistro`, `conDocumentos`);
  - `/Procesos/Consulta/NombreRazonSocial`, `/Procesos/Consulta/JuezClaseProceso`, `/Proceso/Sujetos/{id}`, `/Proceso/Documentos/{id}`, `/Proceso/DocumentosActuacion/{id}`;
  - rutas con JWT, no tocadas.
- **Comportamiento (V):**
  - `idConexion` varía (180, 271, 320), así que un radicado puede devolver varios procesos;
  - los procesos privados llegan con `esPrivado:true` y los sujetos enmascarados;
  - un radicado de solo nueves devuelve basura;
  - la primera petición tarda unos 7 s y las siguientes entre 0,4 y 0,8 s.
- **Pendiente:**
  - actuaciones en vivo;
  - límites;
  - condiciones de uso, en `https://www.ramajudicial.gov.co/portal/politicas-de-privacidad-y-condiciones-de-uso`;
  - carácter informativo, por confirmar en `Documentacion/Ayuda.html`;
  - cobertura (Justicia XXI y afines).
- **Reglas del conector:**
  - consulta solo por radicado;
  - no usar la búsqueda por nombre;
  - no guardar `sujetosProcesales` ni `anotacion`;
  - no republicar ni indexar resultados;
  - vigilar cambios de contrato;
  - tratar el resultado como señal informativa: no sustituye la revisión de notificaciones ni sirve para computar términos;
  - no activar tráfico real hasta cumplir la condición general de [matriz.md](matriz.md), sección (c).
