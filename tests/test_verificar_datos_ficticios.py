import importlib.util
from pathlib import Path

_RUTA = (
    Path(__file__).resolve().parent.parent / "scripts" / "verificar_datos_ficticios.py"
)
_spec = importlib.util.spec_from_file_location("verificar_datos_ficticios", _RUTA)
vdf = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(vdf)

# Los valores de prueba se arman por partes para que el propio verificador
# no los detecte al revisar este archivo.
NO_DECLARADO = "99999" + "888887777666655554"
NO_DECLARADO_CON_GUIONES = "99999-88" + "-88-777-6666-55554-44"
ARROBA = "@"


def test_radicado_de_la_lista_blanca_pasa():
    assert vdf.revisar_linea("radicado 11001310301220259045600") == []
    assert vdf.revisar_linea("11001-31-03-012-2025-90456-00") == []


def test_radicado_no_declarado_falla():
    assert len(vdf.revisar_linea(f"radicado {NO_DECLARADO}")) == 1
    assert len(vdf.revisar_linea(NO_DECLARADO_CON_GUIONES)) == 1


def test_radicados_de_los_videos_son_ficticios_sin_autorizar_toda_la_serie():
    for especialidad, numero in (("31", "90005"), ("33", "90012")):
        partes = ["00000", especialidad, "03", "000", "2025", numero, "00"]
        for separador in ("", " ", "-", "."):
            assert vdf.revisar_linea(separador.join(partes)) == []
    no_declarado = "00000" + "33030002025" + "90013" + "00"
    assert len(vdf.revisar_linea(no_declarado)) == 1


def test_marca_en_la_linea_lo_admite():
    assert vdf.revisar_linea(f"{NO_DECLARADO}  # " + "FICTICIO") == []


def test_numeros_mas_largos_o_dentro_de_hashes_no_cuentan():
    assert vdf.revisar_linea(NO_DECLARADO + "1") == []
    assert vdf.revisar_linea("sha256:ab" + NO_DECLARADO + "cd") == []


def test_correos():
    assert vdf.revisar_linea("ana" + ARROBA + "example.com") == []
    assert vdf.revisar_linea("ana" + ARROBA + "correo.example.org") == []
    assert vdf.revisar_linea("1+ana" + ARROBA + "users.noreply.github.com") == []
    assert len(vdf.revisar_linea("ana" + ARROBA + "dominio-real.co")) == 1
    assert vdf.revisar_linea('"next' + ARROBA + '16.5.1"') == []


def test_repositorio_limpio(tmp_path):
    (tmp_path / "a.txt").write_text("ana" + ARROBA + "example.com\n", encoding="utf-8")
    (tmp_path / "node_modules").mkdir()
    (tmp_path / "node_modules" / "b.txt").write_text(NO_DECLARADO, encoding="utf-8")
    assert vdf.revisar(tmp_path) == []
    (tmp_path / "c.txt").write_text(f"x\n{NO_DECLARADO}\n", encoding="utf-8")
    assert vdf.revisar(tmp_path) == [
        f"c.txt:2: radicado no declarado como ficticio: {NO_DECLARADO}"
    ]


def test_excluye_archivos_de_entorno_sin_leerlos(monkeypatch, tmp_path):
    monkeypatch.setattr(
        vdf.subprocess,
        "run",
        lambda *a, **k: type(
            "Salida",
            (),
            {"stdout": b".env\0web/.env.local\0.env.example\0normal.txt\0"},
        )(),
    )
    assert vdf.listar_archivos(tmp_path) == [Path("normal.txt")]
def test_catalogo_publico_no_autoriza_correos_ni_documentos(tmp_path):
    import importlib.util
    import json
    from pathlib import Path

    ruta = Path(__file__).resolve().parents[1] / 'scripts/verificar_datos_ficticios.py'
    spec = importlib.util.spec_from_file_location('verificador_catalogo', ruta)
    modulo = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(modulo)
    carpeta = tmp_path / 'web/data'
    carpeta.mkdir(parents=True)
    radicado = '170013103005' + '2026' + '00105' + '00'
    (carpeta / 'casos-reales.json').write_text(json.dumps({'casos': [{'radicado': radicado}]}))
    assert radicado in modulo.radicados_publicos(tmp_path)
    assert modulo.revisar_linea(radicado, frozenset({radicado})) == []
    assert modulo.revisar_linea('correo: persona@' + 'correo-real.co', frozenset({radicado}))
    assert modulo.revisar_linea('"document_number": "' + '123456789' + '"', frozenset({radicado}))
