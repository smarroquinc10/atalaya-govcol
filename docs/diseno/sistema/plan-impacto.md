# Atalaya: plan de impacto visual

Versión 1 · 12 de diciembre de 2026 · Plan de dirección de arte para implementar en `web/`. No es código. Complementa a `DESIGN.md` y enmienda los puntos que se listan en la sección 2.

Fuentes de este plan:

- `docs/vision.md`, `DESIGN.md`, `tokens.css`, `lenguaje.md` y la lámina original de la diseñadora.
- El concepto “Noche y papel”, pedido por la orquesta a un modelo de lenguaje con razonamiento de esfuerzo máximo. Se adopta como idea rectora con los ajustes de la sección 1.4.
- Tres guías de oficio: taste-skill, impeccable y ui-ux-pro-max. La última, consultada para “herramienta jurídica gubernamental”, devolvió el patrón *Trust & Authority*: azul marino, un acento cálido solo para la acción, foco de 3 px y una o dos animaciones por vista como máximo. Coincide con lo decidido. Su pareja tipográfica (EB Garamond con Lato) se descarta: `DESIGN.md` 3.1 ya eligió con mejores razones.
- La especificación oficial de la barra superior GOV.CO, leída el 12 dic. 2026 en `cdn.www.gov.co/v4/transversal/barrasuperior`.

---

## 1. Dirección

### 1.1 Idea central: “Noche y papel”

Atalaya vigila de noche y entrega de día. La interfaz usa dos materiales que nunca se mezclan:

| Material | Color | Dónde | Quién habla |
|---|---|---|---|
| **Noche** | tinta 950 `#0E192E` y 900 `#1B2A49`, a sangre | Tapas: primera pantalla de la portada, cabecera de “Cómo funciona”, franja de cierre, pie | Atalaya, con letra grande y mucho aire |
| **Papel** | hoja `#FFFFFF` sobre lienzo `#F5F6F8` | Todo lo que se lee y se trabaja: bandeja, ficha, agenda, fuentes, registro | El despacho (serif) y Atalaya (sans), en filas densas con filetes |

Entre noche y papel el corte es recto: sin degradado, sin sombra, sin curva. El impacto sale de tres cosas: el contraste de escala, la exactitud tipográfica y un único punto ámbar por pantalla.

**El motivo propio son seis líneas que se vuelven una.** Seis filetes de 1 px, uno por fuente y cada uno con su sigla en mono, que convergen en el borde de una hoja. El motivo aparece en tres escalas:

- grande, en la portada y en “Cómo funciona”;
- media, como la tira de seis celdas del estado de fuentes;
- mínima, como el sello `[1] SAMAI` de cada dato.

Es el mismo dibujo siempre: así la marca se vuelve sistema.

### 1.2 Por qué esto se lee como herramienta jurídica de primer nivel

- **Referentes de Nueva York.** Cravath, Sullivan & Cromwell y Harvey comparten tres rasgos: azul casi negro, papel, mucha tipografía y casi ningún adorno. Lexis+ añade densidad de datos con aparato de cita. Atalaya toma esa austeridad y le suma un rasgo propio: la procedencia visible.
- **Lo oficial.** Lo dan la barra GOV.CO y el rigor (cada dato con fuente, hora y enlace), no los escudos.
- **Lo tecnológico.** Lo da el producto real en pantalla desde el primer segundo: la bandeja es DOM vivo con datos de `demo.ts`, no una captura ni una ilustración.

### 1.3 Modos por pantalla

Según impeccable, cada superficie tiene su modo, y el modo decide cuánta expresión admite.

| Pantalla | Modo | Dónde está el impacto |
|---|---|---|
| Portada, Cómo funciona | Persuadir / Leer | Escala, noche a sangre, la convergencia y la figura isométrica |
| Bandeja, Ficha, Agenda, Fuentes, Registrar | Operar | Precisión: membrete, radicado como objeto tipográfico, margen de números y tira de fuentes. Nada de efectos |

Regla de revisión: si una pantalla de operación necesita un efecto para impresionar, el problema está en su tipografía.

### 1.4 Ajustes al concepto externo

| Propuesta del concepto | Decisión | Razón |
|---|---|---|
| Lienzo `#F6F4F0`, papel cálido | Lienzo **`#F5F6F8`** | El encargo fija el fondo de la diseñadora. El carácter lo lleva ahora el par noche y papel, no el tono del lienzo. Hay que actualizar `--lienzo` en `tokens.css` y recalcular contrastes (`texto-2` sobre `#F5F6F8` debe seguir por encima de 4,5:1). |
| Titulares de tapa en IBM Plex Sans | **Se adopta** | Es coherente con el principio de las dos voces: en la tapa habla Atalaya. La serif grande queda para el texto del despacho, dentro de la hoja. |
| Escalón de exhibición nuevo (56 px escritorio, 36 px celular) | **Se adopta como `text-tapa`**, solo en tapas | Única enmienda a la escala de siete tamaños. Plex Sans 600, interlineado 1,04, interletrado −0,02 em. |
| Barra ámbar de 4 px en el margen de la fila “Para revisar” | **Se adopta** | Permite recorrer el margen de un vistazo. Siempre va acompañada del sello con texto, porque el color nunca habla solo. |
| Numeración “folio 001” | Rótulo **“N.º”**, no “folio” | Así nadie la cita como foliación oficial del despacho. |
| Fecha “viernes 12 de diciembre de 2026” de `DESIGN.md` 8.6 | **Corregir**: el 12 dic. 2026 es sábado | La corrida de `demo.ts` es el viernes 11 dic. 2026 y ya está bien. Hay que corregir el ejemplo de `DESIGN.md`. |

