from datetime import date

import pytest

from atalaya.permisos import Contexto, permite


@pytest.mark.parametrize("rol", ["ciudadano", "auditor", "cliente_invitado", "secretario_tecnico"])
def test_lectores_no_chulean(rol):
    assert permite(rol, "ver", Contexto(propio=True, asignado=True))
    assert not permite(rol, "revisar", Contexto(propio=True, asignado=True))


def test_asociado_solo_asignados_y_sin_aprobar_bajas():
    assert permite("asociado", "revisar", Contexto(asignado=True))
    assert not permite("asociado", "revisar", Contexto())
    assert not permite("asociado", "aprobar_baja", Contexto(asignado=True))
    assert permite("socio", "aprobar_baja", Contexto())


def test_vigencia_revocacion_y_reserva():
    assert not permite("contratista", "ver", Contexto(asignado=True, vence=date(2026, 12, 11)), hoy=date(2026, 12, 12))
    assert not permite("socio", "ver", Contexto(revocado=True))
    assert not permite("auditor", "ver", Contexto(reservado=True))
    assert permite("socio", "ver", Contexto(reservado=True))
    assert not permite("socio", "ver", Contexto(reserva_fuente=True))


def test_organizacion_ajena_y_rol_desconocido_se_deniegan():
    assert not permite("socio", "ver", Contexto(misma_organizacion=False))
    assert not permite("desconocido", "ver", Contexto(propio=True))
