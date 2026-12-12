# Atalaya: sistema visual

Versión 2 · 12 de diciembre de 2026 · Propuesta para revisión de la diseñadora (Camila) y decisión del operador.

Este documento fija cómo se ve Atalaya: marca, tipografía, color, composición, componentes y lenguaje. La versión 1 se apoyó en cinco revisiones independientes del logo y de la interfaz (identidad de marca, referentes de software jurídico de Nueva York, accesibilidad WCAG 2.2 y dos críticas externas de otros fabricantes de modelos de lenguaje). La versión 2 incorpora una revisión adversarial posterior, con segunda opinión de DeepSeek; qué se aceptó y qué no está en la sección 13.

Archivos de este sistema:

| Archivo | Qué es |
|---|---|
| `docs/diseno/sistema/tokens.css` | Variables para Tailwind CSS v4 (`@theme`). Compilado y probado con Tailwind 4.3.3 del proyecto. |
| `docs/diseno/sistema/chequeo-plantilla.mjs` | Chequeo para CI: rechaza en `web/app` y `web/components` lo que el tema no puede apagar (degradados, `rounded-full`, valores arbitrarios). |
| `docs/diseno/sistema/especimen.png` · `especimen-oscuro.png` · `especimen-celular.png` | Espécimen renderizado con las fuentes reales, en claro, en oscuro y a 375 px. Datos ficticios. |
| `docs/diseno/marca/atalaya-horizontal-govcol.svg` · `-vigilancia.svg` | Marca horizontal con cada descriptor (ver 1.3). Fondo claro. |
| `docs/diseno/marca/atalaya-horizontal-negativo-govcol.svg` · `-vigilancia.svg` | La misma sobre azul noche, con el ámbar conservado. |
| `docs/diseno/marca/atalaya-vertical-govcol.svg` · `-vigilancia.svg` | Marca vertical. |
| `docs/diseno/marca/atalaya-mono-negro-*.svg` · `atalaya-mono-blanco-*.svg` | Una sola tinta, para impresión, sello y fax, y para fondos de foto. |
| `docs/diseno/marca/atalaya-compacta.svg` · `atalaya-compacta-negativo.svg` | Sin descriptor, símbolo a 1,4 veces la altura de mayúscula. Es la del encabezado de la aplicación. |
| `docs/diseno/marca/atalaya-icono.svg` | Ícono de aplicación sobre azul noche redondeado (512 × 512), con borde interior para docks oscuros. |
| `docs/diseno/marca/atalaya-marca.svg` | Símbolo solo. Mínimo 32 px de ancho. |
| `docs/diseno/marca/favicon.svg` | Favicon dibujado para 16 px, de uso entre 16 y 31 px, con versión propia en tema oscuro. |
| `docs/diseno/marca/propuestas/` | Propuestas para Camila, no reemplazan su marca: símbolo grabado y logotipos A y B (ver 1.6). |
| `docs/diseno/marca/generar_marca.py` | Generador de todos los SVG. Traza el texto a contornos con HarfBuzz y fontTools. |

Todos los SVG de la marca llevan el logotipo y el descriptor **trazados a contornos**: ya no dependen de que Montserrat esté instalada y se ven igual usados como `<img>`.

---

## 1. Veredicto del logo

**Se conserva el logo de la diseñadora.** El concepto ojo con reloj nombra lo que hace el producto (vigilar procesos y el tiempo de sus actuaciones), evita la iconografía gastada del derecho (balanzas, mazos, columnas) y la pareja azul noche más ámbar cae en la familia cromática de las firmas y bases jurídicas de referencia (Cravath usa `#002554`, Lexis+ `#00172E`). Ninguna revisión encontró una razón fuerte para reemplazarlo. La revisión adversarial sí señaló dos riesgos de lectura (el descriptor “GOVCOL” y el parecido del símbolo con íconos de biblioteca) que se tratan en 1.3 y 1.6 como decisiones y propuestas, no como reemplazos.

### 1.1 Qué se conserva

- El concepto: ojo en almendra, iris convertido en esfera de reloj, arco ámbar como tiempo que corre.
- Los colores `#1B2A49`, `#F2B704` y `#565E72`.
- La forma de la almendra. Se midió la lámina original y se ajustó una curva cúbica a su párpado (error medio 0,6 px sobre 376 px de ancho): tangente de 48° en las puntas, no dos arcos de circunferencia.
- La proporción ancho : alto del ojo, 1,82 : 1, y el diámetro del iris respecto al grosor del trazo (6,7 veces).
- La posición de las manecillas (larga a las 12, corta hacia las 4) y el arco desde las 12 hasta cerca de las 2:30.
- El logotipo en Montserrat 700 y la equivalencia entre el fuste de las letras y el grosor del párpado (10 unidades cada uno).
- El descriptor “GOVCOL” de la lámina, en su propio juego de archivos y con sus medidas: mayúscula al 36 % de la del nombre, ancho del 55 % del nombre, separación de 0,52 alturas de mayúscula (medido en la lámina).
- El ícono de aplicación con esquinas redondeadas: es convención de la plataforma.

### 1.2 Qué se refina y por qué

Unidad de medida: u = grosor del párpado.

| Defecto medido | Refinamiento | Razón |
|---|---|---|
| El anillo del iris casi toca el párpado: 0,4 u de holgura | El ojo crece 10 % alrededor de un iris del mismo tamaño. Holgura nueva: 0,8 u | A tamaño pequeño funde el iris con el párpado. |
| Cuatro grosores sin regla (1; 0,89; 0,73; 0,6 u) | Dos grosores: párpado y anillo 1 u; manecillas y arco 0,7 u | Grosores casi iguales parecen error, no intención. |
| Manecillas y arco con remate redondo | Remate recto en manecillas y arco; unión redonda en el centro | Lee como instrumento de precisión. |
| Manecillas de largo casi igual | Larga 11,6; corta 8,6 | Debe leerse reloj, no gráfico. |
| La punta de la manecilla larga quedaba a 0,2 u del arco y se tocaban a 180 px | Manecilla larga acortada de 12,64 a 11,6: holgura de 0,3 u | Revisión adversarial, m4. |
| Versión de una tinta: el arco se funde con el anillo | En las versiones mono el arco se adelgaza (0,5 u) y se separa 0,34 u del anillo | Impresión, sello, fax. |
| Gris `#565E72` del descriptor sobre azul noche: 2,20 : 1 | En negativo el descriptor va en `#B4BAC7` (7,32 : 1) | Legibilidad. |
| El descriptor empezaba 9 px a la derecha de la “A” | Borde izquierdo del descriptor alineado con la tinta del nombre (calculado sobre los contornos, no a ojo) | Alineación óptica. |
| Logotipo como texto: sin Montserrat instalada salía Arial | Logotipo y descriptor trazados a contornos en todos los SVG | Revisión adversarial, G3. |
| El reloj se vuelve mancha a 24 px | Símbolo solo desde 32 px; favicon dibujado de 16 a 31 px | Revisión adversarial, m5. |

### 1.3 El descriptor: “GOVCOL” o “VIGILANCIA PROCESAL”

**Decisión del operador, antes del concurso.** Se entregan dos juegos completos de archivos para que la decisión no dependa de editar nada:

- `*-govcol.svg`: fiel a la lámina de Camila.
- `*-vigilancia.svg`: con “VIGILANCIA PROCESAL”.

**Recomendación: el descriptor sale del logo**, y “GovCol 2026” queda solo como sufijo del evento, en texto corrido (“Atalaya · GovCol 2026”). Razones:

- “Gov” más “Col” se lee como gobierno de Colombia. Junto a un ojo, se lee además como “el gobierno vigila”, una lectura sensible en un país con historia de interceptaciones ilegales.
- En un servicio privado que reúne datos de la Rama Judicial, sugiere un carácter oficial que no tiene.
- “Vigilancia procesal” es el nombre de oficio de lo que hace el producto, y cambia la lectura del ojo: vigila expedientes, no personas.

En la versión 1 los SVG refinados reemplazaron “GOVCOL” antes de que el operador decidiera. Eso se corrige aquí: el juego `govcol` restituye la lámina.

Las consecuencias jurídicas de usar “gov” (Decisión 486 de la CAN, publicidad engañosa, dominio .gov.co) son supuestos sin verificar. Deben consultarse con fuente oficial antes de afirmarlas. La nota del repositorio dice que el nombre está por confirmar con los organizadores del hackathon.

