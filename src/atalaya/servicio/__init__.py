"""Contrato de lectura independiente de conectores y modelos compartidos."""

from .lectura import ServicioLectura, crear_servicio

__all__ = ["ServicioLectura", "crear_servicio"]