---

## 2. Enmiendas a `DESIGN.md` (decididas por el operador el 12 dic. 2026)

El proyecto cuenta con aval del gobierno. Cambian estos puntos:

1. **§1.3 Descriptor.** Vuelve **“GOVCOL”**. En los cinco SVG con descriptor de `docs/diseno/marca/` (horizontal, horizontal negativo, vertical, mono negro y mono blanco) se cambia el nodo “VIGILANCIA PROCESAL” por “GOVCOL”. “GOVCOL” tiene 6 letras frente a 19, así que no se justifica al ancho completo del nombre: el interletrado amplio y el ancho del descriptor se toman de la lámina original (allí no llega al ancho de “Atalaya”), midiéndolos en el PNG como se hizo con el ojo.
2. **§5.5 y §10.13.** Se elimina la prohibición de la barra azul de ancho completo. Se incorpora la **barra superior GOV.CO** según MinTIC (sección 3.1). Sigue prohibido usar escudo, bandera o tricolor como adorno.
3. **§9.3 y AL-11.** Los textos de no oficialidad se reemplazan por **“Propuesta para el reto de la Rama Judicial”** y **“Prototipo con datos ficticios”**. AL-03 (“no es un canal de notificación”) y AL-07 se conservan sin cambios. **Por confirmar con el operador:** el alcance exacto del aval, para no afirmar en pantalla más de lo que el aval dice. Mientras tanto, la interfaz no usa las palabras “oficial” ni “servicio oficial”.
4. **§10.6.** Las escenas isométricas siguen prohibidas en estados vacíos y en el ingreso. La excepción es **una figura técnica explicativa** en `/como-funciona`: sin personas, sin volumen brillante y con lista equivalente para lector de pantalla.
5. **§4.** Se añade `text-tapa` (ver 1.4).
6. **§5.1 y `tokens.css`.** `--lienzo` pasa a `#F5F6F8`.
7. **§8.6.** Se corrige la fecha del ejemplo y se **retira la fila de cuatro indicadores** que hoy tiene `app/bandeja/page.tsx` (contradice §10.2).

---

## 3. Elementos globales

### 3.1 Barra superior GOV.CO

Especificación oficial, tal como la publica la Biblioteca de componentes GOV.CO v4:

- Altura de **48 px**.
- Un único azul, **`#3366CC`**.
- Logo GOV.CO en blanco. Su proporción es 136 × 24 px; hay que confirmar la orientación en el archivo oficial.
- Enlace a **`https://www.gov.co/`**.
- Área activa mínima de **44 × 44 px**.
- Medidas en múltiplos de 8.
- Margen lateral de 86 px en escritorio.
- Estados activo, foco (borde blanco) y hover.

Decisiones de implementación:

- **El logo se descarga del CDN oficial.** No se redibuja, porque un logo redibujado es una falsificación de marca. Va en `web/public/govco/` con la licencia y la URL de origen anotadas en un comentario.
- **Margen.** En escritorio la barra respeta el margen de la retícula del sitio; si es menor que 86 px, manda el de GOV.CO. En celular, 16 px.
- **Contraste.** Blanco sobre `#3366CC` da cerca de 5,1:1 (cálculo propio, por verificar con la herramienta de contraste). El foco es un anillo blanco de 2 px con separación de 2 px.
- **El `#3366CC` no entra a la paleta de Atalaya.** Vive solo en la barra; ningún componente lo reutiliza.
- **Ícono de idioma.** La guía lo incluye. Se omite hasta que exista una versión en inglés, porque un ícono que no lleva a ninguna parte incumple 2.4.4. La razón queda escrita en un comentario del componente.

### 3.2 Franja de la propuesta

Va bajo la barra GOV.CO. Mide 36 px en escritorio y crece hasta 2 líneas en celular. Fondo `hundido`, IBM Plex Mono 12 px y `texto-2`:

> PROPUESTA PARA EL RETO DE LA RAMA JUDICIAL · PROTOTIPO CON DATOS FICTICIOS

Es texto plano, sin chip ni ícono. No se puede cerrar.

### 3.3 Cabecera de la aplicación

