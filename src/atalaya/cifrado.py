"""Cifrado autenticado para almacenamiento privado; clave exclusivamente del entorno."""
import base64
import os

from cryptography.hazmat.primitives.ciphers.aead import AESGCM


def _clave():
    clave = base64.b64decode(os.environ["ATALAYA_CLAVE_CIFRADO"], validate=True)
    if len(clave) != 32:
        raise ValueError("La clave de cifrado debe tener 32 bytes")
    return AESGCM(clave)


def cifrar(texto: str, contexto: str) -> bytes:
    nonce = os.urandom(12)
    return b"v1:" + nonce + _clave().encrypt(nonce, texto.encode("utf-8"), contexto.encode("utf-8"))


def descifrar(bloque: bytes, contexto: str) -> str:
    if not bloque.startswith(b"v1:") or len(bloque) < 31:
        raise ValueError("Formato de cifrado incompatible")
    return _clave().decrypt(bloque[3:15], bloque[15:], contexto.encode("utf-8")).decode("utf-8")
