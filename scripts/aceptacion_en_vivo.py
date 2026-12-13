"""Comprueba casos locales sin imprimir identificadores, sujetos ni credenciales."""
import argparse
import asyncio
import os
import re
from pathlib import Path

import httpx

from atalaya.fases import estimar_fase


def perfil_civil(datos):
    principal = datos["primary_case"]
    codigo = principal["registration_number"][:12]
    esperados = {"170013103005": (7, "2026-12-01"), "170014003008": (5, "2026-10-07")}
    if codigo not in esperados:
        return
    cantidad, fecha = esperados[codigo]
    acciones = datos["actions"]
    assert len(acciones) == cantidad, "Cambió el número esperado de actuaciones"
    assert any("estado" in a["action_type"].lower() and a["action_date"] == fecha for a in acciones), "Fijación de estado ausente"
    fechas = [a["action_date"] for a in acciones]
    assert fechas == sorted(fechas, reverse=True), "Actuaciones fuera de orden"
    if codigo == "170013103005":
        caso = datos["cases"][0]
        assert caso["proceeding_type"] == "Declarativo" and caso["proceeding_class"] == "Verbal (Oralidad)", "Clasificación distinta"
        assert caso["proceeding_subclass"] == "Responsabilidad Civil Extracontractual" and caso["file_location"] == "Secretaria", "Subclase o ubicación distintas"
        actos = [{"tipo": a["action_type"], "anotacion": a["note"], "fecha": a["action_date"]} for a in acciones]
        assert estimar_fase("civil", actos) == "contestación y excepciones", "Fase incoherente"


def validar(datos, administrativo):
    assert datos.get("found") is True, "La fuente no encontró el caso"
    acciones = datos.get("actions")
    assert isinstance(acciones, list) and acciones, "Actuaciones ausentes"
    total = datos.get("total") if administrativo else datos.get("pagination", {}).get("total")
    assert total == len(acciones), "Historial incompleto"
    assert all(a.get("action_type") for a in acciones), "Columna de actuación ausente"
    if administrativo:
        assert datos.get("details", {}).get("office"), "Despacho exacto ausente"
        assert datos.get("details", {}).get("stage"), "Etapa registrada ausente"
        assert datos.get("details", {}).get("documents_url"), "Enlace documental ausente"
    else:
        assert datos.get("primary_case", {}).get("court"), "Despacho ausente"
        assert all({"registered_date", "note", "start_date", "end_date", "action_date"} <= a.keys() for a in acciones), "Columnas incompletas"
        perfil_civil(datos)


async def consultar(cliente, radicado, clave):
    administrativo = radicado[5:7] in {"03", "23", "33"}
    ruta = "samai/actions/v1" if administrativo else "rama-judicial/cases-by-radicado/v1"
    async def pagina(numero):
        r = await cliente.post("https://api.croma.run/co/" + ruta,
                               headers={"Authorization": "Bearer " + clave},
                               json={"registration_number": radicado, "page": numero, "per_page": 200})
        r.raise_for_status()
        j = r.json()
        return j.get("data", j)
    datos = await pagina(1)
    paginas = datos.get("total_pages", datos.get("pagination", {}).get("total_pages", 1))
    for numero in range(2, paginas + 1):
        datos["actions"].extend((await pagina(numero))["actions"])
    validar(datos, administrativo)
    return len(datos["actions"]), "SAMAI" if administrativo else "CPNU"


async def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--solo", type=int, nargs="*")
    seleccion = parser.parse_args().solo
    archivo = Path("casos_aceptacion.local.txt")
    texto = archivo.read_text(encoding="utf-8") if archivo.exists() else os.environ.get("ATALAYA_CASOS", "")
    casos = [v for v in re.split(r"[\s,;]+", texto.strip()) if v]
    if not casos or not all(re.fullmatch(r"\d{23}", r) for r in casos):
        print("No hay casos locales válidos; no se consultó la red.")
        return 1
    clave = os.environ.get("CROMA_API_KEY")
    if not clave:
        print("Falta la credencial en el entorno; no se consultó la red.")
        return 1
    fallos = 0
    async with httpx.AsyncClient(timeout=55) as cliente:
        for i, radicado in enumerate(casos, 1):
            if seleccion and i not in seleccion:
                continue
            try:
                cantidad, fuente = await consultar(cliente, radicado, clave)
                print(f"Caso {i}: correcto; {fuente}; {cantidad} actuaciones")
            except (httpx.HTTPError, ValueError, KeyError, AssertionError) as error:
                fallos += 1
                motivo = str(error) if isinstance(error, AssertionError) else type(error).__name__
                if isinstance(error, httpx.HTTPStatusError):
                    motivo = f"HTTP {error.response.status_code}"
                print(f"Caso {i}: no pasó; {motivo}")
    return bool(fallos)


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
