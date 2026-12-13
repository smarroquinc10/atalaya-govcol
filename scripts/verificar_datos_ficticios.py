"""Verifica datos de prueba y el catálogo público autorizado por el operador.

Falla (código de salida 1) si encuentra:

- Números de radicado de 23 dígitos (seguidos o con separadores ``-``, ``.``
  o espacio en el formato 5-2-2-3-4-5-2) que no estén en ``RADICADOS_FICTICIOS``
  ni lleven la palabra ``FICTICIO`` en la misma línea.
- Correos cuyo dominio no sea ``example.com``, ``example.org`` o
  ``users.noreply.github.com`` (se admiten subdominios de ellos).

Revisa los archivos versionados y los nuevos no ignorados (``git ls-files``);
sin git, recorre el árbol. Siempre omite ``.git``, ``node_modules`` y ``.venv``,
y los archivos binarios.

Uso: ``python scripts/verificar_datos_ficticios.py [raíz]``
"""

from __future__ import annotations

import json
import os
import re
import subprocess
import sys
from pathlib import Path

# Radicados inventados para la demostración (web/data/demo.ts). FICTICIO
RADICADOS_FICTICIOS: frozenset[str] = frozenset(
    {
        "17001310300520999000100",
        "17001400300820999000100",
        "17001333300420999000100",
        "00000000000020990000100",  # FICTICIO: pruebas del conector Croma
        "00000230000020990000100",  # FICTICIO: tribunal administrativo inexistente
        "00000030000020990000100",  # FICTICIO: Consejo de Estado en municipio inexistente
        "05001220300020259089001",
        "05001310500420249011200",
        "08001400301520259023300",
        "11001310301220259045600",
        "11001418902020259056700",
        "13001310900320269002100",
        "17001310300120239015000",
        "54001310500220259001100",
        "68001311000220259004400",
        "76001333300720259007800",
    }
)
# Municipio inexistente 00000; serie cerrada de doce procesos de la semilla.
RADICADOS_FICTICIOS |= frozenset(
    f"00000{'33' if 3 <= i < 6 else '31'}030002025{90001+i:05d}00" for i in range(12)
)
# Variantes de los guiones de video; municipio inexistente, fuera de la semilla.
RADICADOS_FICTICIOS |= frozenset({
    "00000310300020259000500",  # FICTICIO: bandeja del primer video
    "00000330300020259001200",  # FICTICIO: panel contencioso
})
# Serie cerrada para verificar la cola de trescientos procesos sin municipios reales.
RADICADOS_FICTICIOS |= frozenset(f"0000000000002099{90001+i:05d}00" for i in range(300))

DOMINIOS_PERMITIDOS: tuple[str, ...] = (
    "example.com",
    "example.org",
    "users.noreply.github.com",
)

DIRECTORIOS_OMITIDOS: frozenset[str] = frozenset({".git", "node_modules", ".venv"})

EXTENSIONES_BINARIAS: frozenset[str] = frozenset(
    {
        ".png", ".jpg", ".jpeg", ".gif", ".webp", ".ico", ".avif", ".bmp",
        ".pdf", ".zip", ".gz", ".tgz", ".7z", ".woff", ".woff2", ".ttf", ".otf",
        ".eot", ".mp3", ".mp4", ".webm", ".mov", ".pyc", ".db", ".sqlite",
        ".xlsx", ".docx", ".pptx",
    }
)

_SEP = r"[-. ]?"
RE_RADICADO = re.compile(
    r"(?<![0-9A-Za-z])"
    rf"\d{{5}}{_SEP}\d{{2}}{_SEP}\d{{2}}{_SEP}\d{{3}}{_SEP}\d{{4}}{_SEP}\d{{5}}{_SEP}\d{{2}}"
    r"(?![0-9A-Za-z])"
)
RE_CORREO = re.compile(
    r"(?<![A-Za-z0-9._%+-])[A-Za-z0-9._%+-]+@([A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,})\b"
)
RE_MARCA = re.compile(r"\bFICTICIO\b")


def dominio_permitido(dominio: str) -> bool:
    dominio = dominio.lower()
    return any(dominio == d or dominio.endswith("." + d) for d in DOMINIOS_PERMITIDOS)


