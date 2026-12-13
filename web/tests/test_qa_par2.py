"""Regresiones del informe qa_par2; sin red ni archivos de entorno."""
import ast
import json
import re
from contextlib import nullcontext
from pathlib import Path
from types import SimpleNamespace
from urllib.parse import urldefrag

import pytest


def funcion(nombre):
    tree = ast.parse((Path(__file__).parents[2] / 'scripts/qa_rama.py').read_text(encoding='utf-8'))
    nodes = [n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == nombre]
    assert nodes, f'Falta {nombre}'
    espacio = {'json': json, 're': re, 'nullcontext': nullcontext, 'urldefrag': urldefrag}
    exec(compile(ast.Module(body=nodes, type_ignores=[]), '<qa_par2>', 'exec'), espacio)
    return espacio[nombre]


def test_busquedas_no_confunde_filtros_ni_solicitud_con_consulta():
    contar = funcion('contar_campos_consulta')
    global_ = {'etiquetas': ['Buscar proceso'], 'consulta': True}
    otros = [
        {'etiquetas': ['Radicado o código de despacho'], 'consulta': False},
        {'etiquetas': ['Radicado de 23 dígitos'], 'consulta': False},
        {'etiquetas': ['Buscar radicado, despacho, cliente o anotación'], 'consulta': False},
    ]
    assert contar([global_, *otros]) == 1
    assert contar([global_, global_]) == 2
    principal = {'etiquetas': ['Radicados a consultar'], 'consulta': False}
    assert contar([global_, principal]) == 2


def test_documentos_del_mismo_dia_se_verifican_todos():
    # Dos actuaciones del mismo día pueden enlazar al mismo estado público.
    verificar = funcion('documentos_estado_publico')
    estados = ['primera actuación', 'segunda actuación']
    revisados = []
    lista = SimpleNamespace(count=lambda: len(estados), all=lambda: estados)
    lista.first = lista

    class Expectativa:
        def to_be_attached(self, **opciones):
            assert estados, 'Estado ausente'

        def to_have_count(self, cantidad, **opciones):
            assert len(estados) == cantidad, 'Dos actuaciones remiten al mismo estado'

    verificar.__globals__.update(expect=lambda nodo: Expectativa(),
        verificar_documentos_estado=lambda s, nodo: revisados.append(nodo))
    pagina = SimpleNamespace(locator=lambda selector: lista,
        get_by_role=lambda *a, **k: SimpleNamespace(count=lambda: 0))
    sesion = SimpleNamespace(page=pagina, go=lambda ruta: None)
    verificar(sesion)
    assert revisados == estados
    estados.clear()
    with pytest.raises(AssertionError, match='Estado ausente'):
        verificar(sesion)


def test_clic_espera_la_transicion_y_no_acepta_un_destino_equivocado():
    seguir = funcion('click_links')
    pagina = SimpleNamespace(url='https://ejemplo.test/bandeja')
    enlace = {'path': '/agenda', 'href': 'https://ejemplo.test/agenda', 'text': 'Agenda'}
    nodo = SimpleNamespace(get_attribute=lambda atributo: '/agenda' if atributo == 'href' else None,
                           click=lambda: None)
    lista = SimpleNamespace(first=nodo, evaluate_all=lambda script: [enlace])
    lista.and_ = lambda otro: lista
    pagina.locator = lambda selector: lista
    destino = enlace['href']
    esperas = []

    class Expectativa:
        def to_be_visible(self, **opciones):
            pass

        def to_have_url(self, patron, **opciones):
            esperas.append(destino)
            assert patron.fullmatch(destino), 'Destino inesperado'
            pagina.url = destino

    def comprobar(ok, *detalle):
        assert ok, detalle

    sesion = SimpleNamespace(page=pagina, internal=lambda url: True,
        check=comprobar, go=lambda url: setattr(pagina, 'url', url), settle=lambda: None,
        run=lambda nombre, accion: accion(),
        context=SimpleNamespace(request=SimpleNamespace(get=lambda *a, **k:
            SimpleNamespace(status=200, dispose=lambda: None))))
    seguir.__globals__.update(expect=lambda objeto: Expectativa(), expand_cards=lambda s: None)
    seguir(sesion, 'nav a')
    assert esperas == [enlace['href']]
    destino = 'https://ejemplo.test/otra'
    with pytest.raises(AssertionError, match='Destino inesperado'):
        seguir(sesion, 'nav a')
