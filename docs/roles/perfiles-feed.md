# Configuración de perfiles del feed

Versión de trabajo del 12 de diciembre de 2026. La decisión de espejo público prevalece sobre los ocultamientos por perfil anteriores.

| Rol | Bloques | Datos públicos de la fuente | Datos privados |
| --- | --- | --- | --- |
| Ciudadano | Consulta, mis procesos, qué sigue, glosario | Visibles: partes, anotaciones completas y documentos | Ocultos: términos, notas, bitácora, responsables |
| Abogado y gestores | Hoy, procesos, revisión, resumen, términos | Visibles | Solo dentro del alcance autorizado |
| Despacho judicial | Audiencias, verificador, publicaciones, expedientes, resumen público | Visibles | Nunca carteras, usuarios, notas ni revisiones |
| Auditor | Hoy, procesos, resumen, bitácora | Visibles | Bitácora de su organización, sin edición |
| Secretario técnico | Hoy, procesos, resumen | Visibles | Sin notas internas ni edición |
| Cliente invitado | Hoy, procesos compartidos | Visibles | Sin notas internas ni edición |

Todo expediente reservado por la fuente queda excluido antes de contar o exportar. Un campo no publicado se identifica como Sin dato en la fuente. Los enlaces de documentos públicos se conservan; su ausencia no se reemplaza con una dirección inventada.

La configuración y la proyección están en `web/lib/perfiles.ts`. La proyección es una segunda barrera después de autorizar el alcance; no sustituye esa autorización. Su integración completa en los feeds y en la API de carteras autenticadas sigue pendiente. La API pública de consulta no entrega metadatos privados de usuarios.
