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
