"""Pruebas del conector de Croma. Todos los datos son ficticios."""

import json
from datetime import UTC, date, datetime

import httpx
import pytest
from loguru import logger
from pydantic import ValidationError
from tenacity import wait_none

from atalaya.conectores.base import (
    Actuacion,
    Conector,
    EstadoConsulta,
    RadicadoInvalido,
    ResultadoConsulta,
    validar_radicado,
)
from atalaya.conectores.croma import (
    ENTORNO_CLAVE,
    ConectorCroma,
    ConsultaPorDocumentoDeshabilitada,
)

URL_RADICADO = "https://api.croma.run/co/rama-judicial/cases-by-radicado/v1"
URL_DOCUMENTO = "https://api.croma.run/co/rama-judicial/cases-by-document/v1"

# Datos ficticios evidentes: municipio, despacho y año que no existen.
RADICADO = "00000000000020990000100"
DOCUMENTO = "9999999999"
CLAVE_DE_PRUEBA = "clave-de-prueba-que-no-existe"
INTENTOS = 3


def caso_de_prueba() -> dict:
    return {
        "registration_number": RADICADO,
        "court": "Juzgado 000 de Prueba de Macondo",
        "court_code": "000000000000",
        "is_private": False,
        "parties_text": "Demandante Inventado de Prueba vs Demandada Inventada de Prueba",
        "parties": [
            {"name": "Demandante Inventado de Prueba", "role": "Demandante"},
            {"name": "Demandada Inventada de Prueba", "role": "Demandado"},
        ],
    }


def respuesta_de_prueba() -> dict:
    caso = caso_de_prueba()
    return {
        "found": True,
        "cases": [caso],
        "primary_case": caso,
        "actions": [
            {
                "id": 1,
                "registration_number": RADICADO,
                "sequence": 1,
                "action_date": "2099-01-15T00:00:00",
                "action_type": "Auto admite demanda",
                "note": "Anotación de prueba",
                "has_documents": False,
                "url": "https://ejemplo.invalid/actuaciones/1",
            },
            {"action_date": "2099-01-20", "action_type": "Fijación de estado", "note": None},
        ],
    }


@pytest.fixture
async def conector():
    async with ConectorCroma(
        clave=CLAVE_DE_PRUEBA, intentos=INTENTOS, espera=wait_none()
    ) as instancia:
        yield instancia


@pytest.fixture
async def conector_con_documento():
    async with ConectorCroma(
        clave=CLAVE_DE_PRUEBA,
        intentos=INTENTOS,
        espera=wait_none(),
        permitir_consulta_por_documento=True,
    ) as instancia:
        yield instancia


@pytest.fixture
def registros():
    """Captura todo lo que el conector escribe con loguru, incluidos los extras."""
    mensajes: list[str] = []
    sumidero = logger.add(
        lambda mensaje: mensajes.append(f"{mensaje}{mensaje.record['extra']}"), level="DEBUG"
    )
    yield mensajes
    logger.remove(sumidero)


def simular(ruta, efecto):
    if isinstance(efecto, httpx.Response):
        ruta.mock(return_value=efecto)
    else:
        ruta.mock(side_effect=efecto)
    return ruta


# ---------------------------------------------------------------- contrato


def test_cumple_el_contrato_de_conector(conector):
    assert isinstance(conector, Conector)
    assert conector.fuente == "croma"


# ---------------------------------------------------------------- radicado: casos exitosos


async def test_con_datos_devuelve_actuaciones_con_procedencia(conector, respx_mock):
    ruta = respx_mock.post(URL_RADICADO).mock(
        return_value=httpx.Response(200, json=respuesta_de_prueba())
    )

    resultado = await conector.consultar_por_radicado(RADICADO)

    assert json.loads(ruta.calls.last.request.content) == {"registration_number": RADICADO}
    assert resultado.estado is EstadoConsulta.CON_DATOS
    assert resultado.exitosa
    assert resultado.radicado == RADICADO
    assert len(resultado.actuaciones) == 2

    primera, segunda = resultado.actuaciones
    assert primera.fuente == "croma"
    assert primera.fecha_actuacion == date(2099, 1, 15)
    assert primera.texto_original == "Auto admite demanda"
    assert primera.url_origen is None
    assert segunda.url_origen is None
    assert resultado.iniciada_en <= primera.consultado_en <= resultado.finalizada_en
    assert len(primera.huella) == 64
    assert primera.huella != segunda.huella


