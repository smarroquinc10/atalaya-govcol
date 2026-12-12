"""Exporta la semilla ficticia a SQL sin conectarse a PostgreSQL ni Supabase."""

import json
from datetime import date, datetime
from pathlib import Path

from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session

from atalaya.modelo.entidades import Base
from atalaya.semilla import sembrar


def literal(valor):
    if valor is None:
        return "NULL"
    if isinstance(valor, bool):
        return "TRUE" if valor else "FALSE"
    if isinstance(valor, (int, float)):
        return str(valor)
    if isinstance(valor, (date, datetime)):
        valor = valor.isoformat()
    if isinstance(valor, (dict, list)):
        valor = json.dumps(valor, ensure_ascii=False)
    return "'" + str(valor).replace("'", "''") + "'"


def main():
    motor = create_engine("sqlite://")
    Base.metadata.create_all(motor)
    lineas = ["-- SOLO DEMOSTRACIÓN. No aplicar al proyecto remoto.", "begin;"]
    with Session(motor) as sesion:
        sembrar(sesion)
        sesion.commit()
        for tabla in Base.metadata.sorted_tables:
            for fila in sesion.execute(select(tabla)).mappings():
                columnas = ", ".join(f'"{c}"' for c in fila)
                valores = ", ".join(literal(v) for v in fila.values())
                lineas.append(f'INSERT INTO public."{tabla.name}" ({columnas}) VALUES ({valores}) ON CONFLICT DO NOTHING;')
    lineas.append("commit;")
    Path("supabase/seed.sql").write_text("\n".join(lineas) + "\n", encoding="utf-8")
    motor.dispose()


if __name__ == "__main__":
    main()
