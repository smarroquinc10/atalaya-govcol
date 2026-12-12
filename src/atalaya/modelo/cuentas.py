"""Propiedad de carteras separada del espejo público de procesos."""

from datetime import date, datetime
from uuid import uuid4

from sqlalchemy import JSON, CheckConstraint, ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from .entidades import Base, InstanteUTC


def identificador():
    return str(uuid4())


class Usuario(Base):
    __tablename__ = "usuarios"
    id: Mapped[str] = mapped_column(primary_key=True, default=identificador)
    nombre: Mapped[str]
    correo: Mapped[str] = mapped_column(unique=True)
    rol: Mapped[str]
    autorizado_en: Mapped[datetime | None] = mapped_column(InstanteUTC())


class Organizacion(Base):
    __tablename__ = "organizaciones"
    __table_args__ = (CheckConstraint("tipo IN ('firma','entidad_publica','empresa','consultorio')", name="tipo_organizacion"),)
    id: Mapped[str] = mapped_column(primary_key=True, default=identificador)
    nombre: Mapped[str]
    tipo: Mapped[str]


class Membresia(Base):
    __tablename__ = "membresias"
    __table_args__ = (UniqueConstraint("usuario_id", "organizacion_id"),)
    id: Mapped[str] = mapped_column(primary_key=True, default=identificador)
    usuario_id: Mapped[str] = mapped_column(ForeignKey("usuarios.id"), index=True)
    organizacion_id: Mapped[str] = mapped_column(ForeignKey("organizaciones.id"), index=True)
    rol: Mapped[str]
    vence: Mapped[date | None]
    revocado_en: Mapped[datetime | None] = mapped_column(InstanteUTC())
    suplente_id: Mapped[str | None] = mapped_column(ForeignKey("usuarios.id"))


class Caso(Base):
    __tablename__ = "casos"
    id: Mapped[str] = mapped_column(primary_key=True, default=identificador)
    nombre: Mapped[str]


class Cartera(Base):
    __tablename__ = "carteras"
    __table_args__ = (
        CheckConstraint("(usuario_id IS NULL) <> (organizacion_id IS NULL)", name="un_propietario"),
        UniqueConstraint("usuario_id", "proceso_id"),
        UniqueConstraint("organizacion_id", "proceso_id"),
    )
    id: Mapped[str] = mapped_column(primary_key=True, default=identificador)
    proceso_id: Mapped[int] = mapped_column(ForeignKey("procesos.id"), index=True)
    usuario_id: Mapped[str | None] = mapped_column(ForeignKey("usuarios.id"), index=True)
    organizacion_id: Mapped[str | None] = mapped_column(ForeignKey("organizaciones.id"), index=True)
    caso_id: Mapped[str | None] = mapped_column(ForeignKey("casos.id"), index=True)
    instancia: Mapped[str] = mapped_column(default="Sin dato en la fuente")
    responsable_id: Mapped[str | None] = mapped_column(ForeignKey("usuarios.id"))
    suplente_id: Mapped[str | None] = mapped_column(ForeignKey("usuarios.id"))
    reservado: Mapped[bool] = mapped_column(default=False)


class RevisionUsuario(Base):
    __tablename__ = "revisiones_usuario"
    __table_args__ = (UniqueConstraint("usuario_id", "novedad_id"), CheckConstraint("estado IN ('nuevo','visto','revisado')", name="estado_revision"))
    id: Mapped[str] = mapped_column(primary_key=True, default=identificador)
    usuario_id: Mapped[str] = mapped_column(ForeignKey("usuarios.id"))
    novedad_id: Mapped[int] = mapped_column(ForeignKey("novedades.id"))
    estado: Mapped[str] = mapped_column(default="nuevo")
    fuente_oficial: Mapped[bool] = mapped_column(default=False)


class Bitacora(Base):
    __tablename__ = "bitacora"
    id: Mapped[str] = mapped_column(primary_key=True, default=identificador)
    usuario_id: Mapped[str] = mapped_column(ForeignKey("usuarios.id"))
    fecha: Mapped[datetime] = mapped_column(InstanteUTC())
    accion: Mapped[str]
    vista: Mapped[str]
    detalle: Mapped[dict] = mapped_column(JSON)
