"""Esquema v1: actuaciones unificadas y observaciones originales inmutables."""

from datetime import UTC, date, datetime

from sqlalchemy import (
    JSON,
    Boolean,
    Column,
    Date,
    ForeignKey,
    String,
    Table,
    UniqueConstraint,
)
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
from sqlalchemy.types import DateTime, TypeDecorator


class InstanteUTC(TypeDecorator):
    """Conserva instantes conscientes de zona incluso con SQLite."""

    impl = DateTime
    cache_ok = True

    def process_bind_param(self, value, dialect):
        if value is None:
            return None
        if value.tzinfo is None:
            raise ValueError("Se requiere zona horaria")
        return value.astimezone(UTC).replace(tzinfo=None)

    def process_result_value(self, value, dialect):
        return value.replace(tzinfo=UTC) if value is not None else None


class Base(DeclarativeBase):
    pass


fuentes_proceso = Table(
    "fuentes_proceso", Base.metadata,
    Column("proceso_id", ForeignKey("procesos.id"), primary_key=True),
    Column("fuente_id", ForeignKey("fuentes.id"), primary_key=True),
)


class Proceso(Base):
    __tablename__ = "procesos"
    id: Mapped[int] = mapped_column(primary_key=True)
    radicado: Mapped[str] = mapped_column(String(23), unique=True)
    despacho: Mapped[str]
    jurisdiccion: Mapped[str] = mapped_column(default="")
    especialidad: Mapped[str] = mapped_column(default="")
    alias: Mapped[str] = mapped_column(default="")
    fuentes: Mapped[list["Fuente"]] = relationship(secondary=fuentes_proceso)


class Fuente(Base):
    __tablename__ = "fuentes"
    id: Mapped[int] = mapped_column(primary_key=True)
    nombre: Mapped[str] = mapped_column(unique=True)
    modo_acceso: Mapped[str] = mapped_column(default="publico")
    cobertura: Mapped[str] = mapped_column(default="por_verificar")
    estado_actual: Mapped[str] = mapped_column(default="desconocido")


class Consulta(Base):
    __tablename__ = "consultas"
    __table_args__ = (UniqueConstraint("proceso_id", "fuente_id", "clave"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    proceso_id: Mapped[int] = mapped_column(ForeignKey("procesos.id"))
    fuente_id: Mapped[int] = mapped_column(ForeignKey("fuentes.id"))
    clave: Mapped[str]
    inicio: Mapped[datetime] = mapped_column(InstanteUTC())
    fin: Mapped[datetime] = mapped_column(InstanteUTC())
    resultado: Mapped[str]
    detalle_error: Mapped[str | None]
    firma: Mapped[str]
    estado_motor: Mapped[str]
    observaciones: Mapped[list["Observacion"]] = relationship(back_populates="consulta")
    novedades: Mapped[list["Novedad"]] = relationship()


class Actuacion(Base):
    __tablename__ = "actuaciones"
    __table_args__ = (UniqueConstraint("proceso_id", "clave"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    proceso_id: Mapped[int] = mapped_column(ForeignKey("procesos.id"))
    clave: Mapped[str]
    consulta_origen_id: Mapped[int] = mapped_column(ForeignKey("consultas.id"))
    observaciones: Mapped[list["Observacion"]] = relationship(back_populates="actuacion")

    @property
    def discrepante(self) -> bool:
        """Compara las últimas versiones conocidas de cada fuente."""
        ultimas = {}
        for version in sorted(self.observaciones, key=lambda v: v.consulta.fin):
            ultimas[version.consulta.fuente_id] = version.huella
        return len(set(ultimas.values())) > 1


class Observacion(Base):
    """Versión con procedencia; no sobrescribe otra fuente ni otra consulta."""

    __tablename__ = "observaciones"
    __table_args__ = (UniqueConstraint("consulta_id", "clave"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    actuacion_id: Mapped[int] = mapped_column(ForeignKey("actuaciones.id"))
    consulta_id: Mapped[int] = mapped_column(ForeignKey("consultas.id"))
    clave: Mapped[str]
    fecha_actuacion: Mapped[date | None] = mapped_column(Date)
    texto_original: Mapped[str]
    tipo: Mapped[str]
    enlaces: Mapped[list[str]] = mapped_column(JSON)
    huella: Mapped[str] = mapped_column(String(64), index=True)
    consulta: Mapped[Consulta] = relationship(back_populates="observaciones")
    actuacion: Mapped[Actuacion] = relationship(back_populates="observaciones")


class Novedad(Base):
    __tablename__ = "novedades"
    __table_args__ = (UniqueConstraint("consulta_id", "actuacion_id", "tipo"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    consulta_id: Mapped[int] = mapped_column(ForeignKey("consultas.id"))
    actuacion_id: Mapped[int] = mapped_column(ForeignKey("actuaciones.id"))
    observacion_id: Mapped[int] = mapped_column(ForeignKey("observaciones.id"))
    tipo: Mapped[str]
    fecha_deteccion: Mapped[datetime] = mapped_column(InstanteUTC())
    vista: Mapped[bool] = mapped_column(Boolean, default=False)
    para_revisar: Mapped[bool] = mapped_column(Boolean)
