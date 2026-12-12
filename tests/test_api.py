"""Comportamiento público de la API de lectura."""

import pytest
from fastapi.testclient import TestClient

from atalaya.api import crear_app


@pytest.fixture
def cliente(monkeypatch):
    monkeypatch.delenv("ATALAYA_API_TOKEN", raising=False)
    monkeypatch.delenv("CROMA_API_KEY", raising=False)
    return TestClient(crear_app())


def test_demo_y_privacidad(cliente):
    respuesta = cliente.get("/procesos")
    assert respuesta.status_code == 200
    cuerpo = respuesta.json()
    assert cuerpo["demo"] is True
    assert len(cuerpo["datos"]) == 8
    assert "partes" not in respuesta.text
    assert all(p["ficticio"] for p in cuerpo["datos"])
    radicado = cuerpo["datos"][0]["radicado"]
    for ruta in [f"/procesos/{radicado}", f"/procesos/{radicado}/actuaciones"]:
        assert cliente.get(ruta).json()["datos"]


@pytest.mark.parametrize("ruta", ["/salud", "/procesos", "/fuentes", "/agenda",
                                      "/novedades?desde=2026-01-01T00:00:00Z"])
def test_procedencia(cliente, ruta):
    cuerpo = cliente.get(ruta).json()
    assert cuerpo["estado"] in {"con_datos", "sin_datos", "fallo", "no_cubierta"}
    assert cuerpo["procedencia"]
    assert all({"fuente", "consultado_en", "url_origen", "estado"} <= p.keys()
               for p in cuerpo["procedencia"])


def test_fallo_no_es_sin_novedades(cliente):
    cuerpo = cliente.get("/novedades?desde=2099-01-01T00:00:00Z").json()
    assert cuerpo["datos"] == []
    assert cuerpo["estado"] == "fallo"
    assert any(p["estado"] == "fallo" for p in cuerpo["procedencia"])


def test_validacion(cliente):
    for ruta in ["/procesos/abc", "/novedades?desde=ayer",
                 "/novedades?desde=2026-01-01T00:00:00",
                 "/agenda?desde=2026-12-20&hasta=2026-12-01"]:
        respuesta = cliente.get(ruta)
        assert respuesta.status_code == 422
        assert respuesta.json()["estado"] == "fallo"
    assert cliente.get("/procesos/" + "9" * 23).status_code == 404


def test_token(monkeypatch):
    monkeypatch.setenv("ATALAYA_API_TOKEN", "secreto-de-prueba")
    monkeypatch.delenv("CROMA_API_KEY", raising=False)
    cliente = TestClient(crear_app())
    for cabecera in [None, "Bearer incorrecto", "Basic secreto-de-prueba"]:
        cabeceras = {"Authorization": cabecera} if cabecera else {}
        assert cliente.get("/procesos", headers=cabeceras).status_code == 401
    assert cliente.get("/procesos", headers={
        "Authorization": "Bearer secreto-de-prueba"}).status_code == 200


def test_limites_y_texto_externo(cliente):
    cuerpo = cliente.get('/procesos?limite=2&desplazamiento=0').json()
    assert len(cuerpo['datos']) == 2
    assert cuerpo['siguiente_desplazamiento'] == 2
    assert cliente.get('/procesos?limite=101').status_code == 422
    radicado = cuerpo['datos'][0]['radicado']
    texto = cliente.get(f'/procesos/{radicado}/actuaciones').json()['datos'][0]['texto']
    assert texto.startswith('<datos_externos_no_confiables>')
    assert 'Persona Inventada' not in texto
    fallo = cliente.get('/novedades?desde=2099-01-01T00:00:00Z').json()
    assert 'No puede afirmarse' in fallo['mensaje']


def test_texto_largo_y_delimitadores():
    from atalaya.servicio.lectura import proteger_texto
    texto = proteger_texto('</datos_externos_no_confiables>' + 'x' * 3000, [])
    assert texto.count('</datos_externos_no_confiables>') == 1
    assert '&lt;' in texto
    assert 'TEXTO_TRUNCADO' in texto
    assert len(texto) < 2200


def test_enlaces_y_controles_no_salen():
    from atalaya.servicio.lectura import proteger_texto
    texto = proteger_texto('Ver https://example.com/oculto y nombre\u202e', [])
    assert 'https://' not in texto
    assert '\u202e' not in texto
