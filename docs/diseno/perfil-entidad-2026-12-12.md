# Perfil Entidad — versión del doce de diciembre de dos mil veintiséis

Esta versión recoge la decisión del operador de las ocho y cuarenta y cinco de la noche. Complementa la reestructura de roles anterior sin borrar sus antecedentes.

## Recorrido

La persona entra o crea una cuenta de entidad. Elige una entidad de la lista o escribe Otra. El perfil Entidad abre el resumen de sus dependencias. Los ciudadanos consultan sin crear cuenta; Abogado y Juzgado (Rama Judicial) mantienen sus espacios.

La navegación contiene Resumen, Dependencias, Procesos, Consultar, Agenda y Cerrar sesión. La bienvenida dice: Aquí ve los procesos de cada dependencia y quién los lleva. Sus enlaces son Vea el resumen por dependencia, Cree una dependencia y Asigne abogados.

En Dependencias se crea y renombra cada dependencia. Eliminar pide confirmación y explica que se retiran sus abogados y asignaciones, sin eliminar los datos públicos. Asigne abogados recibe correos @example.com en la demostración. Cada abogado pertenece a una dependencia; cambiarlo traslada sus procesos asignados.

El resumen cuenta los procesos por dependencia, los cuatro estados de Mis procesos y los procesos de cada abogado. Al abrir una dependencia aparece la lista de sus procesos, con la misma tarjeta de Mis procesos y filtro por abogado. Exportar esta dependencia a Excel descarga la lista filtrada con dependencia, abogado, estado, fecha de consulta y aviso de ejemplo. La agenda usa esos mismos procesos. Las fechas visibles se presentan con lib/formato.ts.

## Cuenta de ejemplo

Entidad pública de ejemplo: entidad@example.com. Dirección Jurídica: juridica@example.com. Seccional Caldas: caldas@example.com. La distribución usa los procesos públicos de web/data/casos-reales.json, sin atribuir representación a una entidad real. Se muestra el aviso: Asignación de ejemplo: estos procesos públicos no pertenecen a la entidad.

El abogado entra con su correo, ve sus procesos en Mis procesos y el rótulo Dependencia: X. Los cambios se conservan entre ingresos. Es una demostración local: las cuentas no acreditan identidad y el almacenamiento del navegador no constituye una frontera de seguridad de producción.

## Aceptación y aislamiento

- Una entidad no ve ni modifica dependencias de otra.
- Un abogado solo ve su dependencia y los procesos asignados a él.
- Un juez no accede a entidades, dependencias, miembros ni asignaciones.
- La eliminación requiere confirmación; crear o asignar de nuevo no duplica registros.
- La reasignación conserva una sola dependencia por abogado.
- Los estados y tarjetas se reutilizan desde Mis procesos; los conteos proceden de los registros disponibles.
- La migración nueva queda sin aplicar. RLS y disparadores rechazan cambios de entidad_id y usuario_id, incluso en UPDATE. Las claves compuestas rechazan cruces entre dependencias y miembros.
- La verificación SQL se ejecuta en PGlite desechable, sin conexión a Supabase.
