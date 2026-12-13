"""Regresiones locales del reporte parcial, sin servidor ni archivos de entorno."""
import ast
import json
from pathlib import Path
import subprocess

import pytest
from playwright.sync_api import sync_playwright

WEB = Path(__file__).resolve().parents[1]


def funciones(*nombres):
    arbol = ast.parse((WEB.parent / 'scripts/qa_rama.py').read_text(encoding='utf-8'))
    nodos = [n for n in arbol.body if isinstance(n, ast.FunctionDef) and n.name in nombres]
    espacio = {}
    exec(compile(ast.Module(body=nodos, type_ignores=[]), '<qa>', 'exec'), espacio)
    return espacio


def test_siembra_no_inventa_cuota_de_plazos_oficiales():
    validar = funciones('validar_siembra_recorrido')['validar_siembra_recorrido']
    validar('Sin dato de plazo. Confirme en el portal oficial.', ['gris', 'gris', 'verde'])
    for tonos in ([], ['desconocido']):
        with pytest.raises(AssertionError):
            validar('', tonos)


@pytest.mark.parametrize('ancho', [320, 390, 640, 1366])
def test_resumen_no_desborda_con_nombres_largos(ancho):
    resultado = subprocess.run(['node', 'tests/fixtures/resumen-qa.mjs'], cwd=WEB,
        capture_output=True, text=True, encoding='utf-8', check=True)
    with sync_playwright() as p:
        navegador = p.chromium.launch()
        pagina = navegador.new_page(viewport={'width': ancho, 'height': 900})
        pagina.set_content(json.loads(resultado.stdout))
        pagina.add_style_tag(content='html,body{overflow-x:visible}')
        assert pagina.get_by_role('heading', name='Qué atender primero').first.is_visible()
        assert pagina.locator('.resumen-panel svg').count() == 2
        assert pagina.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert pagina.locator('.resumen-prioridades a').evaluate('e => e.scrollWidth <= e.clientWidth + 1')
        navegador.close()


def test_catalogo_video_completo_con_textos_visibles_actuales():
    resultado = subprocess.run(['node', 'tests/fixtures/video-qa.mjs'], cwd=WEB,
        capture_output=True, text=True, encoding='utf-8', check=True)
    espacio = funciones('evidencia_video', 'validar_evidencia_video', 'trazo_video_visible', 'requisitos_video')
    items = json.loads((WEB.parent / 'docs/implementacion/video-verificable.json').read_text(encoding='utf-8'))
    with sync_playwright() as p:
        navegador = p.chromium.launch()
        pagina = navegador.new_page()
        pagina.set_content(json.loads(resultado.stdout)['presentacion'])
        pagina.locator('[data-escena="14"] details').evaluate_all('els => els.forEach(e => e.open = true)')
        for item in espacio.get('requisitos_video', lambda x: x)(items):
            espacio['evidencia_video'](pagina, item)
        navegador.close()


@pytest.mark.parametrize('ruta', ['despacho', 'resumen'])
@pytest.mark.parametrize('datos', ['recorrido', 'fuente-directa'])
@pytest.mark.parametrize('ancho', [320, 390, 640, 1366])
def test_paginas_juzgado_sin_desbordamiento(ruta, datos, ancho):
    resultado = subprocess.run(['node', 'tests/fixtures/resumen-qa.mjs', ruta, datos],
        cwd=WEB, capture_output=True, text=True, encoding='utf-8', check=True)
    with sync_playwright() as p:
        navegador = p.chromium.launch()
        pagina = navegador.new_page(viewport={'width': ancho, 'height': 900})
        pagina.set_content(json.loads(resultado.stdout))
        pagina.add_style_tag(content='html,body{overflow-x:visible}')
        assert pagina.locator('.resumen-panel svg').count() == 2
        tabla = pagina.get_by_role('table', name='Cantidades por fuente')
        assert tabla.count() == 1  # La alternativa accesible del gráfico se conserva.
        if datos == 'fuente-directa':
            assert 'Consulta de Procesos de la Rama Judicial' in tabla.inner_text()
        for desplegados in [False, True]:
            pagina.locator('details').evaluate_all('(els, abierto) => els.forEach(e => e.open = abierto)', desplegados)
            assert pagina.evaluate('document.documentElement.scrollWidth <= innerWidth')
        navegador.close()