- **Altura.** 72 px en escritorio y 56 px en celular. Fondo `hoja`, cerrada abajo con un filete de 1 px.
- **Marca.** Va a la izquierda como SVG en línea, con Montserrat cargada solo para ese componente. En escritorio lleva el descriptor “GOVCOL”; en celular, con menos de 320 px útiles, va solo el ojo y “Atalaya”, según `DESIGN.md` §11.2.
- **Navegación.** Bandeja · Agenda · Fuentes · Registrar · Cómo funciona.
  - Activo: texto en tinta 600 con un filete inferior de 2 px en tinta. Nunca ámbar ni píldora.
  - Celular: menú de pantalla completa, con botón “Menú” que anuncia su estado (`aria-expanded`).
- **Variante de tapa.** En la portada y en “Cómo funciona” la cabecera se pinta sobre noche, con la marca en negativo (descriptor `#B4BAC7`).

### 3.4 Pie

- Fondo noche 950, 3 columnas en escritorio y 1 en celular.
- **Contenido:**
  - la marca en negativo;
  - AL-03 y AL-07;
  - “Código en GitHub”;
  - las cifras reales con su nota de fuente.
- **Línea final en mono de 12 px:** “Propuesta para el reto de la Rama Judicial · Prototipo con datos ficticios · Diciembre de 2026”.

### 3.5 Tipografía y carga

- **Familias.** Source Serif 4 (ejes `opsz` y `wght`), IBM Plex Sans (400, 500, 600) e IBM Plex Mono (400, 500), por `next/font/google`. Montserrat 500 y 700 solo para el logotipo, con `preload: false` fuera de la cabecera.
- **Por qué no Inter ni Geist.** Inter es la firma tipográfica de las plantillas, y Geist la de los productos de Vercel. Plex tiene voz técnica propia y una mono hermana para radicados y siglas, que es el corazón visual del producto.

### 3.6 Presupuesto de movimiento

- **Una entrada por pantalla, una sola vez.** Duración de 120 a 200 ms por elemento con la curva `ease-sobrio`. Una coreografía completa no pasa de 900 ms.
- **Prohibido:** bucles, pulsos, cifras que suben animadas, *parallax*, revelado al hacer desplazamiento y reloj que gira.
- **`prefers-reduced-motion: reduce`.** Se muestra el estado final, sin ocultar nada.
- **Carga.** Se comunica con texto que avanza (“Consultando SAMAI… 3 de 6”). El arco ámbar del símbolo sirve de indicador **solo durante una consulta real** a `/api/consulta`, nunca en la demostración estática.

### 3.7 Presupuesto de ámbar

Un significado: **una persona debe actuar.** Tiene cuatro lugares autorizados:

1. el arco del símbolo;
2. el sello “Para revisar” (relleno `#F2B704` con glifo y texto noche);
3. la barra de 4 px en el margen de esa fila;
4. el indicador de consulta en curso.

En la portada aparece un único punto ámbar además del logo: el sello “Para revisar” de la hoja de muestra. El ámbar nunca va en enlaces, hover, foco, líneas de figuras, audiencias ni cifras.

---

## 4. Pantalla por pantalla

Alturas medidas a 1440 × 900 y a 390 × 844. “Pantalla” = alto útil de la ventana bajo la barra GOV.CO, la franja y la cabecera.

### 4.1 Portada (`/`)

Modo: Persuadir. Hoy es una plantilla de dos columnas con tarjeta redondeada sobre papel; pasa a una tapa nocturna con el producto vivo.

#### S1 · Tapa “Seis fuentes, una bandeja”

- **Altura.** Una pantalla en escritorio, con `min-height: calc(100svh - barras)`. En celular, de 1 a 1,5 pantallas.
- **Idea.** El producto real y su promesa en la primera vista.
- **Composición en escritorio** (retícula de 12 columnas, alineada a la izquierda, nunca centrada), sobre noche 950:
  - **Columnas 1 a 7:**
    - rótulo en mono de 12 px “RETO DE LA RAMA JUDICIAL · GOVCOL 2026”;
    - titular en `text-tapa`;
    - una frase de apoyo;
    - una sola acción sólida, “Ver la bandeja de hoy”. Botón papel sobre noche, radio de 2 px, 48 px de alto;
    - un enlace de texto subrayado, “Cómo funciona”. Es un enlace, no un segundo botón.
  - **Columnas 8 a 12:**
    - las seis siglas en Plex Mono 500 de 13 px (CORREO, SGDE, SAMAI, CPNU, PUB, SIUGJ), escalonadas en altura;
    - de cada sigla baja un filete de 1 px en tinta 400 que converge en el borde superior de una **hoja de papel**;
    - la hoja sube desde abajo y queda cortada por el borde inferior de la tapa.
- **La hoja es la bandeja real.** Es un componente de servidor con datos de `demo.ts`:
  - membrete “RESUMEN DIARIO · viernes 11 de diciembre de 2026”;
  - dos filas: una con el texto del despacho en serif de 20 px y su sello `[1] SGDE · Consultado 11 dic. 2026, 06:08`;
  - otra con la marca “Para revisar”, que es el único ámbar de la pantalla.
