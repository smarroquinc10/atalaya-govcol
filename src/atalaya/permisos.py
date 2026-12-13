"""Permisos de trabajo privado; los datos públicos se rigen por reserva de origen."""

from dataclasses import dataclass
from datetime import date

ACCIONES = (
    "ver", "revisar", "comentar", "asignar", "exportar", "administrar_miembros",
    "cargar_procesos", "solicitar_baja", "aprobar_baja",
)
GESTORES = {"socio", "jefe_juridico", "director_legal", "docente_supervisor"}
MATRIZ = {
    "ciudadano": {"ver": "propios"},
    "abogado_independiente": dict.fromkeys(ACCIONES[:-1], "propios"),
    "administrador": dict.fromkeys(ACCIONES[:-1], "organizacion"),
    "socio": dict.fromkeys(ACCIONES, "organizacion"),
    "jefe_juridico": dict.fromkeys(ACCIONES, "organizacion"),
    "director_legal": dict.fromkeys(ACCIONES[:-1], "organizacion"),
    "docente_supervisor": dict.fromkeys(ACCIONES[:-1], "organizacion"),
    "asociado": dict.fromkeys(("ver", "revisar", "comentar", "exportar", "solicitar_baja", "cargar_procesos"), "asignados"),
    "practicante": {"ver": "asignados", "comentar": "asignados", "solicitar_baja": "asignados"},
    "auditor": {"ver": "organizacion", "exportar": "organizacion"},
    "secretario_tecnico": {"ver": "organizacion", "exportar": "organizacion"},
    "cliente_invitado": {"ver": "asignados"},
    "despacho_judicial": {
        "consolidado": "propios",
        "verificar_remitentes": "propios",
        "solicitudes_acceso": "propios",
    },
}
for _rol in ("abogado_planta", "contratista", "abogado_interno", "firma_externa"):
    MATRIZ[_rol] = dict(MATRIZ["asociado"])
MATRIZ["administrador_entidad"] = dict(MATRIZ["administrador"])
MATRIZ["dependiente_judicial"] = dict(MATRIZ["practicante"])
MATRIZ["estudiante"] = dict(MATRIZ["practicante"])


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
    if not c.misma_organizacion and rol not in {"ciudadano", "abogado_independiente"}:
        return False
    if c.reservado and not (c.asignado or rol in GESTORES):
        return False
    alcances = {"propios": c.propio, "asignados": c.asignado, "equipo": c.equipo, "organizacion": c.misma_organizacion}
    return alcances.get(MATRIZ.get(rol, {}).get(accion), False)
