"""Escenarios públicos del motor con datos FICTICIOS."""

from datetime import UTC, datetime, timedelta

import pytest
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session
from test_modelo import dato

from atalaya.modelo import Actuacion, Base, DatosConsulta, Fuente, Novedad, Proceso
from atalaya.novedades import procesar_consulta


@pytest.fixture
def sesion():
    motor = create_engine("sqlite://")
    Base.metadata.create_all(motor)
    with Session(motor) as s:
        s.add_all([Proceso(radicado="0" * 23, despacho="Despacho ficticio"),
                   Fuente(nombre="Fuente ficticia A"), Fuente(nombre="Fuente ficticia B")])
        s.commit()
        yield s


def consulta(numero, actuaciones=(), resultado=None):
    hora = datetime(2026, 2, 1, tzinfo=UTC) + timedelta(hours=numero)
    return DatosConsulta(clave=f"consulta-{numero}", inicio=hora, fin=hora,
                         resultado=resultado or ("con_datos" if actuaciones else "sin_datos"),
                         actuaciones=list(actuaciones))


def ejecutar(s, c, fuente=1):
    return procesar_consulta(s, 1, fuente, c, datetime(2026, 3, 1, tzinfo=UTC))


def test_base_fallo_modificacion_desaparicion_e_idempotencia(sesion):
    assert ejecutar(sesion, consulta(0, [dato()])).estado == "sin_cambios"
    assert ejecutar(sesion, consulta(1, resultado="fallo")).estado == "error"
    cambio = consulta(2, [dato("Versión modificada ficticia")])
    r = ejecutar(sesion, cambio)
    assert [n.tipo for n in r.novedades] == ["modificada"]
    assert r.novedades[0].para_revisar
    assert r.novedades[0].fecha_deteccion.month == 3
    assert ejecutar(sesion, cambio).novedades[0].id == r.novedades[0].id
    assert ejecutar(sesion, consulta(3, [dato("Versión modificada ficticia")])).estado == "sin_cambios"
    assert ejecutar(sesion, consulta(4)).novedades[0].tipo == "ya_no_aparece"
    assert len(sesion.scalars(select(Novedad)).all()) == 2


def test_coincidencias_y_discrepancias_entre_fuentes(sesion):
    ejecutar(sesion, consulta(0, [dato()]))
    ejecutar(sesion, consulta(1, [dato()]), fuente=2)
    actos = sesion.scalars(select(Actuacion)).all()
    assert len(actos) == 1
    assert {v.consulta.fuente_id for v in actos[0].observaciones} == {1, 2}
    ejecutar(sesion, consulta(2, [dato("Texto discrepante ficticio")]), fuente=2)
    assert len(sesion.scalars(select(Actuacion)).all()) == 1
    assert actos[0].discrepante
    assert {v.texto_original for v in actos[0].observaciones} == {
        "Texto ficticio", "Texto discrepante ficticio"}


@pytest.mark.parametrize("tipo", ["auto", "sentencia", "traslado", "otro"])
def test_nueva_y_para_revisar(sesion, tipo):
    ejecutar(sesion, consulta(0))
    r = ejecutar(sesion, consulta(1, [dato(tipo=tipo)]))
    assert r.novedades[0].tipo == "nueva"
    assert r.novedades[0].para_revisar == (tipo != "otro")


def test_rechaza_reutilizar_clave_y_consultas_fuera_de_orden(sesion):
    ejecutar(sesion, consulta(2))
    with pytest.raises(ValueError):
        ejecutar(sesion, consulta(2, [dato()]))
    with pytest.raises(ValueError):
        ejecutar(sesion, consulta(1))


@pytest.mark.parametrize("indices", [[1, 3], [1, 1]])
def test_secuencia_sospechosa_no_reemplaza_base(sesion, indices):
    ejecutar(sesion, consulta(0, [dato()]))
    actos = [dato().model_copy(update={"clave": str(i), "indice": i}) for i in indices]
    r = ejecutar(sesion, consulta(1, actos))
    assert r.estado == "sospechoso"
    assert not r.novedades
    assert ejecutar(sesion, consulta(2, [dato()])).estado == "sin_cambios"


def test_claves_distintas_de_misma_fuente_no_se_fusionan(sesion):
    ejecutar(sesion, consulta(0))
    actos = [dato().model_copy(update={"clave": str(i)}) for i in [1, 2]]
    r = ejecutar(sesion, consulta(1, actos))
    assert len(r.novedades) == 2
    assert len({n.actuacion_id for n in r.novedades}) == 2


def test_clave_natural_es_local_a_fuente(sesion):
    ejecutar(sesion, consulta(0, [dato()]))
    ejecutar(sesion, consulta(1, [dato("Otro registro ficticio")]), fuente=2)
    assert len(sesion.scalars(select(Actuacion)).all()) == 2


def test_actuacion_antigua_registrada_tarde(sesion):
    from datetime import date
    ejecutar(sesion, consulta(0, [dato()]))
    antigua = dato().model_copy(update={"clave": "tardia", "fecha_actuacion": date(2020, 1, 1)})
    r = ejecutar(sesion, consulta(1, [dato(), antigua]))
    assert [n.tipo for n in r.novedades] == ["nueva"]


