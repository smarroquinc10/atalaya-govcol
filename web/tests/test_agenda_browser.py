"""Reflujo de las tarjetas reales renderizadas, sin servidor ni archivos de entorno."""
import json
from pathlib import Path
import subprocess
import tempfile
import pytest
from playwright.sync_api import sync_playwright

WEB = Path(__file__).resolve().parents[1]

@pytest.mark.parametrize('ancho', [1280, 640, 320, 390])
def test_agenda_refluye_sin_partir_radicado_ni_enlace(ancho):
    result = subprocess.run(['node', 'tests/fixtures/agenda-qa.mjs'], cwd=WEB, capture_output=True, text=True, encoding='utf-8', check=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={'width': ancho, 'height': 900})
        page.set_content(json.loads(result.stdout))
        assert page.locator('[data-vista="lista"]').count() == 1
        assert page.get_by_role('button', name='Semana', exact=True).is_visible()
        assert page.locator('.agenda-tarjeta').count() == 1
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        for selector in ['.agenda-radicado', '.agenda-enlace']:
            assert page.locator(selector).evaluate('''e => {
                const range=document.createRange();range.selectNodeContents(e);
                return new Set([...range.getClientRects()].map(r=>Math.round(r.top))).size===1
                    && e.scrollWidth <= e.clientWidth+1;
            }''')
        page.screenshot(path=str(Path(tempfile.gettempdir()) / f'agenda-lista-{ancho}.png'), full_page=True)
        browser.close()