Una asociación más que conviene conocer: “La Atalaya” es el título en español de la revista de los testigos de Jehová. Un logotipo propio y el descriptor ayudan a diferenciarse en las búsquedas; se evitan imágenes de torres.

### 1.4 Desacuerdos y cómo se resolvieron

| Tema | Posiciones | Decisión |
|---|---|---|
| Arco y manecillas | Identidad y Gemini: arco de 90° con la manecilla corta a las 3. | **Se conserva el dibujo de Camila** (arco de 72°, manecilla a las 4). El reloj a las 3 en punto es el más común en las bibliotecas de íconos. |
| Tamaño del iris | Gemini: agrandarlo y fundirlo con el párpado. Identidad y Codex: darle aire. | Aire. |
| Montserrat en el logotipo | Gemini: cambiarla por una serif. Codex: conservarla. Revisión adversarial: contradice el veto a Montserrat en la interfaz. | **Se conserva en la marca de uso**, trazada a contornos. Se le pide a Camila evaluar dos propuestas (1.6). La decisión es suya y del operador. |
| Relación símbolo : nombre | Identidad pedía 2,0 veces la altura de mayúscula. | 2,3 en la marca completa (el original da 2,33). 1,4 en la compacta del encabezado. |
| Fondo de la lámina `#F5F6F8` | Identidad: conservarlo. Referentes: papel cálido. Revisión adversarial: el crema es otro valor por defecto. | Lienzo casi blanco `#FCFBF9` (5.1). |

### 1.5 Lo que la diseñadora debe hacer con estos archivos

1. Enviar su archivo fuente (Illustrator o SVG) para comparar. Los SVG de aquí se construyeron midiendo un PNG.
2. Revisar el ajuste de pares sobre los contornos. Distancias entre tintas medidas a 1200 px: A–t 16, t–a 7, a–l 20, l–a 16, a–y 22, y–a 15. “t–a” queda apretado y “a–l” abierto. Punto de partida: +10/1000 eme en t–a, −15/1000 en a–l, −5/1000 en l–a.
3. Elegir entre la marca actual y las propuestas de 1.6.

### 1.6 Propuestas para Camila (no reemplazan su marca)

Están en `docs/diseno/marca/propuestas/` con una lámina de comparación en PNG.

**Símbolo grabado** (`simbolo-grabado.svg`, `simbolo-grabado-sin-indice.svg`). La revisión adversarial observó que un ojo monolínea de grosor uniforme junto a un reloj monolínea se lee como dos pictogramas de biblioteca pegados (el “eye” y el “clock” de Lucide o Feather). La propuesta conserva la idea y cambia el oficio del trazo:

- párpado de trazo modulado: 1,0 u en el centro superior e inferior, que se adelgaza a 0,6 u hacia las puntas, con punta en inglete en lugar de redonda; da aspecto de grabado o de instrumento;
- opcional: marcas de índice de 0,3 u a las 3, 6 y 9, para que se lea como cuadrante de instrumento. La de las 12 no se dibuja: ahí empiezan el arco y la manecilla larga.

**Logotipo A**: Montserrat a peso 640 (la fuente es variable) con interletrado de −2,5 %. Es el paso previo al pedido de fondo: remates cortados rectos en “t”, “a” y la cola de “y”, a juego con los remates rectos de las manecillas, para que deje de reconocerse como Montserrat Bold de fábrica. Ese corte de remates es dibujo a mano y le corresponde a ella.

**Logotipo B**: Source Serif 4 Semibold en corte de exhibición, coherente con la voz serif de la interfaz.

La lámina `logotipo-a-b.png` muestra las tres opciones a la misma escala con la marca compacta.

---

## 2. Principios visuales

1. **Documento, no tablero.** Atalaya se compone como un expediente bien llevado: filas, filetes, márgenes y tipografía. No hay tarjetas flotantes, indicadores gigantes ni gráficas de adorno.
2. **Cada dato con su cita.** La procedencia (fuente, hora de consulta, enlace) se ve siempre, en el mismo lugar y con la misma forma, como un aparato de cita: llamada en voladita y nota al pie, como en un memorial. Nunca va escondida en un globo emergente.
3. **Dos voces que no se mezclan, y que se nombran.** Lo que dice el despacho va en serif bajo el rótulo “Texto del despacho”; lo que dice Atalaya va en sans bajo “Explicación de Atalaya”. La tipografía refuerza, pero el rótulo es lo que cuenta para un lector de pantalla, el modo lectura y la impresión (WCAG 1.3.1).
4. **Una tinta y un acento.** El azul noche hace el trabajo de titulares, filetes y selección; el cuerpo de texto va en un azul casi negro. El ámbar aparece solo donde una persona debe actuar, y en ningún otro lugar, tampoco en el foco del modo oscuro.
5. **El color nunca habla solo.** Todo estado lleva forma, ícono y texto (WCAG 1.4.1).
6. **Incertidumbre visible.** “Sin novedades” y “no se pudo consultar” se ven distintos. Una pantalla que parece tranquila mientras oculta una consulta fallida es el peor error de diseño posible aquí.
7. **Densidad con aire.** Filas de 44 px y texto de interfaz de 14 px, con medida de lectura limitada (68 caracteres) en el texto de las actuaciones.
8. **Primero el celular.** Todo funciona a 320 px sin desplazamiento horizontal. En el celular la bandeja es una lista compacta; el detalle vive en la ficha.

---

## 3. Tipografía

### 3.1 Pareja definitiva

Las tres familias tienen licencia SIL Open Font License y están en `next/font/google`.

| Voz | Familia | Uso | Por qué |
|---|---|---|---|
| Exhibición y texto del despacho | **Source Serif 4** (ejes `opsz` y `wght`; normal e itálica) | Titulares, nombre del proceso y de las partes, texto original de cada actuación, llamadas de referencia | Serif de libro con tamaños ópticos: a 32 px toma el corte de exhibición y a 16 px el de lectura. Tiene la seriedad editorial de los referentes sin la solemnidad de una Garamond. |
| Interfaz | **IBM Plex Sans** (400, 500, 600) | Navegación, tablas, controles, explicaciones, microcopia | Grotesca de voz técnica, cifras tabulares por defecto y “I”, “l” y “1” distinguibles, que importa junto a radicados. No es Inter ni Montserrat. |
| Identificadores | **IBM Plex Mono** (400, 500) | Solo radicados, siglas de fuente y números de folio | Armoniza con la sans. |
| Marca | Montserrat 700 y 500 | **Solo** dentro del logotipo, trazada a contornos | Se respeta el trabajo de la diseñadora sin contagiar la interfaz. |

**Lo que cambia respecto de la versión 1.** La revisión adversarial señaló que Plex Sans, Plex Mono e íconos Carbon juntos son literalmente el sistema Carbon de IBM. Se acepta la mitad que pesa: **se retiran los íconos Carbon** y el catálogo se dibuja propio (sección 7). Se probaron las dos alternativas propuestas para la sans, a 14 y 13 px, con las fuentes reales:

- **Libre Franklin** (herencia Franklin Gothic de la prensa neoyorquina): se descarta. Sus cifras son proporcionales (anchos de 438 a 675 unidades) y no trae la función `tnum`, así que las fechas y contadores no se alinean en tablas, que es una regla del sistema.
- **Source Sans 3** (misma superfamilia que Source Serif 4): es la alternativa válida. Trae cifras tabulares y versalitas reales. Su altura de x es 0,478 frente a 0,516 de Plex: a 13 px la procedencia se lee como de 12, y usarla obligaría a subir la escala un píxel.

Se conserva Plex Sans. Con la serif como voz dominante, íconos propios y sin la paleta gris de Carbon, la interfaz no se lee como consola de IBM. Si el operador prefiere Source Sans 3, el cambio es una línea en `layout.tsx` y otra en `tokens.css`, más subir `text-meta` a 14 px y `text-ui` a 15 px.

Se descartaron también Newsreader (más de periódico que de expediente), Public Sans (fuente del sistema de diseño del gobierno de EE. UU.), Inter (genérica) y Fraunces e Instrument Serif (de moda en páginas generadas en serie).

Carga en `web/app/layout.tsx`:

```tsx
import { IBM_Plex_Mono, IBM_Plex_Sans, Source_Serif_4 } from "next/font/google";

const serif = Source_Serif_4({ variable: "--font-source-serif", subsets: ["latin"], axes: ["opsz"], style: ["normal", "italic"], display: "swap" });
const sans = IBM_Plex_Sans({ variable: "--font-plex-sans", subsets: ["latin"], weight: ["400", "500", "600"], display: "swap" });
const mono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "500"], display: "swap" });
// <html lang="es-CO" className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
```

