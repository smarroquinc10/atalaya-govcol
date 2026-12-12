"""Pruebas con información exclusivamente ficticia."""

from datetime import UTC, date, datetime

import pytest
from pydantic import ValidationError
from sqlalchemy import create_engine, inspect

from atalaya.modelo import Base, DatosActuacion, DatosConsulta, DatosProceso


def test_radicado_y_fechas_se_validan():
    with pytest.raises(ValidationError):
        DatosProceso(radicado="123", despacho="Ficticio")
    with pytest.raises(ValidationError):
        DatosConsulta(clave="a", inicio=datetime.now(), fin=datetime.now(), resultado="sin_datos")
    with pytest.raises(ValidationError):
        DatosConsulta(clave="a", inicio=datetime.now(UTC), fin=datetime.now(UTC),
                      resultado="fallo", actuaciones=[dato()])


def dato(texto="Texto ficticio", tipo="auto"):
    return DatosActuacion(clave="acto-ficticio", fecha_actuacion=date(2026, 1, 1),
                         texto_original=texto, tipo=tipo,
                         enlaces=["https://example.org/documento"])


def test_huella_conserva_diferencias_y_no_depende_de_clave():
    original = dato()
    assert original.huella == original.model_copy(update={"clave": "otra"}).huella
    assert original.huella != dato("Otra versión ficticia").huella


def test_esquema_contiene_entidades_y_procedencia():
    motor = create_engine("sqlite://")
    Base.metadata.create_all(motor)
    tablas = inspect(motor).get_table_names()
    assert set(tablas) >= {"procesos", "actuaciones", "fuentes", "consultas", "novedades"}


def test_normalizacion_e_identidad_sin_clave():
    a = DatosActuacion(fecha_actuacion="2026-01-01", texto_original="  Decisión   FICTICIA ", tipo="auto")
    b = DatosActuacion(fecha_actuacion=date(2026, 1, 1), texto_original="decision ficticia", tipo="auto")
    assert a.huella == b.huella
    assert a.clave == b.clave
    assert len(a.clave) == 64
    assert DatosActuacion(indice=0, fecha_actuacion=None, texto_original="Ficticio", tipo="otro").clave == "0"


def test_migracion_inicial(tmp_path, monkeypatch):
    from alembic.config import Config
    from sqlalchemy import text

    from alembic import command

    url = "sqlite:///" + (tmp_path / "ficticio.sqlite").as_posix()
    monkeypatch.setenv("ATALAYA_DB_URL", url)
    config = Config("alembic.ini")
    command.upgrade(config, "head")
    command.upgrade(config, "head")
    motor = create_engine(url)
    assert set(Base.metadata.tables) <= set(inspect(motor).get_table_names())
    with motor.connect() as conexion:
        assert conexion.scalar(text("SELECT version_num FROM alembic_version"))
    motor.dispose()
    command.check(config)
    command.downgrade(config, "base")
