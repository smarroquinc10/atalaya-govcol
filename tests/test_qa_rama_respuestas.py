"""El observador de red se prueba sin abrir navegador ni consultar producción."""
import ast
import json
from pathlib import Path
from types import SimpleNamespace
from urllib.parse import urlsplit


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