### 3.2 Reglas

- **Monoespaciada solo para identificadores**: radicado, sigla de fuente, número de folio. Las fechas y las horas van en la sans con cifras tabulares (utilidad `cifras`).
- **El radicado va completo, siempre.** Son 23 dígitos en siete bloques visuales (`11001 31 03 012 2025 90456 00`), en Plex Mono 500, con botón de copiar. Los bloques se separan con hueco entre `<span>`, no con espacios: al copiar salen los 23 dígitos seguidos. **Puede partirse en dos líneas, solo entre bloques**, nunca dentro de un bloque ni con puntos suspensivos (WCAG 1.4.10). A 16 px ocupa cerca de 244 px; con el botón de copiar llega a 288, el ancho útil a 320 px, y cualquier aumento de letra lo desbordaba.
- Cifras tabulares en toda tabla y contador.
- Itálica: solo para términos latinos y títulos de obras.
- Peso 600: tipo de actuación **no vista** y primera palabra de un aviso. Una actuación vista va en 400 y `texto-2`, como en un buzón de correo.
- Mayúsculas espaciadas (`versalitas`): solo en cabeceras de tabla y rótulos de sección, a 12 px, 600, con interletrado de 0,06 em.
- Llamadas de referencia (`llamada`): número en voladita serif 600 al final del texto que respalda, como nota al pie de un memorial. Remite a la línea del mismo número en el sello de procedencia.

---

## 4. Escala tipográfica

Siete tamaños, ni uno más. La base es 16 px = 1 rem. Cada tamaño trae su interlínea; no hay utilidades `leading-*` ni `tracking-*` sueltas (el tema las apaga).

| Token | Tamaño / interlínea | Familia y peso | Uso |
|---|---|---|---|
| `text-titulo-1` | 32/38 (28/34 en celular) | Serif 600, −0,01 em | Fecha del resumen diario; partes del proceso en la ficha |
| `text-titulo-2` | 24/30 | Serif 600 | Alias del proceso al agrupar la bandeja |
| `text-titulo-3` | 20/26 | Serif 600 | Títulos de sección; tipo de actuación en la ficha |
| `text-cuerpo` | 16/24 | Serif 400 (texto del despacho) o sans 400 | Lectura |
| `text-ui` | 14/20 | Sans 400 y 500 | Tablas, controles, explicaciones, notas |
| `text-meta` | 13/18 | Sans 400, o mono 500 en siglas | Procedencia, siglas, fechas, despacho, rótulos de voz. Mínimo para cualquier dato. |
| `text-micro` | 12/16, +0,06 em | Sans 600 en mayúsculas | Solo cabeceras de tabla y rótulos de sección. Nunca procedencia, siglas ni fechas. |

---

## 5. Color

### 5.1 Primitivos

Todos tienen el tono fijo en OKLCH, para que la escala no se vuelva parda en los oscuros ni lavada en los claros.

**Tinta** (tono 263,5, el del azul noche):

| 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | **900** | **950** |
|---|---|---|---|---|---|---|---|---|---|---|
| `#F4F6FA` | `#E7EBF3` | `#D0D8E7` | `#AFBBD1` | `#8796B2` | `#657594` | `#4A5B7B` | `#374767` | `#283757` | **`#1B2A49`** titulares y marca | **`#0E192E`** cuerpo de texto |

**Papel** (tono 85): 0 `#FFFFFF` · **50 `#FCFBF9` (lienzo)** · 100 `#F6F4F0` · 150 `#F0EDE9` · 200 `#E7E4DF` · 300 `#D8D5CF` · 400 `#C1BDB7`.

El lienzo pasó de `#F6F4F0` a casi blanco. El anterior estaba a ΔE2000 1,6 de Tailwind `stone-100` y a 1,2 del crema típico, bajo el umbral perceptible, y crema con serif de exhibición y azul noche es hoy la firma de la página “elegante” generada en serie y del cliché jurídico de azul, dorado y crema. El nuevo lienzo casi no se distingue del blanco (ΔE 1,3), y es la intención: **las hojas se separan con filetes, no con el color del fondo.**

**Grafito** (oscuro; tono 264, croma 0,025): 950 `#0E131D` · 925 `#121722` · 900 `#151B27` · 850 `#1D2330` · 800 `#232936` · 700 `#313947`.

**Marca y estados:** pizarra `#565E72` · ámbar `#F2B704` · ámbar gráfico `#A67800` · ámbar de texto y borde `#7A4F00` · verde `#1A5E4A` / `#3A9478` · **vino `#8E1B33`** (falla, un solo tono para texto y gráfico).

### 5.2 Semánticos y contrastes verificados

Los componentes solo usan los tokens semánticos. Contrastes recalculados con la fórmula de luminancia de WCAG 2.2 sobre los valores de `tokens.css`: **cero fallos** de texto en claro y en oscuro. Exigencia: 4,5 : 1 para texto y 3 : 1 para bordes, íconos e indicadores.

| Token | Claro | Sobre hoja `#FFF` | Sobre lienzo `#FCFBF9` | Oscuro | Sobre hoja `#151B27` | Sobre lienzo `#0E131D` |
|---|---|---|---|---|---|---|
| `lienzo` (fondo) | `#FCFBF9` | | | `#0E131D` | | |
| `hoja` (lo que se lee) | `#FFFFFF` | | | `#151B27` | | |
| `hoja-2` (cursor encima) | `#F6F4F0` | | | `#1D2330` | | |
| `hundido` (cabecera de tabla) | `#F0EDE9` | | | `#121722` | | |
| `texto` | `#0E192E` | 17,54 | 16,96 | `#ECEEF3` | 14,85 | 16,02 |
| `texto-titular` | `#1B2A49` | 14,25 | 13,78 | `#ECEEF3` | 14,85 | 16,02 |
| `texto-2` | `#565E72` | 6,48 | 6,27 | `#B4BAC7` | 8,86 | 9,55 |
| `control` (borde de campo, anillo vacío) | `#657594` | 4,64 | 4,49 | `#8796B2` | 5,78 | 6,23 |
| `enlace` (siempre subrayado) | `#1B2A49` | 14,25 | 13,78 | `#AFC3F0` | 9,76 | 10,52 |
| `foco` | `#1B2A49` | 14,25 | 13,78 | `#AFC3F0` | 9,76 | 10,52 |
| `filete` | `#D8D5CF` | decorativo | decorativo | `#313947` | decorativo | decorativo |
| `filete-fuerte` | `#1B2A49` | 14,25 | 13,78 | `#8796B2` | 5,78 | 6,23 |

Otros pares verificados: `texto-2` sobre `hundido` 5,55 en claro y 9,21 en oscuro; `texto` sobre `seleccion` 14,68 en claro y 9,68 en oscuro; `control` sobre `hundido` 3,98 en claro.

### 5.3 Estados

| Estado | Significa | Texto (claro) | Tinte | Gráfico | Forma obligatoria | Texto sobre hoja / lienzo / tinte | Gráfico sobre hoja / lienzo |
|---|---|---|---|---|---|---|---|
| **Conforme** | Fuente funcionando; consulta completa | `#1A5E4A` | `#E6F2EE` | `#3A9478` | Círculo lleno con chulo | 7,65 / 7,40 / 6,67 | 3,69 / 3,57 |
| **Atención** | “Para revisar”; “requiere su autorización” | `#7A4F00` | `#FBF1D6` | `#F2B704` con borde de 1 px `atencion-borde` `#7A4F00`, o `#A67800` | Cuadrado ámbar con glifo noche; candado | 7,13 / 6,89 / 6,33 | 3,96 / 3,83 |
| **Falla** | “No respondió”; “con fallas” | `#8E1B33` | `#F9ECEE` | `#8E1B33` | Cuadrado lleno (no disponible); triángulo (con fallas) | 8,92 / 8,62 / 7,75 | 8,92 / 8,62 |
| **Neutro** | “Sin conector”; “no aplica” | `#565E72` | `#F0EDE9` | `#657594` | Anillo hueco con guion | 6,48 / 6,27 / 5,55 | 4,64 / 4,49 |
| **Novedad** | Actuación no vista | `#0E192E` | — | `#0E192E` | Título en 600 y punto lleno de 8 px | 17,54 / 16,96 | 17,54 / 16,96 |

