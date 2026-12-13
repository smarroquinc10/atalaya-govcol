import os
import subprocess
import sys
from pathlib import Path


def test_entidades_propietarios_inmutables():
    sql = Path('supabase/migrations/202612120005_entidades.sql').read_text(encoding='utf-8').lower()
    for tabla in ('entidades', 'dependencias', 'miembros', 'asignaciones_proceso'):
        assert f'alter table public.{tabla} enable row level security' in sql
        assert f'before update on public.{tabla}' in sql
    assert 'new.entidad_id is distinct from old.entidad_id' in sql
    assert 'new.usuario_id is distinct from old.usuario_id' in sql
    assert 'with check' in sql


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

def test_entidades_rls_en_postgres_desechable():
    """Ejecuta políticas y disparadores sin conectarse a Supabase."""
    resultado = subprocess.run(
        ['node', '--test', '--test-isolation=none', 'tests/entidad-sql.test.mjs'],
        cwd='web', capture_output=True, text=True, check=False,
    )
    assert resultado.returncode == 0, resultado.stdout + resultado.stderr
