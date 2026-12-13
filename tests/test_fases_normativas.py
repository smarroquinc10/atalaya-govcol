from atalaya.fases import estimar_fase


def test_actuacion_de_tramite_no_oculta_contestacion():
    assert estimar_fase("civil", [
        {"fecha": "2026-12-01", "tipo": "Fijacion estado"},
        {"fecha": "2026-11-30", "tipo": "Auto de trámite", "anotacion": "TIENE CONTESTADA DEMANDA OTROS"},
    ]) == "contestación y excepciones"


def test_decreto_pruebas_y_sentencia_oral():
    for tipo in ("civil", "contencioso"):
        assert estimar_fase(tipo, [{"tipo": "Auto abre proceso a pruebas"}]) == "audiencia inicial"
    assert estimar_fase("civil", [{"tipo": "Sentencia oral en audiencia del artículo 373"}]) == "audiencia de instrucción y juzgamiento"
    assert estimar_fase("laboral", [{"tipo": "Sentencia oral en audiencia del artículo 80"}]) == "audiencia de trámite y juzgamiento"
    assert estimar_fase("laboral", [{"tipo": "Audiencia inicial"}]) is None


def test_tutela_exige_instancia_y_destino():
    assert estimar_fase("tutela", [{"tipo": "Remite expediente"}]) is None
    assert estimar_fase("tutela", [{"tipo": "Fallo de segunda instancia"}]) == "segunda instancia"
    assert estimar_fase("tutela", [{"tipo": "Remite expediente a la Corte Constitucional"}]) == "revisión constitucional"
    assert estimar_fase("contencioso", [], etapa="Pruebas") == "pruebas"


def test_linea_temporal_usa_la_anotacion_de_la_decision():
    from datetime import date

    from atalaya.fases import linea_temporal
    r = linea_temporal('civil', [{'fecha':'2026-11-30','tipo':'Auto de trámite','anotacion':'TIENE CONTESTADA DEMANDA OTROS'}],date(2026,12,1))
    assert r[0]['fase'] == 'contestación y excepciones'


def test_plantillas_normativas_compartidas():
    import json
    from pathlib import Path

    raiz = Path(__file__).resolve().parents[1]
    assert json.loads((raiz / 'src/atalaya/fases-normativas.json').read_text(encoding='utf-8')) == json.loads((raiz / 'web/data/fases-normativas.json').read_text(encoding='utf-8'))


def test_fases_siguen_el_orden_normativo_sin_etapas_agregadas_al_final():
    from atalaya.fases import NORMATIVA, PLANTILLAS

    for tipo, fases in NORMATIVA.items():
        assert PLANTILLAS[tipo] == [f['fase'] for f in sorted(fases,key=lambda f:f['orden'])]
    assert PLANTILLAS['contencioso'][0] == 'conciliación extrajudicial'
    assert PLANTILLAS['tutela'].index('remisión al superior') < PLANTILLAS['tutela'].index('segunda instancia')
