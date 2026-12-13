"""Genera el instructivo de uso de Atalaya en dos páginas (HTML -> PDF con Chromium)."""
import pathlib, re

AQUI = pathlib.Path(__file__).resolve().parent
MARCA = AQUI.parent / "diseno" / "marca" / "atalaya-horizontal-govcol.svg"
logo = re.sub(r"<\?xml[^>]*>|<!--.*?-->", "", MARCA.read_text(encoding="utf-8"), flags=re.S)
logo = re.sub(r"<rect[^>]*/>", "", logo)

def recorte(archivo, arriba, alto, ancho_mm):
    # recorta una captura de 1280 px de ancho: muestra 'alto' px desde 'arriba'
    escala = ancho_mm / 1280
    return (f'<div class="cap" style="width:{ancho_mm}mm;height:{alto*escala:.1f}mm">'
            f'<img src="{archivo}" style="width:{ancho_mm}mm;margin-top:-{arriba*escala:.1f}mm"></div>')

html = f"""<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Atalaya GovCol: instructivo de uso</title>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600&family=IBM+Plex+Sans:wght@400;600;700&family=Source+Serif+4:wght@600;700&display=block" rel="stylesheet">
<style>
@page {{ size: A4 landscape; margin: 0; }}
* {{ box-sizing: border-box; }}
html, body {{ margin: 0; }}
body {{ font-family: "IBM Plex Sans", sans-serif; color: #0E192E; font-size: 8.9pt; line-height: 1.38; }}
.hoja {{ width: 297mm; height: 210mm; padding: 9mm 12mm 8mm; position: relative; overflow: hidden; page-break-after: always; }}
.hoja:last-child {{ page-break-after: auto; }}
.franja {{ position: absolute; left: 0; top: 0; right: 0; height: 2.2mm; background: #1B2A49; }}
.franja:after {{ content: ""; position: absolute; left: 12mm; top: 0; width: 22mm; height: 2.2mm; background: #F2B704; }}
.cuerpo {{ column-count: 2; column-gap: 9mm; column-fill: auto; height: 168mm; }} .cuerpo h2, .cuerpo table, .cuerpo .cap, .cuerpo .sem, .cuerpo .aviso, .cuerpo li {{ break-inside: avoid; }} .cuerpo h2 {{ break-after: avoid; }}
header {{ display: flex; align-items: center; justify-content: space-between; border-bottom: 0.7pt solid #D0D8E7; padding-bottom: 3mm; margin-bottom: 3.6mm; }}
header svg {{ height: 12mm; width: auto; }}
.tit {{ text-align: right; }}
h1 {{ font-family: "Source Serif 4", Georgia, serif; font-size: 18pt; margin: 0; color: #1B2A49; }}
.url {{ font-family: "IBM Plex Mono", monospace; font-size: 9pt; color: #1B2A49; background: #FBF1D6; border: 0.6pt solid #F2B704; border-radius: 1mm; padding: .5mm 2mm; display: inline-block; margin-top: 1mm; }}
h2 {{ font-family: "Source Serif 4", Georgia, serif; font-size: 12.4pt; color: #1B2A49; margin: 3.4mm 0 1.6mm; display: flex; align-items: center; gap: 2mm; }}
h2 .n {{ font-family: "IBM Plex Sans", sans-serif; background: #1B2A49; color: #fff; font-size: 8.4pt; width: 5.4mm; height: 5.4mm; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; }}
p {{ margin: 0 0 1.4mm; }}
ol, ul {{ margin: 0 0 1.4mm; padding-left: 4.6mm; }} li {{ margin-bottom: .6mm; }}
b {{ color: #1B2A49; }}
.mono {{ font-family: "IBM Plex Mono", monospace; font-size: 8.3pt; }}
.cap {{ overflow: hidden; border: 0.7pt solid #AFBBD1; border-radius: 1.6mm; margin: 1.4mm 0 1.8mm; box-shadow: 0 .6mm 1.8mm rgba(14,25,46,.12); }}
.cap img {{ display: block; }}
table {{ width: 100%; border-collapse: collapse; margin: 1mm 0 1.6mm; }}
th {{ text-align: left; background: #1B2A49; color: #fff; font-size: 8.3pt; padding: 1.4mm 2mm; }}
td {{ border-bottom: 0.6pt solid #D0D8E7; padding: 1.4mm 2mm; vertical-align: top; }}
td:first-child {{ font-weight: 700; color: #1B2A49; white-space: nowrap; }}
.ruta {{ font-family: "IBM Plex Mono", monospace; font-size: 7.8pt; color: #4A5B7B; }}
.dos {{ display: grid; grid-template-columns: 1fr 1fr; gap: 5mm; }}
.aviso {{ border-left: 1.4mm solid #F2B704; background: #FBF1D6; padding: 2mm 3mm; border-radius: 0 1.4mm 1.4mm 0; margin: 2mm 0; }}
.sem {{ display: flex; flex-direction: column; gap: 1.2mm; margin: 1mm 0 1.6mm; }}
.s {{ display: flex; gap: 2.4mm; align-items: flex-start; }}
.s .e {{ flex: none; width: 31mm; font-weight: 700; padding: .8mm 2mm; border-radius: 1mm; border-left: 1.2mm solid; }}
.v {{ background: #E5F4EA; color: #145A2E; border-color: #1E8A46 !important; }}
.a {{ background: #FBF1D6; color: #7A4F00; border-color: #F2B704 !important; }}
.r {{ background: #FBE3E1; color: #8E1B12; border-color: #C8352A !important; }}
.x {{ background: #3B0D0A; color: #fff; border-color: #C8352A !important; }}
.g {{ background: #EEF1F6; color: #374767; border-color: #8796B2 !important; }}
.fases {{ display: flex; gap: 1mm; margin: 1.6mm 0 .6mm; }}
.fases div {{ flex: 1; height: 3mm; border-radius: .8mm; }}
footer {{ position: absolute; left: 12mm; right: 12mm; bottom: 5mm; border-top: 0.6pt solid #D0D8E7; padding-top: 1.6mm; display: flex; justify-content: space-between; font-size: 7.4pt; color: #4A5B7B; }}
</style></head><body>

<section class="hoja"><div class="franja"></div>
<header>{logo}<div class="tit"><h1>Instructivo de uso</h1><span class="url">atalayagovcol.tech/presentacion</span></div></header>
<div class="cuerpo">

<p>Atalaya reúne en una sola bandeja las novedades de procesos judiciales que hoy están dispersas en varias plataformas públicas de la Rama Judicial y del Consejo de Estado. Así se prueba en pocos minutos.</p>

<h2><span class="n">1</span>Entrar</h2>
<ol>
<li>Abra <b>atalayagovcol.tech/presentacion</b> desde un computador o un celular.</li>
<li>No necesita cuenta ni contraseña: los cuatro perfiles de ejemplo ya están cargados con procesos públicos reales.</li>
<li>La franja gris superior recuerda que Atalaya es un proyecto independiente y no un sitio oficial.</li>
</ol>

<h2><span class="n">2</span>Elegir el perfil</h2>
<p>En la parte superior, en <b>Ver la plataforma como</b>, toque el perfil que quiere revisar. El botón oscuro indica el perfil activo. Puede cambiar de perfil en cualquier momento.</p>
{recorte("cap-inicio.png", 82, 140, 130)}
<table>
<tr><th style="width:23mm">Perfil</th><th>Qué ve y qué puede hacer</th></tr>
<tr><td>Ciudadano</td><td>Consulta pública sin cuenta: uno o varios radicados, o un archivo Excel. Abre la ficha de cada proceso. <span class="ruta">/consulta</span></td></tr>
<tr><td>Abogado</td><td>Su bandeja con los procesos que vigila, el contador de pendientes y los filtros <b>Hoy</b>, <b>No revisados</b>, <b>Especialidad</b> y <b>Fuente</b>. También la agenda de audiencias, los términos y la carga de varios procesos. <span class="ruta">/bandeja · /agenda · /terminos</span></td></tr>
<tr><td>Entidad</td><td>Administra sus dependencias. Cada dependencia tiene abogados y cada abogado tiene sus procesos, así que la entidad ve qué procesos lleva cada dependencia. <span class="ruta">/entidad</span></td></tr>
<tr><td>Juzgado</td><td>Vista de la Rama Judicial con los procesos del despacho y la verificación del abogado en el registro oficial (SIRNA). <span class="ruta">/despacho</span></td></tr>
</table>

<h2><span class="n">3</span>Buscar un proceso</h2>
<ul>
<li>La casilla <b>Buscar proceso</b> está siempre arriba, en todas las páginas. Escriba o pegue el radicado de 23 dígitos; acepta espacios y guiones. Toque <b>Buscar</b>.</li>
<li>El botón <b>Volver</b> regresa a la pantalla anterior y, dentro de la ficha, <b>Buscar otro proceso</b> lleva a una nueva consulta.</li>
</ul>

<h2><span class="n">4</span>Consultar varios procesos o un Excel</h2>
{recorte("cap-consulta2.png", 255, 355, 130)}
<ul>
<li>Escriba un radicado por renglón, pegue una columna copiada de Excel, toque <b>Subir Excel</b> o arrastre el archivo. No hay plantilla obligatoria: Atalaya encuentra la columna con radicados de 23 dígitos.</li>
<li>Se consultan hasta 20 procesos por envío; los demás quedan listos para el siguiente. En Excel, formatee la columna de radicados como texto para que no se pierdan dígitos.</li>
<li>La tabla muestra despacho, fuente con hora de consulta, última actuación y número de actuaciones. Toque el radicado para abrir la ficha.</li>
</ul>
</div>
<footer><span>Atalaya GovCol · proyecto independiente presentado al reto de la Rama Judicial, GovTech Hackathon 2026</span><span>Página 1 de 2</span></footer>
</section>

<section class="hoja"><div class="franja"></div>
<div class="cuerpo" style="height:180mm">
<h2 style="margin-top:0"><span class="n">5</span>Leer la ficha: la línea de fases</h2>
{recorte("cap-ficha.png", 190, 320, 130)}
<p>Cada barra es una etapa del tipo de proceso. Las etapas cumplidas van en <b>azul noche</b>, la etapa actual en <b>azul resaltado</b> y las que faltan en <b>gris</b>. La píldora amarilla resume el avance: <i>Vas al inicio</i>, <i>Vas en la mitad</i> o <i>Vas cerca del final</i>. Debajo se lee «Fase 4 de 11», la etapa que sigue y cuántas faltan.</p>
<p>Al abrir <b>Actuaciones que sustentan</b> se ven las actuaciones reales del despacho que llevaron a esa fase, con su fecha y su texto literal. Atalaya estima la fase a partir de esas actuaciones; siempre debe confirmarse en el expediente.</p>

<h2><span class="n">6</span>El semáforo de términos</h2>
<p>Cada color va con una palabra y una forma, para que se entienda también sin distinguir colores.</p>
<div class="sem">
<div class="s"><span class="e v">● A tiempo</span><span>El término publicado todavía tiene margen.</span></div>
<div class="s"><span class="e a">◆ Atención</span><span>Se acerca el vencimiento. En la bandeja figura como <b>Por vencerse</b>: hoy o dentro de los próximos cinco días calendario.</span></div>
<div class="s"><span class="e r">▲ Vence pronto</span><span>Quedan muy pocos días; conviene atenderlo primero.</span></div>
<div class="s"><span class="e x">■ Vencido</span><span>La fecha publicada ya pasó. Confirme si el plazo sigue vigente.</span></div>
<div class="s"><span class="e g">○ Sin confirmar</span><span>La fuente no publica un dato de plazo para este proceso. Confirme en el portal oficial.</span></div>
</div>

<div>
<div>
<h2><span class="n">7</span>De dónde sale cada dato</h2>
<ul>
<li>Cada actuación indica su fuente (CPNU, SAMAI, Publicaciones Procesales, Sistema de Audiencias) y la fecha y hora de la consulta, en hora de Colombia.</li>
<li>El <b>sello de procedencia</b> guarda una huella digital SHA-256 y el enlace <b>Verificar en la fuente oficial</b>.</li>
<li>Atalaya distingue tres situaciones que nunca mezcla: <i>sin cambios</i>, <i>no se pudo consultar</i> y <i>fuera de cobertura</i>.</li>
</ul>
</div>
<div>
<h2><span class="n">8</span>Recorrido del video</h2>
<ul>
<li>En <b>/presentacion</b> elija el video de referencia y toque <b>Reproducir presentación</b>, o salte a una escena con el selector.</li>
<li>El panel lateral derecho permite agrandar o reducir la letra y activar el alto contraste.</li>
<li>Las escenas que usan expedientes ilustrativos lo dicen en pantalla.</li>
</ul>
</div>
</div>

<h2><span class="n">9</span>Tenga en cuenta</h2>
<div class="aviso">
<ul style="margin:0">
<li>Atalaya no es un canal oficial de notificación ni hace el cómputo oficial de términos. La fase y el semáforo son orientativos; lo que vale es lo que publica el despacho.</li>
<li>Los procesos que agregue en un perfil se guardan en el navegador del equipo que usa. En otro equipo no aparecerán.</li>
<li>Las consultas se hacen en vivo contra las fuentes públicas. Si una fuente no responde, Atalaya lo informa y muestra la hora del último dato disponible.</li>
<li>Hay un cupo diario de consultas para proteger el servicio.</li>
</ul>
</div>
</div>
<footer><span>Sergio Marroquín Cabrera · Dirección del proyecto Atalaya GovCol</span><span>Página 2 de 2</span></footer>
</section>
</body></html>"""
(AQUI / "instructivo.html").write_text(html, encoding="utf-8")
print("ok")
