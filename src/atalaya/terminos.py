"""Cálculo según datos registrados. Reglas versionadas; no determina la norma aplicable."""

from datetime import date, timedelta

VERSION_REGLAS = 'CO-L51-1983-v1/vacancia-20dic-10ene-v1/PCSJA26-12615-v1'


def pascua(anio: int) -> date:
    """Computus gregoriano Meeus/Jones/Butcher."""
    if not 1583 <= anio <= 9998:
        raise ValueError('Año fuera del calendario gregoriano admitido')
    a, b, c = anio % 19, anio // 100, anio % 100
    d, e, f = b // 4, b % 4, (b + 8) // 25
    g = (b - f + 1) // 3
    h = (19 * a + b - d - g + 15) % 30
    i, k = c // 4, c % 4
    l = (32 + 2 * e + 2 * i - h - k) % 7
    m = (a + 11 * h + 22 * l) // 451
    n = h + l - 7 * m + 114
    return date(anio, n // 31, n % 31 + 1)


def _lunes(dia: date) -> date:
    return dia + timedelta(days=(-dia.weekday()) % 7)


def festivos(anio: int) -> dict[str, str]:
    p = pascua(anio)
    r = {}
    for mes, dia, nombre in [(1, 1, 'Año Nuevo'), (5, 1, 'Día del Trabajo'),
                             (7, 20, 'Independencia'), (8, 7, 'Batalla de Boyacá'),
                             (12, 8, 'Inmaculada Concepción'), (12, 25, 'Navidad')]:
        r[date(anio, mes, dia).isoformat()] = nombre
    for mes, dia, nombre in [(1, 6, 'Reyes Magos'), (3, 19, 'San José'),
                             (6, 29, 'San Pedro y San Pablo'), (8, 15, 'Asunción'),
                             (10, 12, '12 de octubre'), (11, 1, 'Todos los Santos'),
                             (11, 11, 'Independencia de Cartagena')]:
        r[_lunes(date(anio, mes, dia)).isoformat()] = nombre + ' (Ley 51 de 1983)'
    for dias, nombre in [(-3, 'Jueves Santo'), (-2, 'Viernes Santo')]:
        r[(p + timedelta(days=dias)).isoformat()] = nombre
    for dias, nombre in [(39, 'Ascensión'), (60, 'Corpus Christi'), (68, 'Sagrado Corazón')]:
        clave = _lunes(p + timedelta(days=dias)).isoformat()
        valor = nombre + ' (Ley 51 de 1983)'
        r[clave] = f'{r[clave]}; {valor}' if clave in r else valor
    return r


def _validar(tipo, suspensiones):
    if tipo not in ('habiles', 'calendario'):
        raise ValueError('Seleccione días hábiles o calendario')
    for s in suspensiones:
        desde, hasta = date.fromisoformat(s['desde']), date.fromisoformat(s['hasta'])
        if hasta < desde or not s['nota'].strip():
            raise ValueError('Revise el rango y la nota de la suspensión')


def exclusion(dia: date, *, tipo='habiles', vacancia=True, suspensiones=(),
              acuerdo2026=True) -> str:
    propias = [s['nota'] for s in suspensiones if s['desde'] <= dia.isoformat() <= s['hasta']]
    if propias:
        return 'Suspensión registrada: ' + '; '.join(propias)
    if tipo == 'calendario':
        return ''
    if acuerdo2026 and date(2026, 11, 13) <= dia <= date(2026, 11, 17):
        return 'Suspensión registrada: PCSJA26-12615 (13–17 nov. 2026)'
    md = (dia.month, dia.day)
    if vacancia and (md >= (12, 20) or md <= (1, 10)):
        return 'Vacancia judicial: 20 de diciembre a 10 de enero (regla v1)'
    motivos = [festivos(dia.year).get(dia.isoformat(), ''),
               'Fin de semana' if dia.weekday() >= 5 else '']
    return '; '.join(filter(None, motivos))


def calcular(notificacion: str, dias: int, *, tipo='habiles', vacancia=True,
             suspensiones=(), acuerdo2026=True) -> dict:
    fecha = date.fromisoformat(notificacion)
    if type(vacancia) is not bool or type(acuerdo2026) is not bool:
        raise ValueError('Las opciones de vacancia y acuerdo deben ser sí o no')
    _validar(tipo, suspensiones)
    if type(dias) is not int or not 1 <= dias <= 3660:
        raise ValueError('El término debe tener entre 1 y 3660 días')
    detalle, acumulado = [], 0
    while acumulado < dias:
        if len(detalle) >= 20000:
            raise ValueError('Las suspensiones exceden el límite de cálculo')
        fecha += timedelta(days=1)
        motivo = exclusion(fecha, tipo=tipo, vacancia=vacancia,
                           suspensiones=suspensiones, acuerdo2026=acuerdo2026)
        cuenta = not motivo
        acumulado += int(cuenta)
        detalle.append({'fecha': fecha.isoformat(), 'cuenta': cuenta,
                        'motivo': motivo or f'Día {acumulado} de {dias}', 'acumulado': acumulado})
    return {'vencimiento': fecha.isoformat(), 'detalle': detalle, 'version': VERSION_REGLAS}


def estado(fin: str, hoy: str, confirmado=True, **reglas) -> str:
    if not confirmado:
        return 'gris'
    fecha, limite = date.fromisoformat(hoy), date.fromisoformat(fin)
    if limite < fecha:
        return 'vencido'
    reglas['tipo'] = 'habiles'
    n = 0
    while fecha < limite:
        fecha += timedelta(days=1)
        n += int(not exclusion(fecha, **reglas))
    return 'rojo' if n <= 1 else 'amarillo' if n <= 5 else 'verde'
