"""Permisos de trabajo privado; los datos públicos se rigen por reserva de origen."""

from dataclasses import dataclass
from datetime import date

MATRIZ = {
    "abogado": dict.fromkeys(("ver", "revisar", "comentar", "exportar", "cargar_procesos", "solicitar_baja", "aprobar_baja"), "propios"),
    "despacho_judicial": dict.fromkeys(("ver", "revisar", "exportar", "cargar_procesos", "consolidado", "verificar_remitentes"), "propios"),
}


@dataclass(frozen=True)
class Contexto:
    propio: bool = False
    asignado: bool = False
    equipo: bool = False
    misma_organizacion: bool = True
    reservado: bool = False
    reserva_fuente: bool = False
    revocado: bool = False
    vence: date | None = None


def permite(rol: str, accion: str, contexto: Contexto, *, hoy: date | None = None) -> bool:
    """Deniega por defecto y evalúa vigencia antes de cualquier alcance."""
    c = contexto
    if c.revocado or c.reserva_fuente or (c.vence is not None and c.vence < (hoy or date.today())):
        return False
    if not c.misma_organizacion:
        return False
    if c.reservado and not (c.asignado or c.propio):
        return False
    alcances = {"propios": c.propio, "asignados": c.asignado, "equipo": c.equipo, "organizacion": c.misma_organizacion}
    return alcances.get(MATRIZ.get(rol, {}).get(accion), False)
