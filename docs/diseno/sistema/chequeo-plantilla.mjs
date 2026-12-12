#!/usr/bin/env node
/*
  Chequeo anti-plantilla de Atalaya (DESIGN.md, sección 10).
  tokens.css apaga desde el tema casi todo lo prohibido, pero hay utilidades que Tailwind
  genera sin pasar por el tema (degradados, rounded-full, valores arbitrarios). Este script
  las busca en el código de la interfaz y falla si encuentra alguna.

  Uso (desde la raíz del repositorio):
    node docs/diseno/sistema/chequeo-plantilla.mjs            -> revisa web/app y web/components
    node docs/diseno/sistema/chequeo-plantilla.mjs ruta1 ruta2 -> revisa esas carpetas
  En CI: añadir un paso «node docs/diseno/sistema/chequeo-plantilla.mjs» antes del build.

  Excepción única: el punto de estado puede ser circular. La línea debe llevar el comentario
  «plantilla-ok: punto de estado».
*/
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const REGLAS = [
  [/\bbg-(linear|radial|conic)-/, "degradado (prohibición 3)"],
  [/\b(from|via|to)-\[/, "parada de degradado arbitraria (prohibición 3)"],
  [/\brounded-full\b/, "píldora o círculo (prohibición 7); solo el punto de estado"],
  [/\bbackdrop-/, "vidrio esmerilado (prohibición 3)"],
  [/\bblur-\[/, "desenfoque arbitrario (prohibición 3)"],
  [/\btext-shadow/, "sombra de texto"],
  [/\banimate-(?!aparece\b)[\w[]/, "animación distinta de animate-aparece (prohibición 14)"],
  [/\b(bg|text|border|outline|fill|stroke|ring|from|to|via|decoration|shadow)-\[(#|rgb|hsl|oklch|color)/, "color arbitrario (prohibición 10)"],
  [/\b(text|leading|tracking)-\[/, "tamaño, interlínea o interletrado arbitrario: use la escala de 7 tamaños"],
  [/\b(leading|tracking)-(none|tight|snug|normal|relaxed|loose|wide|wider|widest|tighter)\b/, "interlínea o interletrado suelto: cada tamaño trae el suyo"],
  [/\bfont-(bold|extrabold|black|thin|extralight|light)\b/, "peso fuera de 400, 500 y 600"],
  [/\bshadow-(?!flotante\b)(sm|md|lg|xl|2xl|inner|\[)/, "sombra distinta de shadow-flotante"],
];
const EXT = new Set([".tsx", ".ts", ".jsx", ".js", ".css", ".mdx"]);
const raices = process.argv.slice(2).length ? process.argv.slice(2) : ["web/app", "web/components"];

function* archivos(dir) {
  let entradas;
  try { entradas = readdirSync(dir); } catch { return; }
  for (const e of entradas) {
    if (e === "node_modules" || e.startsWith(".")) continue;
    const p = join(dir, e);
    if (statSync(p).isDirectory()) yield* archivos(p);
    else if (EXT.has(extname(p))) yield p;
  }
}

let fallas = 0;
for (const raiz of raices) {
  for (const archivo of archivos(raiz)) {
    if (archivo.endsWith("tokens.css")) continue;
    readFileSync(archivo, "utf8").split(/\r?\n/).forEach((linea, i) => {
      if (linea.includes("plantilla-ok: punto de estado") && /rounded-full/.test(linea)) return;
      for (const [re, motivo] of REGLAS) {
        const m = linea.match(re);
        if (m) {
          fallas++;
          console.log(`${archivo}:${i + 1}  «${m[0]}»  ${motivo}`);
        }
      }
    });
  }
}
if (fallas) {
  console.log(`\n${fallas} uso(s) fuera del sistema visual. Ver docs/diseno/sistema/DESIGN.md, sección 10.`);
  process.exit(1);
}
console.log("Sin usos fuera del sistema visual.");
