"""Capacidad de indexación de Atalaya: almacenamiento, peticiones, días de línea base y créditos.

Modelo de cálculo, no medición. Cada supuesto está declarado abajo con su origen:
  [R]  dato del reto o del operador (no verificado por Atalaya)
  [V]  verificado en el reconocimiento o en una fuente pública citada
  [S]  supuesto de este modelo, por validar con datos reales del piloto
Ninguna cifra de salida es una medición; todas se derivan de estos supuestos.

Uso:
  uv run --project C:/Users/FGN/lab-datos python scripts/capacidad_indexacion.py
Escribe docs/capacidad-indexacion.md y repite el contenido en la salida estándar.
Sin dependencias externas (solo biblioteca estándar).
"""

from __future__ import annotations

import math
from pathlib import Path

# ---------------------------------------------------------------------------
# 1. Supuestos
# ---------------------------------------------------------------------------

# Universo
PROCESOS_TOTALES = [4_000_000, 5_000_000]  # [R] orden de magnitud dado por el operador
PROCESOS_SAMAI_RETO = 4_900_000  # [R] «más de 4,9 millones» en SAMAI, según el reto
DESPACHOS = 6_234  # [R] cifra del reto

# Contenido por proceso
ACTUACIONES_POR_PROCESO = {"bajo": 15, "medio": 40, "alto": 100}  # [S]
REGISTROS_FUENTE_POR_PROCESO = 1.3  # [S] un radicado puede tener varios registros (cases[] y primary_case)
# Revisión adversarial: la multiplicidad se aplicaba al almacenamiento pero no a las peticiones.
# Aquí se supone que el 1,3 corresponde a registros de la CPNU (idProceso distintos), cada uno con
# su propio historial paginado. Si resultara ser multiplicidad entre fuentes, este valor baja a 1.
REGISTROS_CPNU_POR_RADICADO = REGISTROS_FUENTE_POR_PROCESO  # [S]
PROPORCION_ACTIVOS = {"bajo": 0.30, "medio": 0.50, "alto": 0.70}  # [S]
ACTUACIONES_NUEVAS_POR_ACTIVO_MES = 1.5  # [S]

# Bytes por fila de datos (sin cabecera de fila); ver modelo en docs/arquitectura.md 2.4
BYTES_FILA = {
    "procesos": 120,  # [S] radicado (23), estado_cobertura, fechas, id
    "registros_fuente": 220,  # [S] sistema, id_en_fuente, despacho, clase
    "actuaciones": 520,  # [S] texto_original ~400 caracteres + huella, fechas, ids
    "observaciones": 180,  # [S] una por fuente y consulta: horas, resultado, huella, créditos
    "consultas": 200,  # [S] registro de la petición: fuente, estado, códigos, duración
}
CABECERA_FILA_POSTGRES = 28  # [S] cabecera de tupla (23 B alineada) + puntero de línea (4 B)
FACTOR_LLENADO = 0.90  # [S] holgura de páginas en tabla e índices

# Índices B-tree por tabla: lista de (nombre, bytes de clave)
INDICES = {
    "procesos": [("pk_id", 8), ("uq_radicado", 24)],
    "registros_fuente": [("pk_id", 8), ("ix_proceso", 8), ("uq_sistema_id_fuente", 40)],
    "actuaciones": [("pk_id", 8), ("ix_registro_fecha", 12), ("uq_registro_huella", 40)],
    "observaciones": [("pk_id", 8), ("ix_registro_hora", 16)],
    "consultas": [("pk_id", 8), ("ix_fuente_estado_hora", 20)],
}
SOBRECARGA_ENTRADA_INDICE = 16  # [S] cabecera de IndexTuple + puntero de línea, alineado

# Calendario y retención
DIAS_HABILES_ANIO = 240  # [S] descontando festivos y vacancia; ajustar al calendario judicial
DIAS_HABILES_SEMANA = 5
RETENCION_OBSERVACIONES_DIAS_HABILES = 240  # [S] un año hábil de historial técnico
RETENCION_CONSULTAS_DIAS_HABILES = 60  # [S]

# Frecuencias de revisión
REVISIONES_ACTIVO_POR_DIA = 1.0  # diaria en días hábiles (pedido del operador)
REVISIONES_INACTIVO_POR_DIA = 1 / DIAS_HABILES_SEMANA  # semanal (pedido del operador)

