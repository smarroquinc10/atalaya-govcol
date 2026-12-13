"""Conector de Croma: consulta de procesos de la Rama Judicial por medio de un tercero.

Campos confirmados con la guía pública de Croma
(docs.usecroma.com/guides/colombia/rama-judicial.md, consultada el 2026-12-12):
  - Autenticación ``Authorization: Bearer <clave>``.
  - cases-by-radicado: ``found``, ``cases[]`` (``registration_number``,
    ``court``, ``court_code``, ``parties[]``, ``parties_text``...),
    ``primary_case`` (null si ``found`` es false) y ``actions[]``
    (``action_date``, ``action_type``, ``note``, ``sequence``...).
  - cases-by-document: ``found`` (false es respuesta definitiva),
    ``truncated`` y ``cases[]`` (``registration_number``, ``court``...).
  - Las rutas de casos dependen de una fuente en vivo y pueden responder
    ``502 upstream_error``: se reintenta con espera creciente.

[Supuesto] La guía no detalla la forma de cada elemento de ``parties[]``; se
admiten objetos con ``name``/``role`` o textos sueltos. ``parties_text`` nunca se
copia si ya hay una lista estructurada de partes.

[Supuesto] Croma no publica un enlace por actuación; ``url_origen`` queda vacío
salvo que la respuesta traiga uno.

[Decisión]
  - La clave se lee de CROMA_API_KEY y nunca se escribe en registros ni mensajes.
  - Un control de acceso (HTTP 401, 403 o 429) detiene la consulta sin
    reintentar y se reporta como "bloqueada".
  - Errores del servidor y de red se reintentan; si persisten, el estado es
    "fallo". Nunca "sin_datos".
  - Si una actuación o un proceso no se puede interpretar, falla la consulta
    completa: no se entregan datos parciales en silencio.
  - Cada petición concede 55 segundos a la fuente y recorre las páginas disponibles.
"""

import os
from collections.abc import Mapping
from dataclasses import dataclass
from datetime import UTC, date, datetime
from typing import Any, Self

import httpx
from loguru import logger
from pydantic import BaseModel, ConfigDict, SecretStr, StrictBool, ValidationError
from tenacity import (
    AsyncRetrying,
    retry_if_exception_type,
    stop_after_attempt,
    wait_exponential_jitter,
)
from tenacity.wait import wait_base

from atalaya.conectores.base import (
    Actuacion,
    EstadoConsulta,
    Parte,
    ProcesoResumen,
    RadicadoInvalido,
    ResultadoConsulta,
    url_oficial,
    validar_radicado,
)

FUENTE = "croma"
URL_BASE = "https://api.croma.run/co/rama-judicial"
RUTA_POR_RADICADO = "/cases-by-radicado/v1"
RUTA_POR_DOCUMENTO = "/cases-by-document/v1"
ENTORNO_CLAVE = "CROMA_API_KEY"
INTENTOS_POR_DEFECTO = 3

_CODIGOS_DE_BLOQUEO = frozenset({401, 403, 429})

# Campos según la guía de Croma. Los de partes admiten variantes porque la guía
# no detalla su forma interna.
_CLAVES_RADICADO = ("registration_number",)
_CLAVES_DESPACHO = ("court",)
_CLAVES_PARTES = ("parties",)
_CLAVES_NOMBRE = ("name", "full_name")
_CLAVES_ROL = ("role", "type")
_CLAVES_FECHA = ("action_date",)
_CLAVES_TEXTO = ("action_type",)
_CLAVES_ANOTACION = ("note",)
_CLAVES_URL = ("url",)


class ConsultaPorDocumentoDeshabilitada(RuntimeError):
    """La consulta por documento de identidad no está habilitada en este conector."""


class _RespuestaTransitoria(Exception):
    """Error del servidor que vale la pena reintentar."""

    def __init__(self, codigo: int) -> None:
        super().__init__(f"HTTP {codigo}")
        self.codigo = codigo


class _FormatoInesperado(Exception):
    """La respuesta llegó, pero no se puede interpretar con seguridad."""


@dataclass(frozen=True)
class _Falla:
    estado: EstadoConsulta
    detalle: str


class _Sobre(BaseModel):
    """Campos de primer nivel de la respuesta de Croma."""

    model_config = ConfigDict(extra="ignore")

    found: StrictBool
    is_private: bool = False
    cases: list[dict[str, Any]] | None = None
    primary_case: dict[str, Any] | None = None
    actions: list[dict[str, Any]] | None = None
    pagination: dict[str, Any] | None = None
    truncated: bool = False


def _ahora() -> datetime:
    return datetime.now(UTC)


