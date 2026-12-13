"""Firma RFC 3161 de una raíz diaria; transmite únicamente el resumen criptográfico."""
import argparse
import hashlib
import sqlite3
import subprocess
from datetime import UTC, date, datetime, timedelta
from pathlib import Path

import httpx


def raiz_diaria(huellas):
    return hashlib.sha256("\n".join(sorted(set(huellas))).encode("ascii")).hexdigest()


def ejecutar(opciones):
    subprocess.run(["openssl", "ts", *opciones], check=True, capture_output=True)


def firmar(db: Path, dia: str, salida: Path):
    if date.fromisoformat(dia) >= datetime.now(UTC).date():
        raise ValueError("Solo se sellan días UTC terminados")
    with sqlite3.connect(f"file:{db.resolve().as_posix()}?mode=ro", uri=True) as conexion:
        huellas = [r[0] for r in conexion.execute(
            "SELECT huella FROM sello WHERE substr(json_extract(datos,'$.capturado'),1,10)=?", (dia,))]
    if not huellas:
        raise ValueError("No hay capturas del día")
    salida.mkdir(parents=True, exist_ok=True)
    raiz = raiz_diaria(huellas)
    manifiesto = salida / f"{dia}.sha256"
    if manifiesto.exists() and manifiesto.read_text().strip() != raiz:
        raise ValueError("La raíz cambió; conservar y revisar el sello anterior")
    manifiesto.write_text(raiz + "\n", encoding="ascii")
    consulta, respuesta = salida / f"{dia}.tsq", salida / f"{dia}.tsr"
    if not consulta.exists():
        ejecutar(["-query", "-digest", raiz, "-sha256", "-cert", "-out", str(consulta)])
    with httpx.Client(timeout=55, follow_redirects=False) as cliente:
        if not respuesta.exists():
            r = cliente.post("https://freetsa.org/tsr", content=consulta.read_bytes(),
                             headers={"Content-Type": "application/timestamp-query"})
            r.raise_for_status()
            respuesta.write_bytes(r.content)
        for nombre in ("cacert.pem", "tsa.crt"):
            archivo = salida / nombre
            if not archivo.exists():
                r = cliente.get("https://freetsa.org/files/" + nombre)
                r.raise_for_status()
                archivo.write_bytes(r.content)
    ejecutar(["-verify", "-in", str(respuesta), "-queryfile", str(consulta),
              "-CAfile", str(salida / "cacert.pem"), "-untrusted", str(salida / "tsa.crt")])
    return len(huellas)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--db", type=Path, required=True)
    p.add_argument("--dia", default=(datetime.now(UTC).date() - timedelta(days=1)).isoformat())
    p.add_argument("--salida", type=Path, default=Path("output/sellos"))
    a = p.parse_args()
    try:
        n = firmar(a.db, a.dia, a.salida)
        print(f"Día {a.dia}: {n} capturas; firma verificada técnicamente. Valor probatorio: por verificar.")
    except (OSError, ValueError, sqlite3.Error, httpx.HTTPError, subprocess.CalledProcessError):
        print("No se pudo verificar la firma diaria. Los archivos se conservan para revisión.")
        raise SystemExit(1) from None


if __name__ == "__main__":
    main()
