from atalaya import main


def test_main_corre(capsys):
    main()
    assert "Atalaya" in capsys.readouterr().out


def test_url_oficial_conserva_fuentes_y_rechaza_dominios_ajenos():
    from atalaya.conectores.base import url_oficial

    oficial = 'https://samai.consejodeestado.gov.co/expediente'
    assert url_oficial(oficial) == oficial
    assert url_oficial('https://ramajudicial.gov.co.ejemplo.invalid/expediente') is None
    assert url_oficial('http://samai.consejodeestado.gov.co/expediente') is None