- El ámbar sobre su propio tinte da 1,62 : 1, por eso el relleno ámbar lleva siempre el borde `atencion-borde` (6,33 : 1 sobre el tinte). La versión 1 lo usaba en el espécimen sin declararlo.
- **Falla en vino y no en rojo.** El lacre anterior estaba a ΔE 7,4 del rojo de la bandera (`#CE1126`), el ámbar a 7,4 de su amarillo (`#FCD116`) y el azul noche a 12 de su azul (`#003893`): puestos juntos en la tabla de fuentes, formaban el tricolor. El vino `#8E1B33` queda a ΔE 15,1 del rojo de la bandera. El ámbar y el azul son de la marca y no se tocan; por eso la regla es de composición: **una banda de atención y una de falla nunca van una junto a la otra.**
- Antes había dos rojos a ΔE 2,4 entre sí (texto y gráfico), uno redundante. Ahora es un solo tono.
- En modo oscuro el texto y el gráfico de estado pasan a `#7DD3A8` (conforme, 9,65 sobre hoja), `#F2B704` (atención, 9,48), `#FF9C91` (falla, 8,55) y `#B4BAC7` (neutro, 8,86). Sobre sus tintes oscuros dan 7,48; 7,52; 6,86 y 7,68.

Separación bajo daltonismo (matrices de Machado 2009, severidad completa, recalculada con el vino): conforme frente a falla da ΔE2000 de 21,0 en deuteranopía y 30,0 en protanopía, con relación de luminancia 2,42 (antes 1,95). El par más débil sigue siendo conforme frente a neutro (19,3 en deuteranopía, 14,4 en tritanopía) y lo resuelven las formas, relleno frente a hueco. La simulación es un modelo: falta validarla con personas.

### 5.4 Reglas del ámbar

1. `#F2B704` **nunca** es texto, borde ni ícono sobre fondo claro: da 1,82 : 1 sobre blanco. Va como relleno con borde `atencion-borde` y glifo o texto noche encima (7,84 : 1).
2. Significa una sola cosa: **una persona debe actuar** (“para revisar”, “requiere su autorización”). No significa plazo, porque Atalaya no cuenta términos. Tampoco es decoración, botón, enlace, foco, progreso ni categoría.
3. Para texto en tono ámbar se usa `#7A4F00`. Para un gráfico ámbar sin borde sobre claro, `#A67800`.
4. Proporción: si una pantalla tiene más ámbar que la marca “para revisar” de unas pocas filas, algo está mal. Es una heurística de revisión.

### 5.5 Modo oscuro

Es lo primero que verá quien tenga el celular en modo oscuro, así que tiene espécimen propio (`especimen-oscuro.png`).

- La hoja es **grafito** `#151B27` (croma OKLCH 0,025), no el azul noche saturado `#1B2A49` (croma 0,061) de la versión 1. Una superficie de lectura larga en el azul de la marca cansa y se ve como un tema de marca.
- El foco es azul claro `#AFC3F0`, no ámbar: la versión 1 contradecía su propia regla 5.4.2.
- `marca-noche` en oscuro es blanco puro, igual que el SVG negativo.

### 5.6 Distancia con GOV.CO

La barra de GOV.CO es `#3366CC`, a ΔE2000 24,7 del azul noche. Aun así, para no parecer sitio oficial:

- No hay barra azul de ancho completo con logo blanco.
- No hay tricolor, escudo ni pie con los logos de gov.co, y la paleta no se compone como bandera (5.3).
- No se usan Montserrat ni Work Sans en la interfaz.
- El aviso de no oficialidad va en el pie y en el ingreso (9.3).

---

## 6. Espaciado, retícula, filetes, radios, sombras y movimiento

**Espaciado.** Base de 4 px. Pasos de uso: 4, 8, 12, 16, 24, 32, 48, 64. Dentro de una fila, 8 y 12. Entre bloques de una ficha, 24. Entre secciones de página, 48.

**Retícula.**

| Ancho | Composición |
|---|---|
| 320–639 px | Una columna, márgenes de 16 px. Bandeja en filas compactas; la ficha del proceso es una pantalla aparte. |
| 640–1023 px | Una columna, márgenes de 24 px, medida de lectura de 680 px. |
| 1024–1279 px | Navegación arriba; lista con la ficha en una pantalla aparte. |
| ≥ 1280 px | Tres paneles: riel de 232 px (`w-riel`), lista flexible y ficha de 480 px (`w-detalle`). |

**Filas.** 44 px (`h-fila`), que coincide con el objetivo táctil. La versión compacta de 36 px (`h-fila-compacta`) se ofrece por preferencia del usuario, **también en pantallas táctiles** (36 px supera el mínimo de 24 de WCAG 2.5.8). El objetivo mínimo de cualquier control es 24 × 24 px.

**Filetes.** La jerarquía se hace con líneas, espacio y peso, no con cajas ni con colores de fondo:

| Filete | Uso |
|---|---|
| 1 px `filete` | Entre filas y bloques |
| 1 px `filete-fuerte` | Cierre superior de una lista o tabla y bajo la cabecera de tabla |
| 2 px `filete-fuerte` | Bajo el encabezado de página, como en un membrete |
| 1 px punteado `filete` | Separa el sello de procedencia del contenido |
| 1 px `falla-grafico` arriba y abajo | Banda de falla (8.6) |

No hay barras laterales gruesas. La versión 1 usaba la barra izquierda tres veces con tres significados (texto original, nota y aviso de falla), y la del aviso era literalmente la alerta de Bootstrap o Tailwind UI.

**Radios.** 0 en contenedores, paneles, tablas y avisos. 2 px (`rounded-sello`) en etiquetas, sellos, campos y botones. Solo el punto de estado es circular.

**Sombras.** Ninguna en la página. Una sola (`shadow-flotante`) para lo que flota: menú, diálogo, aviso emergente.

**Movimiento.** 120 a 200 ms con curva `ease-sobrio`, solo para explicar un cambio de estado. La única animación del tema es `animate-aparece`. No hay pulsos, ruedas giratorias ni alertas que “respiran”. Se respeta `prefers-reduced-motion`.

---

## 7. Iconografía

- **Catálogo propio**, dibujado en `web/components/Iconos.tsx`: retícula de 16, trazo de 1,5 px, remates rectos como los de las manecillas del logo y uniones en inglete. Se retira `@carbon/icons-react`. Tamaños de 16 px en filas y 20 px en navegación, `currentColor`, un solo color por ícono.
- **Catálogo cerrado de 14 conceptos:** enlace externo, copiar, conforme, atención, falla, sin conector, candado (autorización), documento, correo, filtro, buscar, calendario, reintentar, información. No hay íconos de adorno delante de cada dato.
- **Prohibido el ojo como ícono de acción.** El ojo es la marca. Para “ver” se usa texto (“Ver actuación original”) o el ícono de documento.
- El enlace a una fuente externa no usa “↗”: dice “(fuente externa)” en texto, o lleva el ícono dibujado de enlace externo con ese texto para lector de pantalla.
- Las seis fuentes **no** tienen logo ni color propio. Se identifican con su sigla en Plex Mono (`sigla`, 13 px): CORREO, SGDE, SAMAI, CPNU, PUB y SIUGJ. La primera vez que aparecen en una pantalla llevan el nombre completo al lado.

---

## 8. Componentes

Cada componente se describe por su anatomía, los tokens que usa, sus estados y sus requisitos de accesibilidad. Los espécimenes muestran 8.1 a 8.9 renderizados con las fuentes reales.

### 8.1 Sello de procedencia

Es la cita de cada dato, al pie del contenido que respalda, separado por un filete punteado. **Una fuente por línea**, en rejilla:

```
1   SAMAI    Consultado 12 dic. 2026, 06:02    Ver actuación original (fuente externa)
2   CORREO   Recibido 11 dic. 2026, 16:40      Original en su buzón
```

- Columnas: `[n]` · sigla · verbo y fecha · enlace. Por debajo de 640 px, cada fuente ocupa dos líneas: número y sigla arriba; fecha y enlace abajo.
- El número va en serif 600, el mismo de la llamada en voladita del texto (`llamada`). En el PDF exportado remite a una nota con la URL legible.
- Sigla en `sigla`. Verbo (“Consultado”, “Recibido”, “Publicado”) y fecha en `text-meta` y `texto-2`, con `cifras`.
- Enlace subrayado, seguido de “(fuente externa)” y, para lector de pantalla, “se abre en otra pestaña”.
- Fecha de la actuación, fecha de publicación y hora de consulta son campos distintos y nunca se funden en uno.
- **Estados:** una fuente; varias que coinciden (“Misma actuación en 2 fuentes”); fuentes que no coinciden (8.3); enlace que pide ingreso (“Ver original (pide iniciar sesión en SAMAI)”); sin enlace (el original está en el buzón).
- Prohibido: globo emergente como único lugar de la procedencia, fechas relativas sin la fecha absoluta, URL truncada sin texto.

