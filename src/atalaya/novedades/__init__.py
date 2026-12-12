"""Motor transaccional por proceso y fuente.

``procesar_resultado`` adapta ResultadoConsulta y Actuacion del conector.
El contrato actual no trae clave natural: se usa fecha y texto normalizados.
La extensión ActuacionConIdentidad admite id_registro e indice sin modificar
conectores. Las instantáneas sospechosas se registran sin sustituir la base
exitosa ni generar desapariciones. La primera consulta establece la base.
"""

from dataclasses import dataclass
from datetime import datetime
from hashlib import sha256

from loguru import logger
from sqlalchemy import select
from sqlalchemy.orm import Session

from atalaya.modelo import (
    Actuacion,
    Consulta,
    DatosConsulta,
    Fuente,
    Novedad,
    Observacion,
    Proceso,
)

EXITOS = ("con_datos", "sin_datos")


@dataclass(frozen=True)
class ResultadoMotor:
    estado: str
    consulta: Consulta
    novedades: tuple[Novedad, ...]


def comparar(anterior: dict[str, str], actual: dict[str, str]) -> list[tuple[str, str]]:
    """Diferencia pura entre instantáneas completas de una fuente y proceso."""
    cambios = []
    for clave in sorted(actual.keys() | anterior.keys()):
        if clave not in anterior:
            cambios.append((clave, "nueva"))
        elif clave not in actual:
            cambios.append((clave, "ya_no_aparece"))
        elif anterior[clave] != actual[clave]:
            cambios.append((clave, "modificada"))
    return cambios


def _buscar_actuacion(sesion, consulta, dato):
    """Busca primero la identidad de la fuente y luego coincidencia entre fuentes."""
    acto = sesion.scalar(select(Actuacion).join(Observacion).join(Consulta).where(
        Actuacion.proceso_id == consulta.proceso_id,
        Consulta.fuente_id == consulta.fuente_id, Observacion.clave == dato.clave))
    if acto is not None:
        return acto
    usados = select(Observacion.actuacion_id).join(Consulta).where(
        Consulta.fuente_id == consulta.fuente_id)
    return sesion.scalar(select(Actuacion).join(Observacion).where(
        Actuacion.proceso_id == consulta.proceso_id, Observacion.huella == dato.huella,
        Actuacion.id.not_in(usados)).order_by(Actuacion.id))


def _guardar_observaciones(sesion, consulta, datos):
    actuales = {}
    for dato in datos.actuaciones:
        acto = _buscar_actuacion(sesion, consulta, dato)
        if acto is None:
            acto = Actuacion(proceso_id=consulta.proceso_id,
                            clave=f"{consulta.fuente_id}:{dato.clave}",
                            consulta_origen_id=consulta.id)
            sesion.add(acto)
        version = Observacion(consulta=consulta, actuacion=acto, clave=dato.clave,
                              fecha_actuacion=dato.fecha_actuacion,
                              texto_original=dato.texto_original, tipo=dato.tipo,
                              enlaces=[str(e) for e in dato.enlaces], huella=dato.huella)
        sesion.add(version)
        actuales[dato.clave] = version
        sesion.flush()
    return actuales


def estado_inicial(datos):
    """Clasifica el resultado sin efectos externos ni asumir un índice inicial."""
    if datos.resultado == "fallo":
        return "error"
    if datos.resultado not in EXITOS:
        return "no_resuelto"
    claves = [a.clave for a in datos.actuaciones]
    indices = [a.indice for a in datos.actuaciones if a.indice is not None]
    if len(claves) != len(set(claves)) or len(indices) != len(set(indices)):
        return "sospechoso"
    if indices and max(indices) - min(indices) + 1 != len(indices):
        return "sospechoso"
    return "sin_cambios"


def _guardar_cambios(sesion, consulta, previa, actuales, deteccion):
    anteriores = {v.clave: v for v in previa.observaciones}
    cambios = comparar({k: v.huella for k, v in anteriores.items()},
                       {k: v.huella for k, v in actuales.items()})
    for clave, tipo in cambios:
        version = actuales[clave] if clave in actuales else anteriores[clave]
        sesion.add(Novedad(consulta_id=consulta.id, actuacion_id=version.actuacion_id,
                          observacion_id=version.id, tipo=tipo, fecha_deteccion=deteccion,
                          para_revisar=version.tipo.casefold() in {"auto", "sentencia", "traslado"}))
    if cambios:
        consulta.estado_motor = "con_novedades"


def _registrar(sesion, proceso_id, fuente_id, datos, deteccion, firma):
    filtro = (Consulta.proceso_id == proceso_id, Consulta.fuente_id == fuente_id)
    ultima = sesion.scalar(select(Consulta).where(*filtro).order_by(Consulta.fin.desc()))
    if ultima and datos.fin <= ultima.fin:
        raise ValueError("Las consultas deben ingresarse en orden cronológico estricto")
    previa = sesion.scalar(select(Consulta).where(
        *filtro, Consulta.resultado.in_(EXITOS), Consulta.estado_motor != "sospechoso").order_by(Consulta.fin.desc()))
    estado = estado_inicial(datos)
    consulta = Consulta(proceso_id=proceso_id, fuente_id=fuente_id,
                        **datos.model_dump(exclude={"actuaciones"}), firma=firma, estado_motor=estado)
    sesion.add(consulta)
    sesion.flush()
    if estado == "sin_cambios":
        actuales = _guardar_observaciones(sesion, consulta, datos)
        if previa is not None:
            _guardar_cambios(sesion, consulta, previa, actuales, deteccion)
    sesion.flush()
    return consulta


def procesar_consulta(sesion: Session, proceso_id: int, fuente_id: int,
                      datos: DatosConsulta, fecha_deteccion: datetime) -> ResultadoMotor:
    """Escritura atómica sin commit; el llamador confirma y serializa por proceso."""
    datos = DatosConsulta.model_validate(datos.model_dump())
    if fecha_deteccion.tzinfo is None or fecha_deteccion < datos.fin:
        raise ValueError("La detección requiere zona y no puede preceder a la consulta")
    if sesion.get(Proceso, proceso_id) is None or sesion.get(Fuente, fuente_id) is None:
        raise ValueError("Proceso o fuente inexistente")
    firma = sha256(datos.model_dump_json().encode()).hexdigest()
    existente = sesion.scalar(select(Consulta).where(
        Consulta.proceso_id == proceso_id, Consulta.fuente_id == fuente_id,
        Consulta.clave == datos.clave))
    if existente is not None:
        if existente.firma != firma:
            raise ValueError("Clave de consulta reutilizada con contenido diferente")
        return ResultadoMotor(existente.estado_motor, existente, tuple(existente.novedades))
    with sesion.begin_nested():
        consulta = _registrar(sesion, proceso_id, fuente_id, datos, fecha_deteccion, firma)
    logger.info("Consulta procesada: estado={}", consulta.estado_motor)
    return ResultadoMotor(consulta.estado_motor, consulta, tuple(consulta.novedades))


def procesar_resultado(sesion, proceso_id, fuente_id, resultado, fecha_deteccion):
    """Valida procedencia y adapta el resultado del conector sin confirmar la transacción."""
    from .adaptador import adaptar_resultado

    proceso = sesion.get(Proceso, proceso_id)
    fuente = sesion.get(Fuente, fuente_id)
    if proceso is None or fuente is None:
        raise ValueError("Proceso o fuente inexistente")
    datos = adaptar_resultado(resultado, proceso.radicado, fuente.nombre)
    return procesar_consulta(sesion, proceso_id, fuente_id, datos, fecha_deteccion)
