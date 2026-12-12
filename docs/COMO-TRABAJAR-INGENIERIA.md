# Cómo trabajar como ingeniero de sistemas en Atalaya

Bienvenido, Manuel. Respondes por la **arquitectura**, las **bases de datos** y la **infraestructura**. Gran parte del código lo producen agentes y modelos de lenguaje orquestados por Sergio; tu papel es revisarlo con criterio humano, proponer la parte técnica y decidir lo que un modelo no debe decidir solo.

## 1. Por dónde empezar

| Documento | Para qué |
|---|---|
| [`docs/vision.md`](vision.md) | Qué se busca y qué está prohibido |
| [`docs/arquitectura.md`](arquitectura.md) | Arquitectura de la demostración y del piloto |
| `docs/arquitectura-indexacion.md` | Cómo indexar millones de procesos sobre seis fuentes (en elaboración) |
| `docs/capacidad-indexacion.md` y `scripts/capacidad_indexacion.py` | Cifras calculadas con supuestos declarados |
| [`docs/fuentes/matriz.md`](fuentes/matriz.md) | Qué permite cada fuente, qué está verificado y qué pedir formalmente |
| `src/atalaya/` | Conectores, modelo de datos, motor de novedades, API y MCP |
| `web/` | Prototipo publicado en https://atalaya-govcol.vercel.app |

## 2. Flujo de trabajo

1. Toma una tarea asignada (Issues → Assigned to me) o abre una nueva con la etiqueta adecuada.
2. Crea una rama `arquitectura/…`, `datos/…`, `conector/…` o `infra/…`.
3. Abre una solicitud de cambio (pull request) con «Cierra #N». La integración continua corre ruff, pytest, la compilación web y el verificador de datos ficticios.
4. Lo que toca `src/`, `alembic/`, `.github/workflows/` o `docs/arquitectura*.md` te pide revisión automáticamente (`CODEOWNERS`).

**Revisar lo que producen los agentes es parte central del trabajo.** Cuando un cambio generado no te convenza, coméntalo en la solicitud de cambio o abre una tarea: tu criterio prevalece sobre el de un modelo.

## 3. Entorno local

```bash
uv sync                 # Python 3.12
uv run pytest -q
uv run ruff check
cd web && pnpm install && pnpm dev
```

También funciona sin instalar nada: **Code → Codespaces → Create codespace on main**.

## 4. Reglas que no se negocian

- Ningún dato real de procesos, partes, cédulas o correos en el repositorio. El verificador de la integración continua lo bloquea.
- Ninguna clave en el código: variables de entorno.
- No evadir captchas ni controles de acceso; respetar robots.txt y términos de uso; ritmo identificado y moderado.
- Cada dato con fuente, fecha de consulta y enlace; «sin novedades» distinto de «no se pudo consultar».
