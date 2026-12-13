"""Reflujo de la revisión final sobre componentes reales y datos ficticios."""
import json
import subprocess
from pathlib import Path
import pytest
from playwright.sync_api import sync_playwright

WEB = Path(__file__).resolve().parents[1]

@pytest.mark.parametrize('ancho', [320, 375, 640, 1280])
@pytest.mark.parametrize('zoom', [1, 2])
def test_cabecera_resumen_y_agenda_con_ampliacion(ancho, zoom):
    resultado = subprocess.run(['node', 'tests/fixtures/resumen-qa.mjs'], cwd=WEB,
        capture_output=True, text=True, encoding='utf-8', check=True)
    with sync_playwright() as p:
        navegador = p.chromium.launch()
        pagina = navegador.new_page(viewport={'width': ancho, 'height': 900})
        pagina.set_content(json.loads(resultado.stdout))
        pagina.evaluate('(zoom)=>{document.documentElement.style.zoom=String(zoom);document.querySelectorAll("details").forEach(e=>e.open=true)}', zoom)
        assert pagina.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert pagina.get_by_role('heading', name='Qué atender primero').count() == 1
        assert pagina.get_by_role('heading', name='Procesos por fuente').count() == 1
        assert pagina.locator('.resumen-barras').is_visible()
        assert pagina.get_by_role('button', name='Buscar proceso', exact=True).is_visible()
        navegador.close()
