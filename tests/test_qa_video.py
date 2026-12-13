import ast
from pathlib import Path

import pytest


def verificador():
    tree = ast.parse((Path(__file__).parents[1] / 'scripts/qa_rama.py').read_text(encoding='utf-8'))
    nodes = [n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == 'validar_evidencia_video']
    namespace = {}
    exec(compile(ast.Module(body=nodes, type_ignores=[]), '<qa_video>', 'exec'), namespace)
    return namespace['validar_evidencia_video']


def test_no_acepta_texto_oculto_o_ausente_como_presencia():
    verificar = verificador()
    item = {'id': 'V2-SELLO', 'minimo': 1, 'texto': 'Huella digital SHA-256', 'aviso': True}
    with pytest.raises(AssertionError, match='V2-SELLO'):
        verificar(item, [])
    with pytest.raises(AssertionError, match='aviso'):
        verificar(item, [{'texto': item['texto'], 'aviso': False}])
    with pytest.raises(AssertionError, match='texto'):
        verificar(item, [{'texto': 'Sello de procedencia', 'aviso': True}])
    verificar(item, [{'texto': item['texto'], 'aviso': True}])


def test_conteo_de_anexos_exige_los_tres():
    verificar = verificador()
    item = {'id': 'ANEXOS', 'minimo': 3, 'texto': '', 'aviso': False}
    with pytest.raises(AssertionError, match='ANEXOS'):
        verificar(item, [{'texto': 'Anexo 1', 'aviso': False}])
    verificar(item, [{'texto': f'Anexo {i}', 'aviso': False} for i in range(1, 4)])
