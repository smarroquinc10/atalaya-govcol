"""Contrato SAMAI con datos exclusivamente ficticios y red simulada."""

import json
from datetime import date

import httpx
import pytest

from atalaya.conectores.base import (
    EstadoConsulta,
    RadicadoInvalido,
    fuente_por_radicado,
)
from atalaya.conectores.samai_croma import ConectorSamaiCroma

RADICADO = "76001333300720259007800"
URL = "https://api.croma.run/co/samai/actions/v1"


def respuesta():
    return {
        "found": True,
        "process": {"plaintiff": "Persona Ficticia", "defendant": "Entidad Ficticia"},
        "details": {
            "court": "Despacho Ficticio",
            "documents_url": "https://example.org/exp",
        },
        "parties": [{"name": "Persona Ficticia", "role": "Demandante"}],
        "total": 1,
        "actions": [
            {
                "sequence": 7,
                "action_date": "2099-01-02",
                "registered_at": "2099-01-03T12:00:00",
                "action_type": "Auto ficticio",
                "note": "Anotación ficticia",
                "attachments": 2,
            }
        ],
    }


@pytest.mark.parametrize("sobre", [False, True])
async def test_normaliza_y_minimiza(respx_mock, sobre):
    datos = respuesta()
    ruta = respx_mock.post(URL).respond(json={"data": datos} if sobre else datos)
    async with ConectorSamaiCroma(clave="credencial-ficticia") as conector:
        resultado = await conector.consultar_por_radicado(RADICADO)
        repetido = await conector.consultar_por_radicado(RADICADO)
    assert resultado.estado == EstadoConsulta.CON_DATOS
    a = resultado.actuaciones[0]
    assert (a.orden, a.fecha_actuacion, a.adjuntos) == (7, date(2099, 1, 2), 2)
    assert a.registrada.isoformat() == "2099-01-03T12:00:00"
    assert a.texto_original == "Auto ficticio"
    assert a.anotacion == "Anotación ficticia"
    assert a.url_origen is None
    assert a.huella == repetido.actuaciones[0].huella
    assert resultado.model_dump()["actuaciones"][0]["orden"] == 7
    assert resultado.proceso_principal.partes[0].nombre == "Persona Ficticia"
    assert "Persona Ficticia" in resultado.model_dump_json()
    assert "plaintiff" not in resultado.model_dump_json()
    assert json.loads(ruta.calls[0].request.content) == {
        "registration_number": RADICADO
    }


async def test_partes_solo_explicitas(respx_mock):
    respx_mock.post(URL).respond(json=respuesta())
    async with ConectorSamaiCroma(clave="credencial-ficticia") as conector:
        resultado = await conector.consultar_por_radicado(RADICADO, incluir_partes=True)
    assert resultado.proceso_principal.partes[0].nombre == "Persona Ficticia"


@pytest.mark.parametrize("codigo", [401, 403, 429, 500])
async def test_http_sin_reintentos(respx_mock, codigo):
    ruta = respx_mock.post(URL).respond(codigo)
    async with ConectorSamaiCroma(clave="credencial-ficticia") as conector:
        resultado = await conector.consultar_por_radicado(RADICADO)
    esperado = EstadoConsulta.FALLO if codigo == 500 else EstadoConsulta.BLOQUEADA
    assert resultado.estado == esperado
    assert not resultado.exitosa
    assert ruta.call_count == 1


@pytest.mark.parametrize("error", [httpx.ConnectError, httpx.ReadTimeout])
async def test_red(respx_mock, error):
    respx_mock.post(URL).mock(side_effect=error("mensaje que no debe copiarse"))
    async with ConectorSamaiCroma(clave="credencial-ficticia") as conector:
        resultado = await conector.consultar_por_radicado(RADICADO)
    assert resultado.estado == EstadoConsulta.FALLO
    assert "mensaje que" not in resultado.detalle


@pytest.mark.parametrize(
    "datos,estado",
    [
        ({"found": False, "actions": []}, EstadoConsulta.NO_CUBIERTA),
        ({"found": True}, EstadoConsulta.FALLO),
        ({"found": "false"}, EstadoConsulta.FALLO),
        ({"found": True, "actions": [{}]}, EstadoConsulta.FALLO),
    ],
)
async def test_respuestas(respx_mock, datos, estado):
    respx_mock.post(URL).respond(json=datos)
    async with ConectorSamaiCroma(clave="credencial-ficticia") as conector:
        resultado = await conector.consultar_por_radicado(RADICADO)
    assert resultado.estado == estado
    assert not resultado.exitosa


async def test_validacion_y_sin_clave(respx_mock):
    async with ConectorSamaiCroma(clave="") as conector:
        with pytest.raises(RadicadoInvalido):
            await conector.consultar_por_radicado("invalido")
        resultado = await conector.consultar_por_radicado(RADICADO)
    assert resultado.estado == EstadoConsulta.FALLO
    assert not respx_mock.calls


@pytest.mark.parametrize(
    "radicado,fuente",
    [
        ("00000230000020990000100", "samai"),
        ("00000030000020990000100", "samai"),
        (RADICADO, "samai"),
        ("05001310500420249011200", "cpnu"),
        ("00000000000020990000100", "cpnu"),
    ],
)
def test_ruteo(radicado, fuente):
    assert fuente_por_radicado(radicado) == fuente
    with pytest.raises(RadicadoInvalido):
        fuente_por_radicado("invalido")

async def test_reserva_de_origen_no_devuelve_contenido(respx_mock):
    datos = respuesta()
    datos['details']['is_private'] = True
    respx_mock.post(URL).respond(json=datos)
    async with ConectorSamaiCroma(clave='credencial-ficticia') as c:
        resultado = await c.consultar_por_radicado(RADICADO)
    assert resultado.estado == EstadoConsulta.BLOQUEADA
    assert not resultado.actuaciones and resultado.proceso_principal is None
