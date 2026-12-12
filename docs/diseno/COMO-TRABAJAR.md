# Cómo trabajar como diseñadora en Atalaya

Bienvenida, Camila. Esta guía reúne todo lo que necesitas. No hace falta instalar nada: todo funciona desde el navegador.

## 1. Lo que es tuyo

Respondes por la **experiencia**, la **transparencia**, la **amigabilidad** y la **accesibilidad**. Ninguna pantalla se da por terminada sin tu revisión. Cualquier cambio en `docs/diseno/` te pide aprobación automáticamente (archivo `CODEOWNERS`).

## 2. Dónde está cada cosa

| Necesitas | Dónde |
|---|---|
| Qué es el producto y sus principios | [`docs/diseno/README.md`](README.md) |
| Lo que dijeron los abogados entrevistados | [`docs/diseno/investigacion/hallazgos-iniciales.md`](investigacion/hallazgos-iniciales.md) |
| Tu logo, colores y variantes | [`docs/diseno/marca/`](marca/) |
| Sistema visual: tipografías, paleta, componentes | `docs/diseno/sistema/DESIGN.md` y `tokens.css` |
| Textos de la interfaz y glosario procesal | `docs/diseno/lenguaje.md` |
| Las pantallas en código | `web/app/` (cada carpeta es una página) |
| Colores y tipografías en código | `web/app/globals.css` |
| Tus tareas | Pestaña **Issues** → filtro **Assigned to me** |

## 3. Tu forma de trabajo, paso a paso

1. **Abre tu tarea** en Issues. Cada una tiene su criterio de aceptación.
2. **Comparte tu avance en la misma tarea**: arrastra imágenes, pega enlaces de Figma, escribe tus decisiones. Así los programadores saben qué construir.
3. **Si algo no te convence o falta**, crea una tarea nueva con **New issue → Diseño**.
4. **Para cambiar un documento**, ábrelo, toca el lápiz, edita y guarda con **Commit changes → Create a new branch → Propose changes**. Eso abre una solicitud de cambio (pull request) que revisamos.
5. **Para ver tus cambios funcionando**, cada solicitud de cambio genera un enlace de vista previa de Vercel en los comentarios. Ábrelo en el celular.

## 4. Si quieres tocar colores o pantallas tú misma (opcional)

En la página del repositorio: botón verde **Code → Codespaces → Create codespace on main**. Se abre un editor en el navegador con la aplicación ya instalada; en la terminal escribe `cd web && pnpm dev` y se abre la vista en vivo. Edita `web/app/globals.css` y verás el cambio al instante. Al terminar, guarda desde el ícono de ramas (Source Control) con un mensaje corto y crea la solicitud de cambio.

## 5. Reglas que no se negocian

- **Nunca datos reales** de procesos, partes, cédulas o correos, ni en capturas. Solo ejemplos inventados.
- **Todo dato visible lleva su procedencia**: fuente, fecha y hora de consulta, enlace al original.
- **«Sin novedades» y «no se pudo consultar» se ven distintos.**
- **Accesibilidad WCAG 2.2 AA**: contraste mínimo 4,5:1 en texto, nada comunicado solo con color, todo usable con teclado.
- **Celular primero**: cada pantalla debe funcionar a 320 px de ancho.
- **No debe parecer sitio oficial del Estado.**

## 6. Dudas

Escríbelas en la tarea correspondiente mencionando a `@smarroquinc10`.
