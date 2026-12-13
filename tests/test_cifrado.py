import base64

import pytest
from cryptography.exceptions import InvalidTag


def test_cifrado_autenticado_separa_propietarios_y_no_guarda_texto(monkeypatch):
    from atalaya.cifrado import cifrar, descifrar
    monkeypatch.setenv("ATALAYA_CLAVE_CIFRADO", base64.b64encode(bytes(range(32))).decode())
    texto = "Nota ficticia · contacto@example.com"
    bloque = cifrar(texto, "usuario-ficticio:nota:1")
    assert texto.encode() not in bloque
    assert descifrar(bloque, "usuario-ficticio:nota:1") == texto
    with pytest.raises(InvalidTag):
        descifrar(bloque, "otro-usuario:nota:1")
    with pytest.raises(InvalidTag):
        descifrar(bloque[:-1] + bytes([bloque[-1] ^ 1]), "usuario-ficticio:nota:1")
