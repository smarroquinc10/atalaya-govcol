"""Aceptación exigente de la Rama Judicial, sin respuestas simuladas.

uv run --project C:/Users/FGN/lab-bots python scripts/qa_rama.py --url https://atalayagovcol.tech

Requiere playwright, su Chromium y openpyxl. No instala dependencias. Cada perfil
usa un contexto nuevo: no depende de sesiones anteriores ni modifica su navegador.
Las capturas y el informe JSON quedan en el directorio temporal del sistema.
La red del navegador se espacia; la concurrencia interna de la cola del servidor
no es controlable desde Playwright. Las cargas GET se reintentan una vez ante un corte de conexión; se conserva la respuesta real.
"""

from __future__ import annotations

import argparse
from collections import deque
from contextlib import nullcontext
from datetime import datetime, timezone
import json
from pathlib import Path
import re
import sys
import tempfile
import time
from urllib.parse import urldefrag, urljoin, urlsplit

from openpyxl import Workbook, load_workbook
from playwright.sync_api import sync_playwright, expect, Error as PlaywrightError


ROOT = Path(__file__).resolve().parents[1]
PROFILES = ("Ciudadano", "Abogado", "Entidad", "Juzgado")
SIZES = {"escritorio": (1366, 900), "celular": (390, 844)}


def dispositivos(dispositivo='todos'):
    if dispositivo == 'todos':
        return tuple(SIZES)
    if dispositivo not in SIZES:
        raise ValueError('Dispositivo no reconocido')
    return (dispositivo,)


FORBIDDEN = re.compile(
    r"\bIA\b|inteligencia\s+artificial|\bLorem\b|\bundefined\b|\bNaN\b|"
    r"\bnull\b|\[object|T00:00|\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?Z",
    re.IGNORECASE,
)
UNAVAILABLE = re.compile(
    r"fuente.{0,100}(?:no disponible|no respon|sin respuesta|no permite|fuera de servicio)|"
    r"(?:no se pudo|no pudimos) consultar|servicio.{0,50}no disponible|"
    r"(?:CPNU|SAMAI).{0,70}(?:no disponible|no respon|sin respuesta)", re.I | re.S,
)
PENDING = re.compile(r"^(?:En cola|Pendiente|Por consultar|Consultando)(?:\b|…)", re.I)


def normalized_cases(values, source):
    cases = []
    for index, raw in enumerate(values, 1):
        value = re.sub(r"[\s.-]", "", str(raw))
        if not value:
            continue
        if not re.fullmatch(r"\d{23}", value):
            raise ValueError(f"{source}, entrada {index}: radicado inválido")
        cases.append(value)
    if not cases:
        raise ValueError(f"{source}: no contiene radicados")
    return list(dict.fromkeys(cases))


def read_cases():
    local = ROOT / "casos_aceptacion.local.txt"
    catalog = ROOT / "web/data/casos-reales.json"
    public = []
    if catalog.exists():
        data = json.loads(catalog.read_text(encoding="utf-8-sig"))
        public = normalized_cases([item["radicado"] for item in data["casos"]], catalog.name)
    primary = normalized_cases(local.read_text(encoding="utf-8-sig").splitlines(), local.name) if local.exists() else public
    if not primary:
        raise ValueError("No hay radicados reales disponibles")
    return primary, list(dict.fromkeys(primary + public))


def excel_file(directory, cases, header):
    path = directory / ("con_encabezado.xlsx" if header else "sin_encabezado.xlsx")
    book = Workbook()
    sheet = book.active
    if header:
        sheet.append(["radicado"])
    for case in cases:
        sheet.append([case])
        sheet.cell(sheet.max_row, 1).number_format = "@"
    book.save(path)
    book.close()
    return path


def cargar_con_reintento(cargar):
    """Repite una sola vez un corte de conexión; los demás errores se propagan."""
    try:
        return cargar()
    except PlaywrightError as error:
        if "ERR_CONNECTION_RESET" not in str(error) and "ECONNRESET" not in str(error):
            raise
    return cargar()