def revisar_linea(linea: str, publicos: frozenset[str] = frozenset()) -> list[str]:
    """Devuelve la descripción de cada hallazgo en una línea de texto."""
    hallazgos: list[str] = []
    if not RE_MARCA.search(linea):
        for m in RE_RADICADO.finditer(linea):
            digitos = re.sub(r"\D", "", m.group(0))
            if digitos not in RADICADOS_FICTICIOS and digitos not in publicos:
                hallazgos.append(f"radicado no declarado como ficticio: {m.group(0)}")
    for m in RE_CORREO.finditer(linea):
        if not dominio_permitido(m.group(1)):
            hallazgos.append(f"correo con dominio no permitido: {m.group(0)}")
    if re.search(r'"(?:cedula|cédula|document_number)"\s*:\s*"?[1-9]\d{5,}', linea, re.IGNORECASE):
        hallazgos.append('documento personal no permitido')
    return hallazgos


def radicados_publicos(raiz: Path) -> frozenset[str]:
    """Excepción acotada a radicados; nunca autoriza identidades ni correos."""
    rutas = [raiz / 'web/data/casos-reales.json']
    rutas.extend((raiz / 'tests/fixtures/aceptacion').glob('*.json'))
    numeros: set[str] = set()

    def recorrer(valor: object) -> None:
        if isinstance(valor, dict):
            for clave, dato in valor.items():
                if clave in {'radicado', 'registration_number'} and isinstance(dato, str) and re.fullmatch(r'\d{23}', dato):
                    numeros.add(dato)
                elif isinstance(dato, (dict, list)):
                    recorrer(dato)
        elif isinstance(valor, list):
            for dato in valor:
                recorrer(dato)

    for ruta in rutas:
        if ruta.is_file():
            recorrer(json.loads(ruta.read_text(encoding='utf-8-sig')))
    return frozenset(numeros)


def _omitido(ruta: Path) -> bool:
    return ruta.name.startswith(".env") or any(
        parte in DIRECTORIOS_OMITIDOS for parte in ruta.parts
    )


def listar_archivos(raiz: Path) -> list[Path]:
    try:
        salida = subprocess.run(
            ["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard"],
            cwd=raiz,
            capture_output=True,
            check=True,
        ).stdout
        rutas = [Path(p) for p in salida.decode("utf-8").split("\0") if p]
    except (OSError, subprocess.CalledProcessError):
        rutas = []
        for actual, dirs, archivos in os.walk(raiz):
            dirs[:] = [d for d in dirs if d not in DIRECTORIOS_OMITIDOS]
            base = Path(actual).relative_to(raiz)
            rutas.extend(base / a for a in archivos)
    return sorted({r for r in rutas if not _omitido(r)})


def es_binario(contenido: bytes) -> bool:
    return b"\0" in contenido[:8192]


def revisar(raiz: Path) -> list[str]:
    hallazgos: list[str] = []
    publicos = radicados_publicos(raiz)
    for relativa in listar_archivos(raiz):
        if relativa.suffix.lower() in EXTENSIONES_BINARIAS:
            continue
        try:
            contenido = (raiz / relativa).read_bytes()
        except OSError:
            continue  # borrado en el árbol de trabajo o ilegible
        if es_binario(contenido):
            continue
        texto = contenido.decode("utf-8", errors="replace")
        for numero, linea in enumerate(texto.splitlines(), start=1):
            for h in revisar_linea(linea, publicos):
                hallazgos.append(f"{relativa.as_posix()}:{numero}: {h}")
    return hallazgos


def main(argv: list[str] | None = None) -> int:
    argv = sys.argv[1:] if argv is None else argv
    raiz = Path(argv[0]) if argv else Path(__file__).resolve().parent.parent
    hallazgos = revisar(raiz.resolve())
    if hallazgos:
        print("Posibles datos reales en el repositorio:")
        for h in hallazgos:
            print(f"  {h}")
        print(
            "\nSi el dato es inventado, agréguelo a RADICADOS_FICTICIOS en "
            "scripts/verificar_datos_ficticios.py o marque la línea con FICTICIO. "
            "Para correos use example.com, example.org o users.noreply.github.com."
        )
        return 1
    print("Sin datos no autorizados; los radicados del catálogo público están permitidos.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
