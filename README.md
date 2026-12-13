<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/diseno/marca/atalaya-horizontal-negativo-govcol.svg">
    <img src="docs/diseno/marca/atalaya-horizontal-govcol.svg" alt="Atalaya GovCol" width="420">
  </picture>
</p>

<p align="center">
  <a href="https://github.com/smarroquinc10/atalaya-govcol/actions/workflows/ci.yml"><img src="https://github.com/smarroquinc10/atalaya-govcol/actions/workflows/ci.yml/badge.svg" alt="Integración continua"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licencia-MIT-1f2937.svg" alt="Licencia MIT"></a>
  <img src="https://img.shields.io/badge/prototipo-datos%20ficticios-1f2937.svg" alt="Prototipo con datos ficticios">
</p>

# Atalaya GovCol

Atalaya GovCol es un prototipo de punto de consulta que reúne, para cada usuario, lo que cambió en sus procesos judiciales y enlaza con la plataforma oficial donde reposa el expediente. Es la propuesta independiente presentada al reto de la Rama Judicial en el GovTech Hackathon 2026 La demostración usa datos ficticios; las consultas solicitadas a fuentes oficiales se presentan por separado.

**Sitio:** [atalayagovcol.tech](https://atalayagovcol.tech) · **Repositorio:** [smarroquinc10/atalaya-govcol](https://github.com/smarroquinc10/atalaya-govcol)

> Atalaya no es un canal de notificación ni cuenta términos: la notificación oficial sigue siendo la que hace cada despacho.

[El problema](#el-problema) · [Principios de confianza](#principios-de-confianza) · [Estado actual](#estado-actual) · [Estructura](#estructura-del-repositorio) · [Cómo correrlo](#cómo-correrlo) · [Documentación](#documentación) · [Contribuir](#cómo-contribuir)

## Ficha

| | |
|---|---|
| Reto | Rama Judicial de Colombia, GovTech Hackathon 2026 |
| Equipo responsable | Equipo Atalaya GovCol |
| Dirección del proyecto | Sergio Marroquín Cabrera ([@smarroquinc10](https://github.com/smarroquinc10)), líder del proyecto, producto y orquestación del desarrollo |
| Naturaleza | Prototipo que consulta en vivo procesos públicos reales de la Rama Judicial; no guarda cédulas, correos personales ni datos reservados |
| Para quién | Abogados litigantes y firmas, entidades públicas, ciudadanos en causa propia y demás intervinientes |
| Diseño | [@camilaperdomog](https://github.com/camilaperdomog), responsable de `docs/diseno` |
| Ingeniería | [@Manusaa0710](https://github.com/Manusaa0710), responsable de la arquitectura, `src` y `alembic` |
| Licencia | MIT |


## Documentos para la revisión

| Documento | Contenido |
|---|---|
| [Presentación](docs/presentacion/Atalaya-GovCol-presentacion.pdf) | El problema, la solución y el alcance de Atalaya GovCol |
| [Arquitectura técnica](docs/arquitectura-una-pagina/Atalaya-arquitectura.pdf) | Una página: usuarios, aplicación, fuentes, datos y despliegue |
| [Instructivo de uso](docs/instructivo/Atalaya-instructivo.pdf) | Dos páginas: cómo entrar, perfiles, búsqueda, Excel, fases y semáforo |

Sitio en producción: https://atalayagovcol.tech/presentacion

## El problema

Quien tiene procesos ante la justicia no cuenta con un lugar único para saber qué pasó en ellos. La información existe, pero está repartida en seis lugares que no se comunican entre sí: el correo y cinco plataformas. Hay que revisarlos a diario, proceso por proceso, sin certeza de haberlo visto todo.

| Lugar | Limitación |
|---|---|
| Correo electrónico | Enlaces y citaciones dispersos |
| SGDE | Expediente, sin tiempo real |
| SAMAI | Acceso pedido uno por uno |
| CPNU | Actuaciones, no en todos los procesos |
| Publicaciones Procesales | Estados y autos, uno a uno |
| Gestor SIUGJ | Solo especialidad laboral |

### La respuesta

1. El usuario registra sus radicados una sola vez.
2. Atalaya consulta las fuentes y muestra **solo lo que cambió** desde la última visita del usuario.
3. Cada dato identifica su fuente y la fecha de consulta, e incluye el enlace al original cuando está disponible.
4. Si una fuente falló o no cubre un proceso, se dice de forma expresa.
5. El expediente se abre con un enlace a la plataforma oficial donde reposa; Atalaya no guarda copia.

Atalaya es un punto de partida para detectar cambios dentro de una cobertura declarada, proceso por proceso. No reemplaza las plataformas oficiales.

## Principios de confianza

| Principio | Qué significa | Criterios en [SPEC.md](SPEC.md) |
|---|---|---|
| Cada dato con fuente, fecha y enlace | Ningún dato llega a la pantalla sin procedencia; si lo entregó un intermediario, se nombra | CA-01, CA-02 |
| “Sin novedades” no es “no se pudo consultar” | Los estados nunca se mezclan: con novedades, no detectamos cambios, no pudimos consultar y fuera de cobertura. Una fuente caída siempre se muestra | CA-03 a CA-07 |
| Cálculo de apoyo y notificación oficial | Atalaya no reemplaza la notificación del despacho. El cálculo de términos exige confirmar la notificación, la norma y las suspensiones | CA-18 a CA-22 |
| Datos mínimos, Ley 1581 de 2012 | No hay búsqueda por nombre de persona ni perfiles; solo se consultan radicados registrados; los avisos llevan alias y radicado, sin nombres de partes | CA-20, CA-29 a CA-35 |

En la primera versión no hay resúmenes generados por modelos de lenguaje: el texto de cada actuación se muestra tal como lo entrega la fuente.

## Estado actual

**Verificado**: el componente está en el árbol versionado del repositorio. **En curso**: falta completar su implementación. La columna de pruebas indica si el árbol incluye archivos de prueba asociados; la tabla no afirma sus resultados, que se comprueban con `uv run pytest`.

| Componente | Ubicación | Estado | Pruebas en el árbol |
|---|---|---|---|
| Modelo de datos común | `src/atalaya/modelo/` | Verificado | `tests/test_modelo.py` |
| Contrato de conector y conector Croma | `src/atalaya/conectores/` | Verificado | `tests/test_croma.py` |
| Adaptador del motor de novedades | `src/atalaya/novedades/` | Verificado | `tests/test_novedades.py` |
| Esquema inicial de base de datos | `alembic/versions/0001_esquema_inicial.py` | Verificado | Sin archivo propio |
| Control de datos ficticios | `scripts/verificar_datos_ficticios.py` | Verificado | `tests/test_verificar_datos_ficticios.py` |
| Prototipo web (datos ficticios en `web/data/demo.ts`) | `web/` | Verificado | `web/tests/` |
| Sistema de diseño y marca | `docs/diseno/` | Verificado | Script `chequeo-plantilla.mjs` |
| Integración continua | `.github/workflows/ci.yml` | Verificado | No aplica |
| Documentación | `docs/` | Verificado | No aplica |
| API REST | `src/atalaya/api/` | Verificado | `tests/test_api.py` |
| Servidor MCP | `src/atalaya/mcp/` | Verificado | `tests/test_mcp.py` |
| Capa de servicio | `src/atalaya/servicio/` | Verificado | Cubierta por `tests/test_api.py` y `tests/test_mcp.py` |
| Conector SAMAI vía Croma | `src/atalaya/conectores/samai_croma.py` | Verificado | `tests/test_samai_croma.py` |

CPNU y SAMAI se consultan mediante Croma. La ruta individual de consulta (`/api/consulta`) conserva un respaldo directo a la API pública de CPNU. Publicaciones Procesales y el Sistema de Audiencias tienen conectores HTTP; SIUGJ mantiene acceso por enlace. Al clonar el repositorio, `uv run atalaya-api` y `uv run atalaya-mcp` funcionan con los datos ficticios de `tests/fixtures/demo.json`.

## Estructura del repositorio

```text
atalaya-govcol/
├── README.md                  Portada del repositorio
├── SPEC.md                    Especificación verificable del producto
├── CONTRIBUTING.md            Cómo trabajar en el repositorio
├── LICENSE                    Licencia MIT
├── pyproject.toml, uv.lock    Paquete Python, dependencias y versiones fijadas
├── .python-version            Versión de Python del proyecto
├── alembic.ini                Configuración de migraciones
├── alembic/                   Migraciones de la base de datos (versions/0001_esquema_inicial.py)
├── src/atalaya/               Paquete Python
│   ├── modelo/                Modelo de datos común (datos.py, entidades.py)
│   ├── conectores/            Contrato de conector (base.py) y conector Croma
│   ├── novedades/             Adaptador del motor de novedades
│   ├── api/                   API REST (implementado)
│   ├── mcp/                   Servidor MCP (implementado)
│   └── servicio/              Capa de servicio (implementado)
├── tests/                     Pruebas de modelo, Croma, novedades y datos ficticios; API y MCP
├── scripts/                   Verificación de datos ficticios y capacidad de indexación
├── web/                       Prototipo web (Next.js, pnpm) con datos ficticios
│   ├── app/                   Rutas: portada, bandeja, proceso/[id], agenda, fuentes, registrar, como-funciona, api/consulta
│   ├── components/            Componentes de interfaz; figura/, marca/ y portada/ agrupan los visuales
│   ├── data/                  Datos de demostración (demo.ts)
│   ├── lib/                   Utilidades de formato
│   └── public/govco/          Recurso gráfico GOV.CO
├── docs/                      Documentación (ver el índice en docs/README.md)
│   ├── diseno/                Principios, lenguaje, investigación, marca y sistema de diseño
│   ├── fuentes/               Matriz de fuentes y una ficha técnica por fuente
│   ├── legal/                 Tratamiento de datos, autorización, términos y evaluación de impacto
│   └── roles/                 Análisis de roles, conflictos, priorización y backlog
├── .github/                   CODEOWNERS, plantillas de incidencias y de PR, flujo de integración continua
├── .devcontainer/             Entorno de desarrollo reproducible
└── .editorconfig, .gitignore  Convenciones de edición y exclusiones
```

## Cómo correrlo

Se requiere [pnpm](https://pnpm.io/) para la web y Python 3.12 con [uv](https://docs.astral.sh/uv/) para el paquete Python. El repositorio incluye un entorno reproducible en `.devcontainer/`.

**Web (prototipo con datos ficticios)**

```bash
cd web
pnpm install
pnpm dev
```

Los demás scripts están en `web/package.json`. Si necesita variables de entorno, parta de `web/.env.example`: las claves van en variables de entorno y nunca en el repositorio.

**Python**

```bash
uv sync                 # instala dependencias
uv run pytest           # corre las pruebas
uv run atalaya-api      # API REST (implementado)
uv run atalaya-mcp      # servidor MCP (implementado)
```

## Documentación

El índice completo, agrupado por tema, está en [docs/README.md](docs/README.md). Los puntos de entrada son estos:

| Documento | Contenido |
|---|---|
| [SPEC.md](SPEC.md) | Alcance, actores, fuentes, modelo de novedades, requisitos no funcionales, interfaces y criterios de aceptación |
| [docs/vision.md](docs/vision.md) | Las cinco cualidades que guían cada decisión |
| [docs/producto.md](docs/producto.md) | Propuesta, arquitectura mínima viable, riesgos y plan por hitos |
| [docs/arquitectura.md](docs/arquitectura.md) | Arquitectura, alimentación de datos y diseño de confianza |
| [docs/fuentes/](docs/fuentes/README.md) | Las seis fuentes, la matriz de acceso y una ficha por fuente |
| [docs/diseno/](docs/diseno/README.md) | Principios de diseño, lenguaje, marca y sistema de diseño |
| [docs/roles/](docs/roles/README.md) | Análisis de roles y priorización del piloto |
| [docs/legal/](docs/legal/politica-tratamiento.md) | Tratamiento de datos personales y términos de uso |
| [docs/presentacion.md](docs/presentacion.md) | Presentación del proyecto |

## Cómo contribuir

Cada cambio se propone en una rama y se integra mediante *pull request*. El archivo [.github/CODEOWNERS](.github/CODEOWNERS) asigna la revisión a los responsables de cada área:

| Área | Responsable |
|---|---|
| Dirección del proyecto y producto | Sergio Marroquín Cabrera ([@smarroquinc10](https://github.com/smarroquinc10)) |
| `docs/diseno` | [@camilaperdomog](https://github.com/camilaperdomog) |
| Arquitectura, `src`, `alembic` | [@Manusaa0710](https://github.com/Manusaa0710) |

Antes de empezar:

1. Lea [CONTRIBUTING.md](CONTRIBUTING.md).
2. Use las plantillas de incidencias (`conector`, `diseno`) y la plantilla de *pull request* de `.github/`.
3. No incluya datos reales: ningún radicado, nombre ni correo reales, ni secretos.
4. Verifique que la integración continua (`.github/workflows/ci.yml`) pase antes de pedir revisión.

## Licencia

[MIT](LICENSE).


### Estado técnico actualizado · 12 de diciembre de 2026

El modelo común, las migraciones Alembic y el motor de novedades están
implementados y tienen pruebas locales. CPNU y SAMAI disponen de conectores
mediante Croma; la ruta individual conserva además el respaldo público de CPNU.
Croma es intermediario, no una fuente judicial adicional. Sus límites comerciales
y el alcance contractual deben verificarse por escrito antes de ampliar el piloto.

La [arquitectura del servicio](docs/arquitectura.md) y el diseño de indexación
explican identidad, procedencia, paginación y respuesta parcial. No se afirma un
aval institucional que no esté documentado. Se mantiene el nombre público
Atalaya GovCol y el aviso de proyecto independiente.

El análisis de perfiles y responsabilidades está en
[roles](docs/roles/README.md). El [registro de esta continuación](docs/implementacion/cierre-pendientes-2026-12-12.md)
distingue lo probado localmente de las integraciones aún no operativas.
