"""API REST de consulta informativa de procesos."""

import os
import secrets
from datetime import date
from typing import Annotated

import uvicorn
from fastapi import Depends, FastAPI, HTTPException
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import AwareDatetime
from starlette.exceptions import HTTPException as ErrorHTTP

from atalaya.servicio import crear_servicio
from atalaya.servicio.lectura import AVISO, Desplazamiento, Limite, Radicado, Respuesta


def crear_app() -> FastAPI:
    """Construye una aplicación aislada y lee configuración solo del entorno."""
    servicio = crear_servicio()
    token = os.environ.get("ATALAYA_API_TOKEN")
    esquema = HTTPBearer(auto_error=False, description="Token de acceso de Atalaya")

    def autenticar(credencial: Annotated[HTTPAuthorizationCredentials | None,
                                       Depends(esquema)]):
        if token and (credencial is None or not secrets.compare_digest(
                credencial.credentials.encode(), token.encode())):
            raise HTTPException(401, "Token de acceso inválido", headers={
                "WWW-Authenticate": "Bearer"})

    app = FastAPI(title="Atalaya: consultas de procesos", description=AVISO,
                  version="0.1.0", dependencies=[Depends(autenticar)])

    @app.exception_handler(ErrorHTTP)
    async def error_http(solicitud, error):
        return JSONResponse(servicio.error(str(error.detail)).model_dump(mode="json"),
                            status_code=error.status_code, headers=error.headers)

    @app.exception_handler(RequestValidationError)
    async def error_validacion(solicitud, error):
        return JSONResponse(servicio.error(
            "Parámetros inválidos; revise el formato y la zona horaria").model_dump(mode="json"),
            status_code=422)

    @app.exception_handler(ValueError)
    async def error_valor(solicitud, error):
        return JSONResponse(servicio.error("Intervalo de fechas inválido").model_dump(mode="json"),
                            status_code=422)

    @app.exception_handler(LookupError)
    async def no_encontrado(solicitud, error):
        return JSONResponse(servicio.error("Proceso no registrado").model_dump(mode="json"),
                            status_code=404)

    @app.get("/salud", response_model=Respuesta, summary="Verificar disponibilidad del servicio")
    def salud():
        return servicio.consultar("salud")

    @app.get("/procesos", response_model=Respuesta, summary="Listar procesos sin nombres de partes")
    def procesos(limite: Limite = 30, desplazamiento: Desplazamiento = 0):
        return servicio.consultar("procesos", limite=limite, desplazamiento=desplazamiento)

    @app.get("/procesos/{radicado}", response_model=Respuesta, summary="Consultar un proceso registrado")
    def proceso(radicado: Radicado):
        return servicio.consultar("proceso", radicado=radicado)

    @app.get("/procesos/{radicado}/actuaciones", response_model=Respuesta,
             summary="Consultar actuaciones y su procedencia")
    def actuaciones(radicado: Radicado, limite: Limite = 30, desplazamiento: Desplazamiento = 0):
        return servicio.consultar("actuaciones", radicado=radicado,
                                  limite=limite, desplazamiento=desplazamiento)

    @app.get("/novedades", response_model=Respuesta, summary="Consultar detecciones posteriores a desde")
    def novedades(desde: AwareDatetime, limite: Limite = 30, desplazamiento: Desplazamiento = 0):
        return servicio.consultar("novedades", desde=desde, limite=limite, desplazamiento=desplazamiento)

    @app.get("/agenda", response_model=Respuesta, summary="Consultar eventos sin calcular términos")
    def agenda(desde: date | None = None, hasta: date | None = None,
               limite: Limite = 30, desplazamiento: Desplazamiento = 0):
        return servicio.consultar("agenda", desde=desde, hasta=hasta,
                                  limite=limite, desplazamiento=desplazamiento)

    @app.get("/fuentes", response_model=Respuesta, summary="Consultar cobertura y fallos de las fuentes")
    def fuentes():
        return servicio.consultar("fuentes")

    return app


def main():
    """Inicia el servicio REST en la interfaz local."""
    uvicorn.run("atalaya.api:crear_app", factory=True, host="127.0.0.1", port=8000)
