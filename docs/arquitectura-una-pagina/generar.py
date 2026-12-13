import json, re, pathlib, sys

S = pathlib.Path(r"C:/Users/FGN/AppData/Local/Temp/claude/s/452108493658/scratchpad")
OUT = pathlib.Path(sys.argv[1])
PKG = S / "iconos" / "package"
data = json.loads((PKG / "data" / "simple-icons.json").read_text(encoding="utf-8"))
datos = data if isinstance(data, list) else data.get("icons", [])
hexes = {}
for d in datos:
    slug = d.get("slug") or re.sub(r"[^a-z0-9]", "", d["title"].lower())
    hexes[slug] = d["hex"]

def logo(slug, size=18, color=None):
    svg = (PKG / "icons" / f"{slug}.svg").read_text(encoding="utf-8")
    path = re.search(r'<path d="([^"]+)"', svg).group(1)
    c = color or "#" + hexes.get(slug, "FFFFFF")
    # marcas negras se vuelven blancas sobre fondo oscuro
    if c.upper() in ("#000000", "#181717", "#111111"):
        c = "#F5F7FA"
    return f'<svg class="lg" width="{size}" height="{size}" viewBox="0 0 24 24"><path fill="{c}" d="{path}"/></svg>'

def chip(slug, texto, size=15):
    return f'<span class="chip">{logo(slug, size)}{texto}</span>'

