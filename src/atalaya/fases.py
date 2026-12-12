"""Estimación observable, nunca un plazo legal. Artículos: por verificar."""

from datetime import date

from atalaya.modelo.datos import normalizar_texto

PLANTILLAS = {
    "civil": ["demanda", "reparto", "admisión", "notificación", "contestación y excepciones", "audiencia inicial", "audiencia de instrucción y juzgamiento", "sentencia", "recursos", "segunda instancia", "ejecución"],
    "contencioso": ["demanda", "reparto", "admisión", "notificación", "traslado y contestación", "audiencia inicial", "pruebas", "alegatos", "sentencia", "recursos"],
    "laboral": ["demanda", "admisión", "notificación", "contestación", "audiencia de conciliación y decisión de excepciones", "audiencia de trámite y juzgamiento", "recursos"],
    "tutela": ["solicitud", "admisión", "traslado", "fallo", "impugnación", "segunda instancia", "cumplimiento o desacato"],
}
PLANTILLAS["familia"] = list(PLANTILLAS["civil"])
REGLAS = {
    "admisión": ["auto admite", "admision", "admite demanda", "admite tutela"],
    "notificación": ["notificacion"],
    "contestación y excepciones": ["contestacion", "excepciones"],
    "traslado y contestación": ["traslado", "contestacion"],
    "cumplimiento o desacato": ["cumplimiento", "desacato"],
}


def reconocer(tipo: str, texto: str) -> str | None:
    normal = normalizar_texto(texto)
    for fase in reversed(PLANTILLAS.get(tipo, [])):
        if any(p in normal for p in REGLAS.get(fase, [normalizar_texto(fase)])):
            return fase
    return None


def estimar_fase(tipo: str, actuaciones: list[dict], etapa: str | None = None) -> str | None:
    if etapa:
        return reconocer(tipo, etapa)
    ordenadas = sorted(actuaciones, key=lambda a: a.get("fecha") or "", reverse=True)
    for actuacion in ordenadas:
        fase = reconocer(tipo, actuacion.get("tipo") or "")
        if fase:
            return fase
    return None


def linea_temporal(tipo: str, actuaciones: list[dict], hoy: date) -> list[dict]:
    hitos = []
    for a in sorted(actuaciones, key=lambda a: a.get("fecha") or ""):
        fase = reconocer(tipo, a.get("tipo") or "")
        if fase and a.get("fecha") and a["fecha"] <= hoy.isoformat() and (not hitos or hitos[-1]["fase"] != fase):
            hitos.append({"fase": fase, "inicio": a["fecha"], "actuacion": a.get("id")})
    for i, hito in enumerate(hitos):
        fin = date.fromisoformat(hitos[i + 1]["inicio"]) if i + 1 < len(hitos) else hoy
        hito.update(fin=fin.isoformat(), dias=(fin - date.fromisoformat(hito["inicio"])).days)
    return hitos


def estimar_duracion(muestras: list[dict], tipo: str, fase: str) -> dict | None:
    """El llamador entrega solo la cartera autorizada, nunca muestras globales."""
    unicas = {m["proceso"]: m["dias"] for m in muestras
              if m["tipo"] == tipo and m["fase"] == fase and m["dias"] >= 0}
    valores = sorted(unicas.values())
    if len(valores) < 5:
        return None

    def percentil(p):
        indice = (len(valores) - 1) * p
        inferior = int(indice)
        superior = min(inferior + 1, len(valores) - 1)
        return valores[inferior] + (valores[superior] - valores[inferior]) * (indice - inferior)

    return {"n": len(valores), "p25": percentil(.25), "mediana": percentil(.5), "p75": percentil(.75)}
