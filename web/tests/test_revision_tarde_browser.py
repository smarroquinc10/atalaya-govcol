"""Comprueba las capas del buscador con el CSS real, sin servidor."""
from pathlib import Path

from playwright.sync_api import sync_playwright


def test_busqueda_sobre_contenido_posicionado():
    web = Path(__file__).resolve().parents[1]
    css = (web / 'app/globals.css').read_text(encoding='utf-8')
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={'width': 640, 'height': 800})
        page.set_content('''<style>body{margin:0} header{height:60px}
            input{height:44px} .bg-hoja{background:white}
            main{position:relative;background:white;height:400px}</style>'''
            + '<style>' + css + '</style>' + '''
            <header class="cabecera-fila"><section class="busqueda-global">
            <form class="busqueda-form bg-hoja" data-abierto="true">
            <input aria-label="Radicado"><p class="busqueda-error bg-hoja">Revise el radicado</p>
            </form></section></header><main>Contenido posterior</main>''')
        for selector in ['input', '.busqueda-error']:
            assert page.locator(selector).evaluate('''e=>{
                const r=e.getBoundingClientRect();
                const encima=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
                return encima===e || e.contains(encima);
            }'''), selector
        browser.close()
