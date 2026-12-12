"""Carga idempotente local. Nunca se conecta al proyecto Supabase."""

import argparse
import json
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from atalaya.semilla import datos_demo, sembrar


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sqlite", type=Path, help="Base SQLite local previamente migrada")
    parser.add_argument("--web", action="store_true", help="Generar la semilla JSON del navegador")
    args = parser.parse_args()
    if args.web:
        Path("web/data/semilla.json").write_text(json.dumps(datos_demo(), ensure_ascii=False, indent=2), encoding="utf-8")
    if args.sqlite:
        motor = create_engine("sqlite:///" + args.sqlite.resolve().as_posix())
        with Session(motor) as sesion:
            sembrar(sesion)
            sesion.commit()
        motor.dispose()
    if not args.sqlite and not args.web:
        parser.error("Indique --sqlite o --web; no se usa una conexión implícita")


if __name__ == "__main__":
    main()