def _texto(datos: Mapping[str, Any], claves: tuple[str, ...]) -> str | None:
    for clave in claves:
        valor = datos.get(clave)
        if isinstance(valor, str) and valor.strip():
            return valor.strip()
    return None


def _fecha(datos: Mapping[str, Any]) -> date | None:
    crudo = _texto(datos, _CLAVES_FECHA)
    if crudo is None:
        return None
    try:
        return datetime.fromisoformat(crudo).date()
    except ValueError:
        raise _FormatoInesperado("una actuación trae una fecha que no se pudo interpretar") from None


def _a_partes(datos: Mapping[str, Any]) -> tuple[Parte, ...]:
    for clave in _CLAVES_PARTES:
        elementos = datos.get(clave)
        if not isinstance(elementos, list):
            continue
        partes: list[Parte] = []
        for elemento in elementos:
            if isinstance(elemento, dict) and elemento.get("is_private") is True:
                continue
            if isinstance(elemento, str) and elemento.strip():
                partes.append(Parte(nombre=elemento.strip()))
            elif isinstance(elemento, dict):
                nombre = _texto(elemento, _CLAVES_NOMBRE)
                if nombre:
                    partes.append(Parte(nombre=nombre, rol=_texto(elemento, _CLAVES_ROL)))
        return tuple(partes)
    return ()


def _a_proceso(
    datos: Mapping[str, Any],
    *,
    incluir_partes: bool,
    radicado_por_defecto: str | None = None,
) -> ProcesoResumen:
    crudo = _texto(datos, _CLAVES_RADICADO) or radicado_por_defecto
    if crudo is None:
        raise _FormatoInesperado("un proceso no trae radicado")
    try:
        radicado = validar_radicado(crudo)
    except RadicadoInvalido:
        raise _FormatoInesperado("un proceso trae un radicado que no tiene 23 dígitos") from None
    if radicado_por_defecto is not None and radicado != radicado_por_defecto:
        raise _FormatoInesperado("un proceso trae un radicado distinto al consultado")
    return ProcesoResumen(
        radicado=radicado,
        despacho=_texto(datos, _CLAVES_DESPACHO),
        # Espejo público; la reserva de origen se verifica antes de normalizar.
        partes=_a_partes(datos) if incluir_partes else None,
    )


def _a_actuacion(datos: Mapping[str, Any], radicado: str, consultado_en: datetime) -> Actuacion:
    texto = _texto(datos, _CLAVES_TEXTO)
    if texto is None:
        raise _FormatoInesperado("una actuación no trae texto")
    url = _texto(datos, _CLAVES_URL)
    return Actuacion(
        radicado=radicado,
        fecha_actuacion=_fecha(datos),
        # El texto se conserva tal como lo publica la fuente.
        texto_original=texto,
        anotacion=_texto(datos, _CLAVES_ANOTACION),
        fuente=FUENTE,
        consultado_en=consultado_en,
        url_origen=url_oficial(url),
    )