class Report:
    def __init__(self):
        stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%S%fZ")
        self.directory = Path(tempfile.gettempdir()) / "atalaya-qa-capturas" / stamp
        self.directory.mkdir(parents=True, exist_ok=True)
        self.items = []

    def add(self, ok, name, detail, session=None, url=None):
        page = session.page if session else None
        item = {"pasa": bool(ok), "verificacion": name, "pagina": url or (page.url if page else "entrada"),
                "contexto": session.label if session else "preparación", "detalle": str(detail)}
        if not ok and page and not page.is_closed():
            self.capture(page, item)
        self.items.append(item)
        print(f"{'PASA' if ok else 'FALLA'} | {item['contexto']} | {name} | {item['pagina']} | {detail}", flush=True)

    def capture(self, page, item):
        target = self.directory / f"falla_{len(self.items) + 1:05d}.png"
        try:
            page.screenshot(path=str(target), full_page=True, timeout=10000)
            item["captura"] = str(target)
        except Exception as error:
            item["error_captura"] = str(error)

    def finish(self):
        failed = sum(not item["pasa"] for item in self.items)
        (self.directory / "informe.json").write_text(json.dumps(self.items, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"\nRESUMEN: {len(self.items) - failed} PASA / {failed} FALLA. Evidencia: {self.directory}", flush=True)
        return int(failed > 0)


class Pace:
    def __init__(self):
        self.last = 0.0

    def wait(self):
        time.sleep(max(0, 2.05 - (time.monotonic() - self.last)))
        self.last = time.monotonic()


class Session:
    def __init__(self, browser, report, base, size, profile, pace, timeout):
        width, height = SIZES[size]
        self.label = f"{size}/{profile}"
        self.report, self.base, self.profile = report, base, profile
        self.timeout, self.pace = timeout, pace
        self.context = browser.new_context(viewport={"width": width, "height": height},
            user_agent="AtalayaQA/1.0", locale="es-CO", timezone_id="America/Bogota",
            accept_downloads=True, service_workers="block", permissions=["clipboard-read", "clipboard-write"])
        self.page = self.context.new_page()
        self.page.set_default_timeout(15000)
        self.errors, self.live, self.pending = [], [], deque()
        self.received = {}
        self.queue_active = False
        self.discovered, self.visited = set(), set()
        self.busquedas_verificadas = set()
        self.context.route("**/*", self.route)
        self.context.on("page", self.attach)
        self.attach(self.page)

    def internal(self, url):
        parsed = urlsplit(url)
        return parsed.scheme in ("http", "https") and parsed.netloc == urlsplit(self.base).netloc

    def route(self, route):
        request = route.request
        if request.is_navigation_request() and not self.internal(request.url):
            route.abort()
            return
        if request.method == "POST" and urlsplit(request.url).path.startswith("/api/consulta"):
            self.pace.wait()
            self.live.append(request.post_data or "")
        if request.method == "GET" and self.internal(request.url):
            try:
                # Se entrega la respuesta real, sin sustituir contenido ni estados HTTP.
                response = cargar_con_reintento(lambda: route.fetch(max_retries=0, max_redirects=0))
                route.fulfill(response=response)
            except PlaywrightError as error:
                self.errors.append((request.url, str(error)))
                route.abort()
            return
        route.continue_()

    def attach(self, page):
        page.on("console", lambda msg: self.errors.append((msg.location.get("url") or page.url, msg.text)) if msg.type == "error" else None)
        page.on("pageerror", lambda error: self.errors.append((page.url, str(error))))
        page.on("response", self.observe_response)

    def observe_response(self, response):
        if response.request.method == "POST" and urlsplit(response.url).path == "/api/consulta/cola":
            self.queue_active = response.ok
        if response.request.method == "POST" and urlsplit(response.url).path == "/api/consulta" and response.ok:
            try:
                data = response.json()
                request = json.loads(response.request.post_data)
                # La preparación devuelve copias públicas con fecha y sello originales.
                # También son evidencia recibida del servidor en esta sesión.
                results = data.get("resultados", {}) if request.get("operacion") == "preparar" else {request["radicado"]: data}
                for case, result in results.items():
                    if result.get("ok") and not result.get("reservado"):
                        self.received[case] = result
            except (ValueError, KeyError, TypeError, PlaywrightError):
                pass  # La validación de la fila reporta una respuesta mal formada.

    def check(self, condition, name, detail):
        self.report.add(condition, name, detail, self)
        return condition

    def run(self, name, action):
        try:
            action()
            self.report.add(True, name, "Verificación completada", self)
        except Exception as error:
            self.report.add(False, name, str(error), self)
        finally:
            try:
                self.audit()
            except Exception as error:
                self.report.add(False, "Auditoría de página", str(error), self)

    def settle(self):
        self.page.wait_for_load_state("domcontentloaded")
        self.page.wait_for_timeout(700)
        loading = self.page.get_by_role("status").filter(has_text=re.compile(r"^Consultando las actuaciones"))
        if loading.count():
            expect(loading.first).not_to_be_visible(timeout=self.timeout * 1000)

    def go(self, path):
        target = urljoin(self.base, path)
        if not self.internal(target):
            raise AssertionError(f"Destino externo excluido: {target}")
        response = cargar_con_reintento(lambda: self.page.goto(target, wait_until="domcontentloaded", timeout=45000))
        self.check(response is not None and response.status == 200, "HTTP 200", f"{target}: {response.status if response else 'sin respuesta'}")
        self.settle()
        self.audit()

    def discover(self):
        for href in self.page.locator("a[href]").evaluate_all("els => els.map(e => e.href)"):
            target = urldefrag(href)[0]
            if self.internal(target) and target not in self.discovered:
                self.discovered.add(target)
                self.pending.append(target)

    def audit(self):
        if re.search(r"/(?:presentacion/)?proceso/[^/]+", urlsplit(self.page.url).path):
            verificar_linea_fases(self)
        text = self.page.locator("body").inner_text()
        self.check("404" not in text, "Sin texto 404", "Texto visible de la página")
        found = sorted(set(FORBIDDEN.findall(text)))
        self.check(not found, "Lenguaje", f"Prohibidos: {found}" if found else "Sin términos prohibidos")
        main = self.page.locator("main").first
        content = main.inner_text() if main.count() else ""
        self.check(len(content.strip()) >= 40, "Contenido no vacío", f"Contenido principal: {len(content.strip())} caracteres")
        if self.label.startswith("celular"):
            dims = self.page.evaluate("({scroll: document.documentElement.scrollWidth, width: innerWidth})")
            self.check(dims["scroll"] == dims["width"], "Sin desplazamiento horizontal", dims)
        errors, self.errors = self.errors, []
        self.check(not errors, "Consola y excepciones", json.dumps(errors, ensure_ascii=False) if errors else "Sin errores")
        self.discover()
        target = self.page.url
        verificar_campo_unico(self.page)
        if target not in self.busquedas_verificadas:
            self.busquedas_verificadas.add(target)
            try:
                verificar_busqueda_y_regreso(self)
                self.check(True, "Buscar proceso y Volver", "Buscador único; cabecera y regreso verificados donde corresponde")
            except Exception as error:
                self.check(False, "Buscar proceso y Volver", str(error))
            finally:
                if self.page.url != target:
                    self.page.goto(target, wait_until="domcontentloaded")
                    self.settle()

    def choose(self):
        bar = self.page.get_by_role("navigation", name="Recorrido para revisores")
        expect(bar.get_by_text("Ver la plataforma como:", exact=True)).to_be_visible()
        label = re.escape(self.profile) + (r"(?: \(Rama Judicial\))?" if self.profile == "Juzgado" else "")
        bar.get_by_role("button", name=re.compile(rf"^(?:Viendo como: )?{label}$")).click()
        expect(bar.get_by_role("button", name=re.compile(rf"^Viendo como: {label}$"))).to_have_attribute("aria-pressed", "true")
        destino = {"Ciudadano": "consulta", "Abogado": "bandeja", "Entidad": "entidad", "Juzgado": "despacho"}[self.profile]
        expect(self.page).to_have_url(urljoin(self.base, destino), timeout=45000)
        self.settle()

    def crawl(self):
        while self.pending:
            target = self.pending.popleft()
            if target in self.visited:
                continue
            self.visited.add(target)
            self.run("Rastreo interno", lambda target=target: self.crawl_one(target))

    def crawl_one(self, target):
        # No seguir redirecciones fuera del dominio, ni omitir enlaces a archivos.
        response = cargar_con_reintento(lambda: self.context.request.get(target, max_redirects=0, timeout=45000))
        status = response.status
        content_type = response.headers.get("content-type", "")
        location = response.headers.get("location")
        response.dispose()
        self.report.add(status == 200, "Enlace interno HTTP 200", f"HTTP {status}", self, target)
        if location:
            redirect = urljoin(target, location)
            if self.internal(redirect) and redirect not in self.discovered:
                self.discovered.add(redirect)
                self.pending.append(redirect)
        if "text/html" in content_type:
            self.go(target)


def contar_campos_consulta(campos):
    # Filtros locales, audiencias y solicitudes usan radicados, pero no duplican
    # la consulta del expediente. Identifique la finalidad, no una palabra suelta.
    return sum(c['consulta'] or any(t.strip().lower() in {'buscar proceso', 'radicados a consultar'}
               for t in c['etiquetas']) for c in campos)


def verificar_campo_unico(page):
    controles = page.locator('input:not([type="file"]):visible, textarea:visible').evaluate_all("""els => els.map(e => ({
        consulta: !!e.closest('[role="search"][aria-label="Buscar proceso"], form[action="/consulta"]'),
        etiquetas: [e.getAttribute('aria-label') || '', ...Array.from(e.labels || [], l => l.textContent)]
    }))""")
    campos = contar_campos_consulta(controles)
    assert campos <= 1, f"Hay {campos} campos de radicado visibles"


def verificar_busqueda_y_regreso(s):
    page = s.page
    origen = page.url
    if urlsplit(origen).path in ("/", "/consulta", "/registrar"):
        expect(page.get_by_role("search", name="Buscar proceso")).to_have_count(0)
        expect(page.get_by_role("button", name="Buscar proceso", exact=True)).to_have_count(0)
        return
    abrir = page.get_by_role("button", name="Buscar proceso", exact=True)
    if s.label.startswith('celular'):
        expect(abrir).to_be_visible()
    if abrir.is_visible() and abrir.get_attribute("aria-expanded") != "true":
        abrir.click()
    campo = page.get_by_role("search", name="Buscar proceso").get_by_role("textbox", name="Buscar proceso", exact=True)
    expect(campo).to_be_visible()
    expect(page.locator("header").get_by_role("textbox", name="Buscar proceso", exact=True)).to_be_visible()
    verificar_campo_unico(page)
    page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
    caja = campo.bounding_box()
    assert caja and caja["y"] >= 0 and caja["y"] + caja["height"] <= page.viewport_size["height"], "La búsqueda no permanece visible"
    assert caja["height"] >= 44, "Campo menor de 44 px"
    boton = page.get_by_role("search", name="Buscar proceso").get_by_role("button", name="Buscar", exact=True)
    assert boton.bounding_box()["height"] >= 44, "Botón menor de 44 px"
    radicado = read_cases()[0][0]
    campo.fill(radicado[:5] + "-" + radicado[5:12] + " " + radicado[12:])
    with page.expect_request(lambda request: request.method == "POST" and urlsplit(request.url).path == "/api/consulta" and radicado in (request.post_data or ""), timeout=s.timeout * 1000):
        campo.press("Enter")
    expect(page).to_have_url(urljoin(s.base, "consulta?radicado=" + radicado))
    expect(page.get_by_label("Radicados a consultar", exact=True)).to_have_value(radicado)
    verificar_campo_unico(page)
    expect(page.get_by_role("search", name="Buscar proceso")).to_have_count(0)
    fila = page.get_by_role("row").filter(has=page.get_by_role("link", name=radicado, exact=True))
    expect(fila).to_be_visible(timeout=s.timeout * 1000)
    expect(fila.get_by_role("status")).not_to_have_text(PENDING, timeout=s.timeout * 1000)
    consulta = page.url
    fila.get_by_role("link", name=radicado, exact=True).click()
    expect(page).to_have_url(urljoin(s.base, "proceso/" + radicado))
    regreso = page.get_by_role("navigation", name="Regreso")
    expect(regreso.get_by_role("link", name="Buscar otro proceso", exact=True)).to_be_visible()
    regreso.get_by_role("button", name="Volver", exact=True).click()
    expect(page).to_have_url(consulta)
    volver = page.get_by_role("navigation", name="Regreso").get_by_role("button", name="Volver", exact=True)
    volver.click()
    expect(page).to_have_url(origen)
    s.settle()
    if re.search(r"/(?:proceso|despacho)/.+", urlsplit(origen).path):
        verificar_regreso_directo(s, origen)


def verificar_regreso_directo(s, origen):
    page = s.context.new_page()
    try:
        page.goto(origen, wait_until="domcontentloaded")
        page.get_by_role("navigation", name="Regreso").get_by_role("button", name="Volver", exact=True).click()
        principal = {"Ciudadano": "consulta", "Abogado": "bandeja", "Entidad": "entidad", "Juzgado": "despacho"}[s.profile]
        expect(page).to_have_url(urljoin(s.base, principal))
    finally:
        page.close()


def portada(s):
    s.go("/")
    expect(s.page.get_by_label("Radicados a consultar", exact=True)).to_be_visible()
    diagram = s.page.locator("figure.convergencia")
    expect(diagram).to_be_visible()
    assert diagram.locator("svg path").count() >= 6, "Faltan conexiones del diagrama"
    for source in ("CPNU", "SAMAI", "SIUGJ", "SGDE", "Correo", "Publicaciones"):
        assert re.search(source, diagram.inner_text(), re.I), f"Falta fuente {source} en el diagrama"
    cards = s.page.locator("section").filter(has=s.page.get_by_role("heading", name="¿Con qué perfil quiere trabajar?"))
    for profile in PROFILES:
        expect(cards.get_by_text(profile, exact=True).first).to_be_visible()
    s.check(True, "Portada: consulta, fuentes y cuatro perfiles", "Elementos visibles y seis conexiones")


def row_for(s, case):
    return s.page.locator('tbody tr').filter(has=s.page.locator('[role="status"], [data-columna="Estado"]')).filter(has_text=case).first


def row_ready(s, case):
    row = row_for(s, case)
    if not row.count():
        return False
    status = row.locator('[role="status"], [data-columna="Estado"]')
    return bool(status.count() and status.first.inner_text().strip() and not PENDING.search(status.first.inner_text().strip()))


def reveal_results(s):
    button = s.page.get_by_role("button", name="Ver 10 resultados más", exact=True)
    while button.count() and button.is_visible():
        button.click()


def await_rows(s, cases, next_batches=False):
    deadline = time.monotonic() + s.timeout + len(cases) * 3
    last_completed = 0
    while time.monotonic() < deadline:
        reveal_results(s)
        completed = sum(row_ready(s, case) for case in cases)
        if completed == len(cases):
            return True
        paused = s.page.get_by_role("status").filter(has_text=re.compile(r"^Carga en pausa:"))
        if paused.count() and paused.first.is_visible():
            s.check(False, "Finalización de consultas", paused.first.inner_text())
            return False
        if next_batches and not s.queue_active and completed > last_completed:
            button = s.page.get_by_role("button", name=re.compile(r"^Consultar (?:los siguientes|tanda|siguiente|[1-9]\d* procesos)" )).first
            if button.count() and button.is_enabled():
                button.click()
                last_completed = completed
        s.page.wait_for_timeout(500)
    missing = [case for case in cases if not row_ready(s, case)]
    s.check(False, "Finalización de consultas", f"Sin resultado final: {missing}")
    return False


def verify_row(s, case, network_start, bulk=False):
    row = row_for(s, case)
    expect(row).to_be_visible()
    text = row.inner_text()
    requested = any(case in body for body in s.live[network_start:])
    previous = s.received.get(case, {})
    # Reimportar conserva progreso. Exija evidencia real de esta misma sesión,
    # nunca acepte el catálogo precargado como sustituto de una consulta.
    reused = bulk and previous.get("despacho") and previous["despacho"] in text
    assert requested or reused, f"{case}: no hubo solicitud real ni resultado previo comprobado"
    assert row_ready(s, case), f"{case}: sigue pendiente"
    if UNAVAILABLE.search(text):
        s.check(True, "Fuente no disponible", f"{case}: {text}")
        return
    if bulk:
        office = row.locator('[data-columna="Despacho"]').inner_text()
        count = row.locator('[data-columna="Actuaciones / fuente"]').inner_text()
    else:
        cells = row.locator("td")
        office, count = cells.nth(1).inner_text(), cells.nth(5).inner_text()
    assert office.strip() and not re.search(r"^(?:—|-|Sin dato|No publicado|Pendiente)$", office.strip(), re.I), f"{case}: despacho ausente ({office})"
    number = re.match(r"\s*([\d.,]+)", count)
    assert number and int(re.sub(r"\D", "", number.group(1))) > 0, f"{case}: actuaciones no positivas ({count})"
    s.check(True, "Despacho y actuaciones reales", f"{case}: {office}; {count}")


def citizen_query(s, cases, mode):
    s.go("/consulta")
    field = s.page.get_by_label("Radicados a consultar", exact=True)
    expect(field).to_have_value("")
    s.page.get_by_role("button", name="Probar con un radicado de ejemplo", exact=True).click()
    catalogo = json.loads((ROOT / "web/data/casos-reales.json").read_text(encoding="utf-8-sig"))
    expect(field).to_have_value(catalogo["casos"][0]["radicado"])
    if mode == "Alt+Enter":
        field.fill(cases[0])
        field.press("End")
        for case in cases[1:]:
            field.press("Alt+Enter")
            field.press_sequentially(case)
    elif mode == "pegado":
        field.fill("")
        s.page.evaluate("text => navigator.clipboard.writeText(text)", "\n".join(cases))
        field.focus()
        field.press("ControlOrMeta+V")
    else:
        field.fill(cases[0])
    expect(field).to_have_value("\n".join(cases))
    start = len(s.live)
    field.press("Enter")
    if not await_rows(s, cases, next_batches=True):
        return
    for case in cases:
        s.run(f"Ciudadano {mode}: {case}", lambda case=case: verify_row(s, case, start))


def validar_documentos_estado(enlaces, aviso_visible):
    assert enlaces or aviso_visible, 'Estado sin documentos ni aviso visible de fallo del portal'
    for enlace in enlaces:
        url = urlsplit(enlace)
        assert url.scheme == 'https' and url.hostname == 'publicacionesprocesales.ramajudicial.gov.co', 'Documento sin enlace oficial'


def documentos_estado_publico(s):
    """Catálogo público: la ficha carga los enlaces sin pulsar Traer documentos."""
    s.go('/proceso/17001310300520260010200')
    estado = s.page.locator('[data-documentos-estado="2026-05-20"]')
    for _ in range(30):
        if estado.count():
            break
        mas = s.page.get_by_role('button', name='Ver 10 actuaciones más', exact=True)
        if not mas.count():
            break
        mas.click()
    expect(estado.first).to_be_attached(timeout=30000)
    # Distintas actuaciones pueden remitir al estado de una misma fecha.
    # Compruebe cada aparición; no descarte las demás con .first.
    for nodo in estado.all():
        verificar_documentos_estado(s, nodo)


def verificar_documentos_estado(s, estado):
    detalle = estado.locator('xpath=ancestor::details[1]')
    if detalle.get_attribute('open') is None:
        detalle.locator(':scope > summary').click()
    enlaces = estado.get_by_role('link', name='Abrir documento oficial ↗', exact=True)
    aviso = estado.get_by_role('status').filter(has_text=re.compile(r'portal no respondió|no pudimos leer', re.I))
    parcial = estado.get_by_text(re.compile(r'No se pudo leer|no se pudieron consultar', re.I))
    expect(enlaces.or_(aviso).or_(parcial).first).to_be_visible(timeout=180000)
    validar_documentos_estado(
        [enlace.get_attribute('href') for enlace in enlaces.all() if enlace.is_visible()],
        any(nodo.is_visible() for nodo in aviso.or_(parcial).all()),
    )
    if enlaces.count():
        s.check(True, 'Documentos del estado del 20 de mayo de 2026', f'{enlaces.count()} enlaces oficiales visibles')
    else:
        s.check(True, 'Documentos: aviso de fuente no disponible', 'Aviso visible; se conserva el enlace al portal oficial')


def bulk_upload(s, cases, path):
    s.go("/registrar")
    s.queue_active = False
    expect(s.page.get_by_role("button", name="Viendo como: Abogado", exact=True)).to_be_visible()
    start = len(s.live)
    s.page.get_by_label("Subir archivo .xlsx, .xls o .csv", exact=True).set_input_files(str(path))
    if not await_rows(s, cases, next_batches=True):
        return
    for case in cases:
        s.run(f"Excel {path.name}, fila {case}", lambda case=case: verify_row(s, case, start, bulk=True))
    n = len(cases)
    expect(s.page.get_by_role("status").filter(has_text=re.compile(rf"Listo:\s*{n}\s+de\s+{n}\b")).first).to_be_visible()
    s.check(s.page.locator('tbody tr').filter(has=s.page.locator('[data-columna="Estado"]')).count() == n,
            "Excel: resultados por fila", f"Se exigen exactamente {n} filas")


def open_menu(s):
    menu = s.page.get_by_role("button", name="Menú", exact=True)
    if menu.count() and menu.is_visible():
        menu.click()
        expect(s.page.get_by_role('dialog', name='Menú principal', exact=True)).to_be_visible()


def click_links(s, selector, menu=False):
    source = s.page.url
    secondary = False
    if menu:
        open_menu(s)
        dialog = s.page.get_by_role("dialog", name="Menú principal", exact=True)
        if dialog.count() and dialog.is_visible():
            # :visible incluye enlaces cubiertos por el diálogo. Primero recorra
            # el menú; después compruebe los otros enlaces con el menú cerrado.
            selector = '#menu-principal nav a[href]:visible'
            secondary = True
    else:
        expand_cards(s)
    expect(s.page.locator(selector).first).to_be_visible(timeout=30000)
    links = s.page.locator(selector).evaluate_all("els => els.map(e => ({path:e.getAttribute('href'), href:e.href, text:e.innerText}))")
    s.check(bool(links), "Enlaces de navegación" if menu else "Fichas de primer nivel", f"{len(links)} enlaces encontrados")
    for link in links:
        if not s.internal(link["href"]):
            continue
        def follow(link=link):
            s.go(source)
            if menu:
                open_menu(s)
            else:
                expand_cards(s)
            node = s.page.locator(selector).and_(s.page.locator(f'[href={json.dumps(link["path"])}]')).first
            assert node.get_attribute("href"), "Enlace sin destino"
            with s.context.expect_page(timeout=15000) if node.get_attribute("target") == "_blank" else nullcontext() as popup:
                node.click()
            if popup is not None:
                new_page = popup.value
                s.page = new_page
            expect(s.page).to_have_url(re.compile('^' + re.escape(urldefrag(link['href'])[0]) + r'(?:#.*)?$'), timeout=45000)
            s.settle()
            assert urldefrag(s.page.url)[0] == urldefrag(link["href"])[0], f"Destino inesperado: {s.page.url}"
            response = s.context.request.get(s.page.url, max_redirects=0)
            try:
                assert response.status == 200, f"HTTP {response.status}"
            finally:
                response.dispose()
        s.run(f"Clic: {link['text'].strip() or link['href']}", follow)
    s.go(source)
    if secondary:
        # La auditoría puede abrir el buscador y volver a la misma ruta sin
        # desmontar la cabecera. Cierre el menú antes de buscar la barra inferior.
        dialog = s.page.get_by_role('dialog', name='Menú principal', exact=True)
        if dialog.is_visible():
            dialog.get_by_role('button', name='Cerrar', exact=True).click()
            expect(dialog).not_to_be_visible()
        click_links(s, 'nav:not([aria-label="Principal"]) a[href]:visible')


def expand_cards(s):
    button = s.page.get_by_role("button", name="Ver más procesos", exact=True)
    while button.count() and button.is_visible():
        button.click()


def real_cards(s, known):
    expand_cards(s)
    cards = s.page.locator('article').filter(has=s.page.locator('a[href^="/proceso/"]'))
    assert cards.count() > 0, "No hay tarjetas de procesos"
    for card in cards.all():
        digits = re.sub(r"[\s.-]", "", card.inner_text())
        assert any(case in digits for case in known), "Tarjeta sin radicado real del catálogo de aceptación"
        assert re.search(r"Juzgado|Tribunal|Consejo|Corte|Despacho", card.inner_text(), re.I), "Tarjeta sin despacho"


def verificar_agenda_ancho(s, ancho):
    s.page.set_viewport_size({"width": ancho, "height": 900})
    grupo = s.page.get_by_role("group", name="Vista de agenda", exact=True)
    expect(grupo.get_by_role("button", name="Lista", exact=True)).to_be_visible()
    expect(grupo.get_by_role("button", name="Semana", exact=True)).to_be_visible()
    grupo.get_by_role("button", name="Semana", exact=True).click()
    if ancho <= 640:
        expect(s.page.locator('[data-vista="lista"]')).to_be_visible()
        expect(s.page.get_by_role("status").filter(has_text="Vista en lista por el tamaño de la pantalla")).to_be_visible()
    grupo.get_by_role("button", name="Lista", exact=True).click()
    expect(s.page.locator('[data-vista="lista"]')).to_be_visible()
    medidas = s.page.evaluate("({scroll:document.documentElement.scrollWidth, ancho:innerWidth})")
    assert medidas['scroll'] <= medidas['ancho'], f"Lista con desplazamiento horizontal: {medidas}"
    for nodo in s.page.locator('.agenda-radicado, .agenda-enlace').all():
        assert nodo.evaluate("""e => {
            const r=document.createRange(); r.selectNodeContents(e);
            const cajas=[...r.getClientRects()];
            return new Set(cajas.map(c=>Math.round(c.top))).size === 1
                && e.scrollWidth <= e.clientWidth + 1;
        }"""), f"Texto partido o desbordado a {ancho}: {nodo.inner_text()}"
    for nodo in s.page.locator('.agenda-tarjeta').all():
        assert nodo.evaluate("""e => {
            const s=getComputedStyle(e);
            return s.overflowWrap === 'normal' && s.wordBreak === 'normal' && s.hyphens === 'none';
        }"""), "La tarjeta permite partir palabras"


def agenda(s):
    s.go("/agenda")
    expect(s.page.get_by_role("heading", name="Agenda", exact=True)).to_be_visible()
    anterior = s.page.viewport_size
    try:
        for ancho in (1280, 640, 320, 390):
            verificar_agenda_ancho(s, ancho)
        events = s.page.locator('.agenda-enlace')
        explanation = s.page.get_by_text(re.compile("No hay (?:fechas publicadas en las actuaciones|eventos en esta semana)"))
        assert events.count() or (explanation.count() and explanation.first.is_visible()), "Agenda vacía sin explicación"
    finally:
        s.page.set_viewport_size(anterior)


def errores_linea_fases(nodos, por_confirmar):
    colores = {'pasada': 'rgb(31, 58, 95)', 'actual': 'rgb(47, 95, 196)',
               'futura': 'rgb(227, 231, 238)'}
    errores = []
    actuales = sum(n['actual'] for n in nodos)
    if actuales != (0 if por_confirmar else 1):
        errores.append('Debe existir un único nodo actual, salvo fase explícitamente por confirmar')
    if any(n['color'] != colores.get(n['estado']) for n in nodos):
        errores.append('Colores distintos al fotograma aprobado')
    if not nodos and not por_confirmar:
        errores.append('Línea sin fases ni explicación')
    return errores


def verificar_linea_fases(s):
    lineas = s.page.locator('[data-linea-fases]')
    expect(lineas.first).to_be_visible(timeout=30000)
    s.check(lineas.count() > 0, 'Ficha: línea de fases', 'Debe existir en cada ficha visitada')
    for linea in lineas.all():
        nodos = linea.locator('[data-nodo-fase]').evaluate_all("""els => els.map(e => ({
            estado:e.dataset.estado, actual:e.getAttribute('aria-current') === 'step',
            color:getComputedStyle(e.querySelector('.linea-fases-bloque')).backgroundColor
        }))""")
        por_confirmar = linea.locator('[data-fase-por-confirmar]').count() > 0
        errores = errores_linea_fases(nodos, por_confirmar)
        s.check(not errores, 'Ficha: fase actual y colores', '; '.join(errores) if errores else
                ('Fase por confirmar con explicación; no se inventa un nodo actual' if por_confirmar else
                 'Un nodo actual y colores del fotograma aplicados'))


def timeline(s):
    link = s.page.locator('main a[href^="/proceso/"]').first
    expect(link).to_be_visible()
    link.click()
    s.settle()
    tab = s.page.get_by_role("button", name=re.compile(r"^Línea de tiempo$", re.I))
    if tab.count():
        tab.click()
    main = s.page.locator("main")
    assert re.search(r"línea de tiempo|línea temporal", main.inner_text(), re.I), "Falta línea de tiempo"
    assert main.locator("ol li, .linea-evento").count() > 0, "Línea de tiempo sin actuaciones"


def sirna(s):
    buttons = s.page.get_by_role("button", name=re.compile("Ver verificación de"))
    assert buttons.count(), "No hay nota SIRNA accesible"
    buttons.first.click()
    expect(s.page.get_by_role("heading", name="Verificación en SIRNA", exact=True)).to_be_visible()
    expect(s.page.get_by_text("Atalaya no toma correos de SIRNA.", exact=False)).to_be_visible()
    s.audit()
    s.page.keyboard.press("Escape")


def semaphore(s):
    cards = s.page.locator('article .semaforo-plazo[data-tono]')
    assert cards.count(), "Falta semáforo en los procesos"
    for state in cards.all():
        assert re.search(r"● A tiempo|◆ Atención|▲ Vence pronto|■ Vencido|○ Sin confirmar", state.inner_text()), "Semáforo sin forma y explicación visible"
    assert re.search(r"Confirme en el expediente|orientativo|no constituyen cómputo oficial de términos|no.*términos.*oficial", s.page.locator("main").inner_text(), re.I), "Falta advertencia del cómputo"


def professional(s, known):
    home = s.page.url
    s.run("Procesos reales del perfil", lambda: real_cards(s, known))
    s.run("Todas las fichas de primer nivel", lambda: click_links(s, 'main a[href^="/proceso/"]'))
    s.run("Semáforo de los procesos", lambda: semaphore(s))
    if s.profile == "Juzgado":
        s.run("Nota SIRNA", lambda: sirna(s))
    s.run("Línea de tiempo con actuaciones", lambda: timeline(s))
    s.go(home)
    s.run("Agenda del perfil", lambda: agenda(s))


def entity(s, known):
    dependencies = s.page.locator('main article').filter(has=s.page.get_by_role("heading", name="Abogados", exact=True))
    assert dependencies.count(), "No hay dependencias con abogados"
    for dep in dependencies.all():
        assert dep.locator('a[href*="abogado="]').count(), "Dependencia sin abogados enlazados"
        assert re.search(r"[1-9]\d* procesos", dep.inner_text()), "Dependencia sin procesos"
    click_links(s, 'main article a[href*="/entidad/procesos"]')
    s.go("/entidad/procesos")
    select = s.page.get_by_label("Dependencia", exact=True)
    options = select.locator("option").evaluate_all("els => els.map(e => e.value).filter(Boolean)")
    assert options, "No hay dependencias para exportar"
    for option in options:
        select.select_option(option)
        s.settle()
        real_cards(s, known)
        click_links(s, 'main a[href^="/proceso/"]')
        lawyers = s.page.get_by_label("Filtrar por abogado", exact=True)
        values = lawyers.locator("option").evaluate_all("els => els.map(e => e.value).filter(Boolean)")
        assert values, "No hay abogados por dependencia"
        for value in values:
            lawyers.select_option(value)
            s.settle()
            assert s.page.locator('main a[href^="/proceso/"]').count(), f"Abogado sin procesos: {value}"
            s.audit()
        lawyers.select_option("")
        with s.page.expect_download() as download:
            s.page.get_by_role("button", name="Exportar esta dependencia a Excel", exact=True).click()
        with tempfile.TemporaryDirectory(prefix="atalaya-export-") as directory:
            path = Path(directory) / "exportacion.xlsx"
            download.value.save_as(str(path))
            book = load_workbook(path, read_only=True, data_only=True)
            try:
                rows = list(book.active.values)
                assert len(rows) > 1, "Excel exportado sin datos"
                exported = {str(cell) for row in rows[1:] for cell in row if cell is not None}
                assert exported.intersection(known), "Excel sin procesos reales"
            finally:
                book.close()
        s.check(True, "Entidad: exportación Excel", f"Dependencia {option}: {len(rows) - 1} filas")


def validar_siembra_recorrido(texto, tonos):
    assert 'No se pudo completar la consulta' not in texto, 'La siembra muestra un fallo de consulta'
    assert tonos, 'El perfil no muestra semáforos de procesos'
    assert all(tono in {'verde', 'amarillo', 'rojo', 'vencido', 'gris'} for tono in tonos), 'Semáforo con estado desconocido'
    # Las fuentes no garantizan fechas de término en una proporción fija.
    # real_cards y semaphore comprueban los datos recibidos y sus avisos.


def siembra_recorrido(s):
    texto = s.page.locator('main').inner_text()
    if s.profile == 'Entidad':
        s.go('/entidad/procesos')
    expand_cards(s)
    texto += s.page.locator('main').inner_text()
    tarjetas = s.page.locator('article.tarjeta-profesional')
    expect(tarjetas.first).to_be_visible(timeout=30000)
    semaforos = tarjetas.locator(':scope > .semaforo-plazo[data-tono]')
    expect(semaforos).to_have_count(tarjetas.count())
    tonos = semaforos.evaluate_all('els => els.map(e => e.dataset.tono)')
    validar_siembra_recorrido(texto, tonos)


def validar_numeros_resumen(texto, valores):
    assert not re.search(r'\b(?:NaN|undefined)\b|(?<!\w)[−-]\d+(?:[.,]\d+)?\b', texto), 'Resumen con valores inválidos o negativos'
    assert valores, 'Faltan indicadores numéricos de Resumen'
    assert all(re.fullmatch(r'\d+(?:\.\d+)?', v.strip()) for v in valores), 'Indicadores inválidos o negativos'


def comprobar_resumen(s):
    anterior = s.page.url
    try:
        s.go('/resumen')
        for nombre in ('Procesos por tipo', 'Procesos por fuente', 'Qué atender primero', 'Tiempos'):
            expect(s.page.get_by_role('heading', name=nombre, exact=True)).to_be_visible()
        panel = s.page.locator('.resumen-panel')
        expect(panel).to_contain_text('Días hábiles')
        expect(panel).to_contain_text('última actuación')
        expect(panel).to_contain_text('fase actual')
        expect(panel).to_contain_text('Próximas audiencias de los 7 días')
        expect(panel).to_contain_text('Cálculo según datos registrados; confirme en el expediente')
        expect(panel.locator('svg[role="img"]')).to_have_count(2)
        for grafico in panel.locator('svg').all():
            assert grafico.locator('title').count() and grafico.locator('desc').count(), 'Gráfico sin alternativa accesible'
        validar_numeros_resumen(s.page.locator('main').inner_text(), s.page.locator('[data-resumen-numero]').all_text_contents())
        if s.profile == 'Entidad':
            expect(s.page.get_by_label('Dependencia', exact=True)).to_be_visible()
            expect(s.page.get_by_role('table').filter(has=s.page.locator('caption', has_text='Resumen por dependencia'))).to_be_visible()
        s.audit()
    finally:
        s.go(anterior)


def exercise(s, primary, all_cases, files):
    s.run("Portada", lambda: portada(s))
    s.run(f"Cambiar perfil a {s.profile}", s.choose)
    if s.profile != 'Ciudadano':
        inicio = s.page.url
        s.run('Perfil recién sembrado: consulta y semáforos', lambda: siembra_recorrido(s))
        s.go(inicio)
    s.run("Navegación completa del perfil", lambda: click_links(s, 'nav a[href]:visible', menu=True))
    if s.profile == "Ciudadano":
        for case in primary:
            s.run(f"Consulta individual {case}", lambda case=case: citizen_query(s, [case], "individual"))
        for mode in ("Alt+Enter", "pegado"):
            batch = primary if len(primary) > 1 else all_cases
            s.check(len(batch) >= 2, "Datos para consulta múltiple", f"{len(batch)} radicados distintos disponibles")
            s.run(f"Consulta múltiple {mode}", lambda mode=mode: citizen_query(s, batch, mode))
    elif s.profile == "Entidad":
        s.run("Contenido real de Entidad", lambda: entity(s, all_cases))
    else:
        s.run(f"Contenido real de {s.profile}", lambda: professional(s, all_cases))
    if s.profile == "Abogado":
        for path in files:
            s.run(f"Carga masiva {path.name}", lambda path=path: bulk_upload(s, all_cases, path))
    if s.profile == "Ciudadano":
        s.run("Documentos automáticos del estado público", lambda: documentos_estado_publico(s))
    else:
        s.run('Resumen: gráficos, prioridades y tiempos', lambda: comprobar_resumen(s))
    s.crawl()


def validate_arguments(args):
    parsed = urlsplit(args.url)
    if parsed.scheme not in ("https", "http") or not parsed.netloc or parsed.username or parsed.password:
        raise ValueError("--url debe ser una URL http(s) sin credenciales")
    if args.timeout_consulta <= 0:
        raise ValueError("--timeout-consulta debe ser positivo")
    return f"{parsed.scheme}://{parsed.netloc}/"


def validar_evidencia_video(item, visibles):
    """Solo recibe nodos visibles; el texto oculto nunca acredita presencia."""
    assert len(visibles) >= item['minimo'], f"{item['id']}: faltan elementos visibles"
    coincidencias = [n for n in visibles if item['texto'] in n['texto']]
    assert coincidencias, f"{item['id']}: falta texto {item['texto']}"
    assert not item['aviso'] or any(n['aviso'] for n in coincidencias), f"{item['id']}: falta aviso junto al elemento"


def trazo_video_visible(nodo):
    """Un trazo horizontal puede pintarse aunque su caja tenga alto cero."""
    return nodo.evaluate("""e => {
        if (!(e instanceof SVGPathElement)) return false;
        const estilo = getComputedStyle(e);
        const caja = e.getBoundingClientRect();
        return e.getClientRects().length > 0 && (caja.width > 0 || caja.height > 0)
            && estilo.visibility === 'visible' && estilo.display !== 'none'
            && estilo.stroke !== 'none' && parseFloat(estilo.strokeWidth) > 0
            && e.getTotalLength() > 0;
    }""")


def evidencia_video(page, item):
    visibles = []
    for nodo in page.locator(item['selector']).all():
        if nodo.is_visible() or trazo_video_visible(nodo):
            avisos = nodo.locator('.v-aviso')
            visibles.append({'texto': ' '.join(nodo.inner_text().split()) if item['texto'] else '',
                             'aviso': any(aviso.is_visible() for aviso in avisos.all())})
    validar_evidencia_video(item, visibles)


def paso_video(s, nombre, accion):
    try:
        accion()
        s.check(True, nombre, 'Comprobado en la página recibida del servidor')
    except Exception as error:
        s.check(False, nombre, str(error))


def preparar_video(s):
    response = s.page.goto(urljoin(s.base, 'presentacion'), wait_until='domcontentloaded')
    assert response and response.status == 200, 'Presentación sin respuesta HTTP 200'
    s.page.get_by_role('button', name='Ver todas las escenas', exact=True).click()
    expect(s.page.locator('[data-escena]:visible')).to_have_count(17)
    for summary in s.page.locator('[data-escena="14"] details:not([open]) > summary').all():
        summary.click()


def interacciones_video(s):
    bandeja = s.page.locator('[data-escena="7"]')
    buscar = bandeja.get_by_role('searchbox')
    buscar.fill('00000-31-03-000-2025-90002-00')  # FICTICIO
    expect(bandeja.locator('.v-tarjeta')).to_have_count(1)
    buscar.fill('sin coincidencias en el guion')
    expect(bandeja.get_by_role('status')).to_have_text('No hay procesos que coincidan con los filtros.')
    buscar.fill('')
    bandeja.get_by_role('button', name='Hoy', exact=True).click()
    expect(bandeja.locator('.v-tarjeta')).to_have_count(1)
    bandeja.get_by_role('button', name='No revisados', exact=True).click()
    expect(bandeja.locator('.v-tarjeta')).to_have_count(4)


def documento_video(s):
    escena = s.page.locator('[data-escena="10"]')
    escena.get_by_role('button', name='Abrir documento', exact=True).click()
    dialogo = escena.get_by_role('dialog', name='Auto que fija fecha de audiencia')
    expect(dialogo).to_be_visible()
    expect(dialogo.locator('.v-documentos aside article')).to_have_count(3)
    s.page.keyboard.press('Escape')
    expect(dialogo).not_to_be_visible()


def versiones_video(s):
    selector = s.page.get_by_label('Video de referencia', exact=True)
    selector.select_option('1')
    bandeja = s.page.locator('[data-escena="7"]')
    expect(bandeja).to_contain_text('5 meses y 28 días')
    expect(bandeja).to_contain_text('10 meses y 25 días')
    selector.select_option('2')
    expect(bandeja).to_contain_text('5 meses y 29 días')
    montaje = s.page.locator('.v-montajes')
    montaje.get_by_role('button', name='Hoy', exact=True).click()
    expect(montaje.locator('[data-montaje="video1"] article')).to_have_count(1)
    expect(montaje.locator('[data-montaje="video2"] article')).to_have_count(4)


def semaforo_video(s):
    escena = s.page.locator('[data-escena="12"]')
    escena.get_by_role('button', name='Reproducir semáforo', exact=True).click()
    for dias, color in [(20, 'verde'), (7, 'verde'), (5, 'amarillo'), (2, 'rojo'), (1, 'rojo')]:
        expect(escena.locator('.v-contador strong')).to_have_text(str(dias), timeout=10000)
        expect(escena.locator('.v-semaforo')).to_have_attribute('data-color', color)
        expect(escena.locator('.v-luz[data-encendida="true"]')).to_have_count(1)
    s.page.wait_for_timeout(2500)
    expect(escena.locator('.v-contador strong')).to_have_text('1')
    escena.get_by_role('button', name='Pausar semáforo', exact=True).click()
    expect(escena.locator('.v-contador strong')).to_have_text('1')


def sirna_video(s):
    s.page.goto(urljoin(s.base, 'presentacion/despacho'), wait_until='domcontentloaded')
    s.page.get_by_role('button', name='Verificar remitente', exact=True).click()
    expect(s.page.locator('.v-sello-sirna')).to_contain_text('Simulación · no se consultó SIRNA')
    s.page.get_by_label('Remitente', exact=True).fill('otro@example.com')
    expect(s.page.locator('.v-sello-sirna')).to_have_count(0)
    s.page.get_by_role('button', name='Verificar remitente', exact=True).click()
    expect(s.page.locator('#sirna-video [role="status"]')).to_have_text('No figura · Resultado simulado')


def requisitos_video(items):
    """Versión vigente del guion; conserva la matriz histórica del video."""
    textos = {
        'V-080': 'Bandeja · ejemplo',
        'V-085': 'Fuentes · sin consulta',
        'V-092': '11 para revisar',
        'V-094': '12 expedientes ficticios · sin consultas a las fuentes',
        'V-102': 'Por revisar · 11',
        'V-104': 'Hoy hay novedades en 2 de sus procesos. Fecha del ejemplo: 2026-12-12.',
        'V-127': '00000 31 03 000 2025 90001 00',  # // FICTICIO
        'V-129': 'DESPACHO FICTICIO DEL VIDEO',
        'V-191': 'Consulta simulada',
        'V-193': 'Abrir portal de CPNU',
        'V-194': 'Texto ilustrativo del video (no es una huella SHA-256)',
        'V-222': 'Simulación · no se consultó SIRNA',
        'V-245': 'El texto transcrito es ilustrativo; no se calculó a partir de un documento.',
    }
    return [{**item, 'texto': textos.get(item['id'], item['texto'])} for item in items]


def comprobar_video(s):
    items = requisitos_video(json.loads((ROOT / 'docs/implementacion/video-verificable.json').read_text(encoding='utf-8')))
    try:
        preparar_video(s)
    except Exception as error:
        for item in items:
            s.check(False, f"Video {item['id']}: {item['elemento']}", f'Preparación fallida: {error}')
        return
    for item in items:
        paso_video(s, f"Video {item['id']}: {item['elemento']}", lambda item=item: evidencia_video(s.page, item))
    paso_video(s, 'Video: buscar y filtrar', lambda: interacciones_video(s))
    paso_video(s, 'Video: abrir y cerrar documento', lambda: documento_video(s))
    paso_video(s, 'Video: versiones y montaje Hoy', lambda: versiones_video(s))
    paso_video(s, 'Video: contador, luces y pausa del semáforo', lambda: semaforo_video(s))
    paso_video(s, 'Video: SIRNA positivo, edición y negativo', lambda: sirna_video(s))


def run_video_sessions(browser, report, base, timeout, dispositivo='todos'):
    for size in dispositivos(dispositivo):
        session = Session(browser, report, base, size, 'Ciudadano', Pace(), timeout)
        try:
            comprobar_video(session)
        finally:
            session.context.close()


def run_sessions(browser, report, base, cases, files, timeout, dispositivo='todos'):
    primary, all_cases = cases
    pace = Pace()
    for size in dispositivos(dispositivo):
        for profile in PROFILES:
            session = Session(browser, report, base, size, profile, pace, timeout)
            try:
                exercise(session, primary, all_cases, files)
            except Exception as error:
                report.add(False, "Recorrido interrumpido", str(error), session)
            finally:
                session.context.close()


def main():
    # Los diagnósticos de Playwright contienen Unicode incluso en Windows.
    # Una falla de la aplicación no debe interrumpir la escritura del informe.
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", required=True)
    parser.add_argument('--dispositivo', choices=('escritorio', 'celular', 'todos'), default='todos', help='Permite ejecutar escritorio y celular en procesos separados; por omisión comprueba ambos')
    parser.add_argument('--solo-video', action='store_true', help='Comprueba presentación en escritorio y celular sin consultar expedientes')
    parser.add_argument("--timeout-consulta", type=int, default=180, help="Espera base por lote, en segundos (más 3 s por fila)")
    args = parser.parse_args()
    report = Report()
    try:
        base = validate_arguments(args)
        with tempfile.TemporaryDirectory(prefix="atalaya-qa-") as directory, sync_playwright() as playwright:
            browser = playwright.chromium.launch(headless=True)
            try:
                run_video_sessions(browser, report, base, args.timeout_consulta, args.dispositivo)
                if not args.solo_video:
                    primary, all_cases = read_cases()
                    report.add(True, 'Datos de aceptación', f'Ciudadano: {len(primary)}; Excel: {len(all_cases)} radicados únicos')
                    files = [excel_file(Path(directory), all_cases, header) for header in (False, True)]
                    run_sessions(browser, report, base, (primary, all_cases), files, args.timeout_consulta, args.dispositivo)
            finally:
                browser.close()
    except Exception as error:
        report.add(False, "Preparación o ejecución", str(error))
    return report.finish()


if __name__ == "__main__":
    sys.exit(main())
