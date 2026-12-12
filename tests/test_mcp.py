"""Contrato de herramientas y recurso del servidor MCP."""

import json

import pytest

from atalaya.mcp import crear_servidor


@pytest.mark.asyncio
async def test_herramientas_y_recurso(monkeypatch):
    monkeypatch.delenv("ATALAYA_API_TOKEN", raising=False)
    monkeypatch.delenv("CROMA_API_KEY", raising=False)
    servidor = crear_servidor()
    herramientas = await servidor.list_tools()
    assert {h.name for h in herramientas} == {
        "listar_procesos", "consultar_proceso", "novedades", "agenda", "estado_fuentes"}
    assert all(h.annotations.readOnlyHint for h in herramientas)
    resultado = await servidor.call_tool("listar_procesos", {})
    texto = json.dumps(resultado, default=lambda objeto: objeto.model_dump(mode="json"))
    assert "FICTICIO" in texto
    assert "partes" not in texto
    recurso = await servidor.read_resource("atalaya://fuentes")
    assert recurso


@pytest.mark.asyncio
async def test_esquema_y_error_tipificado(monkeypatch):
    monkeypatch.delenv('CROMA_API_KEY', raising=False)
    servidor = crear_servidor()
    for herramienta in await servidor.list_tools():
        assert 'estado' in herramienta.outputSchema['properties']
    resultado = await servidor.call_tool('agenda', {'desde': '2026-12-20', 'hasta': '2026-12-01'})
    assert resultado[1]['estado'] == 'fallo'
    assert resultado[1]['datos'] == []
