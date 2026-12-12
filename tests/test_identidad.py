from atalaya.identidad import analizar_correo, verificar_abogado


def sirna(estado="VIGENTE", correo=None):
    return {"full_name": "Abogada Ficticia Ejemplo", "registration": {"status": estado},
            "cards": [{"kind": "TPA", "status": estado, "number": "FICTICIA-1"}],
            "email": correo}


def test_verificacion_no_inventa_correo_ni_vigencia():
    r = verificar_abogado(sirna(), "Abogada Ficticia Ejemplo", "FICTICIA-1", "abogada@example.com")
    assert r["vigente"] is True
    assert r["correo"] == "No disponible en fuente"
    assert verificar_abogado(sirna("SANCIONADO"), "Abogada Ficticia Ejemplo", "FICTICIA-1", "abogada@example.com")["vigente"] is False
    assert verificar_abogado({}, "Abogada Ficticia Ejemplo", "FICTICIA-1", "abogada@example.com")["vigente"] is False
    assert verificar_abogado(sirna(correo="otra@example.com"), "Abogada Ficticia Ejemplo", "FICTICIA-1", "abogada@example.com")["correo"] == "No coincide"


def test_eml_solo_texto_y_hash_sin_guardar_contenido():
    mensaje = b'From: abogada@example.com\r\nSubject: 11001-31-03-012-2025-90456-00\r\nContent-Type: text/html\r\n\r\n<img src="https://example.com/pixel">'
    r = analizar_correo(mensaje)
    assert r["radicados"] == ["11001310301220259045600"]
    assert r["remitente"] == "abogada@example.com"
    assert "pixel" not in str(r)
    assert len(r["hash"]) == 64
    assert analizar_correo(b'From: abogada@example.com\r\n\r\nSin numero')["radicados"] == []
