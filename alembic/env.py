"""Migraciones del modelo común con conexión definida por el entorno."""

import os

from sqlalchemy import create_engine, pool

from alembic import context
from atalaya.modelo import cuentas  # noqa: F401: registra las tablas de cuentas
from atalaya.modelo.entidades import Base

config = context.config
target_metadata = Base.metadata
url = os.environ.get("ATALAYA_DB_URL", config.get_main_option("sqlalchemy.url"))


def migrar():
    """Ejecuta migraciones conectadas o genera instrucciones sin conexión."""
    if context.is_offline_mode():
        context.configure(url=url, target_metadata=target_metadata, literal_binds=True)
        with context.begin_transaction():
            context.run_migrations()
        return
    motor = create_engine(url, poolclass=pool.NullPool)
    try:
        with motor.connect() as conexion:
            context.configure(connection=conexion, target_metadata=target_metadata,
                              render_as_batch=conexion.dialect.name == "sqlite")
            with context.begin_transaction():
                context.run_migrations()
    finally:
        motor.dispose()


migrar()
