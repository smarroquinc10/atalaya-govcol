"""El observador de red se prueba sin abrir navegador ni consultar producción."""
import ast
import json
from pathlib import Path
from types import SimpleNamespace
from urllib.parse import urlsplit
import re
from urllib.parse import urljoin


def test_consola_identifica_el_recurso_rechazado_sin_ocultar_el_error():
    archivo = Path(__file__).resolve().parents[1] / 'scripts/qa_rama.py'
    modulo = ast.parse(archivo.read_text(encoding='utf-8'))
    clase = next(n for n in modulo.body if isinstance(n, ast.ClassDef) and n.name == 'Session')
    metodo = next(n for n in clase.body if isinstance(n, ast.FunctionDef) and n.name == 'attach')
    espacio = {}
    exec(compile(ast.Module(body=[metodo], type_ignores=[]), str(archivo), 'exec'), espacio)
    eventos = {}
    pagina = SimpleNamespace(url='https://example.org/proceso/17001310300520260010200',
        on=lambda nombre, funcion: eventos.update({nombre: funcion}))
    sesion = SimpleNamespace(errors=[], observe_response=lambda respuesta: None)
    espacio['attach'](sesion, pagina)
    mensaje = 'Failed to load resource: the server responded with a status of 429 ()'
    recurso = 'https://example.org/api/publicaciones'
    eventos['console'](SimpleNamespace(type='error', text=mensaje, location={'url': recurso}))
    eventos['console'](SimpleNamespace(type='error', text='Error sin ubicación', location={}))
    eventos['console'](SimpleNamespace(type='log', text='Mensaje normal', location={}))
    assert sesion.errors == [(recurso, mensaje), (pagina.url, 'Error sin ubicación')]


def test_navegacion_reintenta_un_reset_sin_repetir_la_auditoria():
    archivo = Path(__file__).resolve().parents[1] / 'scripts/qa_rama.py'
    modulo = ast.parse(archivo.read_text(encoding='utf-8'))
    clase = next(n for n in modulo.body if isinstance(n, ast.ClassDef) and n.name == 'Session')
    metodo = next(n for n in clase.body if isinstance(n, ast.FunctionDef) and n.name == 'go')
    funcion = next(n for n in modulo.body if isinstance(n, ast.FunctionDef) and n.name == 'cargar_con_reintento')
    espacio = {'urljoin': urljoin, 'PlaywrightError': RuntimeError}
    exec(compile(ast.Module(body=[funcion, metodo], type_ignores=[]), str(archivo), 'exec'), espacio)
    intentos, auditorias = [], []
    def goto(url, **opciones):
        intentos.append(url)
        if len(intentos) == 1:
            raise RuntimeError('net::ERR_CONNECTION_RESET')
        return SimpleNamespace(status=200)
    def check(ok, *detalle):
        assert ok
    sesion = SimpleNamespace(base='https://example.org', internal=lambda url: True,
        page=SimpleNamespace(goto=goto), check=check, settle=lambda: None,
        audit=lambda: auditorias.append(1))
    espacio['go'](sesion, '/entidad')
    assert intentos == ['https://example.org/entidad'] * 2
    assert auditorias == [1]


def test_semaforo_acepta_el_componente_visible_y_rechaza_estados_sin_forma():
    import pytest
    archivo = Path(__file__).resolve().parents[1] / 'scripts/qa_rama.py'
    modulo = ast.parse(archivo.read_text(encoding='utf-8'))
    funcion = next(n for n in modulo.body if isinstance(n, ast.FunctionDef) and n.name == 'semaphore')
    espacio = {'re': re}
    exec(compile(ast.Module(body=[funcion], type_ignores=[]), str(archivo), 'exec'), espacio)

    class Estados:
        textos = ['● A tiempo', '◆ Atención', '▲ Vence pronto', '■ Vencido', '○ Sin confirmar']

        def count(self):
            return len(self.textos)

        def all(self):
            return [SimpleNamespace(inner_text=lambda texto=texto: texto) for texto in self.textos]

    estados = Estados()
    aviso = SimpleNamespace(inner_text=lambda: 'Los colores no constituyen cómputo oficial de términos.')
    vacio = SimpleNamespace(count=lambda: 0)
    pagina = SimpleNamespace(locator=lambda selector: aviso if selector == 'main' else estados if selector == 'article .semaforo-plazo[data-tono]' else vacio)
    espacio['semaphore'](SimpleNamespace(page=pagina))
    estados.textos = ['Atención']
    with pytest.raises(AssertionError):
        espacio['semaphore'](SimpleNamespace(page=pagina))
    estados.textos = []
    with pytest.raises(AssertionError):
        espacio['semaphore'](SimpleNamespace(page=pagina))


