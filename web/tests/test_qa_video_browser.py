"""Regresiones de qa_video2 y qa_video3, sin leer archivos .env.

Ejecutar desde la raíz: python -m pytest web/tests/test_qa_video_browser.py
Los SVG se comprueban como gráficos; inner_text solo admite HTMLElement.
"""
import json
import ast
from pathlib import Path
import subprocess

import pytest
from playwright.sync_api import expect, sync_playwright

WEB = Path(__file__).resolve().parents[1]


def verificar_video(page, selector, minimo=1, texto=''):
    tree = ast.parse((WEB.parent / 'scripts/qa_rama.py').read_text(encoding='utf-8'))
    nombres = {'evidencia_video', 'validar_evidencia_video', 'trazo_video_visible'}
    nodes = [n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name in nombres]
    namespace = {}
    exec(compile(ast.Module(body=nodes, type_ignores=[]), '<qa_video>', 'exec'), namespace)
    namespace['evidencia_video'](page, {
        'id': 'regresion-svg', 'selector': selector, 'minimo': minimo,
        'texto': texto, 'aviso': False,
    })


def test_verificador_real_acepta_marca_y_los_seis_pulsos(page, contenido):
    page.set_content(contenido['presentacion'])
    verificar_video(page, '.v-marca svg[aria-label="Atalaya GovCol"]')
    verificar_video(page, '.v-conexiones path.v-pulso', minimo=6)


def test_grafico_sin_requisito_de_texto_no_usa_inner_text():
    class Grafico:
        def is_visible(self):
            return True

        def inner_text(self):
            raise TypeError('Node is not an HTMLElement')

        def locator(self, selector):
            return Lista([])

    class Lista:
        def __init__(self, nodos):
            self.nodos = nodos

        def all(self):
            return self.nodos

    class Pagina:
        def locator(self, selector):
            return Lista([Grafico()])

    verificar_video(Pagina(), 'svg')


def test_verificador_rechaza_graficos_ocultos_y_texto_html_oculto(page, contenido):
    page.set_content(contenido['presentacion'])
    page.locator('.v-conexiones').evaluate("e => e.style.display = 'none'")
    with pytest.raises(AssertionError, match='faltan elementos visibles'):
        verificar_video(page, '.v-conexiones path.v-pulso', minimo=6)
    page.set_content('<p>Visible<span hidden>Secreto</span></p>')
    with pytest.raises(AssertionError, match='falta texto'):
        verificar_video(page, 'p', texto='Secreto')


def test_verificador_exige_los_seis_pulsos(page, contenido):
    page.set_content(contenido['presentacion'])
    page.locator('.v-conexiones path.v-pulso').first.evaluate('e => e.remove()')
    with pytest.raises(AssertionError, match='faltan elementos visibles'):
        verificar_video(page, '.v-conexiones path.v-pulso', minimo=6)


@pytest.fixture(scope="module")
def contenido():
    result = subprocess.run(
        ["node", "tests/fixtures/video-qa.mjs"], cwd=WEB,
        capture_output=True, text=True, encoding="utf-8", check=True,
    )
    return json.loads(result.stdout)


@pytest.fixture(params=[390, 1440])
def page(request):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        pagina = browser.new_page(viewport={"width": request.param, "height": 900})
        yield pagina
        browser.close()


def test_selector_por_nombre_exacto(page, contenido):
    page.set_content(contenido["presentacion"])
    selector = page.get_by_label("Video de referencia", exact=True)
    expect(selector).to_have_count(1)
    selector.select_option("1")
    expect(selector).to_have_value("1")
    selector.select_option("2")
    expect(selector).to_have_value("2")


def test_marca_y_seis_conexiones_visibles(page, contenido):
    page.set_content(contenido["presentacion"])
    expect(page.locator('.v-marca svg[aria-label="Atalaya GovCol"]')).to_be_visible()
    conexiones = page.locator('.v-conexiones')
    expect(conexiones).to_be_visible()
    pulsos = conexiones.locator('path.v-pulso')
    expect(pulsos).to_have_count(6)
    # Un trazo horizontal tiene alto geométrico cero, pero su stroke sí se pinta.
    for pulso in pulsos.all():
        assert pulso.evaluate("e => e.getTotalLength() > 0 && getComputedStyle(e).stroke !== 'none'")
    fuentes = page.locator('.v-fuentes')
    assert fuentes.evaluate("e => e.scrollWidth <= e.clientWidth")
    expect(fuentes.locator('.v-fuente')).to_have_count(6)


def test_semaforo_despues_de_cargar_tarjeta(page, contenido):
    page.set_content('<main><p>Cargando…</p></main>')
    # Reproduce una respuesta posterior a los 700 ms que espera el QA original.
    page.evaluate("html => setTimeout(() => document.querySelector('main').innerHTML = html, 900)", contenido['tarjeta'])
    tarjeta = page.locator('article.tarjeta-profesional')
    expect(tarjeta).to_be_visible()
    expect(tarjeta.locator('.semaforo-plazo[data-tono]')).to_be_visible()
    expect(tarjeta.locator('[data-nodo-fase]').first).to_be_visible()
    expect(tarjeta.get_by_role('link', name='Abrir ficha')).to_be_visible()
