-- Preparación sin aplicar. Esquema inicial equivalente a Alembic 0001 + 0002.

CREATE TABLE casos (
	id VARCHAR NOT NULL, 
	nombre VARCHAR NOT NULL, 
	PRIMARY KEY (id)
)

;

CREATE TABLE fuentes (
	id SERIAL NOT NULL, 
	nombre VARCHAR NOT NULL, 
	modo_acceso VARCHAR NOT NULL, 
	cobertura VARCHAR NOT NULL, 
	estado_actual VARCHAR NOT NULL, 
	PRIMARY KEY (id), 
	UNIQUE (nombre)
)

;

CREATE TABLE organizaciones (
	id VARCHAR NOT NULL, 
	nombre VARCHAR NOT NULL, 
	tipo VARCHAR NOT NULL, 
	PRIMARY KEY (id), 
	CONSTRAINT tipo_organizacion CHECK (tipo IN ('firma','entidad_publica','empresa','consultorio'))
)

;

CREATE TABLE procesos (
	id SERIAL NOT NULL, 
	radicado VARCHAR(23) NOT NULL, 
	despacho VARCHAR NOT NULL, 
	jurisdiccion VARCHAR NOT NULL, 
	especialidad VARCHAR NOT NULL, 
	alias VARCHAR NOT NULL, 
	PRIMARY KEY (id), 
	UNIQUE (radicado)
)

;

CREATE TABLE usuarios (
	id VARCHAR NOT NULL, 
	nombre VARCHAR NOT NULL, 
	correo VARCHAR NOT NULL, 
	rol VARCHAR NOT NULL, 
	autorizado_en TIMESTAMP WITHOUT TIME ZONE, 
	PRIMARY KEY (id), 
	UNIQUE (correo)
)

;

CREATE TABLE bitacora (
	id VARCHAR NOT NULL, 
	usuario_id VARCHAR NOT NULL, 
	fecha TIMESTAMP WITHOUT TIME ZONE NOT NULL, 
	accion VARCHAR NOT NULL, 
	vista VARCHAR NOT NULL, 
	detalle JSON NOT NULL, 
	PRIMARY KEY (id), 
	FOREIGN KEY(usuario_id) REFERENCES usuarios (id)
)

;

CREATE TABLE carteras (
	id VARCHAR NOT NULL, 
	proceso_id INTEGER NOT NULL, 
	usuario_id VARCHAR, 
	organizacion_id VARCHAR, 
	caso_id VARCHAR, 
	instancia VARCHAR NOT NULL, 
	responsable_id VARCHAR, 
	suplente_id VARCHAR, 
	reservado BOOLEAN NOT NULL, 
	PRIMARY KEY (id), 
	CONSTRAINT un_propietario CHECK ((usuario_id IS NULL) <> (organizacion_id IS NULL)), 
	UNIQUE (usuario_id, proceso_id), 
	UNIQUE (organizacion_id, proceso_id), 
	FOREIGN KEY(proceso_id) REFERENCES procesos (id), 
	FOREIGN KEY(usuario_id) REFERENCES usuarios (id), 
	FOREIGN KEY(organizacion_id) REFERENCES organizaciones (id), 
	FOREIGN KEY(caso_id) REFERENCES casos (id), 
	FOREIGN KEY(responsable_id) REFERENCES usuarios (id), 
	FOREIGN KEY(suplente_id) REFERENCES usuarios (id)
)

;

CREATE TABLE consultas (
	id SERIAL NOT NULL, 
	proceso_id INTEGER NOT NULL, 
	fuente_id INTEGER NOT NULL, 
	clave VARCHAR NOT NULL, 
	inicio TIMESTAMP WITHOUT TIME ZONE NOT NULL, 
	fin TIMESTAMP WITHOUT TIME ZONE NOT NULL, 
	resultado VARCHAR NOT NULL, 
	detalle_error VARCHAR, 
	firma VARCHAR NOT NULL, 
	estado_motor VARCHAR NOT NULL, 
	PRIMARY KEY (id), 
	UNIQUE (proceso_id, fuente_id, clave), 
	FOREIGN KEY(proceso_id) REFERENCES procesos (id), 
	FOREIGN KEY(fuente_id) REFERENCES fuentes (id)
)

;

