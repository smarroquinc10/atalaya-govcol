"""Atalaya, marca v2 (revisión adversarial).
- Logotipo y descriptor TRAZADOS A CONTORNOS (HarfBuzz para el espaciado, fontTools para los contornos):
  ya no dependen de que Montserrat esté instalada.
- Dos juegos de descriptor: GOVCOL (fiel a la lámina) y VIGILANCIA PROCESAL.
- Manecilla larga acortada a 11,6 (m4). Ícono con borde interior (m6). Favicon con anillo en oscuro (M9).
- Propuestas para Camila: logotipo A (Montserrat 640, -2,5 %), B (Source Serif 4 Semibold) y símbolo grabado (G4).
Unidad u = grosor del párpado = 10 unidades SVG."""
import math, sys, pathlib
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

OUT = pathlib.Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
PROP = OUT / 'propuestas'; PROP.mkdir(exist_ok=True)
FD = pathlib.Path(sys.argv[2])
MONT = FD / 'Montserrat[wght].ttf'; SERIF = FD / 'SourceSerif4[opsz,wght].ttf'
NOCHE, AMBAR, GRIS, BLANCO, NEGRO = '#1B2A49', '#F2B704', '#565E72', '#FFFFFF', '#000000'
GRIS_OSC = '#B4BAC7'
U = 10.0

def f(v): return f"{v:.2f}".rstrip('0').rstrip('.')

# ---------------------------------------------------------------- texto a contornos
_cache = {}
def fuente(path, ejes):
    k = (str(path), tuple(sorted(ejes.items())))
    if k not in _cache:
        tt = instantiateVariableFont(TTFont(path), dict(ejes))
        blob = hb.Blob.from_file_path(str(path)); face = hb.Face(blob); hf = hb.Font(face)
        hf.set_variations(dict(ejes))
        _cache[k] = (tt, hf, tt['head'].unitsPerEm)
    return _cache[k]

def contornos(texto, path, ejes, size, ls, x0=0.0, y0=0.0):
    """Devuelve (d, tinta_xmin, tinta_xmax, avance). ls = interletrado en unidades SVG, tras cada glifo salvo el último."""
    tt, hf, upm = fuente(path, ejes)
    buf = hb.Buffer(); buf.add_str(texto); buf.guess_segment_properties()
    hb.shape(hf, buf, {"kern": True, "liga": False})
    gs = tt.getGlyphSet(); order = tt.getGlyphOrder()
    k = size / upm
    pen = SVGPathPen(gs, ntos=lambda v: f(v))
    bp = BoundsPen(gs)
    x = x0
    n = len(buf.glyph_infos)
    for i, (info, pos) in enumerate(zip(buf.glyph_infos, buf.glyph_positions)):
        name = order[info.codepoint]
        t = (k, 0, 0, -k, x + pos.x_offset * k, y0 - pos.y_offset * k)
        gs[name].draw(TransformPen(pen, t)); gs[name].draw(TransformPen(bp, t))
        x += pos.x_advance * k + (ls if i < n - 1 else 0)
    xmin, _, xmax, _ = bp.bounds
    return pen.getCommands(), xmin, xmax, x - x0

def ajustar_ls(texto, path, ejes, size, ancho_objetivo):
    """Interletrado que hace que la tinta del texto mida ancho_objetivo."""
    _, a0, b0, _ = contornos(texto, path, ejes, size, 0)
    _, a1, b1, _ = contornos(texto, path, ejes, size, 1)
    w0, w1 = b0 - a0, b1 - a1
    return (ancho_objetivo - w0) / (w1 - w0)

# ---------------------------------------------------------------- símbolo
A_ = 88.77; H_ = 46.64; TH = math.radians(48.3); K1 = 0.17*A_; K2 = 0.49*A_
R_ANILLO = 28.64
T_FINO = 7.0
R_ARCO = 23.64 - 2.0 - T_FINO/2          # 18,14
L_LARGA = 11.6                             # m4: antes 12,64; holgura con el arco de 0,2 u a 0,3 u
L_CORTA = 8.6
ANG_ARCO = (0, 72); ANG_CORTA = 120

def ctrl(cx, cy, s=1.0):
    a, h, k1, k2 = A_*s, H_*s, K1*s, K2*s
    c1x, c1y = a - k1*math.cos(TH), k1*math.sin(TH)
    return a, h, k1, k2, c1x, c1y