### 8.2 Bandeja e ítem de novedad

**Escritorio (640 px o más), ítem completo:**

```
●  Auto que admite la demanda   ■ Para revisar             Fecha de la actuación: 11 dic. 2026
   Texto del despacho
      “Por reunir los requisitos de ley, se ADMITE la demanda…”¹ ²        ← serif, sangría de 24 px
   Explicación de Atalaya
   El juzgado aceptó estudiar la demanda y ordenó notificar…              ← sans, texto-2
   ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
   1  SAMAI   Consultado 12 dic. 2026, 06:02   Ver actuación original (fuente externa)
```

**Celular (menos de 640 px), fila compacta por omisión.** Una abogada con 50 procesos no puede desplazarse varias pantallas por 14 novedades:

```
●  Auto que admite la demanda   ■ Para revisar
   11 dic. 2026, SAMAI CORREO
```

- Línea 1: tipo de actuación (600 si no vista, 400 y `texto-2` si vista) y la marca “Para revisar”.
- Línea 2: fecha y siglas. El alias del proceso se añade cuando la lista no está agrupada por proceso.
- El texto original, la explicación y el sello completo van en la ficha. Si se quiere un adelanto, un extracto de dos líneas con “Leer todo” explícito.
- En escritorio también puede elegirse la fila compacta.

**Partes del ítem completo:**

- Columna de 28 px a la izquierda con el punto de novedad si no se ha visto. “No vista” se marca **por peso** (título 600 frente a 400 en `texto-2`), además del punto y de un texto oculto “No vista”.
- Rótulos visibles “Texto del despacho” y “Explicación de Atalaya” (`rotulo-voz`). El texto original va en `<blockquote aria-label="Texto del despacho">` con `texto-original`: serif, sangría de 24 px, sin barra, con comillas angulares, como una transcripción. Va completo o con “Leer todo”; nunca recortado sin aviso.
- La explicación dice cuando la produjo un modelo de lenguaje: “Explicación generada automáticamente; el texto válido es el original”.
- La fila entera no es un enlace: el título lleva a la ficha y “Ver actuación original” lleva a la fuente.

**Barra de filtros** sobre la bandeja: “Para revisar (n)”, “No vistas (n)”, por proceso y por fuente, con el contador en cifras tabulares. El filtro activo va relleno en tinta. A la derecha, “Marcar grupo como visto”, por grupo de proceso.

**Cabecera de grupo:** alias del proceso (`text-titulo-2`, `titular`), radicado completo (`radicado`) y despacho (`text-meta`). **Queda fija al desplazar** (`position: sticky`), para que siempre se sepa de qué proceso es la novedad que se lee.

**Estados:** no vista, vista, para revisar, discrepancia entre fuentes, lectura de PDF posiblemente incompleta (“El documento no se pudo leer completo; ábralo en la fuente”), foco de teclado (anillo doble), seleccionada (`seleccion`).

### 8.3 Línea de tiempo numerada del expediente

```
No.     FECHA          ACTUACIÓN
014     11 dic. 2026   Auto que admite la demanda
                       SAMAI¹ · CORREO²
013     28 nov. 2026   Radicación de la demanda
                       ≠ Las fuentes no coinciden: CPNU dice 28 nov.; SAMAI dice 29 nov.
```

- De la más reciente a la más antigua. El número es el orden cronológico dentro del expediente (la primera actuación es 001), en Plex Mono 500 con ceros a la izquierda, como un folio, en columna fija de 56 px.
- Fecha en sans con `cifras`. Tipo de actuación en sans 600. Texto original en serif. Sello abreviado (siglas con su llamada); el completo se abre en la misma entrada.
- **Discrepancia entre fuentes:** “≠” en mono y una frase neutra en `texto`, con los dos valores y su fuente. Sin color de falla: una diferencia entre fuentes no es una emergencia.
- Encabezado de la ficha: partes (`text-titulo-1`, `titular`), radicado completo con “Copiar radicado”, despacho, fuentes que aplican a ese proceso con su estado (8.4) y “Abrir expediente en [plataforma]”.
- Lista semántica ordenada (`<ol reversed>`), con la fecha dentro de `<time datetime>`.

### 8.4 Indicador de estado de fuente

| Estado | Forma | Color | Texto |
|---|---|---|---|
| Funcionando | Círculo lleno con chulo | conforme | “Funcionando” |
| Con fallas | Triángulo | falla | “Con fallas: respondió 2 de 5 consultas” |
| No disponible | Cuadrado lleno | falla | “No respondió” |
| Requiere su autorización | Candado sobre cuadrado ámbar con borde | atención | “Requiere su autorización” |
| Sin conector | Anillo hueco con guion | neutro | “Sin conector todavía” |

- Columnas: sigla y nombre completo · estado · último intento · último éxito · procesos afectados · “Consultar en [plataforma]”.
- El último intento y el último éxito son columnas distintas. Confundirlos es el error que más daña la confianza.
- La forma mide 10 px y queda centrada con la primera línea del texto.

### 8.5 Nota “Atalaya no cuenta términos”

- Fija y no descartable en la ficha del proceso y en cualquier exportación que muestre fechas.
- Forma de nota marginal (`nota-margen`): rótulo “NOTA” en `versalitas`, colgado en el margen izquierdo, y el texto en `text-ui` a su derecha. Sin barra, sin ámbar ni rojo: informa, no alarma.
- Texto: “Atalaya no cuenta términos. Las fechas de esta ficha son las de las actuaciones y las de nuestras consultas; el cómputo de términos se hace sobre el expediente oficial”.
- Cuando una actuación suele abrir un término, la ficha puede decirlo sin calcular nada: “Esta actuación puede abrir un término. Verifíquelo en el expediente”.

### 8.6 Encabezado del resumen diario

```
Resumen diario                                     Consulta completa a las 06:00 (hora de Colombia)
Viernes 12 de diciembre de 2026
5 de 6 fuentes respondieron, 14 novedades en 9 procesos, 3 para revisar
══════════════════════════════════════════════════════════════════════  ← filete de 2 px
─────────────────────────────────────────────────────────────────────  ← 1 px vino
■ SIUGJ no respondió a las 06:00. Las novedades de SIUGJ pueden estar incompletas.
  Último éxito: 11 dic. 2026, 18:00. Consultar en SIUGJ (fuente externa)
─────────────────────────────────────────────────────────────────────  ← 1 px vino
```

- **Estilo de membrete.** “Resumen diario” en sans 14/500 `texto-2` a la izquierda, sobre la misma línea base que el estado de la consulta a la derecha; la fecha en serif `text-titulo-1` debajo. Se retira el rótulo en versalitas sobre fecha gigante, que es el patrón de cabecera de las páginas de aterrizaje generadas.
- Línea de resumen en `text-ui` con `cifras`, cifras separadas por comas, no por puntos medios. **No hay tarjetas de indicadores.**
- Cierre con filete de 2 px en tinta.
- Si falló alguna fuente, la **banda de falla** va inmediatamente debajo (`banda-falla`): filete de 1 px arriba y abajo en `falla-grafico`, cuadrado de 10 px y texto en `falla-texto`, sin tinte de fondo, sin barra izquierda y sin botón de cerrar mientras dure la falla. Dice qué pasó, qué implica y qué hacer.
- **Estados:** todas respondieron (“6 de 6 fuentes respondieron, sin novedades desde el 11 dic., 18:00”); alguna falló; primera vez (“Aún no hay consultas. La primera se hará a las 06:00”); sin conexión.
- Jamás muestra “Todo al día” si falló una fuente aplicable a los procesos del usuario.

### 8.7 Controles