async def test_conserva_partes_publicas_por_defecto(conector, respx_mock):
    respx_mock.post(URL_RADICADO).mock(
        return_value=httpx.Response(200, json=respuesta_de_prueba())
    )

    resultado = await conector.consultar_por_radicado(RADICADO)

    assert resultado.procesos[0].partes
    assert resultado.proceso_principal.partes
    assert resultado.procesos[0].despacho == "Juzgado 000 de Prueba de Macondo"
    assert "Inventad" in resultado.model_dump_json()


async def test_devuelve_partes_solo_si_se_piden(conector, respx_mock):
    respx_mock.post(URL_RADICADO).mock(
        return_value=httpx.Response(200, json=respuesta_de_prueba())
    )

    resultado = await conector.consultar_por_radicado(RADICADO, incluir_partes=True)

    nombres = [parte.nombre for parte in resultado.procesos[0].partes]
    assert nombres == ["Demandante Inventado de Prueba", "Demandada Inventada de Prueba"]
    assert resultado.procesos[0].partes[0].rol == "Demandante"


async def test_radicado_no_encontrado_es_no_cubierta(conector, respx_mock):
    respx_mock.post(URL_RADICADO).mock(
        return_value=httpx.Response(200, json={"found": False, "cases": [], "primary_case": None, "actions": []})
    )

    resultado = await conector.consultar_por_radicado(RADICADO)

    assert resultado.estado is EstadoConsulta.NO_CUBIERTA
    assert not resultado.exitosa
    assert resultado.detalle


async def test_encontrado_sin_contenido_es_sin_datos(conector, respx_mock):
    respx_mock.post(URL_RADICADO).mock(
        return_value=httpx.Response(
            200, json={"found": True, "cases": [], "primary_case": None, "actions": []}
        )
    )

    resultado = await conector.consultar_por_radicado(RADICADO)

    assert resultado.estado is EstadoConsulta.SIN_DATOS
    assert resultado.exitosa
    assert resultado.actuaciones == ()


async def test_acepta_radicado_con_espacios_y_guiones(conector, respx_mock):
    ruta = respx_mock.post(URL_RADICADO).mock(
        return_value=httpx.Response(200, json=respuesta_de_prueba())
    )

    resultado = await conector.consultar_por_radicado("00000-00-00-000-2099-00001-00 ")

    assert json.loads(ruta.calls.last.request.content) == {"registration_number": RADICADO}
    assert resultado.radicado == RADICADO


# ---------------------------------------------------------------- un fallo nunca es "sin datos"

EFECTOS_FALLIDOS = [
    pytest.param(httpx.Response(500), id="error-del-servidor"),
    pytest.param(httpx.Response(400), id="solicitud-rechazada"),
    pytest.param(httpx.Response(204), id="respuesta-sin-contenido"),
    pytest.param(httpx.Response(200, text="esto no es JSON"), id="json-invalido"),
    pytest.param(httpx.Response(200, json={"cases": [], "actions": []}), id="sin-campo-found"),
    pytest.param(
        httpx.Response(200, json={"found": True, "actions": [{"action_date": "2099-01-15"}]}),
        id="actuacion-sin-texto",
    ),
    pytest.param(
        httpx.Response(
            200, json={"found": True, "actions": [{"action_date": "no es fecha", "action_type": "Auto"}]}
        ),
        id="fecha-ilegible",
    ),
    pytest.param(httpx.ConnectTimeout("tiempo agotado"), id="tiempo-agotado"),
    pytest.param(httpx.ConnectError("sin conexión"), id="sin-conexion"),
]


@pytest.mark.parametrize("efecto", EFECTOS_FALLIDOS)
async def test_un_fallo_nunca_se_convierte_en_sin_datos(conector, respx_mock, efecto):
    simular(respx_mock.post(URL_RADICADO), efecto)

    resultado = await conector.consultar_por_radicado(RADICADO)

    assert resultado.estado is EstadoConsulta.FALLO
    assert not resultado.exitosa
    assert resultado.detalle
    assert resultado.actuaciones == ()


@pytest.mark.parametrize(
    "efecto",
    [
        pytest.param(httpx.Response(502, json={"error": "upstream_error"}), id="upstream-error"),
        pytest.param(httpx.ReadTimeout("tiempo agotado"), id="tiempo-agotado"),
    ],
)
async def test_reintenta_errores_transitorios_y_luego_reporta_fallo(conector, respx_mock, efecto):
    ruta = simular(respx_mock.post(URL_RADICADO), efecto)

    resultado = await conector.consultar_por_radicado(RADICADO)

    assert ruta.call_count == INTENTOS
    assert resultado.estado is EstadoConsulta.FALLO


