# Ficha técnica: SGDE (expediente electrónico)

> Síntesis del 12-dic-2026 a partir de los reconocimientos técnicos de esa fecha. **V** = verificado en el reconocimiento; **P** = pendiente (supuesto, inferencia o no revisado). Sin datos de personas. Matriz general en [matriz.md](matriz.md).

- **Qué es (V):** componente documental del SIUGJ, según la UTDI. Aplicación en `https://siugj-sgde.ramajudicial.gov.co/expedientes/`: SPA Angular (Alfresco ADF) sobre Azure Front Door y Blob, backend Alfresco, OAuth2 (Bridgetech).
- **Acceso (V):** solo servidores judiciales con usuario institucional; no hay consulta ciudadana.
- **Compartir externo (V):**
  - el despacho comparte con uno o varios correos, con justificación y auditoría;
  - el destinatario recibe un enlace `usuario-externo/:token` y un token en su correo;
  - la vista muestra fecha de incorporación y de expiración;
  - la vigencia es `fechaInicio/fechaFinal` o `indefinido`, con permisos de visualización y descarga;
  - los archivos de más de 2 GB van por enlace al correo.
- **Pendiente:**
  - vigencia por defecto del compartido;
  - uso de carpetas OneDrive/SharePoint (tenant etbcsj) en despachos no migrados;
  - contenido de los manuales no leídos: Circular PCSJC24-23, Protocolo v2, ABC, Manual SGDE v9 y Manual de compartir externo v1 del 03-07-2026.
- **Decisión:** sin conector, porque no está acreditado que la invitación nominal permita acceso delegado o automatizado; su vía natural es el correo del destinatario, que accede según sus permisos. No suponer vencimiento: la vigencia puede ser indefinida.
