"""Entradas validadas e identidad del contenido, independientes de conectores."""

import unicodedata
from datetime import date
from hashlib import sha256
from typing import Literal

from pydantic import (
    AwareDatetime,
    BaseModel,
    ConfigDict,
    Field,
    HttpUrl,
    model_validator,
)


class Entrada(BaseModel):
    """Rechaza campos desconocidos en la frontera."""

    model_config = ConfigDict(extra="forbid", frozen=True)


class DatosProceso(Entrada):
    radicado: str = Field(pattern=r"^[0-9]{23}$")
    despacho: str = Field(min_length=1)
    jurisdiccion: str = ""
    especialidad: str = ""
    alias: str = ""


def normalizar_texto(texto: str) -> str:
    """Descompone caracteres, quita tildes y colapsa espacios en minúsculas."""
    descompuesto = unicodedata.normalize("NFKD", texto)
    limpio = "".join(c for c in descompuesto if not unicodedata.combining(c))
    return " ".join(limpio.lower().split())


class DatosActuacion(Entrada):
    """Identidad local a la fuente; usa fecha y texto cuando falta clave natural."""

    clave: str | None = Field(default=None, min_length=1)
    indice: int | None = Field(default=None, ge=0, strict=True)
    fecha_actuacion: date | None
    texto_original: str = Field(min_length=1)
    tipo: str = Field(min_length=1)
    enlaces: list[HttpUrl] = Field(default_factory=list)

    @model_validator(mode="after")
    def identidad(self):
        """Completa la clave solo cuando la fuente no la suministra."""
        if not normalizar_texto(self.texto_original):
            raise ValueError("El texto no puede estar vacío")
        if self.clave is None:
            clave = str(self.indice) if self.indice is not None else self.huella
            object.__setattr__(self, "clave", clave)
        return self

    @property
    def huella(self) -> str:
        """Identifica fecha y texto normalizados, sin procedencia ni formato."""
        fecha = self.fecha_actuacion.isoformat() if self.fecha_actuacion else ""
        contenido = fecha + "\x1f" + normalizar_texto(self.texto_original)
        return sha256(contenido.encode("utf-8")).hexdigest()


class DatosConsulta(Entrada):
    clave: str = Field(min_length=1)
    inicio: AwareDatetime
    fin: AwareDatetime
    resultado: Literal["con_datos", "sin_datos", "fallo", "bloqueada", "no_cubierta", "requiere_usuario"]
    detalle_error: str | None = None
    actuaciones: list[DatosActuacion] = Field(default_factory=list)

    @model_validator(mode="after")
    def coherencia(self):
        """No admite instantáneas parciales como consultas exitosas."""
        if self.fin < self.inicio:
            raise ValueError("El fin precede al inicio")
        if bool(self.actuaciones) != (self.resultado == "con_datos"):
            raise ValueError("Las actuaciones solo corresponden a con_datos")
        return self
