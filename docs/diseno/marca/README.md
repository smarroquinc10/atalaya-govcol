# Marca

Logo de la diseñadora (Camila): un ojo con un reloj, porque Atalaya vigila los procesos y el tiempo de sus actuaciones. Los SVG de esta carpeta lo refinan sin reemplazarlo. La justificación y las medidas están en `docs/diseno/sistema/DESIGN.md`, secciones 1 y 11.

| Elemento | Valor | Uso |
|---|---|---|
| Azul noche | `#1B2A49` | Símbolo, logotipo y fondo del negativo |
| Ámbar | `#F2B704` | Solo el arco del reloj. **Nunca es texto**: no da contraste sobre blanco |
| Gris pizarra | `#565E72` | Descriptor sobre fondo claro (`#B4BAC7` en el negativo) |
| Tipografía | Montserrat 700 (nombre) y 500 (descriptor), **trazadas a contornos** | Solo dentro del logo |

## Archivos

| Archivo | Uso |
|---|---|
| `atalaya-logo-propuesta.png` | Lámina original de la diseñadora |
| `atalaya-horizontal-govcol.svg` · `atalaya-horizontal-vigilancia.svg` | Marca completa con cada descriptor, fondo claro |
| `atalaya-horizontal-negativo-*.svg` | Sobre azul noche |
| `atalaya-vertical-*.svg` | Marca vertical |
| `atalaya-mono-negro-*.svg` · `atalaya-mono-blanco-*.svg` | Una tinta: impresión, sello, fax, fondos de foto |
| `atalaya-compacta.svg` · `atalaya-compacta-negativo.svg` | Sin descriptor; encabezado de la aplicación |
| `atalaya-icono.svg` | Ícono de aplicación de 512 px con borde interior |
| `atalaya-marca.svg` | Símbolo solo, desde 32 px |
| `favicon.svg` | De 16 a 31 px, con versión para tema oscuro |
| `propuestas/` | Símbolo grabado y logotipos A y B para que la diseñadora los evalúe; no son la marca de uso |
| `generar_marca.py` | Regenera todos los SVG (requiere `uharfbuzz`, `fontTools` y las fuentes de Google Fonts) |

## Decisión pendiente del operador

El descriptor: “GOVCOL”, como en la lámina, o “VIGILANCIA PROCESAL”. Hay un juego completo de archivos para cada uno. La recomendación (DESIGN.md, 1.3) es sacar el descriptor del logo y dejar “GovCol 2026” solo como sufijo del evento, porque “Gov” junto a un ojo sugiere carácter oficial y vigilancia estatal. Mientras se decide, la aplicación usa la marca compacta, sin descriptor.
