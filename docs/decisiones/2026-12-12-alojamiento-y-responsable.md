# Consejo: alojamiento del piloto y responsable del tratamiento

Fecha: 12 de diciembre de 2026. Método: siete modelos de lenguaje de fabricantes distintos, con esfuerzo alto y veredicto estructurado, comparados sin atender al fabricante.

## Alojamiento

Cinco de siete eligen Railway para el piloto: el servidor FastAPI, los trabajadores por fuente, el planificador, el servidor MCP y PostgreSQL 16 quedan en un mismo proyecto con red privada. Las otras dos opciones fueron una nube con región en Bogotá (sa-bogota-1 de OCI) y AWS en São Paulo. Ningún proveedor con conector disponible tiene región en Colombia.

Decisión: Railway, en una región de la Unión Europea si está disponible, porque la Superintendencia de Industria y Comercio reconoce un nivel adecuado de protección en esos países y eso facilita la transferencia internacional (art. 26 de la Ley 1581 de 2012, por verificar). Si no hay región europea, Estados Unidos este, con autorización expresa de transferencia en el formulario de cada usuario. Condiciones: respaldo cifrado diario fuera de Railway, seguridad por fila en PostgreSQL, salida del proveedor documentada (volcado con pg_dump y contenedores sin dependencias propietarias). Si una entidad exige datos en Colombia, se migra a una nube con región en Bogotá.

## Responsable del tratamiento

Cinco de siete recomiendan que el responsable del piloto sea una universidad o su consultorio jurídico aliado, con el equipo técnico como encargado del tratamiento y la Rama Judicial como aliada institucional sin acceso a los datos. Las otras dos proponen una persona jurídica propia del equipo o un representante del equipo.

Documentos: convenio de piloto cerrado con anexo de encargo de tratamiento, autorización previa, expresa e informada de cada abogado participante (incluida la transferencia internacional), política de tratamiento publicada, acuerdos de tratamiento con los proveedores y registro de la base de datos en el RNBD cuando corresponda.

Pendiente del operador: identificar la universidad o el consultorio aliado y gestionar el convenio. Mientras no se firme, el piloto no recibe datos reales y los textos legales conservan el marcador [ENTIDAD RESPONSABLE].