- **Celular.** La convergencia se vuelve vertical: las seis siglas en una fila de 3 × 2 sobre la hoja, con filetes cortos que bajan a ella. La hoja ocupa el ancho completo menos 16 px. Nada sale del ancho a 320 px.
- **Microcopia:**
  - Titular: “Seis plataformas judiciales. Una sola bandeja.”
  - Apoyo: “Atalaya consulta cada mañana el correo y las plataformas de la Rama Judicial, y le muestra solo lo que cambió en sus procesos, con la fuente y el enlace al original de cada dato.”
  - Acción: “Ver la bandeja de hoy” · Enlace: “Cómo funciona”
- **Momento de impacto.** Al cargar, los seis filetes se trazan una sola vez de las siglas hacia la hoja, escalonados 60 ms, en 600 ms en total. Al terminar, la hoja sube 24 px a su lugar en 200 ms. Después nada se mueve. Con movimiento reducido, todo aparece en su sitio.

#### S2 · “Lo que hoy cuesta seguir un proceso”

- **Altura.** Una pantalla en escritorio y de 1,5 a 2 en celular. Fondo lienzo.
- **Idea.** La escala del problema, contada con las cuatro únicas cifras reales.
- **Componentes.** Una **tabla de cifras** con filete superior de 2 px en tinta. No son tarjetas de indicadores.
  - **Cuatro filas:** cifra en Plex Sans 600 a 56 px con cifras tabulares, enunciado en sans de 16 px y nota de fuente en `text-meta` con enlace, igual que cualquier dato del producto.
  - **Cifras:** 6.234 despachos judiciales · más de 4.800 con SGDE · más de 700 en lo contencioso administrativo · más de 4,9 millones de procesos en SAMAI.
  - **Pendiente:** el operador debe dar la fuente y la fecha de corte de cada cifra. Sin esa nota, la cifra no se publica.
- **Celular.** Una columna; la cifra a 40 px sobre su enunciado.
- **Microcopia.** Título “Lo que hoy cuesta seguir un proceso”. Cierre: “Hoy un abogado revisa estas plataformas una por una, proceso por proceso. Atalaya hace esa ronda por usted cada mañana.”
- **Momento de impacto.** Ninguno animado: la escala tipográfica es el impacto. Las cifras no cuentan hacia arriba.

#### S3 · “Cada dato con su procedencia”

- **Altura.** Una pantalla. Fondo hoja.
- **Idea.** Anatomía del sello de procedencia, el rasgo que ningún competidor muestra.
- **Componentes.** Un ítem de novedad real ampliado al 150 %. Cuatro líneas de cota de 1 px en tinta, con número mono `①–④`, señalan:
  1. el texto del despacho (serif);
  2. la explicación de Atalaya (sans);
  3. la fuente y la hora de consulta;
  4. el enlace al original.
  
  A la derecha, en escritorio, la leyenda numerada. En celular, el ítem va a tamaño real y la leyenda debajo como lista ordenada.
- **Microcopia.** Título “Cada dato dice de dónde salió”. Leyenda: “① Lo que publicó el despacho, sin tocar · ② La explicación en lenguaje claro, aparte · ③ De qué fuente salió y a qué hora se consultó · ④ El enlace al original”.
- **Momento de impacto.** Al enfocar o pasar el puntero sobre un número de la leyenda, la cota correspondiente pasa de tinta 300 a tinta 900 en 120 ms. Es interacción, no animación automática.

#### S4 · “Lo que Atalaya no hace”

- **Altura.** De una a dos pantallas. Fondo lienzo.
- **Idea.** La letra pequeña, puesta en grande. Genera confianza.
- **Componentes.** Lista de cuatro renglones en Plex Sans 500 a 32 px (24 px en celular), separados por filetes de 1 px:
  1. “No cuenta términos.”
  2. “No reemplaza la notificación del despacho.”
  3. “No confunde "sin novedades" con "no se pudo consultar".”
  4. “No guarda copia del expediente.”
  
  Al pie de cada renglón, una línea en `text-ui` que dice qué hace en su lugar, con textos de AL-01, AL-02, AL-06 y AL-04.
- **Momento de impacto.** Ninguno animado; el peso tipográfico basta.

#### S5 · Cierre

- **Altura.** Una pantalla en escritorio y de 0,75 a 1 en celular. Noche 900.
- **Componentes.**
  - La marca completa a 480 px de ancho (en celular, el ancho menos 32 px), con “GOVCOL”.
  - Una frase y una acción.
  - La frase: “Que la ciudadanía y los abogados vean una Rama Judicial tecnológica, organizada y transparente.” Sale de `vision.md`.
  - La acción: “Ver la bandeja de hoy”.
- **Momento de impacto.** El arco ámbar del símbolo es el único color de la pantalla.

### 4.2 Bandeja (`/bandeja`)

Modo: Operar. Hoy tiene una fila de cuatro indicadores y avisos redondeados; pasa a ser un **membrete de expediente**.

