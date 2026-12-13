import os
import subprocess
import sys


def test_migraciones_e_importacion_terminos(tmp_path):
    entorno = {**os.environ, "ATALAYA_DB_URL": "sqlite:///" + (tmp_path / "verificacion.sqlite").as_posix()}
    r = subprocess.run([sys.executable, "-m", "alembic", "upgrade", "head"], check=False, env=entorno, capture_output=True, text=True)
    assert r.returncode == 0, r.stderr
    from atalaya.terminos import calcular
    assert calcular("2026-11-12", 1)["vencimiento"] == "2026-11-18"
