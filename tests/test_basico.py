from atalaya import main


def test_main_corre(capsys):
    main()
    assert "Atalaya" in capsys.readouterr().out
