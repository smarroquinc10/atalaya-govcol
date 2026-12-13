"""Permisos de trabajo privado; los datos públicos se rigen por reserva de origen."""

from dataclasses import dataclass
from datetime import date, datetime
from zoneinfo import ZoneInfo

MATRIZ = {
    "entidad_admin": dict.fromkeys(("ver", "exportar", "dependencias", "asignar"), "entidad"),
    "abogado": dict.fromkeys(("ver", "revisar", "comentar", "exportar", "cargar_procesos", "solicitar_baja", "aprobar_baja"), "propios"),
    "despacho_judicial": dict.fromkeys(("ver", "revisar", "exportar", "cargar_procesos", "consolidado", "verificar_remitentes"), "propios"),
}


@dataclass(frozen=True)
class Contexto:
    entidad_id: str | None = None
    entidad_recurso: str | None = None
    dependencia_id: str | None = None
    dependencia_recurso: str | None = None
    propio: bool = False
    asignado: bool = False
    equipo: bool = False
    misma_organizacion: bool = False
    reservado: bool = False
    reserva_fuente: bool = False
    revocado: bool = False
    vence: date | None = None


def permite(rol: str, accion: str, contexto: Contexto, *, hoy: date | None = None) -> bool:
    """Deniega por defecto y evalúa vigencia antes de cualquier alcance."""
    c = contexto
    if rol == "despacho_judicial" and c.entidad_recurso:
        return False
    if c.dependencia_recurso and (not c.entidad_id or c.entidad_id != c.entidad_recurso or (c.dependencia_id != c.dependencia_recurso and rol != "entidad_admin")):
        return False
    if c.revocado or c.reserva_fuente or (c.vence is not None and c.vence < (hoy or datetime.now(ZoneInfo("America/Bogota")).date())):
        return False
    if not c.misma_organizacion:
        return False
    if c.reservado and not (c.asignado or c.propio):
        return False
    alcances = {"entidad": bool(c.entidad_id) and c.entidad_id == c.entidad_recurso, "propios": c.propio, "asignados": c.asignado, "equipo": c.equipo, "organizacion": c.misma_organizacion}
    return alcances.get(MATRIZ.get(rol, {}).get(accion), False)