| Componente | Anatomía | Estados y accesibilidad |
|---|---|---|
| **Botón primario** | Relleno `filete-fuerte` (tinta), texto `texto-invertido` sans 500 14 px, radio 2 px, 44 px de alto, sin sombra. En oscuro, relleno `#ECEEF3` con texto grafito. | Uno por pantalla. Foco con anillo doble. Deshabilitado: `control` sobre `hundido` y la razón escrita al lado, no solo gris. |
| **Botón secundario** | Borde de 1 px en `control`, fondo `hoja`, texto `texto`. | Igual que el primario. |
| **Acción destructiva** | Solo texto subrayado en `falla-texto` (“Dejar de seguir”). | Siempre pide confirmación con el nombre del proceso. |
| **Campo de radicado** | Etiqueta visible “Radicado (23 dígitos)”, campo de 44 px en Plex Mono 500, borde `control`. Acepta pegar con espacios, guiones o puntos y los limpia. | Validación al salir del campo, no al teclear: “Faltan 3 dígitos” o “Sobran 2 dígitos”, en `falla-texto` con `aria-describedby`. Se muestra agrupado en siete bloques al validar. |
| **Casilla** | 20 px de lado dentro de un objetivo de 44, borde `control`, marcada en tinta con chulo blanco. | `<input type="checkbox">` nativo con estilo; nunca un `div`. |
| **Navegación móvil** | Barra inferior de 4 destinos con ícono y texto (Bandeja, Procesos, Fuentes, Cuenta), 56 px de alto, filete superior. El destino actual en 600 con filete superior de 2 px en tinta. | `aria-current="page"`. Sin insignias rojas; el contador de no vistas va en cifras dentro del texto. |
| **Filtro** | Botón con borde `control`; activo, relleno en tinta. | `aria-pressed`. |
| **Diálogo de autorización de fuente** | Hoja con `shadow-flotante`, título serif “Autorizar consulta de SGDE”, qué datos se leen, por cuánto tiempo, cómo se revoca, y dos botones: primario “Autorizar” y secundario “Ahora no”. | Trampa de foco, `Escape` cierra, foco vuelve al disparador. Enlaza la política de datos. |
| **Aviso emergente** | Franja con `shadow-flotante` abajo, texto de una línea y acción opcional (“Deshacer”). Sin ícono de color. | `role="status"`. Se queda mientras tenga el foco o el cursor; nunca para errores que requieren acción. |
| **Consultando** | “Consultando SAMAI, 2 de 6 fuentes” con el arco del reloj de la marca como **progreso real** (porcentaje de fuentes consultadas), en tinta, sin rueda giratoria y sin ámbar. | `role="progressbar"` con `aria-valuenow`. Si una fuente tarda más de 20 s, se dice cuál. |

### 8.8 Reporte de consulta (PDF)

La versión 1 proponía una variante “constancia” para PDF, con membrete, filete de 2 px y “Fuente · Fecha y hora de consulta”. Se retira el nombre y la forma: en Colombia la constancia secretarial es un acto del juzgado, y un PDF así puede presentarse como certificación.

- Nombre: **“Reporte de consulta”**.
- Cabecera fija en cada página: “Documento informativo de un servicio privado. No es constancia ni certificación judicial”.
- Sin formas de sello, sin filete de membrete y sin la marca en tamaño de encabezado institucional: la marca compacta va pequeña en el pie.
- Cada dato conserva su llamada y su nota con fuente, fecha y hora de consulta y URL legible.

### 8.9 Pantalla de demostración para el jurado

La firma visual de Atalaya es su aparato de cita; las capturas deben mostrarlo. Una sola pantalla reúne, con datos ficticios:

1. el resumen de las 06:00 con la banda de falla de SIUGJ;
2. una novedad con llamadas en voladita y su sello de dos fuentes;
3. una discrepancia “≠ Las fuentes no coinciden”;
4. el expediente numerado como folios.

`especimen.png` es el boceto de esa pantalla.

---

## 9. Microcopia y tono

### 9.1 Tono

Exacto, sobrio, en usted, como un buen dependiente judicial que informa a su abogado. Conserva el término procesal y lo explica al lado. El código actual mezcla “tus procesos”; se unifica en usted.

| Sí | No |
|---|---|
| “Auto admisorio notificado por estado” | “¡Nueva actualización en tu caso!” |
| “Sin actuaciones nuevas en CPNU desde el 11 dic. 2026, 18:00” | “Todo al día 🎉” |
| “SIUGJ no respondió. Las novedades de SIUGJ pueden estar incompletas” | “Ups, algo salió mal” |
| “Consultado 12 dic. 2026, 06:02” | “Hace 2 horas” (solo, sin fecha) |
| “Ver actuación original (fuente externa)” | “Ver más ↗”, “Click aquí” |
| “Copiar radicado” | “Copiar” |
| “Marcar como vista” | “Listo” |

### 9.2 Formatos

- **Fecha:** `12 dic. 2026`. Con día de la semana, solo en encabezados: “viernes 12 de diciembre de 2026”.
- **Hora:** 24 horas, `06:02`, y “hora de Colombia” una vez por pantalla.
- **Radicado:** siempre los 23 dígitos.
- **Números:** punto de miles (`17.000`) y coma decimal.
- **Listas de cifras en una línea:** separadas por comas, no por puntos medios.
- **Siglas:** nombre completo la primera vez en cada pantalla.
- Nada de signos de exclamación, emojis, “¡Listo!”, “Ups” ni flechas decorativas.

### 9.3 Textos fijos

- **Aviso de no oficialidad, en dos largos:**
  - corto y persistente en el pie y en el encabezado de escritorio: “Servicio privado. No es plataforma oficial ni canal de notificación”;
  - completo en la pantalla de ingreso: “Servicio privado. No es una plataforma de la Rama Judicial ni de ninguna entidad del Estado, y no es un canal de notificación. Cada dato enlaza a su fuente oficial”.
- **Estado vacío, sin novedades** (solo si todas las fuentes aplicables respondieron): “Sin actuaciones nuevas desde el [fecha, hora]. Se consultaron [n] de [n] fuentes”.
- **Estado vacío, sin procesos:** “Aún no sigue ningún proceso. Registre uno con su radicado de 23 dígitos”.
- **Estado vacío, consulta pendiente:** “La primera consulta se hará a las [hora]”. Nunca se infiere “sin novedades” de los otros estados.

---

## 10. Prohibiciones anti-plantilla

Una pantalla se rechaza en revisión si tiene cualquiera de estas cosas:

1. Tarjetas con sombra difusa y radio de 8 px o más para listar novedades o datos que deberían ir en una tabla.
2. Fila de tarjetas de indicadores arriba (“Total”, “Nuevos”, “Pendientes”, “Vencidos”) con números gigantes y flechas de colores.
3. Degradados, vidrio esmerilado, orbes, brillos, cajas tipo “bento” o fondos con textura.
4. Una sola familia geométrica de moda para todo (Inter, Poppins, Montserrat). Montserrat fuera del logotipo.
5. Íconos de balanzas, mazos, maletines o columnas; íconos a color; un ícono delante de cada dato; íconos de biblioteca sin redibujar.
6. Ilustraciones de personas, escenas isométricas o celebraciones en estados vacíos o en el ingreso.
7. Pastillas de colores saturados (`rounded-full`) como único portador del estado.
8. Datos sin procedencia, procedencia solo en un globo emergente, o radicados truncados.
9. Fechas relativas sin la fecha absoluta.
10. Colores, tamaños, pesos o interlíneas fuera del sistema.
11. Microcopia de entusiasmo, signos de exclamación o emojis.
12. Un ojo como ícono de acción.
13. Escudo, bandera, tricolor (también compuesto con los colores de estado), barra azul de ancho completo o la palabra “trámite” en sentido de entidad.
14. Animaciones en bucle o elementos que pulsan para llamar la atención.
15. Barras laterales gruesas como forma de aviso o de cita.

**Cómo se hace cumplir.** Dos capas, verificadas el 12 de diciembre de 2026 compilando con el Tailwind 4.3.3 del proyecto:

- **El tema** (`tokens.css`) anula la paleta, la escala de texto, los pesos, el interletrado, la interlínea, los radios, las sombras, los desenfoques, las animaciones y la perspectiva de Tailwind. No compilan: `bg-blue-500`, `bg-white`, `text-2xl`, `font-bold`, `font-black`, `tracking-widest`, `leading-loose`, `rounded-xl`, `shadow-lg`, `drop-shadow-md`, `text-shadow-lg`, `blur-lg`, `backdrop-blur-md`, `animate-pulse`, `animate-ping`, `animate-spin`, `animate-bounce` y `perspective-dramatic`. Sí compilan, como deben: `font-semibold`, `animate-aparece`, `shadow-flotante`, `rounded-sello` y las utilidades propias.
- **El chequeo** (`chequeo-plantilla.mjs`) rechaza lo que el tema no puede apagar porque Tailwind lo genera sin pasar por él: degradados (`bg-linear-*`, `bg-radial-*`, `bg-conic-*`), `rounded-full` (salvo el punto de estado, marcado con el comentario `plantilla-ok: punto de estado`), `backdrop-*`, `text-shadow`, animaciones distintas de `aparece`, valores arbitrarios de color, tamaño, interlínea e interletrado (`text-[...]`, `bg-[#...]`), las utilidades estáticas `leading-none`, `leading-tight`, `tracking-tight` y similares, pesos fuera de 400 a 600 y sombras distintas de `shadow-flotante`. Corrido hoy sobre `web/app` y `web/components` encuentra 118 usos: es la medida del trabajo de migración (sección 12), no un error del chequeo. Se activa en CI cuando la migración termine.

