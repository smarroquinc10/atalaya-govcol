"""Semilla ficticia determinista compartida con el navegador."""

from datetime import UTC, date, datetime, timedelta

from sqlalchemy import select

from atalaya.fases import PLANTILLAS
from atalaya.modelo.cuentas import Cartera, Caso, Membresia, Organizacion, Usuario
from atalaya.modelo.datos import DatosActuacion, DatosConsulta
from atalaya.modelo.entidades import Fuente, Proceso
from atalaya.novedades import procesar_consulta

FUENTES = ("CPNU", "SAMAI", "Publicaciones Procesales", "Sistema de Audiencias")
RADICADOS_DEMO = tuple(f"00000{'33' if 3 <= i < 6 else '31'}030002025{90001+i:05d}00" for i in range(12))


def _proceso(i, usuario):
    tipo = ("civil", "civil", "civil", "contencioso", "contencioso", "contencioso",
            "civil", "civil", "civil", "laboral", "familia", "tutela")[i]
    # La semilla v1 termina en recursos (desacato en tutela). Ampliar las
    # secuencias legales no debe inventar actuaciones en ejemplos aprobados.
    fin_demo = "desacato" if tipo == "tutela" else "recursos"
    secuencia = PLANTILLAS[tipo][:PLANTILLAS[tipo].index(fin_demo) + 1]
    limite = {0: 5, 3: 2, 4: 5, 5: 8, 9: 5, 10: 8, 11: 3}.get(i, len(secuencia) - 1)
    fases = secuencia[:limite + 1]
    inicio = date(2025, 1, 10) + timedelta(days=i * 3)
    actuaciones = [{"id": f"demo-{i}-{j}", "fecha": (inicio + timedelta(days=j * (20 + i))).isoformat(),
                    "tipo": fase, "anotacion": f"Actuación ficticia de ejemplo: {fase}.",
                    "registrada": (inicio + timedelta(days=j * (20 + i))).isoformat(),
                    "inicioTermino": None, "finTermino": None}
                   for j, fase in enumerate(fases)]
    cierre = (inicio + timedelta(days=len(fases) * (20 + i))).isoformat() if i in (1, 2, 6, 7, 8) else ""
    vencimientos = ("2027-01-20", "2026-12-18", "2026-12-14", "2026-12-11")
    actuaciones[-1]["inicioTermino"] = "2026-12-10"
    actuaciones[-1]["finTermino"] = vencimientos[i % 4]
    return {"usuario_id": usuario, "radicado": RADICADOS_DEMO[i], "tipo": tipo, "fecha_cierre": cierre,
            "fecha_inicio": inicio.isoformat(), "fin_estimado": cierre or "2027-06-30",
            "estimacion": "Escenario ficticio ilustrativo; no es un plazo legal ni una predicción",
            "fuente": FUENTES[i // 3], "fase": fases[-1], "actuaciones": actuaciones,
            "despacho": f"Despacho Ficticio de Ejemplo {i + 1}", "ciudad": "Ciudad Ficticia",
            "documento": f"/demo/anexos/proceso-{i + 1}.pdf"}


def datos_demo():
    usuarios = [{"id": f"abogado-demo-{i + 1}", "nombre": f"Abogado Ficticio {i + 1}",
                 "correo": f"abogado{i + 1}@example.com", "rol": rol}
                for i, rol in enumerate(("abogado_independiente", "asociado", "abogado_planta"))]
    carteras = [_proceso(i, u["id"]) for u in usuarios for i in range(12)]
    usuarios.append({"id": "ciudadano-demo", "nombre": "Ciudadano de ejemplo",
                     "correo": "ciudadano@example.com", "rol": "ciudadano"})
    carteras.extend(_proceso(i, "ciudadano-demo") for i in (3, 11))
    return {"ejemplo": True, "fecha_corte": "2026-12-12", "usuarios": usuarios, "carteras": carteras}


def _cuentas(sesion, usuarios):
    for i, u in enumerate(usuarios):
        sesion.merge(Usuario(**u))
        if u["rol"] == "ciudadano":
            continue
        org = f"organizacion-demo-{i + 1}"
        sesion.merge(Organizacion(id=org, nombre=f"Organización Ficticia {i + 1}",
                                 tipo="entidad_publica" if i == 2 else "firma"))
        sesion.flush()
        sesion.merge(Membresia(id=f"membresia-demo-{i + 1}", usuario_id=u["id"],
                              organizacion_id=org, rol=u["rol"]))


def _historial(sesion, proceso, entrada):
    fuente = sesion.scalar(select(Fuente).where(Fuente.nombre == entrada["fuente"]))
    if fuente is None:
        fuente = Fuente(nombre=entrada["fuente"])
        sesion.add(fuente)
        sesion.flush()
    instante = datetime(2026, 12, 12, tzinfo=UTC)
    datos = DatosConsulta(clave="semilla-demo-v1", inicio=instante, fin=instante,
                          resultado="con_datos", actuaciones=[
                              DatosActuacion(clave=a["id"], fecha_actuacion=a["fecha"],
                                             texto_original=a["anotacion"], tipo=a["tipo"],
                                             enlaces=["https://example.com" + entrada["documento"]])
                              for a in entrada["actuaciones"]])
    procesar_consulta(sesion, proceso.id, fuente.id, datos, instante)


def sembrar(sesion):
    datos = datos_demo()
    _cuentas(sesion, datos["usuarios"])
    sesion.flush()
    for entrada in datos["carteras"]:
        rad = entrada["radicado"]
        proceso = sesion.scalar(select(Proceso).where(Proceso.radicado == rad))
        if proceso is None:
            proceso = Proceso(radicado=rad, despacho=entrada["despacho"], especialidad=entrada["tipo"])
            sesion.add(proceso)
            sesion.flush()
        caso_id = f"caso-{entrada['usuario_id']}-{rad}"
        sesion.merge(Caso(id=caso_id, nombre="Expediente ficticio de demostración"))
        sesion.flush()
        sesion.merge(Cartera(id=caso_id, proceso_id=proceso.id, usuario_id=entrada["usuario_id"],
                             caso_id=caso_id, responsable_id=entrada["usuario_id"]))
        _historial(sesion, proceso, entrada)
    sesion.flush()
    return datos
