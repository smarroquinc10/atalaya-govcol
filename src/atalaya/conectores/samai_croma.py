"""SAMAI por la API patrocinadora de Croma; sin acceso directo al portal.

Paginación completa con 55 segundos por petición y sin reintentos automáticos. FALLO es el estado de error del contrato compartido.
La página recibida no demuestra ausencia de novedades en el expediente entero.
"""

import os
from datetime import UTC, date, datetime
from typing import Self

import httpx
from pydantic import BaseModel, Field, SecretStr, StrictBool, ValidationError

from atalaya.conectores.base import (
    Actuacion,
    EstadoConsulta,
    Parte,
    ProcesoResumen,
    ResultadoConsulta,
    url_oficial,
    validar_radicado,
)

FUENTE = "SAMAI vía Croma"
URL = "https://api.croma.run/co/samai/actions/v1"


class ActuacionSamai(Actuacion):
    """Campos adicionales de la actuación; attachments es un conteo."""

    orden: int | None = None
    registrada: datetime | None = None
    adjuntos: int | None = None


class ResultadoSamai(ResultadoConsulta):
    """Conserva los campos SAMAI también al serializar el resultado."""

    actuaciones: tuple[ActuacionSamai, ...] = ()


class _Accion(BaseModel):
    is_private: bool = False
    sequence: int | None = Field(default=None, strict=True, ge=0)
    action_date: date | datetime | None = None
    registered_at: datetime | None = None
    action_type: str = Field(min_length=1, pattern=r"\S")
    note: str | None = None
    attachments: int | None = Field(default=None, strict=True, ge=0)


class _Detalle(BaseModel):
    is_private: bool = False
    court: str | None = None
    office: str | None = None
    documents_url: str | None = None


class _Parte(BaseModel):
    is_private: bool = False
    name: str
    role: str | None = None


class _Sobre(BaseModel):
    is_private: bool = False
    process: dict | None = None
    found: StrictBool
    actions: list[_Accion]
    details: _Detalle | None = None
    parties: list[_Parte] | None = None
    total_pages: int = Field(default=1, ge=1, le=1000)
    total: int | None = None


def _actuacion(a: _Accion, radicado: str, instante: datetime, enlace: str | None):
    fecha = a.action_date
    return ActuacionSamai(
        radicado=radicado,
        fecha_actuacion=fecha.date() if isinstance(fecha, datetime) else fecha,
        texto_original=a.action_type,
        anotacion=a.note,
        fuente=FUENTE,
        consultado_en=instante,
        url_origen=enlace,
        orden=a.sequence,
        registrada=a.registered_at,
        adjuntos=a.attachments,
    )


def _normalizar(datos: _Sobre, radicado: str, instante: datetime, incluir_partes: bool):
    detalle = datos.details or _Detalle()
    enlace = url_oficial(detalle.documents_url)
    proceso = ProcesoResumen(
        radicado=radicado,
        despacho=detalle.office or detalle.court,
        partes=tuple(Parte(nombre=p.name, rol=p.role) for p in datos.parties or [] if not p.is_private)
        if incluir_partes
        else None,
    )
    return {
        "estado": EstadoConsulta.CON_DATOS,
        "proceso_principal": proceso,
        "actuaciones": tuple(
            _actuacion(a, radicado, instante, enlace) for a in datos.actions if not a.is_private
        ),
        "detalle": "Historial de actuaciones recibido.",
    }


class ConectorSamaiCroma:
    """Cliente asíncrono, sin registro de cuerpos ni de credenciales."""

    fuente = FUENTE

    def __init__(
        self, *, clave: str | None = None, cliente: httpx.AsyncClient | None = None
    ):
        self._clave = SecretStr(
            clave if clave is not None else os.environ.get("CROMA_API_KEY", "")
        )
        self._cliente = (
            cliente if cliente is not None else httpx.AsyncClient(timeout=55)
        )
        self._cliente_propio = cliente is None

    async def __aenter__(self) -> Self:
        return self

    async def __aexit__(self, *_: object) -> None:
        await self.aclose()

    async def aclose(self) -> None:
        if self._cliente_propio:
            await self._cliente.aclose()

    async def _pedir(self, radicado: str, pagina: int = 1) -> _Sobre:
        respuesta = await self._cliente.post(
            URL,
            json={"registration_number": radicado, **({"page": pagina} if pagina > 1 else {})},
            headers={"Authorization": f"Bearer {self._clave.get_secret_value()}"},
            timeout=55,
        )
        respuesta.raise_for_status()
        datos = respuesta.json()
        if isinstance(datos, dict) and "data" in datos:
            datos = datos["data"]
        return _Sobre.model_validate(datos)

    async def _consultar(self, radicado: str, instante: datetime, incluir_partes: bool):
        if not self._clave.get_secret_value().strip():
            return {
                "estado": EstadoConsulta.FALLO,
                "detalle": "Falta configurar CROMA_API_KEY.",
            }
        try:
            datos = await self._pedir(radicado)
        except httpx.HTTPStatusError as exc:
            codigo = exc.response.status_code
            estado = (
                EstadoConsulta.BLOQUEADA
                if codigo in {401, 403, 429}
                else EstadoConsulta.FALLO
            )
            return {"estado": estado, "detalle": f"Croma respondió HTTP {codigo}."}
        except httpx.RequestError:
            return {
                "estado": EstadoConsulta.FALLO,
                "detalle": "Error de red o tiempo de espera.",
            }
        except (ValidationError, ValueError):
            return {
                "estado": EstadoConsulta.FALLO,
                "detalle": "Respuesta de Croma inválida.",
            }
        if not datos.found:
            return {
                "estado": EstadoConsulta.NO_CUBIERTA,
                "detalle": "La corporación no reportó el caso.",
            }
        if datos.is_private or (datos.details and datos.details.is_private) or (datos.process or {}).get("is_private") is True:
            return {"estado": EstadoConsulta.BLOQUEADA, "detalle": "Reservado en la fuente oficial"}
        parcial = False
        for pagina in range(2, datos.total_pages + 1):
            try:
                siguiente = await self._pedir(radicado, pagina)
                if not siguiente.found or not siguiente.actions:
                    raise ValueError("Página incompleta")
                datos.actions.extend(siguiente.actions)
            except (httpx.HTTPError, ValueError):
                parcial = True
                break
        resultado = _normalizar(datos, radicado, instante, incluir_partes)
        if parcial or (datos.total is not None and len(datos.actions) < datos.total):
            resultado.update(estado=EstadoConsulta.PARCIAL, detalle="Consulta parcial / SAMAI no respondió por completo")
        return resultado

    async def consultar_por_radicado(
        self, radicado: str, *, incluir_partes: bool = True
    ) -> ResultadoConsulta:
        radicado = validar_radicado(radicado)
        instante = datetime.now(UTC)
        campos = await self._consultar(radicado, instante, incluir_partes)
        return ResultadoSamai(
            fuente=FUENTE,
            radicado=radicado,
            iniciada_en=instante,
            finalizada_en=datetime.now(UTC),
            **campos,
        )
