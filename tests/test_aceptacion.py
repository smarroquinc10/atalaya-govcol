import json
from pathlib import Path

from atalaya.conectores.base import EstadoConsulta
from atalaya.conectores.croma import ConectorCroma
from atalaya.conectores.samai_croma import ConectorSamaiCroma

FIXTURES = Path(__file__).parent / "fixtures/aceptacion"


async def test_civil_sobre_y_margen_de_espera(respx_mock):
    datos = json.loads((FIXTURES / "civil-circuito.json").read_text(encoding="utf-8"))
    ruta = respx_mock.post("https://api.croma.run/co/rama-judicial/cases-by-radicado/v1").respond(json=datos)
    async with ConectorCroma(clave="ficticia") as c:
        r = await c.consultar_por_radicado(datos["data"]["registration_number"])
    assert r.estado == EstadoConsulta.CON_DATOS
    assert len(r.actuaciones) == 7
    assert ruta.calls[0].request.extensions["timeout"]["read"] >= 52


async def test_samai_dos_paginas_y_despacho_exacto(respx_mock):
    datos = json.loads((FIXTURES / "contencioso.json").read_text(encoding="utf-8"))["data"]
    # La segunda página sintética verifica transporte; no suplanta evidencia de origen.
    segunda = {**datos, "page": 2, "actions": [{**a, "sequence": 100+i} for i, a in enumerate(datos["actions"][:17])]}
    ruta = respx_mock.post("https://api.croma.run/co/samai/actions/v1")
    ruta.side_effect = [__import__("httpx").Response(200, json={"data": d}) for d in [datos, segunda]]
    async with ConectorSamaiCroma(clave="ficticia") as c:
        r = await c.consultar_por_radicado(datos["registration_number"])
    assert len(r.actuaciones) == 67
    assert r.proceso_principal.despacho == datos["details"]["office"]
    assert ruta.calls[0].request.extensions["timeout"]["read"] >= 52


def test_comprobador_en_vivo_comparte_aserciones_con_fixtures():
    import importlib.util
    import json
    from pathlib import Path

    raiz = Path(__file__).resolve().parents[1]
    spec = importlib.util.spec_from_file_location('aceptacion',raiz/'scripts/aceptacion_en_vivo.py')
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    for nombre in ['civil-circuito','civil-municipal']:
        datos=json.loads((raiz/f'tests/fixtures/aceptacion/{nombre}.json').read_text(encoding='utf-8'))['data']
        m.validar(datos,False)
