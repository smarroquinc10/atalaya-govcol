import ast
from pathlib import Path
from urllib.parse import urlsplit

import pytest

tree = ast.parse((Path(__file__).parents[1] / 'scripts/qa_rama.py').read_text(encoding='utf-8'))
nodes = [n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == 'validar_documentos_estado']
namespace = {'urlsplit': urlsplit}
exec(compile(ast.Module(body=nodes, type_ignores=[]), '<qa_documentos>', 'exec'), namespace)


def test_exige_documento_oficial_o_aviso_visible_del_portal():
    validar = namespace['validar_documentos_estado']
    validar(['https://publicacionesprocesales.ramajudicial.gov.co/auto.pdf'], False)
    validar([], True)
    with pytest.raises(AssertionError):
        validar([], False)
    with pytest.raises(AssertionError):
        validar(['https://example.com/auto.pdf'], False)