@pytest.mark.parametrize("estado, esperado", [("bloqueada", "no_resuelto"), ("no_cubierta", "no_resuelto"), ("requiere_usuario", "no_resuelto"), ("fallo", "error")])
def test_estados_no_exitosos_no_borran_actuaciones(sesion, estado, esperado):
    ejecutar(sesion, consulta(0, [dato()]))
    r = ejecutar(sesion, consulta(1, resultado=estado))
    assert r.estado == esperado
    assert not r.novedades
    assert ejecutar(sesion, consulta(2, [dato()])).estado == "sin_cambios"


def test_adaptador_contrato_conector(sesion):
    from atalaya.conectores.base import Actuacion as ActoFuente
    from atalaya.conectores.base import ResultadoConsulta
    from atalaya.novedades import procesar_resultado
    hora = datetime(2026, 2, 1, tzinfo=UTC)
    acto = ActoFuente(radicado="0" * 23, fecha_actuacion=None,
                     texto_original="Acto ficticio", fuente="Fuente ficticia A", consultado_en=hora)
    resultado = ResultadoConsulta(fuente=acto.fuente, radicado=acto.radicado, estado="con_datos",
                                  iniciada_en=hora, finalizada_en=hora, actuaciones=(acto,))
    r = procesar_resultado(sesion, 1, 1, resultado, hora)
    assert r.estado == "sin_cambios"
    assert r.consulta.observaciones[0].fecha_actuacion is None
    assert procesar_resultado(sesion, 1, 1, resultado, hora).consulta.id == r.consulta.id
    with pytest.raises(ValueError):
        procesar_resultado(sesion, 1, 2, resultado, hora)



def test_normalizacion_no_crea_novedad(sesion):
    ejecutar(sesion, consulta(0, [dato("Decisión ficticia")]))
    r = ejecutar(sesion, consulta(1, [dato("  DECISION   ficticia  ")]))
    assert r.estado == "sin_cambios"
    assert not r.novedades


def test_reintento_despues_de_error_es_atomico(sesion, monkeypatch):
    import atalaya.novedades as motor
    from atalaya.modelo import Consulta, Observacion

    ejecutar(sesion, consulta(0))
    guardar = motor._guardar_cambios

    def interrumpir(*args):
        guardar(*args)
        raise RuntimeError("Interrupción ficticia")

    monkeypatch.setattr(motor, "_guardar_cambios", interrumpir)
    with pytest.raises(RuntimeError, match="Interrupción ficticia"):
        ejecutar(sesion, consulta(1, [dato()]))
    assert len(sesion.scalars(select(Consulta)).all()) == 1
    assert not sesion.scalars(select(Observacion)).all()
    assert not sesion.scalars(select(Actuacion)).all()
    assert not sesion.scalars(select(Novedad)).all()
    monkeypatch.setattr(motor, "_guardar_cambios", guardar)
    assert len(ejecutar(sesion, consulta(1, [dato()])).novedades) == 1


def test_adaptador_prioriza_id_y_conserva_indice():
    from atalaya.conectores.base import Actuacion as ActoFuente
    from atalaya.novedades.adaptador import adaptar_actuacion

    class ActoConClave(ActoFuente):
        id_registro: str | int | None = None
        indice: int | None = None

    acto = ActoConClave(radicado="0" * 23, fecha_actuacion=None,
                       texto_original="Ficticio", fuente="Fuente ficticia A",
                       consultado_en=datetime(2026, 2, 1, tzinfo=UTC), id_registro=0, indice=7)
    assert adaptar_actuacion(acto).clave == "0"
    assert adaptar_actuacion(acto).indice == 7
    assert adaptar_actuacion(acto.model_copy(update={"id_registro": None})).clave == "7"


def test_resultado_de_solo_procesos_no_es_desaparicion(sesion):
    from atalaya.conectores.base import ProcesoResumen, ResultadoConsulta
    from atalaya.novedades import procesar_resultado

    ejecutar(sesion, consulta(0, [dato()]))
    hora = datetime(2026, 2, 2, tzinfo=UTC)
    resultado = ResultadoConsulta(fuente="Fuente ficticia A", radicado="0" * 23,
                                  estado="con_datos", iniciada_en=hora, finalizada_en=hora,
                                  procesos=(ProcesoResumen(radicado="0" * 23),))
    r = procesar_resultado(sesion, 1, 1, resultado, hora)
    assert r.estado == "no_resuelto"
    assert not r.novedades


def test_desaparicion_reaparicion_y_fuentes_independientes(sesion):
    ejecutar(sesion, consulta(0, [dato()]))
    ejecutar(sesion, consulta(1, [dato()]), fuente=2)
    r = ejecutar(sesion, consulta(2))
    assert [n.tipo for n in r.novedades] == ["ya_no_aparece"]
    assert ejecutar(sesion, consulta(3, [dato()]), fuente=2).estado == "sin_cambios"
    r = ejecutar(sesion, consulta(4, [dato()]))
    assert [n.tipo for n in r.novedades] == ["nueva"]
    assert len(sesion.scalars(select(Actuacion)).all()) == 1
