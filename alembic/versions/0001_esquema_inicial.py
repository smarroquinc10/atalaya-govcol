"""esquema_inicial

Revisión: 0001
Anterior: 
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = '0001'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Aplica esta revisión del esquema."""
    # Operaciones generadas por Alembic y revisadas.
    op.create_table('fuentes',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('nombre', sa.String(), nullable=False),
    sa.Column('modo_acceso', sa.String(), nullable=False),
    sa.Column('cobertura', sa.String(), nullable=False),
    sa.Column('estado_actual', sa.String(), nullable=False),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('nombre')
    )
    op.create_table('procesos',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('radicado', sa.String(length=23), nullable=False),
    sa.Column('despacho', sa.String(), nullable=False),
    sa.Column('jurisdiccion', sa.String(), nullable=False),
    sa.Column('especialidad', sa.String(), nullable=False),
    sa.Column('alias', sa.String(), nullable=False),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('radicado')
    )
    op.create_table('consultas',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('proceso_id', sa.Integer(), nullable=False),
    sa.Column('fuente_id', sa.Integer(), nullable=False),
    sa.Column('clave', sa.String(), nullable=False),
    sa.Column('inicio', sa.DateTime(), nullable=False),
    sa.Column('fin', sa.DateTime(), nullable=False),
    sa.Column('resultado', sa.String(), nullable=False),
    sa.Column('detalle_error', sa.String(), nullable=True),
    sa.Column('firma', sa.String(), nullable=False),
    sa.Column('estado_motor', sa.String(), nullable=False),
    sa.ForeignKeyConstraint(['fuente_id'], ['fuentes.id'], ),
    sa.ForeignKeyConstraint(['proceso_id'], ['procesos.id'], ),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('proceso_id', 'fuente_id', 'clave')
    )
    op.create_table('fuentes_proceso',
    sa.Column('proceso_id', sa.Integer(), nullable=False),
    sa.Column('fuente_id', sa.Integer(), nullable=False),
    sa.ForeignKeyConstraint(['fuente_id'], ['fuentes.id'], ),
    sa.ForeignKeyConstraint(['proceso_id'], ['procesos.id'], ),
    sa.PrimaryKeyConstraint('proceso_id', 'fuente_id')
    )
    op.create_table('actuaciones',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('proceso_id', sa.Integer(), nullable=False),
    sa.Column('clave', sa.String(), nullable=False),
    sa.Column('consulta_origen_id', sa.Integer(), nullable=False),
    sa.ForeignKeyConstraint(['consulta_origen_id'], ['consultas.id'], ),
    sa.ForeignKeyConstraint(['proceso_id'], ['procesos.id'], ),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('proceso_id', 'clave')
    )
    op.create_table('observaciones',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('actuacion_id', sa.Integer(), nullable=False),
    sa.Column('consulta_id', sa.Integer(), nullable=False),
    sa.Column('clave', sa.String(), nullable=False),
    sa.Column('fecha_actuacion', sa.Date(), nullable=True),
    sa.Column('texto_original', sa.String(), nullable=False),
    sa.Column('tipo', sa.String(), nullable=False),
    sa.Column('enlaces', sa.JSON(), nullable=False),
    sa.Column('huella', sa.String(length=64), nullable=False),
    sa.ForeignKeyConstraint(['actuacion_id'], ['actuaciones.id'], ),
    sa.ForeignKeyConstraint(['consulta_id'], ['consultas.id'], ),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('consulta_id', 'clave')
    )
    with op.batch_alter_table('observaciones', schema=None) as batch_op:
        batch_op.create_index(batch_op.f('ix_observaciones_huella'), ['huella'], unique=False)

    op.create_table('novedades',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('consulta_id', sa.Integer(), nullable=False),
    sa.Column('actuacion_id', sa.Integer(), nullable=False),
    sa.Column('observacion_id', sa.Integer(), nullable=False),
    sa.Column('tipo', sa.String(), nullable=False),
    sa.Column('fecha_deteccion', sa.DateTime(), nullable=False),
    sa.Column('vista', sa.Boolean(), nullable=False),
    sa.Column('para_revisar', sa.Boolean(), nullable=False),
    sa.ForeignKeyConstraint(['actuacion_id'], ['actuaciones.id'], ),
    sa.ForeignKeyConstraint(['consulta_id'], ['consultas.id'], ),
    sa.ForeignKeyConstraint(['observacion_id'], ['observaciones.id'], ),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('consulta_id', 'actuacion_id', 'tipo')
    )
    # Fin de las operaciones.


def downgrade() -> None:
    """Revierte esta revisión del esquema."""
    # Operaciones generadas por Alembic y revisadas.
    op.drop_table('novedades')
    with op.batch_alter_table('observaciones', schema=None) as batch_op:
        batch_op.drop_index(batch_op.f('ix_observaciones_huella'))

    op.drop_table('observaciones')
    op.drop_table('actuaciones')
    op.drop_table('fuentes_proceso')
    op.drop_table('consultas')
    op.drop_table('procesos')
    op.drop_table('fuentes')
    # Fin de las operaciones.
