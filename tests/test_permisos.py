from datetime import date

import pytest

from atalaya.permisos import Contexto, permite


def test_entidad_aisla_dependencias_y_perfiles():
    assert permite('entidad_admin', 'dependencias', Contexto(entidad_id='e', entidad_recurso='e', misma_organizacion=True))
    assert not permite('entidad_admin', 'dependencias', Contexto(entidad_id='e', entidad_recurso='otra'))
    assert not permite('despacho_judicial', 'dependencias', Contexto(entidad_id='e', entidad_recurso='e', misma_organizacion=True))
    assert not permite('abogado', 'ver', Contexto(propio=True, dependencia_id='d', dependencia_recurso='otra'))


@pytest.mark.parametrize("rol", ["abogado", "despacho_judicial"])
def test_profesionales_solo_cartera_propia(rol):
    assert permite(rol, "ver", Contexto(propio=True, misma_organizacion=True))
    assert not permite(rol, "ver", Contexto())
    assert not permite(rol, "ver", Contexto(propio=True, misma_organizacion=False))
    assert not permite(rol, "ver", Contexto(propio=True, reserva_fuente=True))
    assert not permite(rol, "ver", Contexto(propio=True, revocado=True))
    assert not permite(rol, "ver", Contexto(propio=True, vence=date(2026, 12, 11)), hoy=date(2026, 12, 12))


@pytest.mark.parametrize("rol", ["ciudadano", "socio", "asociado", "auditor", "jefe_juridico", "inventado"])
def test_perfiles_retirados_no_conceden_permisos(rol):
    assert not permite(rol, "ver", Contexto(propio=True, asignado=True))
    assert not permite(rol, "revisar", Contexto(propio=True, asignado=True))


def test_juez_no_ve_recursos_de_entidad():
    assert not permite("despacho_judicial", "ver", Contexto(propio=True, entidad_id="e", entidad_recurso="e"))


def test_denegacion_por_defecto_y_dependencia_ajena():
    assert not permite('abogado', 'ver', Contexto(propio=True))
    assert not permite('entidad_admin', 'asignar', Contexto(misma_organizacion=True, entidad_id='e', entidad_recurso='otra', dependencia_recurso='ajena'))