class ConectorCroma:
    """Cliente asíncrono de Croma que cumple el contrato ``Conector``."""

    fuente: str = FUENTE

    def __init__(
        self,
        *,
        clave: str | None = None,
        cliente: httpx.AsyncClient | None = None,
        url_base: str = URL_BASE,
        intentos: int = INTENTOS_POR_DEFECTO,
        espera: wait_base | None = None,
        permitir_consulta_por_documento: bool = False,
    ) -> None:
        if intentos < 1:
            raise ValueError("El número de intentos debe ser al menos 1.")
        valor = (clave if clave is not None else os.environ.get(ENTORNO_CLAVE, "")).strip()
        self._clave = SecretStr(valor) if valor else None
        self._cliente = cliente if cliente is not None else httpx.AsyncClient(timeout=55)
        self._cliente_propio = cliente is None
        self._url_base = url_base.rstrip("/")
        self._intentos = intentos
        self._espera = espera if espera is not None else wait_exponential_jitter()
        self._permitir_por_documento = permitir_consulta_por_documento

    async def __aenter__(self) -> Self:
        return self

    async def __aexit__(self, *_: object) -> None:
        await self.aclose()

    async def aclose(self) -> None:
        """Cierra el cliente HTTP si lo creó este conector."""
        if self._cliente_propio:
            await self._cliente.aclose()

    # ------------------------------------------------------------------ consultas

    async def consultar_por_radicado(
        self, radicado: str, *, incluir_partes: bool = True
    ) -> ResultadoConsulta:
        """Consulta las actuaciones de un radicado de 23 dígitos.

        Lanza ``RadicadoInvalido`` antes de salir a la red si el radicado no es
        válido. Las partes públicas se conservan por defecto; se respeta la reserva de origen.
        """
        radicado = validar_radicado(radicado)
        iniciada_en = _ahora()
        respuesta = await self._pedir(RUTA_POR_RADICADO, {"registration_number": radicado})
        if isinstance(respuesta, _Falla):
            return self._cerrar(
                iniciada_en, respuesta.estado, radicado=radicado, detalle=respuesta.detalle
            )
        if not respuesta.found:
            # [Decisión] El usuario registró este radicado; si la fuente no lo
            # tiene, se dice "no cubierta" y no "sin datos".
            return self._cerrar(
                iniciada_en,
                EstadoConsulta.NO_CUBIERTA,
                radicado=radicado,
                detalle=(
                    "Croma no encontró este radicado. Esto no significa que el proceso "
                    "esté sin actuaciones: la fuente no lo cubre o no lo tiene registrado."
                ),
            )
        if respuesta.is_private or any(c.get("is_private") is True for c in [respuesta.primary_case or {}, *(respuesta.cases or [])]):
            return self._cerrar(iniciada_en, EstadoConsulta.BLOQUEADA, radicado=radicado, detalle="Reservado en la fuente oficial")
        parcial = await self._paginas(respuesta, radicado)
        consultado_en = _ahora()
        try:
            procesos = tuple(
                _a_proceso(caso, incluir_partes=incluir_partes, radicado_por_defecto=radicado)
                for caso in respuesta.cases or []
            )
            principal = (
                _a_proceso(
                    respuesta.primary_case,
                    incluir_partes=incluir_partes,
                    radicado_por_defecto=radicado,
                )
                if respuesta.primary_case
                else None
            )
            actuaciones = tuple(
                _a_actuacion(accion, radicado, consultado_en) for accion in respuesta.actions or [] if accion.get("is_private") is not True
            )
        except _FormatoInesperado as error:
            return self._cerrar(
                iniciada_en,
                EstadoConsulta.FALLO,
                radicado=radicado,
                detalle=f"La respuesta de Croma no tiene el formato esperado: {error}.",
            )
        hay_contenido = bool(actuaciones or procesos or principal)
        return self._cerrar(
            iniciada_en,
            EstadoConsulta.PARCIAL if parcial else EstadoConsulta.CON_DATOS if hay_contenido else EstadoConsulta.SIN_DATOS,
            radicado=radicado,
            actuaciones=actuaciones,
            procesos=procesos,
            proceso_principal=principal,
            detalle="Consulta parcial / la fuente no respondió por completo" if parcial else None,
        )

    async def _paginas(self, respuesta: _Sobre, radicado: str) -> bool:
        paginacion = respuesta.pagination or {}
        paginas = paginacion.get("total_pages", 1)
        if not isinstance(paginas, int) or not 1 <= paginas <= 1000:
            return True
        for pagina in range(2, paginas + 1):
            siguiente = await self._pedir(RUTA_POR_RADICADO, {"registration_number": radicado, "page": pagina})
            if isinstance(siguiente, _Falla) or not siguiente.actions:
                return True
            respuesta.actions = [*(respuesta.actions or []), *siguiente.actions]
        total = paginacion.get("total", len(respuesta.actions or []))
        return respuesta.truncated or not isinstance(total, int) or len(respuesta.actions or []) < total

    async def consultar_por_documento(
        self, tipo_documento: str, numero_documento: str, *, incluir_partes: bool = False
    ) -> ResultadoConsulta:
        """Busca los procesos asociados a un documento de identidad.

        Deshabilitada por defecto: Atalaya solo consulta radicados registrados
        y no arma perfiles de personas. Está pensada para que un usuario
        incorpore sus propios procesos, con su autorización. El número de
        documento nunca se escribe en registros ni en el resultado.
        """
        if not self._permitir_por_documento:
            raise ConsultaPorDocumentoDeshabilitada(
                "La consulta por documento está deshabilitada. Actívela con "
                "permitir_consulta_por_documento=True solo si el producto la autoriza."
            )
        tipo = tipo_documento.strip()
        numero = numero_documento.strip()
        if not tipo or not numero:
            raise ValueError("El tipo y el número de documento son obligatorios.")
        iniciada_en = _ahora()
        respuesta = await self._pedir(
            RUTA_POR_DOCUMENTO, {"document_type": tipo, "document_number": numero}
        )
        if isinstance(respuesta, _Falla):
            return self._cerrar(iniciada_en, respuesta.estado, detalle=respuesta.detalle)
        try:
            procesos = tuple(
                _a_proceso(caso, incluir_partes=incluir_partes) for caso in respuesta.cases or []
            )
        except _FormatoInesperado as error:
            return self._cerrar(
                iniciada_en,
                EstadoConsulta.FALLO,
                detalle=f"La respuesta de Croma no tiene el formato esperado: {error}.",
            )
        if not respuesta.found or not procesos:
            return self._cerrar(
                iniciada_en,
                EstadoConsulta.SIN_DATOS,
                detalle="Croma no reportó procesos para este documento.",
            )
        return self._cerrar(iniciada_en, EstadoConsulta.CON_DATOS, procesos=procesos)

    # ------------------------------------------------------------------ internos

    def _encabezados(self) -> dict[str, str]:
        # Esquema Bearer según la guía de Croma. Único lugar donde se lee el
        # valor de la clave.
        assert self._clave is not None
        return {"Authorization": f"Bearer {self._clave.get_secret_value()}"}

    async def _enviar(self, ruta: str, cuerpo: dict[str, str]) -> httpx.Response:
        reintentos = AsyncRetrying(
            retry=retry_if_exception_type((httpx.TransportError, _RespuestaTransitoria)),
            stop=stop_after_attempt(self._intentos),
            wait=self._espera,
            reraise=True,
        )
        async for intento in reintentos:
            with intento:
                respuesta = await self._cliente.post(
                    f"{self._url_base}{ruta}", json=cuerpo, headers=self._encabezados(), timeout=55
                )
                if respuesta.status_code in {502, 503, 504}:
                    raise _RespuestaTransitoria(respuesta.status_code)
                return respuesta
        raise AssertionError("inalcanzable")

    async def _pedir(self, ruta: str, cuerpo: dict[str, str]) -> _Sobre | _Falla:
        """Hace la petición y traduce todo lo que no sea una respuesta válida a una falla."""
        if self._clave is None:
            return _Falla(
                EstadoConsulta.FALLO,
                f"Falta configurar la variable de entorno {ENTORNO_CLAVE}.",
            )
        try:
            respuesta = await self._enviar(ruta, cuerpo)
        except _RespuestaTransitoria as error:
            return _Falla(
                EstadoConsulta.FALLO,
                f"Croma respondió con error del servidor (HTTP {error.codigo}) en todos los intentos.",
            )
        except httpx.TimeoutException:
            return _Falla(
                EstadoConsulta.FALLO, "Croma no respondió a tiempo en ninguno de los intentos."
            )
        except httpx.TransportError as error:
            return _Falla(
                EstadoConsulta.FALLO,
                f"No se pudo establecer comunicación con Croma ({type(error).__name__}).",
            )
        except httpx.HTTPError as error:
            return _Falla(EstadoConsulta.FALLO, f"Error al comunicarse con la fuente ({type(error).__name__}).")
        codigo = respuesta.status_code
        if codigo in _CODIGOS_DE_BLOQUEO:
            return _Falla(
                EstadoConsulta.BLOQUEADA,
                f"Croma negó o limitó el acceso (HTTP {codigo}). El conector se detuvo sin "
                "reintentar; revise la clave, los permisos y la frecuencia de consulta.",
            )
        if codigo != httpx.codes.OK:
            return _Falla(
                EstadoConsulta.FALLO, f"Croma respondió con un código inesperado (HTTP {codigo})."
            )
        try:
            datos = respuesta.json()
            return _Sobre.model_validate(datos.get("data", datos) if isinstance(datos, dict) else datos)
        except (ValidationError, ValueError):
            # No se registra el cuerpo: puede traer nombres de partes.
            return _Falla(EstadoConsulta.FALLO, "La respuesta de Croma no tiene el formato esperado.")

    def _cerrar(
        self,
        iniciada_en: datetime,
        estado: EstadoConsulta,
        *,
        radicado: str | None = None,
        detalle: str | None = None,
        actuaciones: tuple[Actuacion, ...] = (),
        procesos: tuple[ProcesoResumen, ...] = (),
        proceso_principal: ProcesoResumen | None = None,
    ) -> ResultadoConsulta:
        resultado = ResultadoConsulta(
            fuente=FUENTE,
            estado=estado,
            radicado=radicado,
            iniciada_en=iniciada_en,
            finalizada_en=_ahora(),
            actuaciones=actuaciones,
            procesos=procesos,
            proceso_principal=proceso_principal,
            detalle=detalle,
        )
        # El registro lleva radicado, estado y conteos; nunca la clave, nombres
        # de partes ni números de documento.
        consulta = f"radicado {radicado}" if radicado else "consulta por documento"
        registrar = logger.info if resultado.exitosa else logger.warning
        registrar(
            "Croma | {} | estado={} | actuaciones={} | procesos={} | detalle={}",
            consulta,
            estado.value,
            len(actuaciones),
            len(procesos),
            detalle or "-",
        )
        return resultado
