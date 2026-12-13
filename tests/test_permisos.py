from datetime import date

import pytest

from atalaya.permisos import Contexto, permite


@pytest.mark.parametrize("rol", ["abogado", "despacho_judicial"])
def test_profesionales_solo_cartera_propia(rol):
    assert permite(rol, "ver", Contexto(propio=True))
    assert not permite(rol, "ver", Contexto())
    assert not permite(rol, "ver", Contexto(propio=True, misma_organizacion=False))
    assert not permite(rol, "ver", Contexto(propio=True, reserva_fuente=True))
    assert not permite(rol, "ver", Contexto(propio=True, revocado=True))
    assert not permite(rol, "ver", Contexto(propio=True, vence=date(2026, 12, 11)), hoy=date(2026, 12, 12))


@pytest.mark.parametrize("rol", ["ciudadano", "socio", "asociado", "auditor", "jefe_juridico", "inventado"])
def test_perfiles_retirados_no_conceden_permisos(rol):
    assert not permite(rol, "ver", Contexto(propio=True, asignado=True))
    assert not permite(rol, "revisar", Contexto(propio=True, asignado=True))
