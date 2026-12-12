"""Calendario puro: no consulta fuentes ni consume cupos por sí mismo."""

from datetime import datetime, time, timedelta
from random import Random
from zoneinfo import ZoneInfo

BOGOTA = ZoneInfo('America/Bogota')


def calendario_reintentos(fallo: datetime, *, semilla: int, presupuesto: int = 5,
                         max_intentos: int = 5, inicio: time = time(6),
                         cierre: time = time(12), base_minutos: int = 20,
                         tope_minutos: int = 140, fluctuacion: float = 0.1) -> list[datetime]:
    """Hasta cinco reintentos, adicionales a las 06:00, sin cruzar la mañana.

    La semilla debe persistirse por fuente y corrida. El presupuesto representa
    solicitudes restantes DESPUÉS de reservar los cupos de la consulta ordinaria.
    Intervalos: min(20 * 1.5**n, 140) minutos, más fluctuación de ±10 %.
    Una llamada repetida con los mismos argumentos produce el mismo calendario.
    """
    if fallo.tzinfo is None or fallo.utcoffset() is None:
        raise ValueError('La fecha del fallo requiere zona horaria')
    if not (0 <= presupuesto and 0 <= max_intentos <= 5 and 0 <= fluctuacion < 1):
        raise ValueError('Presupuesto, intentos o fluctuación inválidos')
    if inicio >= cierre or not 0 < base_minutos <= tope_minutos:
        raise ValueError('Ventana o intervalos inválidos')
    local = fallo.astimezone(BOGOTA)
    actual = max(local, datetime.combine(local.date(), inicio, BOGOTA))
    limite = datetime.combine(local.date(), cierre, BOGOTA)
    azar, fechas = Random(semilla), []
    for intento in range(min(presupuesto, max_intentos)):
        minutos = min(base_minutos * 1.5 ** intento, tope_minutos)
        segundos = min(tope_minutos * 60,
                       round(minutos * 60 * azar.uniform(1-fluctuacion, 1+fluctuacion)))
        actual += timedelta(seconds=segundos)
        if actual >= limite:
            break
        fechas.append(actual)
    return fechas
