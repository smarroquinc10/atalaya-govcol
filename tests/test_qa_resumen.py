"""Selección de dispositivos y rechazo de estadísticas inválidas, sin red."""
import ast
from pathlib import Path
import re
import pytest


def funciones():
    archivo = Path(__file__).resolve().parents[1] / 'scripts/qa_rama.py'
    arbol = ast.parse(archivo.read_text(encoding='utf-8'))
    nombres = {'dispositivos', 'validar_numeros_resumen', 'run_sessions', 'run_video_sessions'}
    nodos = [n for n in arbol.body if isinstance(n, ast.FunctionDef) and n.name in nombres]
    espacio = {'SIZES': {'escritorio': (1366, 900), 'celular': (390, 844)}, 're': re}
    exec(compile(ast.Module(body=nodos, type_ignores=[]), str(archivo), 'exec'), espacio)
    return espacio


def test_dispositivo_selecciona_sin_cambiar_los_tamanos():
    seleccionar = funciones()['dispositivos']
    assert seleccionar('todos') == ('escritorio', 'celular')
    assert seleccionar('escritorio') == ('escritorio',)
    assert seleccionar('celular') == ('celular',)
    with pytest.raises(ValueError):
        seleccionar('otro')


def test_resumen_rechaza_numeros_invalidos_y_negativos():
    validar = funciones()['validar_numeros_resumen']
    validar('Resumen con 0 procesos', ['0', '30', '90'])
    for texto, valores in [('NaN', ['1']), ('undefined', ['1']), ('-2 días', ['1']), ('Resumen', ['-1']), ('Resumen', ['NaN'])]:
        with pytest.raises(AssertionError):
            validar(texto, valores)


def test_recorridos_conservan_todos_los_perfiles_del_dispositivo():
    from types import SimpleNamespace
    espacio = funciones()
    recorridos, videos, cierres = [], [], []
    def sesion(browser, report, base, size, profile, pace, timeout):
        return SimpleNamespace(size=size, profile=profile, context=SimpleNamespace(close=lambda: cierres.append(size)))
    espacio.update(Session=sesion, PROFILES=('Ciudadano', 'Abogado', 'Entidad', 'Juzgado'), Pace=lambda: None,
                   exercise=lambda s, *args: recorridos.append((s.size, s.profile)),
                   comprobar_video=lambda s: videos.append(s.size))
    espacio['run_sessions'](None, None, '', ([], []), [], 180, 'celular')
    assert recorridos == [('celular', p) for p in espacio['PROFILES']]
    espacio['run_video_sessions'](None, None, '', 180, 'escritorio')
    assert videos == ['escritorio']
    espacio['run_video_sessions'](None, None, '', 180)
    assert videos == ['escritorio', 'escritorio', 'celular']
    assert len(cierres) == 7
