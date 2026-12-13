import ast
from pathlib import Path
from types import SimpleNamespace

tree = ast.parse((Path(__file__).parents[1] / 'scripts/qa_rama.py').read_text(encoding='utf-8'))
nodes = [node for node in tree.body if isinstance(node, ast.FunctionDef) and node.name == 'errores_linea_fases']
namespace = {}
exec(compile(ast.Module(body=nodes, type_ignores=[]), '<qa_fases>', 'exec'), namespace)
qa = SimpleNamespace(**namespace)


def test_colores_y_nodo_actual_del_fotograma():
    nodos = [dict(estado='pasada', color='rgb(31, 58, 95)', actual=False),
             dict(estado='actual', color='rgb(47, 95, 196)', actual=True),
             dict(estado='futura', color='rgb(227, 231, 238)', actual=False)]
    assert qa.errores_linea_fases(nodos, False) == []
    assert qa.errores_linea_fases(nodos[:1], False)
    assert qa.errores_linea_fases([dict(nodos[1], color='transparent')], False)
    assert qa.errores_linea_fases([nodos[1], nodos[1]], False)


def test_sin_senales_exige_explicacion_sin_inventar_fase():
    futuro = dict(estado='futura', color='rgb(227, 231, 238)', actual=False)
    assert qa.errores_linea_fases([futuro], True) == []
    assert qa.errores_linea_fases([dict(futuro, actual=True)], True)
