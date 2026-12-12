"""Acople al contrato público y extensión opcional de identidad de la fuente."""

from hashlib import sha256
from typing import Protocol

from atalaya.conectores.base import Actuacion, ResultadoConsulta
from atalaya.modelo import DatosActuacion, DatosConsulta


class ActuacionConIdentidad(Protocol):
    """Extensión opcional de Actuacion para fuentes con claves naturales."""

    id_registro: str | int | None
    indice: int | None


def adaptar_actuacion(acto: Actuacion) -> DatosActuacion:
    """Prioriza el identificador de registro, después el índice y finalmente la huella."""
    identificador = getattr(acto, "id_registro", None)
    return DatosActuacion(
        clave=str(identificador) if identificador is not None else None,
        indice=getattr(acto, "indice", None), fecha_actuacion=acto.fecha_actuacion,
        texto_original=acto.texto_original, tipo="otro",
        enlaces=[acto.url_origen] if acto.url_origen else [],
    )


def adaptar_resultado(resultado: ResultadoConsulta, radicado: str, fuente: str) -> DatosConsulta:
    """Rechaza procedencias ajenas y evita tratar un listado de procesos como vacío."""
    if resultado.fuente != fuente or resultado.radicado != radicado:
        raise ValueError("La consulta no corresponde al proceso y fuente indicados")
    for acto in resultado.actuaciones:
        if acto.radicado != radicado or acto.fuente != fuente:
            raise ValueError("Actuación con procedencia diferente a la consulta")
    estado = resultado.estado.value
    if estado == "con_datos" and not resultado.actuaciones:
        estado = "requiere_usuario"
    identidad = (f"{fuente}\x1f{radicado}\x1f{resultado.iniciada_en.isoformat()}"
                 f"\x1f{resultado.finalizada_en.isoformat()}")
    return DatosConsulta(
        clave=sha256(identidad.encode("utf-8")).hexdigest(),
        inicio=resultado.iniciada_en, fin=resultado.finalizada_en,
        resultado=estado, detalle_error=resultado.detalle,
        actuaciones=[adaptar_actuacion(a) for a in resultado.actuaciones],
    )
