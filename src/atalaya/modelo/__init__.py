"""Modelo común v1 y entradas validadas."""

from .datos import DatosActuacion, DatosConsulta, DatosProceso
from .entidades import Actuacion, Base, Consulta, Fuente, Novedad, Observacion, Proceso

__all__ = ["Actuacion", "Base", "Consulta", "DatosActuacion", "DatosConsulta",
           "DatosProceso", "Fuente", "Novedad", "Observacion", "Proceso"]