def parpado(cx, cy, s=1.0):
    a, h, k1, k2, c1x, c1y = ctrl(cx, cy, s)
    P = lambda x, y: f"{f(cx+x)} {f(cy+y)}"
    return (f"M{P(-a,0)} C{P(-c1x,-c1y)} {P(-k2,-h)} {P(0,-h)} C{P(k2,-h)} {P(c1x,-c1y)} {P(a,0)} "
            f"C{P(c1x,c1y)} {P(k2,h)} {P(0,h)} C{P(-k2,h)} {P(-c1x,c1y)} {P(-a,0)} Z")

def polar(cx, cy, r, deg):
    t = math.radians(deg); return cx + r*math.sin(t), cy - r*math.cos(t)

def simbolo(cx, cy, s=1.0, linea=NOCHE, acento=AMBAR, mono=False, indice=False, parpado_d=None):
    g = U*s; gf = T_FINO*s
    ga = (5.0 if mono else T_FINO)*s
    ra = (23.64 - 3.4 - 2.5) if mono else R_ARCO
    x0, y0 = polar(cx, cy, ra*s, ANG_ARCO[0]); x1, y1 = polar(cx, cy, ra*s, ANG_ARCO[1])
    lx, ly = polar(cx, cy, L_LARGA*s, 0); sx, sy = polar(cx, cy, L_CORTA*s, ANG_CORTA)
    lid = (f'    <path d="{parpado_d}" fill="{linea}" fill-rule="evenodd"/>' if parpado_d else
           f'    <path d="{parpado(cx, cy, s)}" fill="none" stroke="{linea}" stroke-width="{f(g)}" stroke-linejoin="round"/>')
    marcas = ''
    if indice:
        for ang in (90, 180, 270):
            a0 = polar(cx, cy, 17.6*s, ang); a1 = polar(cx, cy, 21.64*s, ang)
            marcas += f'\n    <path d="M{f(a0[0])} {f(a0[1])} L{f(a1[0])} {f(a1[1])}" stroke="{linea}" stroke-width="{f(3*s)}" stroke-linecap="butt"/>'
    return "\n".join([
      '  <g fill="none">', lid,
      f'    <circle cx="{f(cx)}" cy="{f(cy)}" r="{f(R_ANILLO*s)}" stroke="{linea}" stroke-width="{f(g)}"/>' + marcas,
      f'    <path d="M{f(x0)} {f(y0)} A{f(ra*s)} {f(ra*s)} 0 0 1 {f(x1)} {f(y1)}" stroke="{acento}" stroke-width="{f(ga)}" stroke-linecap="butt"/>',
      f'    <path d="M{f(lx)} {f(ly)} L{f(cx)} {f(cy)} L{f(sx)} {f(sy)}" stroke="{linea}" stroke-width="{f(gf)}" stroke-linecap="butt" stroke-linejoin="round"/>',
      '  </g>'])

W_SIM = 2*(A_+U/2); H_SIM = 2*(H_+U/2)   # 187,54 × 103,28

# ---------------------------------------------------------------- párpado modulado (propuesta G4)
def bez(p0, p1, p2, p3, t):
    m = 1-t
    return (m**3*p0[0]+3*m*m*t*p1[0]+3*m*t*t*p2[0]+t**3*p3[0], m**3*p0[1]+3*m*m*t*p1[1]+3*m*t*t*p2[1]+t**3*p3[1])
def dbez(p0, p1, p2, p3, t):
    m = 1-t
    return (3*m*m*(p1[0]-p0[0])+6*m*t*(p2[0]-p1[0])+3*t*t*(p3[0]-p2[0]), 3*m*m*(p1[1]-p0[1])+6*m*t*(p2[1]-p1[1])+3*t*t*(p3[1]-p2[1]))