async def test_se_recupera_de_un_error_transitorio(conector, respx_mock):
    ruta = respx_mock.post(URL_RADICADO).mock(
        side_effect=[httpx.Response(503), httpx.Response(200, json=respuesta_de_prueba())]
    )

    resultado = await conector.consultar_por_radicado(RADICADO)

    assert ruta.call_count == 2
    assert resultado.estado is EstadoConsulta.CON_DATOS


@pytest.mark.parametrize("codigo", [401, 403, 429])
async def test_control_de_acceso_es_bloqueada_y_no_reintenta(conector, respx_mock, codigo):
    ruta = respx_mock.post(URL_RADICADO).mock(return_value=httpx.Response(codigo))

    resultado = await conector.consultar_por_radicado(RADICADO)

    assert ruta.call_count == 1
    assert resultado.estado is EstadoConsulta.BLOQUEADA
    assert not resultado.exitosa
    assert str(codigo) in resultado.detalle


# ---------------------------------------------------------------- validación del radicado


@pytest.mark.parametrize(
    "valor",
    [
        pytest.param("", id="vacio"),
        pytest.param("123", id="muy-corto"),
        pytest.param(RADICADO[:-1], id="22-digitos"),
        pytest.param(RADICADO + "0", id="24-digitos"),
        pytest.param(RADICADO[:-1] + "X", id="con-letra"),
        pytest.param(RADICADO[:-1] + "²", id="digito-no-ascii"),
    ],
)
async def test_radicado_invalido_no_sale_a_la_red(conector, respx_mock, valor):
    with pytest.raises(RadicadoInvalido):
        await conector.consultar_por_radicado(valor)
    assert len(respx_mock.calls) == 0


def test_validar_radicado_devuelve_solo_digitos():
    assert validar_radicado(f"  {RADICADO[:5]} {RADICADO[5:]}  ") == RADICADO


# ---------------------------------------------------------------- clave


async def test_sin_clave_es_fallo_y_no_sale_a_la_red(monkeypatch, respx_mock):
    monkeypatch.delenv(ENTORNO_CLAVE, raising=False)

    async with ConectorCroma(espera=wait_none()) as conector:
        resultado = await conector.consultar_por_radicado(RADICADO)

    assert resultado.estado is EstadoConsulta.FALLO
    assert ENTORNO_CLAVE in resultado.detalle
    assert len(respx_mock.calls) == 0


async def test_la_clave_sale_del_entorno_y_nunca_se_imprime(monkeypatch, respx_mock, registros):
    monkeypatch.setenv(ENTORNO_CLAVE, CLAVE_DE_PRUEBA)
    ruta = respx_mock.post(URL_RADICADO).mock(
        side_effect=[
            httpx.Response(200, json=respuesta_de_prueba()),
            httpx.Response(401),
            httpx.Response(200, text="esto no es JSON"),
        ]
    )

    async with ConectorCroma(espera=wait_none()) as conector:
        resultados = [await conector.consultar_por_radicado(RADICADO) for _ in range(3)]
        texto_del_conector = repr(conector) + repr(vars(conector))

    assert ruta.calls.last.request.headers["Authorization"] == f"Bearer {CLAVE_DE_PRUEBA}"
    assert registros
    todo = "".join(registros) + texto_del_conector
    todo += "".join(resultado.model_dump_json() for resultado in resultados)
    assert CLAVE_DE_PRUEBA not in todo


async def test_los_registros_no_traen_nombres_de_partes(conector, respx_mock, registros):
    respx_mock.post(URL_RADICADO).mock(
        return_value=httpx.Response(200, json=respuesta_de_prueba())
    )

    await conector.consultar_por_radicado(RADICADO, incluir_partes=True)

    assert registros
    assert "Inventad" not in "".join(registros)


# ---------------------------------------------------------------- consulta por documento


async def test_por_documento_esta_deshabilitada_por_defecto(conector, respx_mock):
    with pytest.raises(ConsultaPorDocumentoDeshabilitada):
        await conector.consultar_por_documento("CC", DOCUMENTO)
    assert len(respx_mock.calls) == 0


async def test_por_documento_devuelve_radicados_sin_partes(
    conector_con_documento, respx_mock, registros
):
    ruta = respx_mock.post(URL_DOCUMENTO).mock(
        return_value=httpx.Response(200, json={"found": True, "truncated": False, "cases": [caso_de_prueba()]})
    )

    resultado = await conector_con_documento.consultar_por_documento("CC", DOCUMENTO)

    assert json.loads(ruta.calls.last.request.content) == {
        "document_type": "CC",
        "document_number": DOCUMENTO,
    }
    assert resultado.estado is EstadoConsulta.CON_DATOS
    assert [proceso.radicado for proceso in resultado.procesos] == [RADICADO]
    assert resultado.procesos[0].partes is None
    assert resultado.actuaciones == ()
    assert registros
    assert DOCUMENTO not in "".join(registros) + resultado.model_dump_json()