---

## 11. Marca: uso de los archivos

### 11.1 Construcción (unidades del SVG, u = 10)

| Medida | Valor |
|---|---|
| Ojo, ancho × alto exterior | 187,5 × 103,3 (1,82 : 1) |
| Párpado | Cúbica con tangente de 48° en la punta y asas de 0,17a y 0,49a; trazo de 10; unión redonda |
| Anillo | Radio del eje 28,64; trazo de 10; exterior de 67,3 de diámetro (6,7 u) |
| Holgura entre párpado y anillo | 8 (0,8 u) |
| Arco ámbar | Radio 18,14 (17,74 en mono, con trazo de 5); trazo de 7; de 0° a 72°; remate recto |
| Manecillas | Trazo de 7; larga de 11,6 a las 12 (holgura de 3 con el arco); corta de 8,6 a 120°; remate recto y unión redonda |
| Logotipo | Montserrat 700 en contornos, cuerpo 64, altura de mayúscula 44,8, interletrado −1,5 %; ancho de tinta 239,8 |
| Descriptor “VIGILANCIA PROCESAL” | Montserrat 500 en contornos, cuerpo 17, justificado al ancho de tinta del nombre (interletrado 2,13), a 0,5 alturas de mayúscula bajo el nombre |
| Descriptor “GOVCOL” | Montserrat 500 en contornos, cuerpo 23,3, ancho de tinta del 54,6 % del nombre (interletrado 5,99), a 0,52 alturas de mayúscula bajo el nombre; centrado en la vertical |
| Separación símbolo–nombre | 3 u en la marca completa; 3 u por la escala del símbolo en la compacta |
| Compacta | Símbolo a 1,4 veces la altura de mayúscula, sin descriptor |

### 11.2 Reglas de uso

- **Espacio de respeto:** el diámetro exterior del iris (6,7 u) por los cuatro lados.
- **Tamaños mínimos** en pantalla:
  - marca completa con descriptor, 320 px de ancho;
  - marca compacta, 120 px;
  - símbolo solo, **32 px** (a 24 px el reloj se vuelve mancha);
  - de 16 a 31 px, solo el favicon.
- **Encabezado de la aplicación:** marca compacta. Mientras el operador no decida el descriptor, no se usa descriptor en la interfaz.
- **Impresión:** 40 mm la marca completa y 25 mm la compacta, a confirmar con una prueba física.
- **Fondo claro:** horizontal, vertical o compacta en color. **Fondo azul noche:** negativo. **Foto o fondo de color:** mono blanco o mono negro. **Fax, sello o impresión en blanco y negro:** mono negro.
- No se deforma, no se rota, no se le pone sombra ni contorno, no se cambian los colores, no se pone el ámbar sobre fondo claro fuera del símbolo y no se encierra en otra forma, salvo el ícono de aplicación.
- **Ícono de aplicación:** el ojo ocupa el 72 % del ancho, dentro de la zona segura del 80 % del formato `maskable`. Lleva un borde interior de 3 unidades (1 px a 180 px) en `#374767`: sobre una pestaña o un dock oscuro la placa azul noche daba 1,13 : 1 y desaparecía. Para 48 px o menos se usa el favicon.

### 11.3 Favicon

Se dibujó para 16 px, no se redujo del logo: almendra de 1,5 px, iris macizo y una cuña ámbar de un cuarto de círculo. Con tema oscuro del sistema (`prefers-color-scheme`, que Chrome y Firefox respetan en favicons SVG) la tinta pasa a `#E6E9F0` y **el iris pasa a anillo** de 1,25 con centro transparente, de modo que la cuña ámbar queda directamente sobre el fondo de la pestaña: 8,85 : 1 sobre `#202124` y 6,64 sobre `#35363A`. En la versión 1 la cuña quedaba sobre el iris claro y daba 1,50 : 1; el único color de la marca desaparecía. Hace falta también un `favicon.ico` de 16, 32 y 48 px exportado de este dibujo.

### 11.4 Verificación hecha

- Cada SVG se convirtió a PNG con cairosvg (entorno `lab-creativo`) a 1200 px y a 16, 24, 32, 48, 96 y 180 px sobre pestañas claras (`#FFFFFF`, `#DEE1E6`) y oscuras (`#202124`, `#35363A`), y se revisó a ojo, con ampliación de píxeles del favicon a 16 px.
- Como el texto va en contornos, cairosvg ya no sustituye la fuente: lo que se ve en el PNG es la marca real.
- Los 18 SVG de `marca/` son XML válido y ninguno contiene `<text>`.
- El generador (`generar_marca.py`) necesita `uharfbuzz` y `fontTools`, y los archivos `Montserrat[wght].ttf` y `SourceSerif4[opsz,wght].ttf` de Google Fonts.

---

## 12. Choques con el código actual y siguientes pasos

Lo que sigue no se tocó: es trabajo de implementación.

1. `web/app/globals.css` define la paleta anterior (verde notarial `#1E5A48`, foco verde). Hay que reemplazarla importando `tokens.css` y migrar las clases a los semánticos.
2. `web/app/layout.tsx` carga Public Sans y Newsreader y declara `themeColor: "#1e5a48"`. Debe cargar las tres familias de 3.1 y usar `themeColor` `#1B2A49` en claro y `#151B27` en oscuro.
3. Migrar los 118 usos que hoy marca `chequeo-plantilla.mjs` y, al terminar, añadir a `.github/workflows/ci.yml` el paso `node docs/diseno/sistema/chequeo-plantilla.mjs`.
4. `web/components/Estado.tsx` usa fichas `rounded-full`: deben pasar a la forma y los colores de 8.4. `Sello.tsx` pasa a la rejilla de 8.1.
5. `web/components/Iconos.tsx`: redibujar los 14 conceptos de la sección 7. No instalar `@carbon/icons-react`.
6. `web/public/` conserva los SVG de la plantilla de Next.js (`next.svg`, `vercel.svg`, `globe.svg`, `file.svg`, `window.svg`): se borran. Reemplazar `web/app/favicon.ico` por uno exportado de `favicon.svg`.
7. El encabezado usa `atalaya-compacta.svg` como `<img>`; al ir en contornos, ya no hace falta cargar Montserrat.
8. Faltan variantes de la marca: imagen para compartir de 1200 × 630, íconos PWA de 192 y 512 en versión `maskable` y firma de correo. La plantilla del PDF es el “Reporte de consulta” de 8.8.
9. Pruebas de aceptación:
   - dos radicados que difieran en una sola posición, distinguibles y copiables, con zoom al 200 % y a 320 px;
   - una página impresa en blanco y negro donde se sigan distinguiendo términos, fallas y fuentes pendientes;
   - el favicon real a 16 px en pestaña clara y oscura;
   - con abogados y dependientes: identificar una actuación urgente en el celular, abrir su original y detectar una fuente fallida.

---

## 13. Revisión adversarial

Revisión hecha el 12 de diciembre de 2026 sobre la versión 1 de este documento, `tokens.css` y los ocho SVG de la marca. Se pasaron los SVG a PNG, se recalcularon contrastes WCAG y diferencias ΔE2000, se compiló `tokens.css` con el Tailwind del proyecto y se pidió segunda opinión a DeepSeek (`deepseek-v4-pro`). Clasificó los hallazgos en graves (G), medios (M) y menores (m). Abajo, cada uno con lo que se hizo. Las verificaciones posteriores se hicieron sobre los archivos ya corregidos.

### 13.1 Graves