def parpado_modulado(cx, cy, s=1.0, w_centro=10.0, w_punta=6.0, n=60):
    a, h, k1, k2, c1x, c1y = ctrl(cx, cy, s)
    segs = [((-a,0),(-c1x,-c1y),(-k2,-h),(0,-h)), ((0,-h),(k2,-h),(c1x,-c1y),(a,0))]
    # muestras de la mitad superior, de punta izquierda a punta derecha
    pts = []
    for si, sg in enumerate(segs):
        for i in range(n + (1 if si == 1 else 0)):
            t = i/n; p = bez(*sg, t); d = dbez(*sg, t)
            u = (si + t)/2  # 0..1 a lo largo de la mitad superior
            w = (w_punta + (w_centro - w_punta)*math.sin(math.pi*u))*s
            L = math.hypot(*d); tx, ty = d[0]/L, d[1]/L
            nx, ny = ty, -tx  # normal exterior (hacia arriba)
            pts.append(((p[0]+nx*w/2, p[1]+ny*w/2), (p[0]-nx*w/2, p[1]-ny*w/2), (tx, ty)))
    # inglete exterior en cada punta: prolongar el borde exterior por la tangente hasta el eje
    (qo, qi, t0) = pts[0]; (ro, ri, t1) = pts[-1]
    lam = -qo[1]/t0[1]  # qo.y + lam*t0.y = 0 con lam<0 (hacia atrás)
    mL = (qo[0] + lam*t0[0], 0.0)
    lam = -ro[1]/t1[1]; mR = (ro[0] + lam*t1[0], 0.0)
    exterior_sup = [mL] + [p[0] for p in pts] + [mR]
    # borde interior: recortar donde cruza el eje
    inn = [p[1] for p in pts]
    i0 = next(i for i, q in enumerate(inn) if q[1] < 0); i1 = max(i for i, q in enumerate(inn) if q[1] < 0)
    def cruce(pa, pb):
        r = pa[1]/(pa[1]-pb[1]); return (pa[0]+(pb[0]-pa[0])*r, 0.0)
    interior_sup = [cruce(inn[i0-1], inn[i0])] + inn[i0:i1+1] + [cruce(inn[i1], inn[i1+1])]
    def anillo(sup):
        inf = [(x, -y) for (x, y) in reversed(sup[1:-1])]
        return sup + inf
    def d(poly):
        return "M" + " L".join(f"{f(cx+x)} {f(cy+y)}" for x, y in poly) + " Z"
    return d(anillo(exterior_sup)) + " " + d(anillo(interior_sup))

# ---------------------------------------------------------------- logotipo
FS_N = 64.0; C = 0.7*FS_N        # altura de mayúscula 44,8
LS_N = -0.015*FS_N               # -1,5 %
MONT700 = {'wght': 700}; MONT500 = {'wght': 500}
NOMBRE = contornos('Atalaya', MONT, MONT700, FS_N, LS_N)
ANCHO_TINTA = NOMBRE[2] - NOMBRE[1]

DESCRIPTORES = {
  # VIGILANCIA PROCESAL: mayúscula 0,27 de la del nombre, justificado al ancho de la tinta del nombre
  'vigilancia': dict(texto='VIGILANCIA PROCESAL', fs=17.0, peso=MONT500, ancho=ANCHO_TINTA, sep=0.5*C),
  # GOVCOL, fiel a la lámina: mayúscula 0,36 de la del nombre, ancho 0,546 del nombre, separación 0,52 C
  'govcol': dict(texto='GOVCOL', fs=23.3, peso=MONT500, ancho=0.546*ANCHO_TINTA, sep=0.52*C),
}

NOTA = "<!-- Atalaya, marca refinada a partir de la lámina de la diseñadora. Logotipo y descriptor trazados a contornos (Montserrat 700 y 500). -->"

def bloque_texto(x_tinta, base, colN, colD, clave, centro=None):
    """x_tinta: borde izquierdo de la tinta del nombre."""
    dn, xmin, xmax, _ = contornos('Atalaya', MONT, MONT700, FS_N, LS_N, 0, base)
    dx = x_tinta - xmin
    partes = [f'  <path d="{contornos("Atalaya", MONT, MONT700, FS_N, LS_N, dx, base)[0]}" fill="{colN}"/>']
    alto = C
    if clave:
        D = DESCRIPTORES[clave]
        ls = ajustar_ls(D['texto'], MONT, D['peso'], D['fs'], D['ancho'])
        capD = 0.7*D['fs']
        bd = base + D['sep'] + capD
        _, dxmin, dxmax, _ = contornos(D['texto'], MONT, D['peso'], D['fs'], ls, 0, bd)
        xd = (centro - (dxmax - dxmin)/2) if centro is not None else x_tinta
        dd = contornos(D['texto'], MONT, D['peso'], D['fs'], ls, xd - dxmin, bd)[0]
        partes.append(f'  <path d="{dd}" fill="{colD}"/>')
        alto = C + D['sep'] + capD
    return "\n".join(partes), alto

def alto_bloque(clave):
    if not clave: return C
    D = DESCRIPTORES[clave]; return C + D['sep'] + 0.7*D['fs']

