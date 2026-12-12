# Despachos: verificación de apoyo

El verificador debe presentar comprobaciones independientes, con fecha y fuente: vigencia de la inscripción, vigencia de la tarjeta, coincidencia de nombre, correo publicado y participación procesal. Una comprobación no disponible nunca equivale a aprobación o rechazo.

La función de análisis de correos en `src/atalaya/identidad.py` procesa bytes en memoria, ignora HTML y adjuntos y extrae remitente y radicados. No descarga imágenes ni realiza peticiones. La bitácora futura conservará únicamente el hash, el resultado, la fecha y el funcionario; no conservará remitente, asunto ni cuerpo.

Los contratos de SIRNA y del directorio deben verificarse contra documentación accesible antes de habilitar las conexiones. La documentación SIRNA indicada por el operador no fue accesible durante esta implementación. Las pruebas usan respuestas ficticias y no acreditan que SIRNA publique el correo. Si no lo publica, el rótulo es No disponible en fuente.

Pendiente: verificación del buzón oficial, confirmación por código, autorización de funcionarios, cruce con sujetos procesales, interfaz del verificador, exportación y controles de retención. No hay verificación real habilitada ni se envían correos.

## Complemento de Outlook, diseño futuro

Requiere convenio con la Rama Judicial, alcance de acceso al buzón, evaluación del tratamiento y aprobación del responsable. El complemento solicitaría una comprobación del mensaje seleccionado y mostraría el resultado junto al mensaje original. No reenviaría el correo ni respondería al remitente. El análisis se mantendría en memoria y una bitácora mínima permitiría auditar la intervención del funcionario. Atalaya no recibe memoriales ni constituye canal oficial de notificación.

Ley 2213 de 2022, artículo 5: texto exacto y alcance por verificar con fuente oficial antes de presentarlo como fundamento de una decisión.
