import json
from pathlib import Path

from atalaya.fases import PLANTILLAS, REGLAS
from atalaya.permisos import MATRIZ
from atalaya.semilla import datos_demo


def test_web_y_python_comparten_matriz_plantillas_y_semilla():
    datos = Path(__file__).resolve().parents[1] / "web" / "data"
    assert json.loads((datos / "permisos.json").read_text(encoding="utf-8")) == MATRIZ
    assert json.loads((datos / "reglas-fases.json").read_text(encoding="utf-8")) == {"plantillas": PLANTILLAS, "reglas": REGLAS}
    assert json.loads((datos / "semilla.json").read_text(encoding="utf-8")) == datos_demo()