#### B1 · Membrete del resumen diario

- **Altura.** Entre 220 y 280 px en escritorio y unos 320 px en celular.
- **Componentes:**
  - rótulo en versalitas “RESUMEN DIARIO”;
  - la fecha “Viernes 11 de diciembre de 2026” en Source Serif 600 de 40 px (28 px en celular): es la fecha de un documento, por eso va en serif;
  - la línea de resumen en `text-meta` con cifras tabulares: “Consulta completa a las 06:40 (hora de Colombia) · 5 de 6 fuentes respondieron · [n] novedades en [n] procesos”;
  - el cierre con filete de 2 px en tinta.
- **Tira de fuentes.** Va bajo el membrete: seis celdas de 44 px de alto en una fila (2 filas de 3 en celular). Cada celda lleva la sigla en mono, la forma de estado de §8.4 y la hora del último intento.
  - Si hay una falla, la celda se marca con un cuadrado lacre y el texto “No respondió”.
  - Es el motivo de las seis líneas a escala media. Cada celda enlaza a `/fuentes#<sigla>`.
- **Aviso de falla.** Debajo, cuando SAMAI falla: filete izquierdo de 3 px en `falla-grafico` sobre `falla-tinte`, sin botón de cerrar.
- **Microcopia del aviso** (según `lenguaje.md` 3.3): “No pudimos consultar SAMAI para [n] de sus procesos. Sobre ellos no sabemos si hubo cambios. Último éxito: 10 dic. 2026, 18:05. Consultar en SAMAI ↗”.
- **Momento de impacto.** Al cargar, las seis celdas se llenan una vez, en el orden real de consulta de `demo.ts` (CORREO 06:02, SGDE 06:08, SAMAI 06:12, CPNU 06:15, PUB 06:24, SIUGJ 06:31), 80 ms cada una. Es la corrida de la mañana contada en medio segundo. La celda de SAMAI aparece directamente en su estado de falla, sin rebote ni sacudida.

#### B2 · Novedades agrupadas por proceso

- **Altura.** Variable.
- **Componentes.** Grupos con:
  - cabecera de alias en `text-titulo-2` serif, radicado completo en mono y despacho;
  - ítems de novedad según §8.2;
  - barra ámbar de 4 px en el margen izquierdo de cada fila “Para revisar”;
  - filtros como enlaces segmentados de 44 px: “Todas · Para revisar · No vistas · Por fuente”.
- **Orden de las secciones:** primero “Con novedades” (las que tienen “Para revisar” arriba), luego “No se pudo consultar”, luego “Sin novedades”.
- **Momento de impacto.** “Marcar como vista”: el punto de novedad se vacía en 160 ms y la fila pasa a `texto-2`. Es la única animación de la sección.

#### B3 · Pie de la bandeja

- **Altura.** 120 px.
- **Componentes.** Nota marginal (filete de 3 px, rótulo “NOTA”) con AL-02 y AL-06.

### 4.3 Ficha de proceso (`/proceso/[id]`)

Modo: Operar. El radicado es el objeto tipográfico de la página.

#### F1 · Carátula

- **Altura.** De 360 a 420 px en escritorio y unos 480 px en celular.
- **Componentes:**
  - “← Volver a la bandeja”;
  - rótulo “RADICADO”;
  - el **radicado completo en IBM Plex Mono 500 a 40 px** (22 px en celular, en una línea a 320 px; si no cabe, parte entre bloques, nunca dentro de uno). Va en siete bloques separados por margen, con botón “Copiar radicado”;
  - las partes en Source Serif 600 a 32 px: “[demandante] *contra* [demandado]”, con la itálica solo en “contra”;
  - la nota “Partes ficticias de demostración”.
- **Datos.** Rejilla de datos sin caja: despacho, clase, especialidad y plataforma, separados por filetes, no por tarjeta.
- **Fuentes del proceso.** Tira de seis celdas en versión corta: aplica, no aplica o falló.
- **Acción.** “Abrir el expediente en [plataforma] ↗”.
- **Momento de impacto.** Al pulsar “Copiar radicado”, los siete bloques se iluminan uno tras otro (tinta 100 de fondo, 40 ms cada uno) y aparece el texto “Radicado copiado: 23 dígitos”, anunciado con `aria-live`. Confirma lo que se copió, bloque por bloque.

#### F2 · Expediente numerado

- **Altura.** Variable.
- **Componentes.** `<ol reversed>` según §8.3:
  - columna fija de 56 px con “N.º” y números mono 014…001;
  - filete vertical continuo de 1 px;
  - fecha en `<time>`;
  - tipo de actuación en sans 600;
  - texto original en serif;
  - sello abreviado.
- **La línea dice la verdad.** Es continua donde se consultó y punteada en el tramo posterior al último éxito de una fuente caída, con la frase “Sin datos de SAMAI desde el 10 dic. 2026, 18:05”.
- **Discrepancia.** Usa “≠” en mono con las dos versiones (AL-09), sin color de falla.
- **Momento de impacto.** Ninguno animado. El impacto es la columna de números en mono, alineada como un índice de expediente bien llevado.