# Publicaciones Procesales
PUBLICACIONES_DIARIAS_POR_DESPACHO = {"bajo": 1, "medio": 3, "alto": 6}  # [S]
PETICIONES_LISTADO_POR_DESPACHO_DIA = 1  # [S] una página de resultados por despacho y fecha
PUBLICACIONES_POR_PAGINA_LISTADO = 20  # [S] si hay más, se pagina
# Flujo verificado en la ficha: listado -> detalle (detail.jsp, tabla de adjuntos) -> PDF [V].
# La versión anterior omitía el detalle. Un estado puede traer varios adjuntos (la ficha vio 12);
# aquí se descarga solo un documento por publicación (el listado del estado) [S].
PETICIONES_DETALLE_POR_PUBLICACION = 1  # [V] paso de detalle documentado en la ficha
DOCUMENTOS_DESCARGADOS_POR_PUBLICACION = 1  # [S] por medir: adjuntos realmente necesarios

# CPNU: consulta por radicado + actuaciones por idProceso, paginadas [V]
ACTUACIONES_POR_PAGINA_CPNU = 40  # [S] tamaño de página no confirmado en vivo
PAGINAS_ACTUACIONES_EN_CAMBIO = 1  # [S] ante cambio de fechaUltimaActuacion se pide una página
# Revisión adversarial: una fecha sin cambios no acredita ausencia de actuaciones, así que la
# optimización exige reconciliación completa periódica. Frecuencia por definir en el piloto. [S]
RECONCILIACION_CADA_DIAS_HABILES = 20  # [S] una vez al mes hábil

# Ritmos máximos (peticiones por segundo, concurrencia uno). Ninguna fuente publica límites. [S]
RITMOS_RPS = [0.2, 0.5, 1.0, 2.0]
VENTANAS_HORAS = {"madrugada (8 h)": 8, "día completo (24 h)": 24}  # arquitectura 1.2: corrida en la madrugada
# Revisión adversarial: con concurrencia uno, el ritmo efectivo no supera 1 / tiempo de servicio. [S]
TIEMPOS_SERVICIO_S = [0.5, 1.0, 2.0]  # latencia + procesamiento por petición, por medir

# Croma
CREDITOS_POR_CONSULTA_CROMA = 10  # [R] cases-by-radicado, hasta 40 actuaciones
CREDITOS_MES_GRATUITO = 1_500  # [R] plan gratuito
# Revisión adversarial: 22 x 12 = 264 no cuadraba con 240 días hábiles al año. Se deriva del año.
DIAS_HABILES_MES = DIAS_HABILES_ANIO / 12  # [S] = 20

# Radicado (Acuerdo 201 de 1997, Sala Administrativa del CSJ [V: título en actosadministrativos.ramajudicial.gov.co];
# anchos de campo según el reto, por cotejar con el texto del acuerdo)
CAMPOS_RADICADO = [("departamento", 2), ("municipio", 3), ("entidad", 2), ("especialidad", 2),
                   ("despacho", 3), ("año", 4), ("consecutivo", 5), ("recurso", 2)]

ESCENARIOS = ["bajo", "medio", "alto"]
RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "docs" / "capacidad-indexacion.md"


# ---------------------------------------------------------------------------
# 2. Utilidades de formato (convención colombiana: punto de miles, coma decimal)
# ---------------------------------------------------------------------------

def n(x: float, dec: int = 0) -> str:
    s = f"{x:,.{dec}f}"
    return s.replace(",", "§").replace(".", ",").replace("§", ".")


def gb(bytes_: float) -> str:
    return n(bytes_ / 1e9, 1) + " GB"


def tabla(encabezado: list[str], filas: list[list[str]]) -> str:
    lineas = ["| " + " | ".join(encabezado) + " |", "|" + "---|" * len(encabezado)]
    lineas += ["| " + " | ".join(f) + " |" for f in filas]
    return "\n".join(lineas)


# ---------------------------------------------------------------------------
# 3. Cálculos
# ---------------------------------------------------------------------------

def bytes_tabla(nombre: str, filas: float) -> tuple[float, float]:
    """Devuelve (bytes de datos, bytes de índices) para una tabla."""
    datos = filas * (BYTES_FILA[nombre] + CABECERA_FILA_POSTGRES) / FACTOR_LLENADO
    indices = sum(filas * (clave + SOBRECARGA_ENTRADA_INDICE) / FACTOR_LLENADO
                  for _, clave in INDICES[nombre])
    return datos, indices