async def test_por_documento_sin_procesos_es_sin_datos(conector_con_documento, respx_mock):
    respx_mock.post(URL_DOCUMENTO).mock(
        return_value=httpx.Response(200, json={"found": False, "cases": []})
    )

    resultado = await conector_con_documento.consultar_por_documento("CC", DOCUMENTO)

    assert resultado.estado is EstadoConsulta.SIN_DATOS


async def test_por_documento_un_fallo_no_es_sin_datos(conector_con_documento, respx_mock):
    respx_mock.post(URL_DOCUMENTO).mock(return_value=httpx.Response(500))

    resultado = await conector_con_documento.consultar_por_documento("CC", DOCUMENTO)

    assert resultado.estado is EstadoConsulta.FALLO
    assert not resultado.exitosa


async def test_por_documento_proceso_sin_radicado_es_fallo(conector_con_documento, respx_mock):
    respx_mock.post(URL_DOCUMENTO).mock(
        return_value=httpx.Response(
            200, json={"found": True, "cases": [{"court": "Juzgado 000 de Prueba de Macondo"}]}
        )
    )

    resultado = await conector_con_documento.consultar_por_documento("CC", DOCUMENTO)

    assert resultado.estado is EstadoConsulta.FALLO


async def test_por_documento_exige_tipo_y_numero(conector_con_documento, respx_mock):
    with pytest.raises(ValueError):
        await conector_con_documento.consultar_por_documento("CC", "   ")
    assert len(respx_mock.calls) == 0


# ---------------------------------------------------------------- huella y modelos


def test_la_huella_ignora_fuente_tildes_mayusculas_y_espacios():
    comunes = {
        "radicado": RADICADO,
        "fecha_actuacion": date(2099, 1, 20),
        "consultado_en": datetime.now(UTC),
    }
    en_croma = Actuacion(**comunes, texto_original="Fijación de estado", fuente="croma")
    en_otra = Actuacion(**comunes, texto_original="  FIJACION   de estado ", fuente="otra_fuente")
    otro_dia = en_croma.model_copy(update={"fecha_actuacion": date(2099, 1, 21)})

    assert en_croma.huella == en_otra.huella
    assert en_croma.huella != otro_dia.huella


def test_el_modelo_rechaza_un_fallo_sin_explicacion():
    ahora = datetime.now(UTC)
    with pytest.raises(ValidationError):
        ResultadoConsulta(
            fuente="croma", estado=EstadoConsulta.FALLO, iniciada_en=ahora, finalizada_en=ahora
        )


def test_el_modelo_rechaza_sin_datos_con_actuaciones():
    ahora = datetime.now(UTC)
    actuacion = Actuacion(
        radicado=RADICADO,
        fecha_actuacion=date(2099, 1, 15),
        texto_original="Auto admite demanda",
        fuente="croma",
        consultado_en=ahora,
    )
    with pytest.raises(ValidationError):
        ResultadoConsulta(
            fuente="croma",
            estado=EstadoConsulta.SIN_DATOS,
            iniciada_en=ahora,
            finalizada_en=ahora,
            actuaciones=(actuacion,),
        )

async def test_reserva_de_origen_no_devuelve_contenido(conector, respx_mock):
    datos = respuesta_de_prueba()
    datos['primary_case']['is_private'] = True
    respx_mock.post(URL_RADICADO).respond(json=datos)
    resultado = await conector.consultar_por_radicado(RADICADO)
    assert resultado.estado == EstadoConsulta.BLOQUEADA
    assert not resultado.actuaciones and not resultado.procesos

async def test_rechaza_respuesta_de_otro_radicado(conector, respx_mock):
    datos = respuesta_de_prueba()
    datos['primary_case']['registration_number'] = '11001310301220259045600'
    respx_mock.post(URL_RADICADO).respond(json=datos)
    resultado = await conector.consultar_por_radicado(RADICADO)
    assert resultado.estado == EstadoConsulta.FALLO
    assert not resultado.actuaciones

async def test_error_no_transitorio_no_repite_cobro(conector, respx_mock):
    ruta = respx_mock.post(URL_RADICADO).respond(500)
    resultado = await conector.consultar_por_radicado(RADICADO)
    assert resultado.estado == EstadoConsulta.FALLO
    assert ruta.call_count == 1