#### F3 · Nota de términos

- **Altura.** 140 px.
- **Componentes.** Nota marginal fija con AL-01 y el texto de §8.5.

### 4.4 Agenda (`/agenda`)

Modo: Operar. Es una tabla de sala, no un calendario de cuadrícula.

#### A1 · Encabezado

- **Altura.** 200 px.
- **Componentes.** Rótulo “AGENDA”, título en serif “Audiencias y diligencias”, subtítulo de `lenguaje.md` 3.5 y aviso fijo AL-01: “Atalaya no cuenta términos. Esta agenda no muestra vencimientos.”

#### A2 · Tabla de sala

- **Altura.** Variable.
- **Componentes.**
  - Filas agrupadas por día. El día se indica con número en Plex Sans 600 a 40 px y mes y día de la semana en versalitas, en la columna izquierda de 96 px.
  - La hora va en mono, con “hora de Colombia” una vez.
  - Luego el tipo de diligencia, el alias, el despacho, la procedencia (“Fecha tomada de la actuación del [fecha], según [fuente]. Confírmela en la providencia.”) y las acciones “Abrir la actuación” y “Agregar a mi calendario” (.ics).
- **Hoy.** Un filete de 2 px en tinta con el rótulo “HOY · 11 DIC.” separa lo pasado de lo próximo. Las filas pasadas van en `texto-2`.
- **Celular.** El día va como cabecera de grupo pegajosa de 44 px.
- **Momento de impacto.** Al cargar, la página se desplaza sin animación hasta la línea “HOY”. Es la única pantalla que no abre arriba, porque el uso real empieza ahí.
- **Ámbar:** ninguno. Una audiencia no es “Para revisar”.

### 4.5 Estado de las fuentes (`/fuentes`)

Modo: Operar, con página pública. Es el “tablero de control”, resuelto como acta de consulta para no romper “documento, no tablero”.

#### E1 · Tapa del acta

- **Altura.** Entre 280 y 340 px. Noche 900: es la única pantalla de operación con tapa nocturna, porque declara el estado del sistema.
- **Componentes:**
  - rótulo “ACTA DE CONSULTA · 11 DIC. 2026”;
  - frase en `text-tapa` de 36 a 56 px;
  - nota fija AL-06.
- **Microcopia de la frase:**
  - si todo respondió: “Las seis fuentes respondieron a las 06:31.”
  - con la falla del demo: “Cinco de seis fuentes respondieron. SAMAI no respondió; lo que ve de SAMAI es de la consulta del 10 dic. 2026, 18:05.”

#### E2 · Pista de la corrida

- **Altura.** De 360 a 420 px en escritorio. En celular, tabla vertical de unos 520 px.
- **Idea.** Mostrar la mañana como instrumento de precisión.
- **Componentes.** Una gráfica de Gantt de una sola línea por fuente:
  - eje horizontal de 06:00 a 06:40 con marcas cada 5 minutos en mono de 12 px;
  - seis carriles con su sigla;
  - en cada carril, un trazo de 2 px desde el inicio hasta la hora del intento y la forma de estado al final (círculo con chulo, triángulo o cuadrado);
  - la falla de SAMAI se dibuja como tres marcas de intento (“3 intentos”) y un cuadrado lacre.
- **Reglas.** Las de la habilidad dataviz: leyenda escrita, sin depender del color y con tabla equivalente para lector de pantalla (`<table>` visible en celular y en `sr-only` en escritorio).
- **Momento de impacto.** Los seis trazos se dibujan de izquierda a derecha una sola vez, sincronizados con el eje: 06:00 a 06:40 en 800 ms. Con movimiento reducido, estado final.

#### E3 · Tabla de fuentes

- **Altura.** Unos 480 px.
- **Componentes.** Las columnas de §8.4: sigla y nombre completo · estado · último intento · último éxito · procesos afectados · “Consultar en [plataforma] ↗”. Último intento y último éxito siempre separados.
- **Historial de mañanas.** Por fuente, una tira de las últimas mañanas con tres glifos: cuadro lleno (con información), cuadro vacío (sin información) y aspa (no se pudo consultar). Lleva leyenda visible.
  - **Datos.** Requiere ampliar `demo.ts` con un historial ficticio, rotulado como tal.

### 4.6 Registrar procesos (`/registrar`)

Modo: Operar. Es el único formulario y debe sentirse como instrumento.

#### R1 · Encabezado

- **Altura.** 200 px.
- **Componentes.** Título “Registrar un proceso” y descripción de `lenguaje.md` 3.2.

#### R2 · Campo del radicado

