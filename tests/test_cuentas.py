import pytest
from sqlalchemy import create_engine
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from atalaya.modelo.cuentas import Cartera, Caso, Membresia, Organizacion, Usuario
from atalaya.modelo.entidades import Base, Proceso


def test_caso_agrupa_dos_radicados_y_cartera_exige_un_propietario():
    motor = create_engine("sqlite://")
    Base.metadata.create_all(motor)
    with Session(motor) as s:
        u = Usuario(id="u", nombre="Abogada Ficticia", correo="abogada@example.com", rol="abogado_independiente")
        o = Organizacion(id="o", nombre="Firma Ficticia", tipo="firma")
        caso = Caso(id="caso-inmutable", nombre="Caso ficticio")
        s.add_all([u, o, caso])
        s.flush()
        s.add(Membresia(usuario_id="u", organizacion_id="o", rol="socio"))
        for rad in ("11001310301220259045600", "05001310500420249011200"):
            p = Proceso(radicado=rad, despacho="Despacho ficticio")
            s.add(p)
            s.flush()
            s.add(Cartera(proceso_id=p.id, usuario_id="u", caso_id=caso.id, responsable_id="u"))
        s.commit()
        assert s.query(Cartera).filter_by(caso_id=caso.id).count() == 2
        s.add(Cartera(proceso_id=1, usuario_id="u", organizacion_id="o"))
        with pytest.raises(IntegrityError):
            s.flush()
