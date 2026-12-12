from collections import Counter

from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session

from atalaya.modelo.cuentas import Cartera, Usuario
from atalaya.modelo.entidades import Base
from atalaya.semilla import datos_demo, sembrar


def test_semilla_fuentes_fases_y_aislamiento():
    datos = datos_demo()
    abogados = [u for u in datos["usuarios"] if u["rol"] != "ciudadano"]
    assert len(abogados) >= 3
    for u in abogados:
        propios = [p for p in datos["carteras"] if p["usuario_id"] == u["id"]]
        assert set(Counter(p["fuente"] for p in propios).values()) == {3}
        assert len({p["fase"] for p in propios}) >= 4
        assert all(p["actuaciones"] and p["documento"] for p in propios)
    assert len([p for p in datos["carteras"] if p["usuario_id"] == "ciudadano-demo"]) == 2


def test_semilla_idempotente_y_propiedad():
    motor = create_engine("sqlite://")
    Base.metadata.create_all(motor)
    with Session(motor) as s:
        sembrar(s)
        s.commit()
        sembrar(s)
        s.commit()
        assert len(s.scalars(select(Usuario)).all()) == 4
        assert len(s.scalars(select(Cartera)).all()) == 38
        assert len(s.scalars(select(Cartera).where(Cartera.usuario_id == "abogado-demo-1")).all()) == 12