def horizontal(nombre, linea, acento, colN, colD, clave, fondo=None, mono=False, s_sim=1.0, carpeta=OUT):
    hs, ws = H_SIM*s_sim, W_SIM*s_sim
    gap = 3.0*U*s_sim
    xt = ws + gap
    H = max(hs, alto_bloque(clave))
    base = H/2 - alto_bloque(clave)/2 + C
    txt, _ = bloque_texto(xt, base, colN, colD, clave)
    W = xt + ANCHO_TINTA + 2
    fondo_el = f'  <rect width="100%" height="100%" fill="{fondo}"/>\n' if fondo else ''
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(W)} {f(H)}" role="img" aria-label="Atalaya">\n{NOTA}\n'
           f'  <title>Atalaya</title>\n{fondo_el}{simbolo(ws/2, H/2, s_sim, linea, acento, mono=mono)}\n{txt}\n</svg>\n')
    (carpeta/nombre).write_text(svg, encoding='utf-8')

def vertical(nombre, clave):
    s = 0.86*ANCHO_TINTA/W_SIM; hs = H_SIM*s
    W = ANCHO_TINTA + 4
    base = hs + 0.95*C + C
    txt, alto = bloque_texto(2, base, NOCHE, GRIS, clave, centro=W/2)
    Ht = base - C + alto + 2
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(W)} {f(Ht)}" role="img" aria-label="Atalaya">\n{NOTA}\n  <title>Atalaya</title>\n'
           f'{simbolo(W/2, hs/2, s)}\n{txt}\n</svg>\n')
    (OUT/nombre).write_text(svg, encoding='utf-8')

for clave in ('govcol', 'vigilancia'):
    horizontal(f'atalaya-horizontal-{clave}.svg', NOCHE, AMBAR, NOCHE, GRIS, clave)
    horizontal(f'atalaya-horizontal-negativo-{clave}.svg', BLANCO, AMBAR, BLANCO, GRIS_OSC, clave, fondo=NOCHE)
    horizontal(f'atalaya-mono-negro-{clave}.svg', NEGRO, NEGRO, NEGRO, NEGRO, clave, mono=True)
    horizontal(f'atalaya-mono-blanco-{clave}.svg', BLANCO, BLANCO, BLANCO, BLANCO, clave, mono=True)
    vertical(f'atalaya-vertical-{clave}.svg', clave)

# Compacta (G3): sin descriptor, símbolo a 1,4 veces la altura de mayúscula. Para el encabezado de la aplicación.
S_COMP = 1.4*C/H_SIM
horizontal('atalaya-compacta.svg', NOCHE, AMBAR, NOCHE, None, None, s_sim=S_COMP)
horizontal('atalaya-compacta-negativo.svg', BLANCO, AMBAR, BLANCO, None, None, fondo=NOCHE, s_sim=S_COMP)

# Ícono de aplicación 512 (m6: borde interior de 1 px a 180 px ≈ 3 unidades, para docks oscuros)
s = 0.72*512/W_SIM
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="Atalaya">\n  <title>Atalaya</title>\n'
       f'  <rect width="512" height="512" rx="112" fill="{NOCHE}"/>\n'
       f'  <rect x="1.5" y="1.5" width="509" height="509" rx="110.5" fill="none" stroke="#374767" stroke-width="3"/>\n'
       f'{simbolo(256, 256, s, BLANCO, AMBAR)}\n</svg>\n')
(OUT/'atalaya-icono.svg').write_text(svg, encoding='utf-8')

# Símbolo solo
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(W_SIM)} {f(H_SIM)}" role="img" aria-label="Atalaya">\n'
       f'<!-- Símbolo de Atalaya refinado a partir de la lámina de la diseñadora. Iris transparente. Mínimo 32 px de ancho. -->\n  <title>Atalaya</title>\n'
       f'{simbolo(W_SIM/2, H_SIM/2, 1)}\n</svg>\n')
(OUT/'atalaya-marca.svg').write_text(svg, encoding='utf-8')

