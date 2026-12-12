"""Servidor MCP oficial con herramientas exclusivamente de lectura."""

import argparse
import os
import secrets
from datetime import date

import uvicorn
from mcp.server.fastmcp import FastMCP
from mcp.types import ToolAnnotations
from pydantic import AwareDatetime
from starlette.responses import JSONResponse

from atalaya.servicio import crear_servicio
from atalaya.servicio.lectura import AVISO, Desplazamiento, Limite, Radicado, Respuesta


def crear_servidor() -> FastMCP:
    """Registra el contrato informativo compartido con REST."""
    servicio = crear_servicio()
    servidor = FastMCP("Atalaya", instructions=AVISO, host="127.0.0.1", port=8001,
                      stateless_http=True, json_response=True)
    anotaciones = ToolAnnotations(readOnlyHint=True, destructiveHint=False,
                                 idempotentHint=True, openWorldHint=False)

    def herramienta(descripcion):
        return servidor.tool(description=f"{descripcion}. {AVISO}", annotations=anotaciones)

    @herramienta("Lista procesos registrados sin nombres de partes")
    def listar_procesos(limite: Limite = 30, desplazamiento: Desplazamiento = 0) -> Respuesta:
        return servicio.consultar("procesos", limite=limite, desplazamiento=desplazamiento)

    @herramienta("Consulta un proceso por su radicado de 23 dígitos")
    def consultar_proceso(radicado: Radicado) -> Respuesta:
        try:
            return servicio.consultar("proceso", radicado=radicado)
        except LookupError:
            return servicio.error("Proceso no registrado")

    @herramienta("Consulta novedades detectadas después de desde, con zona horaria")
    def novedades(desde: AwareDatetime, limite: Limite = 30, desplazamiento: Desplazamiento = 0) -> Respuesta:
        return servicio.consultar("novedades", desde=desde, limite=limite, desplazamiento=desplazamiento)

    @herramienta("Lista eventos entre fechas inclusivas; no calcula términos")
    def agenda(desde: date, hasta: date, limite: Limite = 30, desplazamiento: Desplazamiento = 0) -> Respuesta:
        try:
            return servicio.consultar("agenda", desde=desde, hasta=hasta,
                                      limite=limite, desplazamiento=desplazamiento)
        except ValueError:
            return servicio.error("Intervalo de fechas inválido; no implica ausencia de novedades")

    @herramienta("Muestra cobertura, procedencia y fallos de las fuentes")
    def estado_fuentes() -> Respuesta:
        return servicio.consultar("fuentes")

    @servidor.resource("atalaya://fuentes", description=f"Estado de las fuentes. {AVISO}",
                       mime_type="application/json")
    def fuentes() -> str:
        return servicio.consultar("fuentes").model_dump_json()

    return servidor


def crear_http(servidor: FastMCP):
    """Protege todo el transporte HTTP con el mismo token que REST."""
    app = servidor.streamable_http_app()
    token = os.environ.get("ATALAYA_API_TOKEN")

    @app.middleware("http")
    async def autenticar(solicitud, siguiente):
        recibido = solicitud.headers.get("Authorization", "")
        if token and not secrets.compare_digest(recibido.encode(), f"Bearer {token}".encode()):
            return JSONResponse({"error": "Token de acceso inválido"}, status_code=401,
                                headers={"WWW-Authenticate": "Bearer"})
        return await siguiente(solicitud)

    return app


def main():
    """Inicia stdio por defecto o HTTP streamable local en el puerto 8001."""
    parser = argparse.ArgumentParser(description=AVISO)
    parser.add_argument("--transporte", choices=["stdio", "streamable-http"], default="stdio")
    argumentos = parser.parse_args()
    servidor = crear_servidor()
    if argumentos.transporte == "stdio":
        servidor.run(transport="stdio")
    else:
        uvicorn.run(crear_http(servidor), host="127.0.0.1", port=8001)
