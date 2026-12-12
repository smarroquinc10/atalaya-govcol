from datetime import datetime
from zoneinfo import ZoneInfo

import pytest

from atalaya.planificacion import calendario_reintentos


def test_reproducible_acotado_y_creciente():
    fallo = datetime(2026, 12, 11, 6, tzinfo=ZoneInfo('America/Bogota'))
    a = calendario_reintentos(fallo, semilla=42)
    assert a == calendario_reintentos(fallo, semilla=42)
    assert len(a) == 5
    assert a == sorted(set(a))
    assert all(fallo < d < fallo.replace(hour=12) for d in a)
    assert a != calendario_reintentos(fallo, semilla=43)
    assert len(calendario_reintentos(fallo, semilla=42, presupuesto=2)) == 2
    assert calendario_reintentos(fallo.replace(hour=12), semilla=42) == []


def test_no_acepta_hora_sin_zona_ni_presupuesto_negativo():
    with pytest.raises(ValueError):
        calendario_reintentos(datetime(2026, 12, 11, 6), semilla=1)
    with pytest.raises(ValueError):
        calendario_reintentos(datetime.now(ZoneInfo('America/Bogota')), semilla=1, presupuesto=-1)


def test_fluctuacion_no_supera_tope_del_intervalo():
    fallo = datetime(2026, 12, 11, 6, tzinfo=ZoneInfo('America/Bogota'))
    fechas = calendario_reintentos(fallo, semilla=2, base_minutos=20, tope_minutos=20)
    assert all((b - a).total_seconds() <= 1200 for a, b in zip([fallo, *fechas], fechas))
