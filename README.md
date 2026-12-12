# Atalaya GovCol

**Un solo lugar para saber qué pasó hoy en tus procesos judiciales.**

Propuesta para el reto de la Rama Judicial de Colombia, planteado desde el usuario externo: abogados litigantes y firmas, entidades públicas, ciudadanos en causa propia y demás intervinientes.

## El problema

Ningún abogado tiene un lugar único para saber qué pasó en sus procesos ni para entrar a sus expedientes. La información existe, pero está repartida entre el correo y cinco plataformas que no se comunican. Hay que buscarla todos los días, proceso por proceso, sin la certeza de haberlo visto todo.

| Fuente | Limitación |
|---|---|
| Correo electrónico | Enlaces y citaciones dispersos |
| SGDE | Expediente, sin tiempo real |
| SAMAI | Acceso pedido uno por uno |
| CPNU | Actuaciones, no en todos los procesos |
| Publicaciones Procesales | Estados y autos, uno a uno |
| Gestor SIUGJ | Solo especialidad laboral |

## La propuesta

- El usuario registra sus radicados una vez.
- Atalaya consulta las fuentes y muestra **solo lo que cambió**.
- Cada dato dice **de dónde salió, cuándo se consultó y lleva al original**.
- Si una fuente falló, se dice: «sin novedades» nunca significa «no se pudo consultar».
- No reemplaza las plataformas oficiales, no es canal de notificación y no evade controles de acceso.

## Documentos

| Documento | Contenido |
|---|---|
| [docs/producto.md](docs/producto.md) | Propuesta, arquitectura, riesgos y plan por hitos |
| [docs/diseno/](docs/diseno/README.md) | Principios de diseño y brief de experiencia, transparencia y amigabilidad |
| [docs/diseno/investigacion/](docs/diseno/investigacion/hallazgos-iniciales.md) | Hallazgos de las primeras entrevistas |
| [docs/fuentes/](docs/fuentes/README.md) | Las seis fuentes y la escala del reto |
| [docs/issues-iniciales.md](docs/issues-iniciales.md) | Tareas iniciales, también publicadas como issues |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Cómo trabajar en el repositorio |

## Equipo y roles

| Rol | Responsabilidad |
|---|---|
| Diseño | Experiencia de usuario, transparencia, lenguaje claro y accesibilidad (etiquetas `diseno`, `experiencia`, `transparencia`, `accesibilidad`) |
| Programación | Conectores, modelo de datos, motor de novedades, infraestructura |

## Desarrollo

Requiere Python 3.12 y [uv](https://docs.astral.sh/uv/).

```bash
uv sync
uv run pytest
```

Los modelos de lenguaje son opcionales y solo explican en lenguaje claro un texto ya público, siempre con el original al lado. La clave de la API va en una variable de entorno, nunca en el repositorio.

## Licencia

MIT.