| # | Hallazgo | Decisión | Qué se hizo |
|---|---|---|---|
| G1 | `tokens.css` no bloqueaba lo que la sección 10 prometía: compilaban animaciones, desenfoques, degradados, `font-bold`, `tracking-widest`, `leading-loose`, `text-shadow-lg` y `perspective-dramatic`; la sección 10.10 decía “comprobado”. | **Aceptado**, con un ajuste. | El tema anula pesos, interletrado, interlínea, sombras de texto, desenfoques, animaciones y perspectiva, y vuelve a declarar 400, 500, 600 y `aparece`. Se creó `chequeo-plantilla.mjs` para lo que el tema no puede apagar; también detecta `leading-none` y `tracking-tight`, que son utilidades estáticas y siguen compilando. Se reescribió la sección 10 con lo verificado. **Rechazado** bloquear `aspect-video`: ninguna prohibición lo cubre y sirve para vistas previas de documentos. |
| G2 | “GOVCOL” junto a un ojo se lee como “el gobierno vigila”; los SVG cambiaron el descriptor antes de que el operador decidiera. | **Aceptado.** | Dos juegos completos (`-govcol` fiel a la lámina, con sus medidas originales; `-vigilancia`). Recomendación escrita en 1.3. La decisión es del operador. |
| G3 | Montserrat en el logotipo contradice al sistema; sin la fuente, sale Arial. | **Aceptado en parte.** | Logotipo y descriptor trazados a contornos en todos los SVG (adiós Arial). Propuestas A (Montserrat 640, −2,5 %) y B (Source Serif 4 Semibold) para Camila. Marca compacta (símbolo a 1,4 veces la mayúscula) para el encabezado. **No se cambió** el logotipo de uso: el corte de remates es dibujo a mano y le corresponde a la autora. |
| G4 | El símbolo se lee como los íconos “eye” y “clock” de Lucide o Feather pegados. | **Aceptado como propuesta.** | `propuestas/simbolo-grabado.svg`: párpado modulado de 1,0 a 0,6 u con punta en inglete y marcas de índice a las 3, 6 y 9 (la de las 12 se omite porque la ocupan el arco y la manecilla). No reemplaza la marca. |
| G5 | La bandeja no aguanta 50 procesos en el celular. | **Aceptado.** | Fila compacta por omisión bajo 640 px, barra de filtros, “Marcar grupo como visto”, cabecera de proceso fija y fila compacta por preferencia también en táctil (8.2, 6). `especimen-celular.png` lo muestra a 375 px. |
| G6 | El modo oscuro violaba la regla del ámbar (foco ámbar) y usaba el azul de marca como hoja de lectura; no tenía espécimen. | **Aceptado.** | Foco `#AFC3F0`; hoja grafito `#151B27`; lienzo `#0E131D` y el resto de superficies en el mismo tono; contrastes recalculados (5.2), que coinciden con los de la crítica; `especimen-oscuro.png`. |
| G7 | La variante “constancia” para PDF puede presentarse como certificación judicial. | **Aceptado.** | Se llama “Reporte de consulta”, con cabecera fija de no oficialidad y sin formas de sello ni filete de membrete (8.8). |

### 13.2 Medias

| # | Hallazgo | Decisión | Qué se hizo |
|---|---|---|---|
| M1 | El lienzo `#F6F4F0` cae en otro valor por defecto y en el cliché azul, dorado y crema. | **Aceptado.** | Lienzo `#FCFBF9`; cuerpo de texto `#0E192E` (17,54 : 1); `#1B2A49` queda para titulares (`texto-titular`), marca y filetes fuertes. Nota honesta: el nuevo lienzo también está cerca de un valor por defecto (ΔE 1,3 del blanco); es intencional, porque la separación ya no depende del fondo. |
| M2 | Plex Sans, Plex Mono e íconos Carbon son el sistema Carbon de IBM. | **Aceptado en parte.** | Se retiran los íconos Carbon y se dibuja un catálogo propio (7). **Se rechaza** cambiar la sans: se probaron Libre Franklin (sin cifras tabulares, medido) y Source Sans 3 (altura de x 0,478 frente a 0,516, obliga a subir la escala). Source Sans 3 queda documentada como alternativa para el operador (3.1). |
| M3 | La barra izquierda se usaba tres veces con tres significados; la del aviso era la alerta de Bootstrap. | **Aceptado.** | Texto original con sangría y sin barra; nota con rótulo colgado; banda de falla con filetes arriba y abajo y sin tinte (6, 8.5, 8.6). Prohibición 15. |
| M4 | Rótulo en versalitas sobre fecha serif gigante es patrón de página de aterrizaje. | **Aceptado.** | Membrete: “Resumen diario” en sans 14/500 y estado de la consulta en la misma línea base; fecha debajo (8.6). |
| M5 | `sigla` usaba 12 px y la sigla es procedencia. | **Aceptado.** | 13 px (`text-meta`) e interletrado de 0,02 em. |
| M6 | Quién habla se comunicaba solo con la tipografía (WCAG 1.3.1). | **Aceptado.** | Rótulos visibles “Texto del despacho” y “Explicación de Atalaya”, `<blockquote>` con `aria-label`, utilidad `rotulo-voz`. |
| M7 | Radicado con `nowrap` desborda a 320 px con cualquier aumento de letra (WCAG 1.4.10). | **Aceptado.** | `radicado` parte solo entre bloques (`flex-wrap`, cada bloque sin partir). Se mantiene el rechazo a truncarlo. |
| M8 | El sello ponía varias fuentes en una línea. | **Aceptado.** | Rejilla de una fuente por línea; dos líneas por fuente bajo 640 px (8.1). |
| M9 | Favicon en tema oscuro: cuña ámbar sobre iris claro a 1,50 : 1. | **Aceptado.** | En oscuro el iris es anillo y la cuña queda sobre la pestaña: 8,85 : 1 sobre `#202124` (11.3). Verificado a 16 px con ampliación. |
| M10 | Faltaban componentes. | **Aceptado, con un ajuste.** | Botones, campo de radicado, casilla, navegación móvil, filtros, diálogo de autorización, aviso emergente y estado “consultando” (8.7). **Ajuste:** el arco de progreso va en tinta, no en ámbar, para no romper la regla 5.4.2. |
| M11 | La paleta contiene la bandera. | **Aceptado.** | Falla en vino `#8E1B33` (8,92 : 1 sobre blanco, ΔE 15,1 del rojo de la bandera), un solo token para texto y gráfico, y regla de no juntar bandas de atención y de falla (5.3). Daltonismo recalculado. |
| M12 | “No vista” se marcaba solo con un punto de 8 px. | **Aceptado.** | Título 600 si no vista, 400 en `texto-2` si vista; el punto se conserva como refuerzo. |
| M13 | Las capturas se olvidan; la firma debe ser el aparato de cita. | **Aceptado.** | Llamadas en voladita serif (`llamada`) enlazadas al sello numerado, y especificación de la pantalla de demostración (8.9), que es lo que muestra `especimen.png`. |

### 13.3 Menores

| # | Decisión |
|---|---|
| m1 | **Aceptado.** Token `--atencion-borde` `#7A4F00`. |
| m2 | **Aceptado.** `marca-noche` en oscuro es `#FFFFFF`, igual que el SVG negativo. |
| m3 | **Aceptado.** Sin “↗” ni puntos medios: “(fuente externa)” y cifras separadas por comas. |
| m4 | **Aceptado.** Manecilla larga de 11,6; holgura de 0,3 u con el arco. |
| m5 | **Aceptado.** Símbolo desde 32 px; favicon de 16 a 31. |
| m6 | **Aceptado.** Borde interior `#374767` en el ícono de aplicación. |
| m7 | **Aceptado como nota** (1.3). No exige cambio de diseño. |
| m8 | **Aceptado.** Aviso de no oficialidad en dos largos (9.3). |

### 13.4 Segunda opinión de DeepSeek

Se acogen las mismas decisiones de la revisión: se aceptan su espécimen oscuro (G6), la leyenda de las voces (M6), agrupar sellos (M8), el punto de novedad (M12) y el aviso en dos largos (m8). Se rechazan: su corrección del ámbar (`#B8860B` como texto da 3,25 : 1 y falla), reducir a dos familias, permitir tarjetas, truncar el radicado (`11001 31 03 … 00123 00` oculta el despacho y el año), cambiar “Ver” por “Vea” (el infinitivo es la convención para botones), más tamaños de letra, animaciones más lentas y la afirmación de que Plex es una fuente gubernamental (es de una empresa).

### 13.5 Lo que se sostiene sin cambios

“Documento, no tablero” y la ausencia de tarjetas de indicadores; la procedencia siempre visible; el expediente numerado como folios; “sin novedades” distinto de “no se pudo consultar”; el concepto y la geometría del logo de Camila.

---

Sergio Marroquín Cabrera
Profesional FEAB