- **Altura.** Entre 320 y 400 px.
- **Componentes.**
  - Un campo único de 23 dígitos en Plex Mono 500 a 28 px (20 px en celular), con etiqueta visible “Radicado” y la ayuda de `lenguaje.md`.
  - **Bajo el campo**, una regla de siete segmentos, uno por bloque (5, 2, 2, 3, 4, 5 y 2 dígitos), con el nombre de cada bloque en micro: departamento y municipio · entidad · especialidad · despacho · año · consecutivo · recurso.
  - **Pendiente:** verificar la nomenclatura de los bloques contra el Acuerdo del Consejo Superior de la Judicatura antes de publicarla.
  - Un contador “14 de 23 dígitos”, anunciado en `aria-live` con cortesía.
- **Errores.** Bajo el campo, con los textos de `lenguaje.md` (“El radicado debe tener 23 dígitos. Usted escribió [n].”).
- **Momento de impacto.** Mientras se escribe, cada segmento de la regla se rellena en tinta al completarse su bloque (120 ms). Al llegar a 23 dígitos, la regla entera queda en tinta 900 y aparece R3.

#### R3 · Fuentes que aplican

- **Altura.** 280 px.
- **Componentes.** La tira de seis celdas en modo “aplica / no aplica”, deducido de las reglas del demo (por ejemplo, SIUGJ solo para especialidad laboral). Textos “Fuentes que Atalaya consultará para este proceso” y “Fuentes que no cubren este proceso”.
- **Si se hace una consulta real a `/api/consulta`**, el arco ámbar del símbolo indica la consulta en curso, junto con el texto “Consultando CPNU…”. La ruta no se modifica.
- **Acción.** “Registrar proceso”, botón sólido de tinta, de 48 px y ancho completo en celular.

#### R4 · Carga de cartera

- **Altura.** 240 px.
- **Componentes.** Enlace a la carga por hoja de cálculo o lista. Si no está implementada, va rotulada **[Condicionado]** según `lenguaje.md`, sin simular que funciona.

### 4.7 Cómo funciona (`/como-funciona`), página nueva

Modo: Leer. Aquí está la pieza de mayor impacto del sitio.

#### C1 · Tapa con figura isométrica

- **Altura.** De 1,25 a 1,5 pantallas en escritorio y unas 2 en celular. Fondo noche 950.
- **Idea.** Seis fuentes que convergen en Atalaya y salen como una sola bandeja.
- **Texto, encima de la figura y alineado a la izquierda:** rótulo “CÓMO FUNCIONA” y titular en `text-tapa`: “Seis plataformas entran. Una bandeja sale.”
- **La figura** se construye con la habilidad `anatomy`: SVG isométrico preciso, sin WebGL ni texturas, con sombreado de cuatro tonos dentro de la escala de tinta y orden correcto de pintado.
  - **Seis planos delgados** a la izquierda y arriba, como bandejas de archivo. Cada uno lleva su sigla en mono grabada en el canto y una línea de cota con qué aporta (texto de `FUENTES[].aporta` en `demo.ts`).
  - **Seis conductos de 1 px** bajan de los planos a una **unidad central**: un bloque bajo con el símbolo ojo-reloj estampado en la cara superior. Es el único ámbar de la figura, el arco del símbolo.
  - **De la unidad sale un solo conducto** hacia **una hoja de papel**, la única forma rellena en blanco de la figura: es la bandeja, con tres filas esquemáticas y el número de novedades del demo.
  - **Pie dentro de la figura** (es un rótulo técnico, no un pie de foto): “Fig. 1 · Seis fuentes, una bandeja. Corrida del 11 dic. 2026, 06:00–06:40”.
- **Interacción.** Cada plano es un botón de 44 px o más. Al activarlo:
  - se resalta su conducto, de tinta 400 a papel, en 160 ms;
  - **un pulso único** recorre el conducto hasta la unidad en 600 ms;
  - el **lector** a la derecha (debajo en celular) muestra sigla, nombre completo, qué aporta, su límite (`FUENTES[].limite`) y el estado de la corrida del demo.

  El pulso no se repite solo. Por omisión queda seleccionado CPNU.
- **Celular.** La figura no se encoge. Se reemplaza por una **versión vertical** dibujada aparte: planos apilados en 2 columnas de 3, conductos que bajan a la unidad y la hoja abajo. A 320 px no hay desplazamiento horizontal.
- **Accesibilidad.**
  - `role="img"` con título y descripción, más una **lista equivalente** visible para lectores de pantalla (“Atalaya reúne seis fuentes: …”).
  - Los planos son `<button>` con nombre accesible.
  - Con movimiento reducido, sin pulso: el resaltado es instantáneo.
- **Momento de impacto.** Al cargar, los seis conductos se trazan una vez, en el mismo orden de la corrida (como en la tira de la bandeja), y la hoja aparece al final. Son 900 ms en total, después quieto. Es la versión monumental del motivo de las seis líneas.

#### C2 · Cuatro pasos numerados