def test_observador_conserva_evidencia_de_consultas_recuperadas():
    archivo = Path(__file__).resolve().parents[1] / "scripts/qa_rama.py"
    modulo = ast.parse(archivo.read_text(encoding="utf-8"))
    clase = next(n for n in modulo.body if isinstance(n, ast.ClassDef) and n.name == "Session")
    metodo = next(n for n in clase.body if isinstance(n, ast.FunctionDef) and n.name == "observe_response")
    espacio = {"json": json, "urlsplit": urlsplit, "PlaywrightError": RuntimeError}
    exec(compile(ast.Module(body=[metodo], type_ignores=[]), str(archivo), "exec"), espacio)
    radicado = "17001310300520260010500"
    dato = {"ok": True, "radicado": radicado, "despacho": "Juzgado de prueba"}
    sesion = SimpleNamespace(received={})
    respuesta = SimpleNamespace(
        ok=True, url="https://example.org/api/consulta",
        request=SimpleNamespace(method="POST", post_data=json.dumps({"operacion": "preparar", "radicados": [radicado]})),
        json=lambda: {"disponible": 0, "resultados": {radicado: dato}},
    )
    espacio["observe_response"](sesion, respuesta)
    assert sesion.received == {radicado: dato}
    dato["reservado"] = True
    sesion.received = {}
    espacio["observe_response"](sesion, respuesta)
    assert sesion.received == {}


def test_carga_reintenta_solo_un_reset_y_conserva_errores_reales():
    import pytest
    archivo = Path(__file__).resolve().parents[1] / 'scripts/qa_rama.py'
    modulo = ast.parse(archivo.read_text(encoding='utf-8'))
    funcion = next((n for n in modulo.body if isinstance(n, ast.FunctionDef) and n.name == 'cargar_con_reintento'), None)
    assert funcion is not None, 'Falta el reintento acotado de cargas'
    espacio = {'PlaywrightError': RuntimeError}
    exec(compile(ast.Module(body=[funcion], type_ignores=[]), str(archivo), 'exec'), espacio)
    cargar = espacio['cargar_con_reintento']
    intentos = []
    def transitoria():
        intentos.append(1)
        if len(intentos) == 1:
            raise RuntimeError('net::ERR_CONNECTION_RESET')
        return 200
    assert cargar(transitoria) == 200
    assert len(intentos) == 2
    for mensaje, cantidad in [('net::ERR_CONNECTION_RESET', 2), ('HTTP 429', 1), ('ERR_NAME_NOT_RESOLVED', 1)]:
        intentos.clear()
        def falla():
            intentos.append(1)
            raise RuntimeError(mensaje)
        with pytest.raises(RuntimeError, match=mensaje):
            cargar(falla)
        assert len(intentos) == cantidad


def test_recorrido_rechaza_fallo_y_estados_invalidos_sin_inventar_plazos():
    import pytest
    archivo = Path(__file__).resolve().parents[1] / 'scripts/qa_rama.py'
    modulo = ast.parse(archivo.read_text(encoding='utf-8'))
    funcion = next(n for n in modulo.body if isinstance(n, ast.FunctionDef) and n.name == 'validar_siembra_recorrido')
    espacio = {}
    exec(compile(ast.Module(body=[funcion], type_ignores=[]), str(archivo), 'exec'), espacio)
    validar = espacio['validar_siembra_recorrido']
    validar('Último dato disponible', ['verde', 'gris'])
    validar('Sin dato de plazo', ['gris', 'gris', 'verde'])
    for texto, tonos in [('No se pudo completar la consulta de 10 procesos', ['verde']), ('', ['desconocido']), ('', [])]:
        with pytest.raises(AssertionError):
            validar(texto, tonos)