def revisiones_diarias(procesos: float, esc: str) -> float:
    act = procesos * PROPORCION_ACTIVOS[esc]
    return act * REVISIONES_ACTIVO_POR_DIA + (procesos - act) * REVISIONES_INACTIVO_POR_DIA


def tasa_diaria_activo() -> float:
    """Actuaciones nuevas por proceso activo y día hábil (tasa media, no probabilidad)."""
    return ACTUACIONES_NUEVAS_POR_ACTIVO_MES / DIAS_HABILES_MES


def prob_cambio_diario_activo() -> float:
    """Probabilidad de al menos una actuación nueva en el día, bajo supuesto de Poisson [S]."""
    return 1 - math.exp(-tasa_diaria_activo())


def filas_por_tabla(procesos: float, esc: str) -> dict[str, float]:
    registros = procesos * REGISTROS_FUENTE_POR_PROCESO
    rev = revisiones_diarias(procesos, esc) * REGISTROS_FUENTE_POR_PROCESO
    return {
        "procesos": procesos,
        "registros_fuente": registros,
        "actuaciones": procesos * ACTUACIONES_POR_PROCESO[esc],
        "observaciones": rev * RETENCION_OBSERVACIONES_DIAS_HABILES,
        "consultas": rev * RETENCION_CONSULTAS_DIAS_HABILES,
    }


def crecimiento_actuaciones_anual(procesos: float, esc: str) -> float:
    return procesos * PROPORCION_ACTIVOS[esc] * ACTUACIONES_NUEVAS_POR_ACTIVO_MES * 12


def paginas_historial(esc: str) -> int:
    return math.ceil(ACTUACIONES_POR_PROCESO[esc] / ACTUACIONES_POR_PAGINA_CPNU)


def peticiones_cpnu_linea_base(procesos: float, esc: str) -> float:
    # Una consulta por radicado + el historial completo de cada registro CPNU del radicado.
    return procesos * (1 + REGISTROS_CPNU_POR_RADICADO * paginas_historial(esc))


def peticiones_cpnu_mantenimiento_partes(procesos: float, esc: str) -> dict[str, float]:
    """Desglose diario: resumen, actuaciones ante cambio y reconciliación completa periódica.

    No incluye reintentos, señales que adelantan revisiones ni reactivaciones: todo eso suma.
    """
    rev = revisiones_diarias(procesos, esc)
    act = procesos * PROPORCION_ACTIVOS[esc]
    cambios = act * prob_cambio_diario_activo() * REGISTROS_CPNU_POR_RADICADO
    reconc = (procesos * REGISTROS_CPNU_POR_RADICADO * paginas_historial(esc)
              / RECONCILIACION_CADA_DIAS_HABILES)
    return {"resumen": rev, "cambios": cambios * PAGINAS_ACTUACIONES_EN_CAMBIO, "reconciliacion": reconc}


def peticiones_cpnu_mantenimiento(procesos: float, esc: str) -> float:
    return sum(peticiones_cpnu_mantenimiento_partes(procesos, esc).values())


def peticiones_pp_diarias(esc: str) -> float:
    pubs = PUBLICACIONES_DIARIAS_POR_DESPACHO[esc]
    listados = PETICIONES_LISTADO_POR_DESPACHO_DIA * max(1, math.ceil(pubs / PUBLICACIONES_POR_PAGINA_LISTADO))
    por_pub = PETICIONES_DETALLE_POR_PUBLICACION + DOCUMENTOS_DESCARGADOS_POR_PUBLICACION
    return DESPACHOS * (listados + pubs * por_pub)  # listados + detalle + documento por publicación


def ritmo_efectivo(rps: float, servicio_s: float) -> float:
    """Con concurrencia uno, una petición no empieza hasta que termina la anterior."""
    return min(rps, 1 / servicio_s)


def dias(peticiones: float, rps: float, horas: float) -> float:
    return peticiones / (rps * horas * 3600)


# ---------------------------------------------------------------------------
# 4. Informe
# ---------------------------------------------------------------------------

