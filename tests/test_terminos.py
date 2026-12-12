from datetime import date

import pytest

from atalaya.terminos import calcular, estado, festivos, pascua


def test_pascua_y_festivos_conocidos():
    assert pascua(2026) == date(2026, 4, 5)
    assert pascua(2027) == date(2027, 3, 28)
    for dia in ('2026-01-12', '2026-03-23', '2026-04-02', '2026-04-03',
                '2026-05-18', '2026-06-08', '2026-06-15', '2026-06-29',
                '2026-11-16', '2027-01-11', '2027-03-22', '2027-03-25',
                '2027-03-26', '2027-05-10', '2027-05-31', '2027-06-07'):
        assert dia in festivos(int(dia[:4]))
    assert '2026-03-19' not in festivos(2026)
    assert '2026-07-20' in festivos(2026)


def test_acuerdo_auditable_y_fin_de_semana():
    r = calcular('2026-11-12', 2)
    assert r['vencimiento'] == '2026-11-19'
    excluidos = [d for d in r['detalle'] if not d['cuenta']]
    assert [d['fecha'] for d in excluidos] == [f'2026-11-{i}' for i in range(13, 18)]
    assert all('PCSJA26-12615' in d['motivo'] for d in excluidos)


def test_vacancia_cruce_anio_y_calendario():
    assert calcular('2026-12-18', 1)['vencimiento'] == '2027-01-12'
    assert calcular('2026-12-18', 1, vacancia=False)['vencimiento'] == '2026-12-21'
    assert calcular('2026-12-18', 3, tipo='calendario')['vencimiento'] == '2026-12-21'


def test_suspension_registrada_y_validacion():
    s = [{'desde': '2026-12-14', 'hasta': '2026-12-15', 'nota': 'Auto registrado'}]
    r = calcular('2026-12-11', 1, suspensiones=s)
    assert r['vencimiento'] == '2026-12-16'
    assert 'Auto registrado' in r['detalle'][2]['motivo']
    with pytest.raises(ValueError):
        calcular('2026-02-30', 1)
    with pytest.raises(ValueError):
        calcular('2026-12-11', 0)


def test_rechaza_reglas_booleanas_invalidas():
    with pytest.raises(ValueError):
        calcular('2026-12-11', 1, vacancia='false')


@pytest.mark.parametrize(('fecha', 'esperado'), [
    ('2026-12-10', 'vencido'), ('2026-12-11', 'rojo'),
    ('2026-12-14', 'rojo'), ('2026-12-15', 'amarillo'),
    ('2026-12-18', 'amarillo'), ('2027-01-12', 'verde'),
])
def test_umbral_unico(fecha, esperado):
    assert estado(fecha, '2026-12-11') == esperado
    assert estado(fecha, '2026-12-11', confirmado=False) == 'gris'
