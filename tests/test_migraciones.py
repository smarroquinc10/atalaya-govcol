import os
import subprocess
import sys
from pathlib import Path


def test_cartera_actualizar_no_reasigna_propietario():
    sql = Path('supabase/migrations/202612120004_carteras_aisladas.sql').read_text()
    politica = sql.split('create policy cartera_actualizar')[1].split('drop policy')[0]
    assert 'usuario_id is null' in politica.split('with check')[1]
    assert 'new.usuario_id is distinct from old.usuario_id' in sql
    assert 'new.organizacion_id is distinct from old.organizacion_id' in sql
    assert 'before update on public.carteras' in sql


def test_migraciones_e_importacion_terminos(tmp_path):
    entorno = {**os.environ, "ATALAYA_DB_URL": "sqlite:///" + (tmp_path / "verificacion.sqlite").as_posix()}
    r = subprocess.run([sys.executable, "-m", "alembic", "upgrade", "head"], check=False, env=entorno, capture_output=True, text=True)
    assert r.returncode == 0, r.stderr
    from atalaya.terminos import calcular
    assert calcular("2026-11-12", 1)["vencimiento"] == "2026-11-18"
