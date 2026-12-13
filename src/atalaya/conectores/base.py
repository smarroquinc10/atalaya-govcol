"""Contrato común de los conectores de Atalaya.

Todo conector recibe un radicado y devuelve un ``ResultadoConsulta`` tipificado.
Regla central: una consulta que no se pudo completar nunca se presenta como
"sin datos".
"""

import hashlib
import re
import unicodedata
from datetime import date
from enum import StrEnum
from typing import Protocol, Self, runtime_checkable
from urllib.parse import urlsplit

from pydantic import (
    AwareDatetime,
    BaseModel,
    ConfigDict,
    Field,
    computed_field,
    model_validator,
)

DIGITOS_RADICADO = 23


def url_oficial(valor: str | None) -> str | None:
    if not valor:
        return None
    try:
        u = urlsplit(valor)
        dominio = u.hostname or ""
        valido = any(dominio == d or dominio.endswith("." + d) for d in ("ramajudicial.gov.co", "consejodeestado.gov.co"))
        if u.scheme == "https" and valido and not u.username and not u.password and u.port in (None, 443):
            return valor
    except ValueError:
        pass
    return None

_SEPARADORES = re.compile(r"[\s\-]")
_SOLO_DIGITOS = re.compile(rf"[0-9]{{{DIGITOS_RADICADO}}}")


class RadicadoInvalido(ValueError):
    """El texto recibido no es un radicado de 23 dígitos."""


def validar_radicado(valor: str) -> str:
    """Devuelve el radicado limpio (solo dígitos) o lanza ``RadicadoInvalido``.

    Acepta espacios y guiones porque así suelen copiarse los radicados; no
    acepta ningún otro carácter.
    """
    limpio = _SEPARADORES.sub("", valor)
    if not _SOLO_DIGITOS.fullmatch(limpio):
        raise RadicadoInvalido(f"El radicado debe tener exactamente {DIGITOS_RADICADO} dígitos.")
    return limpio


def fuente_por_radicado(valor: str) -> str:
    """Supuesto de ruteo por entidad de origen (posiciones 6–7, base uno).

    23: tribunales administrativos; 33: juzgados administrativos; 03: Consejo
    de Estado. No acredita cobertura ni identifica la corporación actual;
    Croma resuelve la instancia. Las demás entidades se consultan en CPNU.
    """
    return "samai" if validar_radicado(valor)[5:7] in {"23", "33", "03"} else "cpnu"


def _normalizar_texto(texto: str) -> str:
    """Quita tildes, mayúsculas y espacios repetidos para comparar textos."""
    descompuesto = unicodedata.normalize("NFKD", texto)
    sin_tildes = "".join(c for c in descompuesto if not unicodedata.combining(c))
    return " ".join(sin_tildes.casefold().split())


def calcular_huella(radicado: str, fecha_actuacion: date | None, texto: str) -> str:
    """Huella para detectar la misma actuación en varias fuentes.

    A propósito no incluye la fuente ni la fecha de consulta: así la misma
    actuación leída en dos fuentes produce una sola entrada con ambas fuentes.
    """
    partes = (
        radicado,
        fecha_actuacion.isoformat() if fecha_actuacion else "",
        _normalizar_texto(texto),
    )
    return hashlib.sha256("\x1f".join(partes).encode("utf-8")).hexdigest()


class EstadoConsulta(StrEnum):
    """Resultado tipificado de una consulta a una fuente."""

    CON_DATOS = "con_datos"
    SIN_DATOS = "sin_datos"
    FALLO = "fallo"
    BLOQUEADA = "bloqueada"
    NO_CUBIERTA = "no_cubierta"
    PARCIAL = "parcial"


_ESTADOS_EXITOSOS = frozenset({EstadoConsulta.CON_DATOS, EstadoConsulta.SIN_DATOS})
_ESTADOS_CON_DETALLE_OBLIGATORIO = frozenset({EstadoConsulta.FALLO, EstadoConsulta.BLOQUEADA})


class _Modelo(BaseModel):
    model_config = ConfigDict(frozen=True)


class Parte(_Modelo):
    """Parte de un proceso. Solo se llena cuando se pide de forma explícita."""

    nombre: str
    rol: str | None = None


class ProcesoResumen(_Modelo):
    """Datos mínimos de un proceso según la fuente."""

    radicado: str
    despacho: str | None = None
    # None: no se pidieron las partes. Tupla vacía: se pidieron y la fuente no trajo.
    partes: tuple[Parte, ...] | None = None


class Actuacion(_Modelo):
    """Actuación normalizada, con su procedencia."""

    radicado: str
    fecha_actuacion: date | None
    texto_original: str = Field(min_length=1)
    anotacion: str | None = None
    fuente: str
    consultado_en: AwareDatetime
    url_origen: str | None = None

    @computed_field
    @property
    def huella(self) -> str:
        return calcular_huella(self.radicado, self.fecha_actuacion, self.texto_original)


class ResultadoConsulta(_Modelo):
    """Lo que devuelve todo conector: datos más el estado de la consulta."""

    fuente: str
    estado: EstadoConsulta
    radicado: str | None = None
    iniciada_en: AwareDatetime
    finalizada_en: AwareDatetime
    actuaciones: tuple[Actuacion, ...] = ()
    procesos: tuple[ProcesoResumen, ...] = ()
    proceso_principal: ProcesoResumen | None = None
    detalle: str | None = None

    @property
    def exitosa(self) -> bool:
        """Solo las consultas exitosas sirven para comparar y decir "sin novedades"."""
        return self.estado in _ESTADOS_EXITOSOS

    @model_validator(mode="after")
    def _verificar_coherencia(self) -> Self:
        trae_contenido = bool(self.actuaciones or self.procesos or self.proceso_principal)
        if self.estado is EstadoConsulta.CON_DATOS and not trae_contenido:
            raise ValueError("Una consulta con_datos debe traer actuaciones o procesos.")
        if self.estado not in {EstadoConsulta.CON_DATOS, EstadoConsulta.PARCIAL} and trae_contenido:
            raise ValueError(f"Una consulta en estado {self.estado} no puede traer datos.")
        if self.estado in _ESTADOS_CON_DETALLE_OBLIGATORIO and not self.detalle:
            raise ValueError(f"Una consulta en estado {self.estado} debe explicar qué pasó.")
        return self


@runtime_checkable
class Conector(Protocol):
    """Contrato que cumplen todos los conectores."""

    fuente: str

    async def consultar_por_radicado(self, radicado: str) -> ResultadoConsulta: ...