CREATE TABLE fuentes_proceso (
	proceso_id INTEGER NOT NULL, 
	fuente_id INTEGER NOT NULL, 
	PRIMARY KEY (proceso_id, fuente_id), 
	FOREIGN KEY(proceso_id) REFERENCES procesos (id), 
	FOREIGN KEY(fuente_id) REFERENCES fuentes (id)
)

;

CREATE TABLE membresias (
	id VARCHAR NOT NULL, 
	usuario_id VARCHAR NOT NULL, 
	organizacion_id VARCHAR NOT NULL, 
	rol VARCHAR NOT NULL, 
	vence DATE, 
	revocado_en TIMESTAMP WITHOUT TIME ZONE, 
	suplente_id VARCHAR, 
	PRIMARY KEY (id), 
	UNIQUE (usuario_id, organizacion_id), 
	FOREIGN KEY(usuario_id) REFERENCES usuarios (id), 
	FOREIGN KEY(organizacion_id) REFERENCES organizaciones (id), 
	FOREIGN KEY(suplente_id) REFERENCES usuarios (id)
)

;

CREATE TABLE actuaciones (
	id SERIAL NOT NULL, 
	proceso_id INTEGER NOT NULL, 
	clave VARCHAR NOT NULL, 
	consulta_origen_id INTEGER NOT NULL, 
	PRIMARY KEY (id), 
	UNIQUE (proceso_id, clave), 
	FOREIGN KEY(proceso_id) REFERENCES procesos (id), 
	FOREIGN KEY(consulta_origen_id) REFERENCES consultas (id)
)

;

CREATE TABLE observaciones (
	id SERIAL NOT NULL, 
	actuacion_id INTEGER NOT NULL, 
	consulta_id INTEGER NOT NULL, 
	clave VARCHAR NOT NULL, 
	fecha_actuacion DATE, 
	texto_original VARCHAR NOT NULL, 
	tipo VARCHAR NOT NULL, 
	enlaces JSON NOT NULL, 
	huella VARCHAR(64) NOT NULL, 
	PRIMARY KEY (id), 
	UNIQUE (consulta_id, clave), 
	FOREIGN KEY(actuacion_id) REFERENCES actuaciones (id), 
	FOREIGN KEY(consulta_id) REFERENCES consultas (id)
)

;

CREATE TABLE novedades (
	id SERIAL NOT NULL, 
	consulta_id INTEGER NOT NULL, 
	actuacion_id INTEGER NOT NULL, 
	observacion_id INTEGER NOT NULL, 
	tipo VARCHAR NOT NULL, 
	fecha_deteccion TIMESTAMP WITHOUT TIME ZONE NOT NULL, 
	vista BOOLEAN NOT NULL, 
	para_revisar BOOLEAN NOT NULL, 
	PRIMARY KEY (id), 
	UNIQUE (consulta_id, actuacion_id, tipo), 
	FOREIGN KEY(consulta_id) REFERENCES consultas (id), 
	FOREIGN KEY(actuacion_id) REFERENCES actuaciones (id), 
	FOREIGN KEY(observacion_id) REFERENCES observaciones (id)
)

;

CREATE TABLE revisiones_usuario (
	id VARCHAR NOT NULL, 
	usuario_id VARCHAR NOT NULL, 
	novedad_id INTEGER NOT NULL, 
	estado VARCHAR NOT NULL, 
	fuente_oficial BOOLEAN NOT NULL, 
	PRIMARY KEY (id), 
	UNIQUE (usuario_id, novedad_id), 
	CONSTRAINT estado_revision CHECK (estado IN ('nuevo','visto','revisado')), 
	FOREIGN KEY(usuario_id) REFERENCES usuarios (id), 
	FOREIGN KEY(novedad_id) REFERENCES novedades (id)
)

;
CREATE INDEX ix_carteras_proceso_id ON carteras (proceso_id);
CREATE INDEX ix_carteras_usuario_id ON carteras (usuario_id);
CREATE INDEX ix_carteras_organizacion_id ON carteras (organizacion_id);
CREATE INDEX ix_carteras_caso_id ON carteras (caso_id);
CREATE INDEX ix_membresias_usuario_id ON membresias (usuario_id);
CREATE INDEX ix_membresias_organizacion_id ON membresias (organizacion_id);
CREATE INDEX ix_observaciones_huella ON observaciones (huella);