def informe() -> str:
    out: list[str] = []
    w = out.append
    w("# Capacidad de indexación: cálculo con supuestos declarados")
    w("")
    w("Generado por `scripts/capacidad_indexacion.py`. No es una medición: todo número sale de los "
      "supuestos de la tabla siguiente. Marcas: **[R]** dato del reto u operador, no verificado; "
      "**[V]** verificado; **[S]** supuesto de este modelo, por validar en el piloto. "
      "Unidades: GB decimales (10^9 bytes). Formato numérico colombiano.")
    w("")
    w("## 1. Supuestos")
    w("")
    sup = [
        ["Procesos totales", " a ".join(n(p) for p in PROCESOS_TOTALES), "[R]"],
        ["Procesos en SAMAI según el reto", n(PROCESOS_SAMAI_RETO), "[R]"],
        ["Despachos", n(DESPACHOS), "[R]"],
        ["Actuaciones por proceso (bajo / medio / alto)", " / ".join(n(ACTUACIONES_POR_PROCESO[e]) for e in ESCENARIOS), "[S]"],
        ["Registros de fuente por proceso", n(REGISTROS_FUENTE_POR_PROCESO, 1), "[S]"],
        ["Registros CPNU por radicado (historial paginado propio)", n(REGISTROS_CPNU_POR_RADICADO, 1),
         "[S] se supone igual al anterior"],
        ["Proporción de activos (bajo / medio / alto)", " / ".join(n(PROPORCION_ACTIVOS[e] * 100) + " %" for e in ESCENARIOS), "[S]"],
        ["Actuaciones nuevas por proceso activo al mes", n(ACTUACIONES_NUEVAS_POR_ACTIVO_MES, 1), "[S]"],
        ["Revisión de activos / inactivos", "diaria / semanal (días hábiles)", "operador"],
        ["Bytes por fila: procesos, registros, actuaciones, observaciones, consultas",
         ", ".join(n(BYTES_FILA[t]) for t in BYTES_FILA), "[S]"],
        ["Cabecera por fila en Postgres", f"{CABECERA_FILA_POSTGRES} B", "[S]"],
        ["Sobrecarga por entrada de índice B-tree", f"{SOBRECARGA_ENTRADA_INDICE} B", "[S]"],
        ["Factor de llenado de páginas", n(FACTOR_LLENADO * 100) + " %", "[S]"],
        ["Días hábiles al año / al mes", f"{DIAS_HABILES_ANIO} / {n(DIAS_HABILES_MES)}", "[S] el mes se deriva del año"],
        ["Reconciliación completa del historial CPNU", f"cada {RECONCILIACION_CADA_DIAS_HABILES} días hábiles", "[S]"],
        ["Retención de observaciones / consultas (días hábiles)",
         f"{RETENCION_OBSERVACIONES_DIAS_HABILES} / {RETENCION_CONSULTAS_DIAS_HABILES}", "[S]"],
        ["Publicaciones diarias por despacho (bajo / medio / alto)",
         " / ".join(n(PUBLICACIONES_DIARIAS_POR_DESPACHO[e]) for e in ESCENARIOS), "[S]"],
        ["Peticiones de listado por despacho y día en Publicaciones Procesales",
         f"{PETICIONES_LISTADO_POR_DESPACHO_DIA}", "[S]"],
        ["Peticiones por publicación: detalle + documentos descargados",
         f"{PETICIONES_DETALLE_POR_PUBLICACION} + {DOCUMENTOS_DESCARGADOS_POR_PUBLICACION}",
         "detalle [V]; documentos [S] (un estado puede traer 12 adjuntos)"],
        ["Actuaciones por página en la CPNU", n(ACTUACIONES_POR_PAGINA_CPNU), "[S] paginación [V], tamaño no confirmado"],
        ["Ritmos evaluados (peticiones/s, concurrencia 1)", ", ".join(n(r, 1) for r in RITMOS_RPS), "[S] ninguna fuente publica límite"],
        ["Ventanas de operación", ", ".join(VENTANAS_HORAS), "[S]"],
        ["Tiempos de servicio por petición evaluados (s)", ", ".join(n(t, 1) for t in TIEMPOS_SERVICIO_S), "[S] por medir"],
        ["Créditos Croma por consulta por radicado", n(CREDITOS_POR_CONSULTA_CROMA), "[R]"],
        ["Créditos Croma al mes (plan gratuito)", n(CREDITOS_MES_GRATUITO), "[R]"],
    ]
    w(tabla(["Supuesto", "Valor", "Origen"], sup))
    w("")
    w("Radicado único de 23 dígitos: definido por el Acuerdo 201 de 1997 de la Sala Administrativa del "
      "Consejo Superior de la Judicatura (título verificado en el repositorio oficial de actos "
      "administrativos de la Rama Judicial). Estructura usada aquí, tomada del reto y pendiente de cotejo "
      "con el texto del acuerdo: "
      + ", ".join(f"{c} {d}" for c, d in CAMPOS_RADICADO)
      + f" = {sum(d for _, d in CAMPOS_RADICADO)} dígitos.")
    w("")

    # --- Almacenamiento
    w("## 2. Filas y almacenamiento por tabla")
    w("")
    w("Observaciones y consultas se cuentan en estado estable, con la retención declarada. "
      "No incluye TOAST, WAL, réplicas, respaldos ni PDF (que no se guardan: solo enlace). Tampoco el "
      "índice GIN y la columna `tsv` de actuaciones, los crudos, la cola, la auditoría ni las tablas de "
      "identidad del esquema de la arquitectura: es un piso, no el tamaño a aprovisionar.")
    w("")
    for procesos in PROCESOS_TOTALES:
        for esc in ESCENARIOS:
            filas = filas_por_tabla(procesos, esc)
            reng = []
            tot_d = tot_i = 0.0
            for t, f in filas.items():
                d, i = bytes_tabla(t, f)
                tot_d += d
                tot_i += i
                reng.append([f"`{t}`", n(f), gb(d), gb(i), gb(d + i)])
            reng.append(["**Total**", "", f"**{gb(tot_d)}**", f"**{gb(tot_i)}**", f"**{gb(tot_d + tot_i)}**"])
            w(f"**{n(procesos)} procesos, escenario {esc}**")
            w("")
            w(tabla(["Tabla", "Filas", "Datos", "Índices", "Total"], reng))
            crec = crecimiento_actuaciones_anual(procesos, esc)
            d, i = bytes_tabla("actuaciones", crec)
            w("")
            w(f"Crecimiento anual de `actuaciones`: {n(crec)} filas, {gb(d + i)}.")
            w("")

    # --- Peticiones diarias
    w("## 3. Peticiones diarias por fuente y estrategia")
    w("")
    w(f"Tasa diaria de actuaciones de un proceso activo: {n(ACTUACIONES_NUEVAS_POR_ACTIVO_MES, 1)} / "
      f"{n(DIAS_HABILES_MES)} = {n(tasa_diaria_activo(), 3)}. Probabilidad de al menos un cambio en el día, "
      f"bajo supuesto de Poisson: 1 - e^(-{n(tasa_diaria_activo(), 3)}) = "
      f"{n(prob_cambio_diario_activo() * 100, 2)} %. Ante cambio de "
      "`fechaUltimaActuacion` se pide una página de actuaciones por registro CPNU (optimización por "
      "validar, arquitectura 4.6). Como una fecha sin cambios no acredita ausencia de actuaciones, se suma "
      f"una reconciliación completa del historial cada {RECONCILIACION_CADA_DIAS_HABILES} días hábiles. "
      "No se cuentan reintentos, revisiones adelantadas por señales ni reactivaciones de inactivos: "
      "las cifras son un piso.")
    w("")
    w("**Estrategia A. A demanda: solo radicados registrados por usuarios (CPNU)**")
    w("")
    reng = []
    for registrados in [5_000, 50_000, 500_000, *PROCESOS_TOTALES]:
        fila = [n(registrados)]
        for esc in ESCENARIOS:
            fila.append(n(peticiones_cpnu_mantenimiento(registrados, esc)))
        reng.append(fila)
    w(tabla(["Radicados registrados", "Peticiones/día (bajo)", "Peticiones/día (medio)", "Peticiones/día (alto)"], reng))
    w("")
    w("**Estrategia B. Barrido diario por despacho en Publicaciones Procesales**")
    w("")
    reng = [[esc, n(PUBLICACIONES_DIARIAS_POR_DESPACHO[esc]), n(peticiones_pp_diarias(esc))] for esc in ESCENARIOS]
    w(tabla(["Escenario", "Publicaciones por despacho al día", "Peticiones/día (listado + detalle + documento)"], reng))
    w("")
    w("Si se descargaran todos los adjuntos de cada estado (la ficha vio uno con 12), la cifra se "
      "multiplica; el número de documentos necesarios por publicación se mide en el piloto.")
    w("")
    w("Este barrido no da el radicado: produce candidatos de cotejo por despacho y fecha que deben "
      "confirmarse (matriz de fuentes, paso 4).")
    w("")
    w("**Estrategia C. Barrido total por radicado (CPNU) y mantenimiento posterior**")
    w("")
    reng = []
    for procesos in PROCESOS_TOTALES:
        for esc in ESCENARIOS:
            reng.append([n(procesos), esc, n(peticiones_cpnu_linea_base(procesos, esc)),
                         n(peticiones_cpnu_mantenimiento(procesos, esc))])
    w(tabla(["Procesos", "Escenario", "Peticiones línea base (única vez)", "Peticiones/día después"], reng))
    w("")
    w("Desglose del mantenimiento diario (vale igual para la estrategia A, a su escala):")
    w("")
    reng = []
    for procesos in PROCESOS_TOTALES:
        for esc in ESCENARIOS:
            p = peticiones_cpnu_mantenimiento_partes(procesos, esc)
            reng.append([n(procesos), esc, n(p["resumen"]), n(p["cambios"]), n(p["reconciliacion"]),
                         n(sum(p.values()))])
    w(tabla(["Procesos", "Escenario", "Resumen por radicado", "Actuaciones ante cambio",
             "Reconciliación periódica", "Total"], reng))
    w("")
    w(f"SAMAI (solo búsqueda, una petición por radicado): línea base de {n(PROCESOS_SAMAI_RETO)} peticiones; "
      "no da actuaciones, así que no sirve para mantenimiento de novedades.")
    w("")
    esp = 10 ** 5  # consecutivos posibles por despacho y año
    w("Advertencia: el barrido total exige conocer los radicados de antemano. Adivinarlos no es una "
      f"opción: solo el consecutivo admite {n(esp)} valores por despacho y año, es decir "
      f"{n(esp * DESPACHOS)} candidatos por año para {n(DESPACHOS)} despachos, sin contar el campo de "
      "recurso. Enumerar ese espacio contra un portal público sería un uso no pactado del sistema y "
      "contrario a las restricciones del proyecto. La lista de radicados debe venir de la Rama Judicial "
      "por convenio o de los usuarios.")
    w("")

    # --- Días de línea base y capacidad diaria
    w("## 4. Días para una línea base completa a cada ritmo")
    w("")
    w("Días de operación (no calendario) a concurrencia uno, por fuente.")
    w("")
    for nombre_v, horas in VENTANAS_HORAS.items():
        w(f"**Ventana: {nombre_v}**")
        w("")
        enc = ["Carga", "Peticiones"] + [f"{n(r, 1)} pet/s" for r in RITMOS_RPS]
        reng = []
        for procesos in PROCESOS_TOTALES:
            for esc in ESCENARIOS:
                p = peticiones_cpnu_linea_base(procesos, esc)
                reng.append([f"CPNU {n(procesos)} ({esc})", n(p)] + [n(dias(p, r, horas), 1) for r in RITMOS_RPS])
        reng.append(["SAMAI búsqueda", n(PROCESOS_SAMAI_RETO)]
                    + [n(dias(PROCESOS_SAMAI_RETO, r, horas), 1) for r in RITMOS_RPS])
        w(tabla(enc, reng))
        w("")
        cap = [[n(r, 1), n(r * horas * 3600)]
               + [n(ritmo_efectivo(r, t) * horas * 3600) for t in TIEMPOS_SERVICIO_S] for r in RITMOS_RPS]
        w("Capacidad diaria por fuente en esta ventana. El techo nominal es ritmo × ventana; con "
          "concurrencia uno, el efectivo no pasa de 1 / tiempo de servicio, sin contar pausas, "
          "indisponibilidad ni reintentos:")
        w("")
        w(tabla(["Ritmo (pet/s)", "Peticiones/día (techo nominal)"]
                + [f"Efectivo con {n(t, 1)} s por petición" for t in TIEMPOS_SERVICIO_S], cap))
        w("")

    w("**¿Cabe el mantenimiento diario en la ventana de madrugada?**")
    w("")
    horas = VENTANAS_HORAS["madrugada (8 h)"]
    reng = []
    for procesos in PROCESOS_TOTALES:
        for esc in ESCENARIOS:
            p = peticiones_cpnu_mantenimiento(procesos, esc)
            rps_nec = p / (horas * 3600)
            reng.append([n(procesos), esc, n(p), n(rps_nec, 1)])
    for esc in ESCENARIOS:
        p = peticiones_pp_diarias(esc)
        reng.append(["Publicaciones Procesales", esc, n(p), n(p / (horas * 3600), 2)])
    w(tabla(["Procesos / fuente", "Escenario", "Peticiones/día", "Ritmo necesario en 8 h (pet/s)"], reng))
    w("")

    # --- Croma
    w("## 5. Costo en créditos si se usara Croma")
    w("")
    w("Peor caso: cada consulta por radicado cuesta lo mismo, también en lote (tarifa de `batch` sin "
      "confirmar, arquitectura 1.3).")
    w("")
    reng = []
    for procesos in PROCESOS_TOTALES:
        base = procesos * CREDITOS_POR_CONSULTA_CROMA
        for esc in ESCENARIOS:
            mes = revisiones_diarias(procesos, esc) * DIAS_HABILES_MES * CREDITOS_POR_CONSULTA_CROMA
            reng.append([n(procesos), esc, n(base), n(base / CREDITOS_MES_GRATUITO),
                         n(mes), n(mes / CREDITOS_MES_GRATUITO)])
    w(tabla(["Procesos", "Escenario", "Créditos línea base", "Meses de cupo gratuito",
             "Créditos al mes (mantenimiento)", "Veces el cupo gratuito mensual"], reng))
    w("")
    cupo_proc = CREDITOS_MES_GRATUITO / CREDITOS_POR_CONSULTA_CROMA
    w(f"Con el cupo gratuito caben {n(cupo_proc)} consultas al mes: {n(cupo_proc / DIAS_HABILES_MES, 1)} "
      "procesos revisados cada día hábil, sin carga inicial ni reserva.")
    w("")

    # --- Lectura
    w("## 6. Lectura")
    w("")
    w("- El almacenamiento no es el cuello de botella: con estos supuestos la base cabe en un servidor "
      "Postgres corriente. Lo que domina son `actuaciones` y el historial de `observaciones`; la retención "
      "de este último es la palanca principal.")
    todos = [dias(peticiones_cpnu_linea_base(p, e), r, h)
             for p in PROCESOS_TOTALES for e in ESCENARIOS for r in RITMOS_RPS for h in VENTANAS_HORAS.values()]
    rps_min = min(peticiones_cpnu_mantenimiento(p, e) for p in PROCESOS_TOTALES for e in ESCENARIOS) / (8 * 3600)
    w("- El cuello de botella es el ritmo de consulta a fuentes que no publican límites. La línea base "
      f"de la CPNU toma entre {n(min(todos), 1)} y {n(max(todos), 1)} días de operación según escenario, "
      f"ritmo y ventana. Mantener millones de procesos al día exige al menos {n(rps_min, 1)} pet/s "
      f"sostenidas en la madrugada, frente a los {n(max(RITMOS_RPS), 1)} pet/s del ritmo más alto evaluado: "
      "solo un convenio con la Rama Judicial (o una entrega masiva de datos) lo haría viable.")
    pp_alto = peticiones_pp_diarias("alto") / (8 * 3600)
    w(f"- El barrido nacional de Publicaciones Procesales, contando el paso de detalle, necesita hasta "
      f"{n(pp_alto, 2)} pet/s en la madrugada en el escenario alto"
      + (", por encima del techo de 2 pet/s: no cabe sin ampliar la ventana o el ritmo pactado."
         if pp_alto > 2 else "."))
    w("- Todas las cifras de peticiones son pisos: faltan reintentos, señales, reactivaciones y el "
      "tiempo de servicio real de cada fuente.")
    w("- Croma no escala a este volumen con el plan gratuito; el número de veces el cupo indica el "
      "tamaño del contrato que haría falta.")
    w("- La estrategia razonable sin convenio es A (a demanda) con B como señal por despacho. La C "
      "solo es viable con una lista oficial de radicados y un ritmo pactado por escrito.")
    w("")
    return "\n".join(out)


def main() -> None:
    texto = informe()
    SALIDA.write_text(texto + "\n", encoding="utf-8")
    print(texto)


if __name__ == "__main__":
    main()