LOGO = re.sub(r"<\?xml[^>]*>|<!--.*?-->", "", (pathlib.Path(r"C:/Users/FGN/02 Personal Claude Code Repositorio Sergio/12 Atalaya GovCol/docs/diseno/marca/atalaya-horizontal-negativo-govcol.svg").read_text(encoding="utf-8")), flags=re.S)
LOGO = re.sub(r"<rect[^>]*/>", "", LOGO)
html = f"""<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Atalaya GovCol: arquitectura técnica</title>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600&family=IBM+Plex+Sans:wght@400;600;700&family=Source+Serif+4:wght@600;700&display=block" rel="stylesheet"><style>
@page {{ size: A4 landscape; margin: 0; }}
* {{ box-sizing: border-box; }}
html, body {{ margin: 0; }}
body {{ width: 297mm; height: 209mm; background: #0E192E; color: #F4F6FA; font-family: "IBM Plex Sans", "Segoe UI", sans-serif; font-size: 8.6pt; line-height: 1.28; padding: 7mm 9mm 5mm; position: relative; overflow: hidden; }}
body:before {{ content: ""; position: absolute; inset: 0; background-image: radial-gradient(#1F2E4D 0.6pt, transparent 0.7pt); background-size: 5mm 5mm; opacity: .9; }}
.capa {{ position: relative; }}
.mono {{ font-family: "IBM Plex Mono", Consolas, monospace; }}
header {{ display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 0.6pt solid #2E3D5C; padding-bottom: 2mm; margin-bottom: 2.4mm; }}
h1 {{ margin: 0; font-family: "Source Serif 4", Georgia, serif; font-size: 18pt; font-weight: 700; }}
.marca {{ display:flex; align-items:center; gap:4mm; }} .marca svg {{ height: 13mm; width:auto; }} .divisor {{ width:0.6pt; height:11mm; background:#374767; }}
h1 span {{ color: #F2B704; }}
.lema {{ color: #B4BAC7; font-size: 9pt; margin-top: .8mm; }}
.estado {{ display: flex; gap: 2mm; }}
.badge {{ white-space: nowrap; border: 0.6pt solid #374767; border-radius: 1.2mm; padding: 1mm 2.2mm; font-size: 8pt; color: #C9D4E5; background: #15233F; }}
.badge b {{ color: #3DDC84; }}
.ok:before {{ content: "● "; color: #3DDC84; }}
.flujo {{ display: grid; grid-template-columns: 42mm 6mm 1fr 6mm 76mm; align-items: stretch; }}
.panel {{ background: #15233F; border: 0.7pt solid #374767; border-radius: 2.2mm; padding: 2.6mm 3mm; }}
.panel h2 {{ margin: 0 0 2mm; font-size: 8pt; letter-spacing: 1.2pt; text-transform: uppercase; color: #F2B704; display: flex; align-items: center; gap: 1.6mm; }}
.panel h2 .num {{ background: #F2B704; color: #0E192E; border-radius: .8mm; padding: 0 1.3mm; font-weight: 800; }}
.flecha {{ display: flex; flex-direction: column; justify-content: center; align-items: center; color: #F2B704; font-size: 13pt; }}
.flecha small {{ font-size: 6.2pt; color: #8796B2; writing-mode: vertical-rl; transform: rotate(180deg); margin-top: 1mm; letter-spacing: .4pt; }}
.perfil {{ border: 0.6pt solid #2E3D5C; border-left: 1.4mm solid #2F5FC4; border-radius: 1.4mm; padding: 1.4mm 2mm; margin-bottom: 1.6mm; background: #111D35; }}
.perfil b {{ display: block; font-size: 9.2pt; }}
.perfil span {{ color: #B4BAC7; font-size: 7.6pt; }}
.entrada {{ margin-top: 2mm; font-size: 7.4pt; color: #B4BAC7; }}
.entrada .mono {{ color: #F2B704; }}
.app-top {{ display: flex; align-items: center; justify-content: space-between; margin-bottom: 2mm; }}
.chips {{ display: flex; flex-wrap: wrap; gap: 1.4mm; }}
.chip {{ display: inline-flex; align-items: center; gap: 1.2mm; background: #0F1A31; border: 0.6pt solid #2E3D5C; border-radius: 1.2mm; padding: .7mm 1.8mm; font-size: 7.8pt; white-space: nowrap; }}
.lg {{ flex: none; }}
.malla {{ display: grid; grid-template-columns: 1fr 1fr; gap: 2mm; }}
.mod {{ border: 0.6pt solid #2E3D5C; border-radius: 1.6mm; padding: 1.8mm 2.2mm; background: #111D35; }}
.mod h3 {{ margin: 0 0 1mm; font-size: 8.6pt; color: #FFFFFF; }}
.mod ul {{ margin: 0; padding-left: 3.6mm; color: #C9CFDA; font-size: 7.6pt; }}
.mod li {{ margin-bottom: .35mm; }}
.mod li::marker {{ color: #F2B704; }}
.ruta {{ font-family: "IBM Plex Mono", Consolas, monospace; font-size: 7.4pt; color: #A9C4F5; }}
.verbo {{ color: #3DDC84; font-weight: 700; margin-right: 1mm; }}
.fuente {{ display: flex; gap: 2mm; align-items: center; border: 0.6pt solid #374767; border-radius: 1.6mm; padding: 1mm 2mm; margin-bottom: .9mm; background: #111D35; }}
.sello {{ flex: none; width: 8.4mm; height: 7mm; border-radius: 1.4mm; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 6.4pt; color: #0E192E; }}
.fuente b {{ font-size: 8.6pt; }}
.fuente .host {{ display: block; font-family: "IBM Plex Mono", Consolas, monospace; font-size: 6.6pt; color: #A9C4F5; overflow-wrap: anywhere; }}
.fuente .d {{ color: #B4BAC7; font-size: 7.2pt; }}
.abajo {{ display: grid; grid-template-columns: 1.05fr 1fr 1.35fr; gap: 3mm; margin-top: 2.2mm; }}
.pend {{ border-style: dashed !important; }}
.tag {{ font-size: 6.6pt; padding: .2mm 1.3mm; border-radius: .8mm; margin-left: 1mm; vertical-align: middle; }}
.prod {{ background: #12351F; color: #3DDC84; }}
.pil {{ background: #3A2F0B; color: #F2B704; }}
.pipe {{ display: flex; align-items: center; gap: 1.2mm; flex-wrap: wrap; margin-top: 1mm; }}
.paso {{ display: inline-flex; align-items: center; gap: 1.1mm; background: #0F1A31; border: 0.6pt solid #2E3D5C; border-radius: 1.2mm; padding: .9mm 1.6mm; font-size: 7.4pt; }}
.paso.ok2 {{ border-color: #2C6B45; }}
.sep {{ color: #F2B704; }}
p.t {{ margin: 1mm 0 0; color: #C9CFDA; font-size: 7.6pt; }}
footer {{ margin-top: 1.6mm; display: flex; gap: 6mm; justify-content: space-between; color: #8796B2; font-size: 7pt; border-top: 0.6pt solid #2E3D5C; padding-top: 1.6mm; }}
</style></head><body><div class="capa">
<header>
 <div class="marca">{LOGO}<div class="divisor"></div><div><h1>Arquitectura técnica</h1>
 <div class="lema">Bandeja única de novedades judiciales sobre fuentes públicas de la Rama Judicial.</div></div></div>
 <div class="estado"><span class="badge ok">En producción</span><span class="badge mono">atalayagovcol.tech</span><span class="badge">13 dic 2026</span></div>
</header>

<div class="flujo">
 <div class="panel"><h2><span class="num">1</span>Usuarios</h2>
  <div class="perfil"><b>Ciudadano</b><span>Consulta pública, sin cuenta</span></div>
  <div class="perfil"><b>Abogado</b><span>Mis procesos · agenda · términos</span></div>
  <div class="perfil"><b>Entidad</b><span>Dependencias → abogados → procesos</span></div>
  <div class="perfil"><b>Juzgado</b><span>Procesos del despacho</span></div>
  <div class="entrada">Escritorio y celular. Entrada: radicado de <span class="mono">23</span> dígitos, varios radicados o archivo <span class="mono">.xlsx/.csv</span>.</div>
 </div>
 <div class="flecha">➜<small>HTTPS · TLS</small></div>

 <div class="panel"><div class="app-top"><h2 style="margin:0"><span class="num">2</span>Aplicación web</h2>
   <div class="chips">{chip("vercel","Vercel")}{chip("nextdotjs","Next.js 16")}{chip("react","React")}{chip("typescript","TypeScript")}{chip("tailwindcss","Tailwind 4")}</div></div>
  <div class="malla">
   <div class="mod"><h3>Interfaz · App Router</h3><ul>
    <li>Selector de perfil y bienvenida</li><li>Buscar proceso fijo en la cabecera · Volver</li>
    <li>Mis procesos, bandeja, agenda, Entidad, Juzgado</li><li>Ficha con línea de fases y semáforo</li>
    <li>Carga masiva en Web Worker, sin bloquear la pantalla</li></ul></div>
   <div class="mod"><h3>Rutas de servidor</h3>
    <div class="ruta"><span class="verbo">GET</span>/api/consulta</div>
    <div class="ruta"><span class="verbo">GET</span>/api/publicaciones</div>
    <div class="ruta"><span class="verbo">GET</span>/api/audiencias</div>
    <div class="ruta"><span class="verbo">GET</span>/api/documentos-samai</div>
    <div class="ruta"><span class="verbo">POST</span>/api/sellos <span style="color:#B4BAC7">· huella SHA-256</span></div></div>
   <div class="mod"><h3>Motor de reglas</h3><ul>
    <li>Fase inferida de las actuaciones, por tipo de proceso</li><li>Semáforo en días hábiles con festivos de Colombia</li>
    <li>Estados que no se mezclan: sin cambios · no consultado · fuera de cobertura</li></ul></div>
   <div class="mod"><h3>Seguridad y cupos</h3><ul>
    <li>Cupos por persona, por día y por lote</li><li>Validación de radicados y de enlaces externos</li>
    <li>Claves solo en variables del servidor</li><li>Sin cédulas ni correos personales</li></ul></div>
  </div>
 </div>
 <div class="flecha">➜<small>fetch · caché · sello de hora</small></div>

 <div class="panel"><h2><span class="num">3</span>Fuentes: las 6 del reto y complementarias</h2>
  <div class="fuente"><div class="sello" style="background:#F2B704">CPNU</div><div><b>CPNU · Consulta de Procesos</b><span class="host">consultaprocesos.ramajudicial.gov.co</span></div></div>
  <div class="fuente"><div class="sello" style="background:#A9C4F5">API</div><div><b>Croma</b> <span class="d">· intermediario de datos del reto</span><span class="host">cases-by-radicado → CPNU · SAMAI</span></div></div>
  <div class="fuente"><div class="sello" style="background:#3DDC84">CE</div><div><b>SAMAI · Consejo de Estado</b><span class="host">samai.consejodeestado.gov.co</span></div></div>
  <div class="fuente"><div class="sello" style="background:#C9A7FF">PP</div><div><b>Publicaciones Procesales</b><span class="host">publicacionesprocesales.ramajudicial.gov.co</span></div></div>
  <div class="fuente"><div class="sello" style="background:#FF9F6B">AUD</div><div><b>Sistema de Audiencias</b><span class="host">audiencias.ramajudicial.gov.co</span></div></div>
  <div class="fuente"><div class="sello" style="background:#F4F6FA">SIRNA</div><div><b>SIRNA · registro de abogados</b> <span class="d">· enlace oficial</span></div></div>
  <div class="fuente pend"><div class="sello" style="background:#B4BAC7">SGDEA</div><div><b>Expediente electrónico</b> <span class="d">· enlace al expediente, sin copiar sus documentos</span></div></div>
  <div class="fuente pend"><div class="sello" style="background:#B4BAC7">SIUGJ</div><div><b>SIUGJ · gestión judicial</b> <span class="d">· enlace; sin consulta automática aún</span></div></div>
  <div class="fuente pend"><div class="sello" style="background:#B4BAC7">@</div><div><b>Correo del despacho</b> <span class="d">· piloto: reenvío al buzón de Atalaya y</span><span class="host">emails-by-court (Croma)</span></div></div>
 </div>
</div>

<div class="abajo">
 <div class="panel"><h2><span class="num">4</span>Datos</h2>
  <div class="mod" style="margin-bottom:1.6mm"><h3>Navegador <span class="tag prod">hoy</span></h3><p class="t" style="margin:0">Almacenamiento local separado por cuenta y perfil.</p></div>
  <div class="mod pend"><h3>{logo("supabase",13)} Supabase · {logo("postgresql",13)} PostgreSQL <span class="tag pil">piloto</span></h3><p class="t" style="margin:0">Seguridad por fila, región São Paulo, 6 migraciones listas para el convenio.</p></div>
 </div>
 <div class="panel"><h2><span class="num">5</span>Núcleo de reglas</h2>
  <div class="chips">{chip("python","Python 3.12")}{chip("uv","uv")}{chip("sqlalchemy","SQLAlchemy · Alembic")}{chip("pytest","pytest")}</div>
  <p class="t">Conectores, fases normativas por tipo de proceso, términos, permisos y cifrado. Base del procesamiento programado del piloto.</p>
  <div class="mod pend" style="margin-top:1.6mm"><h3>Siguiente fase <span class="tag pil">piloto</span></h3><p class="t" style="margin:0">{logo("resend",11)} Informe diario por correo · revisión programada en días hábiles · cola con libro de créditos.</p></div>
 </div>
 <div class="panel"><h2><span class="num">6</span>Integración y despliegue continuos</h2>
  <div class="pipe">
   <span class="paso">{logo("github",13)}GitHub</span><span class="sep">›</span>
   <span class="paso">{logo("pnpm",13)}pnpm</span><span class="sep">›</span>
   <span class="paso ok2">lint · tipos</span><span class="sep">›</span>
   <span class="paso ok2">{logo("nodedotjs",13)}pruebas web</span><span class="sep">›</span>
   <span class="paso ok2">{logo("pytest",13)}pruebas Python</span><span class="sep">›</span>
   <span class="paso ok2">datos ficticios</span><span class="sep">›</span>
   <span class="paso ok2">compilación</span><span class="sep">›</span>
   <span class="paso">{logo("vercel",13)}producción</span>
  </div>
  <p class="t">Después de cada despliegue, una prueba de punta a punta con Playwright recorre producción en escritorio y celular con los cuatro perfiles, procesos reales y carga de Excel. Nada se publica si una verificación falla.</p>
 </div>
</div>

<footer><span>Recuadro continuo: en producción. Recuadro punteado: diseñado, pendiente de convenio o piloto. La fase y el semáforo son orientativos y no reemplazan el cómputo oficial de términos. Logotipos: Simple Icons (CC0); marcas de sus titulares.</span><span style="white-space:nowrap">Sergio Marroquín Cabrera · Dirección del proyecto</span></footer>
</div></body></html>"""
OUT.write_text(html, encoding="utf-8")
print("ok")
