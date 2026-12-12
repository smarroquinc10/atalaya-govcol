# Ficha técnica: SIUGJ (incluye laboral, SGPL)

> Síntesis del 12-dic-2026 a partir de los reconocimientos técnicos de esa fecha. **V** = verificado en el reconocimiento; **P** = pendiente (supuesto, inferencia o no revisado). Sin datos de personas. Matriz general en [matriz.md](matriz.md).

- **Plataforma (V):** `https://siugj.ramajudicial.gov.co` → `/principalPortal/index.php`; Apache/PHP tras balanceador de AWS; sin robots.txt. La UTDI documenta que el SGPL es el SIUGJ en su especialidad laboral (Acuerdo PCSJA23-12094).
- **Consulta de procesos (V, no automatizable):**
  - `/principalPortal/consultarProceso.php` busca por nombre completo exacto, documento de identidad o CUP (prefijo de mínimo 8 caracteres);
  - `POST /modulosEspeciales_SIUGJ/paginasFunciones/funcionesBuscadorProceso.php` usa `funcion=2` para búsqueda y `funcion=4` para actuaciones, ambas con `captcha_token`;
  - hay reCAPTCHA v2 desde la carga, y el reconocimiento se detuvo sin enviar búsquedas.
- **Publicaciones (V, sin captcha):** `/principalPortal/publicaciones.php`, con `POST /modulosEspeciales_SIUGJ/paginasFunciones/funcionesScriptsFormularios.php`:
  - `funcion=19` busca despachos (“laboral” devuelve 471);
  - `funcion=15` da el conteo por mes;
  - `funcion=18` lista `{idRegistro, noEstado, idDocumento, fechaEstado, totalProvidencias}`;
  - las respuestas tardan entre 0,4 y 2,3 s.
- **Pendiente:**
  - documento vía `mostrarVisorDocumentoProceso`, sin explorar (el PDF contiene partes);
  - formato del CUP (en el SGDE el CUI se valida con 21 dígitos);
  - validación del captcha en servidor, que no se probó ni debe probarse;
  - cobertura limitada a despachos migrados, sobre todo laborales.