# Favicon (M9): en tema oscuro el iris pasa a anillo y la cuña ámbar queda sobre el fondo de la pestaña
fav = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" role="img" aria-label="Atalaya">
<!-- Favicon de Atalaya dibujado para 16 px (no es una reducción del logo). Se usa de 16 a 31 px.
     Claro: almendra de 1,5 px, iris macizo y cuña ámbar.
     Oscuro (prefers-color-scheme): tinta #E6E9F0; el iris pasa a anillo de 1,25 y la cuña ámbar queda
     sobre el fondo de la pestaña (antes, ámbar sobre iris claro daba 1,50:1). -->
  <style>
    .t{stroke:#1B2A49} .r{fill:#1B2A49} .o{display:none}
    @media (prefers-color-scheme: dark){ .t{stroke:#E6E9F0} .r{display:none} .o{display:inline;stroke:#E6E9F0} }
  </style>
  <path class="t" d="M1.50 8 C2.24 7.17 4.81 3.95 8 3.95 C11.19 3.95 13.76 7.17 14.50 8 C13.76 8.83 11.19 12.05 8 12.05 C4.81 12.05 2.24 8.83 1.50 8 Z" fill="none" stroke="#1B2A49" stroke-width="1.5" stroke-linejoin="round"/>
  <circle class="r" cx="8" cy="8" r="2.75" fill="#1B2A49"/>
  <circle class="o" cx="8" cy="8" r="2.125" fill="none" stroke-width="1.25"/>
  <path d="M8 8 L8 5.25 A2.75 2.75 0 0 1 10.75 8 Z" fill="#F2B704"/>
</svg>
'''
(OUT/'favicon.svg').write_text(fav, encoding='utf-8')
# Variante forzada en oscuro, solo para verificar el render (cairosvg no evalúa prefers-color-scheme)
(PROP/'_favicon-oscuro-prueba.svg').write_text(
    fav.replace('.t{stroke:#1B2A49} .r{fill:#1B2A49} .o{display:none}', '.t{stroke:#E6E9F0} .r{display:none} .o{stroke:#E6E9F0}'), encoding='utf-8')

# ---------------------------------------------------------------- propuestas para Camila
# G4: párpado de trazo modulado (1,0 u en el centro, 0,6 u en las puntas, punta en inglete) + marcas de índice
lid = parpado_modulado(W_SIM/2, H_SIM/2)
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(W_SIM)} {f(H_SIM)}" role="img" aria-label="Atalaya, propuesta de símbolo grabado">\n'
       f'<!-- PROPUESTA para la diseñadora, no reemplaza la marca: párpado modulado (1,0 u centro, 0,6 u puntas, inglete) y marcas de índice a las 3, 6 y 9. La de las 12 la ocupa el arco. -->\n'
       f'{simbolo(W_SIM/2, H_SIM/2, 1, indice=True, parpado_d=lid)}\n</svg>\n')
(PROP/'simbolo-grabado.svg').write_text(svg, encoding='utf-8')
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(W_SIM)} {f(H_SIM)}" role="img" aria-label="Atalaya, propuesta de símbolo grabado sin índice">\n'
       f'{simbolo(W_SIM/2, H_SIM/2, 1, parpado_d=lid)}\n</svg>\n')
(PROP/'simbolo-grabado-sin-indice.svg').write_text(svg, encoding='utf-8')

# G3: logotipo A (Montserrat 640, -2,5 %) y B (Source Serif 4 Semibold, corte de exhibición)
def lamina_logotipo():
    filas = []
    y = 10
    variantes = [
      ('Actual: Montserrat 700, −1,5 %', MONT, {'wght': 700}, 64, -0.015*64),
      ('Propuesta A: Montserrat 640, −2,5 % (remates rectos a dibujar a mano)', MONT, {'wght': 640}, 64, -0.025*64),
      ('Propuesta B: Source Serif 4 Semibold, corte de exhibición', SERIF, {'wght': 600, 'opsz': 60}, 70, -0.01*70),
    ]
    for rot, p, ejes, size, ls in variantes:
        s_ = 1.4*44.8/H_SIM
        base = y + 30 + 44.8
        xw = 20 + W_SIM*s_ + 3*U*s_
        d, xmin, xmax, _ = contornos('Atalaya', p, ejes, size, ls, 0, base)
        d = contornos('Atalaya', p, ejes, size, ls, xw - xmin, base)[0]
        filas.append(f'  <text x="20" y="{f(y+12)}" font-family="Arial, sans-serif" font-size="11" fill="#565E72">{rot}</text>')
        filas.append(simbolo(20 + W_SIM*s_/2, base - 22.4, s_))
        filas.append(f'  <path d="{d}" fill="{NOCHE}"/>')
        y += 110
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 {y}" role="img" aria-label="Propuestas de logotipo">\n'
            f'  <rect width="100%" height="100%" fill="#FFFFFF"/>\n' + "\n".join(filas) + '\n</svg>\n')
(PROP/'logotipo-a-b.svg').write_text(lamina_logotipo(), encoding='utf-8')
print('ancho tinta nombre', round(ANCHO_TINTA, 2))
for k in DESCRIPTORES:
    D = DESCRIPTORES[k]; print(k, 'ls', round(ajustar_ls(D['texto'], MONT, D['peso'], D['fs'], D['ancho']), 2))
