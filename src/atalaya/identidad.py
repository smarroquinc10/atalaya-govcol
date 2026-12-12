"""Comprobaciones puras sobre respuestas suministradas; no consulta ni almacena correos."""

import re
from email import policy
from email.parser import BytesParser
from email.utils import parseaddr
from hashlib import sha256

from atalaya.modelo.datos import normalizar_texto


def verificar_abogado(datos: dict, nombre: str, tarjeta: str, correo: str) -> dict:
    registro = datos.get("registration") or {}
    tarjetas = datos.get("cards") or []
    vigente = registro.get("status") == "VIGENTE" and any(
        t.get("kind") == "TPA" and t.get("status") == "VIGENTE"
        and str(t.get("number")) == tarjeta for t in tarjetas
    )
    nombre_coincide = normalizar_texto(nombre) == normalizar_texto(datos.get("full_name") or "")
    publicado = datos.get("email")
    estado_correo = "No disponible en fuente"
    if isinstance(publicado, str) and publicado.strip():
        estado_correo = "Coincide" if publicado.strip().casefold() == correo.strip().casefold() else "No coincide"
    return {"vigente": vigente, "nombre_coincide": nombre_coincide,
            "tarjeta": tarjeta, "correo": estado_correo}


def analizar_correo(contenido: bytes) -> dict:
    """Ignora HTML y adjuntos; no hace peticiones ni escribe el mensaje en disco."""
    if len(contenido) > 10 * 1024 * 1024:
        raise ValueError("El correo supera 10 MB")
    mensaje = BytesParser(policy=policy.default).parsebytes(contenido)
    cuerpo = mensaje.get_body(preferencelist=("plain",))
    texto = str(mensaje.get("Subject", ""))
    if cuerpo is not None:
        texto += "\n" + cuerpo.get_content()
    patron = r"(?<!\d)\d{5}[\s.-]?\d{2}[\s.-]?\d{2}[\s.-]?\d{3}[\s.-]?\d{4}[\s.-]?\d{5}[\s.-]?\d{2}(?!\d)"
    radicados = sorted({re.sub(r"\D", "", m.group()) for m in re.finditer(patron, texto)})
    return {"hash": sha256(contenido).hexdigest(), "remitente": parseaddr(str(mensaje.get("From", "")))[1],
            "radicados": radicados}