- **Altura.** Una pantalla. Fondo hoja.
- **Componentes.** `<ol>` con números mono de 48 px (01–04) en la columna de margen y filete vertical, el mismo lenguaje del expediente:
  1. “Usted registra sus radicados” (una vez, por lista u hoja de cálculo);
  2. “Atalaya consulta a las 06:00” (las seis fuentes, sin evadir controles de acceso);
  3. “Coteja” (la misma actuación vista en dos fuentes se muestra una sola vez; si no coinciden, muestra ambas);
  4. “Le informa solo lo que cambió” (con fuente, hora de consulta y enlace).

  Cada paso enlaza a la pantalla donde ocurre.
- **Momento de impacto.** Ninguno animado.

#### C3 · Cobertura

- **Altura.** Una pantalla. Fondo lienzo.
- **Componentes.** Tabla de las seis fuentes con su límite real (`FUENTES[].limite`) y la nota AL-06. Es el lugar honesto para decir qué no cubre cada una.

#### C4 · Integración

- **Altura.** De 0,5 a 1 pantalla.
- **Componentes.** API abierta y servidor MCP para firmas y entidades. **Solo si existen en el repositorio**: `vision.md` los promete, así que hay que verificar antes de publicar. Si no existen, la sección se rotula como trabajo próximo o se omite.

#### C5 · Cierre

- **Altura.** Media pantalla.
- **Componentes.** La acción “Ver la bandeja de hoy” y la nota AL-03.

---

## 5. Lo que no se hace

1. **Imágenes y adornos.** Balanzas, mazos, columnas, fotos de archivo de juzgados, ilustraciones de personas, escudos o tricolor como adorno.
2. **Plazos.** Cuentas regresivas, “vence en…”, relojes que giran: Atalaya no cuenta términos.
3. **Indicadores.** Cifras que suben animadas, donas, medidores, mosaicos de indicadores, ni más cifras que las cuatro reales con su fuente.
4. **Efectos.** Degradados (y menos violeta o azul eléctrico), títulos en degradado, vidrio esmerilado, brillos, neón, fondos con manchas difusas, sombras en la página.
5. **Composición.** Tarjetas redondeadas con sombra repetidas; píldoras `rounded-full` como estado; hero centrado con dos botones.
6. **Estados engañosos.** Un verde general de “todo bien” cuando una fuente falló.
7. **Isometría decorativa.** Con volumen brillante, sombras o personajes, o fuera de `/como-funciona`.
8. **Palabras.** “Inteligente”, “mágico” o cualquier mención a la tecnología de modelos como argumento de venta; emojis; signos de exclamación; tuteo (todo en “usted”: hay que migrar “tus procesos” en `page.tsx`, `bandeja` y `layout.tsx`).
9. **Colores fuera del sistema.** El `#3366CC` sale de la barra GOV.CO a cualquier otro componente; valores arbitrarios `bg-[#…]`.
10. **Datos reales.** Ningún dato real de procesos ni de personas: todo sale de `web/data/demo.ts`.

---

## 6. Orden de implementación sugerido

1. **Base.** Sale de `DESIGN.md` §12, puntos 1 a 4: importar `tokens.css` con `--lienzo` `#F5F6F8` y `text-tapa`; cargar las tres familias; usar `themeColor` `#1B2A49`; retirar las píldoras; borrar los SVG de plantilla de `public/`.
2. **Marca.** “GOVCOL” en los SVG, componente `Marca` en línea con Montserrat solo ahí, y favicon.
3. **Elementos globales.** Barra GOV.CO con el logo oficial descargado, franja de la propuesta, cabecera, pie y menú de celular.
4. **Componentes de operación.** Componente `TiraFuentes` (lo usan bandeja, ficha, registro y la tapa de la portada) y `Radicado` en siete bloques.
5. **Pantallas de operación.** Bandeja, ficha, fuentes con su pista, agenda y registrar.
6. **Pantallas de lectura.** Portada y `/como-funciona` con la figura de `anatomy`.
7. **Verificación.** A 320, 390, 768, 1024 y 1440:
   - capturas con `impeccable shot` y `revisar_diseno.py`, hasta que ningún criterio quede bajo 4/5;
   - contraste de cada par nuevo (sobre todo `texto-2` sobre `#F5F6F8` y blanco sobre `#3366CC`);
   - navegación completa con teclado;
   - movimiento reducido;
   - las pruebas de aceptación de `DESIGN.md` §12.7.

## 7. Pendientes del operador

1. **Aval.** El alcance exacto del aval, para fijar el texto de no oficialidad. Mientras tanto no se usa la palabra “oficial”.
2. **Cifras.** La fuente y la fecha de corte de las cuatro cifras reales.
3. **Lienzo.** Confirmar `#F5F6F8`, en lugar del `#F6F4F0` de `DESIGN.md`.
4. **Radicado.** Confirmar con fuente oficial la nomenclatura de los siete bloques para la regla de R2.
5. **Integración.** Si la API y el servidor MCP existen hoy, para decidir si la sección C4 se publica.
6. **Diseñadora.** Entregar el logotipo en contornos con “GOVCOL” (`DESIGN.md` §1.5).

---

Sergio Marroquín Cabrera
Profesional FEAB
