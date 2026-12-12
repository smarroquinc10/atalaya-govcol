from datetime import date

from atalaya.fases import estimar_duracion, estimar_fase, linea_temporal


def test_no_adivina_y_prioriza_etapa_publicada():
    assert estimar_fase("civil", [{"tipo": "Información sin clasificar"}]) is None
    assert estimar_fase("civil", [{"tipo": "Auto admite demanda"}]) == "admisión"
    assert estimar_fase("civil", [{"tipo": "Auto admite demanda"}], etapa="Sentencia") == "sentencia"
    assert estimar_fase("civil", [{"tipo": "Auto admite demanda"}], etapa="Etapa desconocida") is None


def test_escala_temporal_y_fases_no_observadas():
    linea = linea_temporal("tutela", [
        {"id": "a", "fecha": "2026-01-01", "tipo": "Solicitud"},
        {"id": "b", "fecha": "2026-01-05", "tipo": "Auto admite"},
    ], date(2026, 1, 15))
    assert linea[0]["dias"] == 4
    assert linea[1]["dias"] == 10
    assert linea[0]["actuacion"] == "a"


def test_estimacion_exige_cinco_procesos_distintos_del_mismo_tipo():
    muestras = [{"proceso": str(i), "tipo": "civil", "fase": "admisión", "dias": i + 1} for i in range(5)]
    assert estimar_duracion(muestras[:4], "civil", "admisión") is None
    assert estimar_duracion(muestras * 2, "civil", "admisión") == {"n": 5, "p25": 2, "mediana": 3, "p75": 4}
    assert estimar_duracion(muestras, "tutela", "admisión") is None
