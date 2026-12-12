"""Conectores de Atalaya: uno por fuente, todos con el mismo contrato."""

from atalaya.conectores.base import (
    Actuacion,
    Conector,
    EstadoConsulta,
    Parte,
    ProcesoResumen,
    RadicadoInvalido,
    ResultadoConsulta,
    calcular_huella,
    validar_radicado,
)
from atalaya.conectores.croma import ConectorCroma, ConsultaPorDocumentoDeshabilitada

__all__ = [
    "Actuacion",
    "Conector",
    "ConectorCroma",
    "ConsultaPorDocumentoDeshabilitada",
    "EstadoConsulta",
    "Parte",
    "ProcesoResumen",
    "RadicadoInvalido",
    "ResultadoConsulta",
    "calcular_huella",
    "validar_radicado",
]
