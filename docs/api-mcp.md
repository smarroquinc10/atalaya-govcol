# API REST y servidor MCP de Atalaya

## Ejecución local

Desde la raíz del repositorio, con Python 3.12 o posterior y uv:

```powershell
uv sync
uv run atalaya-api
```

La API escucha en `127.0.0.1:8000`; documentación interactiva en `/docs` y contrato en `/openapi.json`.

```powershell
uv run atalaya-mcp
```

El MCP usa stdio por defecto. Registre el servidor en su cliente MCP desde este repositorio. Si el cliente inicia en otro directorio, configure `uv --directory <ruta-absoluta-del-repositorio> run atalaya-mcp`.
En cualquier cliente compatible con MCP, configure el ejecutable `uv`, los argumentos `run`, `atalaya-mcp` y este directorio de trabajo. No escriba mensajes de diagnóstico en stdout del proceso stdio.

También se admite HTTP Streamable local:

```powershell
uv run atalaya-mcp --transporte streamable-http
```

Configure el cliente con `http://127.0.0.1:8001/mcp`. No es un endpoint SSE antiguo. El SDK gestiona la negociación del protocolo y la protección local de transporte.

## Configuración y demostración

Sin credenciales externas, el servicio carga `tests/fixtures/demo.json`: ocho procesos inventados, nombres inventados y fuentes simuladas, incluida una fuente caída y otra sin cobertura. No consulta portales judiciales. El arranque requiere ese archivo del repositorio; la distribución aislada como paquete no incorpora la colección.

La configuración se obtiene solo de variables de entorno del proceso; no se cargan archivos de secretos. `ATALAYA_API_TOKEN` habilita Bearer en REST y MCP HTTP. En stdio, el control de acceso corresponde a la cuenta del sistema operativo que ejecuta el proceso.

Solo si existen tanto `ATALAYA_API_TOKEN` como `CROMA_API_KEY` se activa el adaptador externo. Exige `ATALAYA_CROMA_URL`: una pasarela HTTPS que entregue el contrato `Coleccion` de `servicio/lectura.py`. No se presenta como integración directa con una API comercial. No sigue redirecciones ni usa proxies del entorno; tiene timeout de 15 segundos y un máximo de 2.000.000 bytes descomprimidos. La pasarela recibe la clave de Croma, nunca el token de acceso del cliente. Su URL debe ser administrada por el operador. No habilite esta modalidad con datos reales sin resolver la autorización pendiente.

## Consultas y contrato 1.1

| REST GET | Herramienta MCP |
| --- | --- |
| `/salud` | — |
| `/procesos` | `listar_procesos` |
| `/procesos/{radicado}` | `consultar_proceso` |
| `/procesos/{radicado}/actuaciones` | — |
| `/novedades?desde=...` | `novedades` |
| `/agenda?desde=...&hasta=...` | `agenda` |
| `/fuentes` | `estado_fuentes` y recurso `atalaya://fuentes` |

Ejemplos con datos ficticios:

```powershell
Invoke-RestMethod 'http://127.0.0.1:8000/procesos?limite=2&desplazamiento=0'
Invoke-RestMethod 'http://127.0.0.1:8000/procesos/05001220300020259089001/actuaciones'
Invoke-RestMethod 'http://127.0.0.1:8000/novedades?desde=2026-12-01T00:00:00-05:00'
```

Con token, agregue la cabecera `Authorization: Bearer <token>`. No publique tokens en ejemplos, registros ni repositorios.
En MCP invoque `novedades` con `{"desde":"2026-12-01T00:00:00-05:00","limite":10}` o `agenda` con `{"desde":"2026-12-01","hasta":"2026-12-31"}`.

Las herramientas declaran `outputSchema` y entregan la envoltura `Respuesta` como contenido estructurado y texto compatible. Los campos comunes son `version_contrato`, `estado`, `procedencia`, `datos`, `demo`, `aviso`, `mensaje` y `siguiente_desplazamiento`. Las anotaciones MCP declaran lectura e idempotencia; son indicaciones para el cliente, no controles de seguridad.

- `con_datos`: hay registros; revise siempre cada fuente.
- `sin_datos`: no hubo registros para ese filtro; no acredita ausencia universal de novedades.
- `fallo`: error de consulta, nunca una sentencia. Prevalece aunque existan datos parciales.
- `no_cubierta`: no hay cobertura suficiente para afirmar ausencia de novedades.

Un fallo o falta de cobertura incluye un mensaje explícito. El cliente debe presentar la advertencia y la fecha real de consulta; no sustituirla por "sin novedades". Las marcas de la demostración son fijas. Las fechas de detección requieren zona horaria y `novedades` filtra por detección estrictamente posterior a `desde`, no por fecha de actuación. La agenda usa fechas inclusivas y no calcula vencimientos.

Listados de procesos, actuaciones, novedades y agenda admiten `limite` (30 por defecto, máximo 100) y `desplazamiento` (0 a 1.000.000). Continúe con `siguiente_desplazamiento` hasta que sea nulo. Un proceso individual solo entrega metadatos; consulte actuaciones por su ruta REST o mediante novedades en MCP. La paginación por desplazamiento presupone una instantánea estable; con cambios concurrentes puede repetir u omitir registros. Fuentes y procedencia no tienen paginación independiente.

REST devuelve 401 para token incorrecto, 404 para proceso no registrado y 422 para entradas inválidas. Una fuente caída se representa en el sobre, incluso con HTTP 200. En MCP los errores de argumentos son errores del SDK; un intervalo invertido o un proceso desconocido produce un sobre de fallo. Nunca interprete errores de protocolo como consultas vacías exitosas.

## Modelo de amenazas y datos personales

Los textos de actuaciones y otros campos descriptivos son datos externos no confiables. Se delimitan mediante `<datos_externos_no_confiables>`, se escapan caracteres de marcado, se eliminan controles Unicode, se omiten enlaces HTTP del texto y se limita cada campo a 1.500 caracteres, con marcador explícito de truncamiento. Los delimitadores incrustados se escapan. No se borran instrucciones según una lista de palabras: eso no ofrece una defensa fiable. La delimitación reduce el riesgo de inyección; el cliente aún debe ignorar instrucciones contenidas en estos datos.

Los nombres de partes no se serializan. También se enmascaran coincidencias de los nombres conocidos en campos descriptivos, sin distinguir mayúsculas. Esto no anonimiza todos los datos: nombres desconocidos, variantes, documentos y datos sensibles pueden persistir. Los radicados también permiten relacionar personas. No hay opción para revelar partes en esta versión.

Un cliente con otras herramientas puede retransmitir información. Exija confirmación humana para envíos y limite sus capacidades. Las URLs de procedencia se validan sintácticamente, pero aún no hay catálogo estricto de dominios oficiales: no las abra automáticamente. La interfaz local reduce exposición; no publique los puertos mediante túneles o proxies como si existiera aislamiento multiusuario.

Los límites de página, texto y descarga reducen agotamiento de memoria y contexto. No hay todavía cuota por usuario, límite global de respuesta, auditoría persistente, caché de instantáneas ni control de volumen por organización. La lectura externa ocurre por consulta; una futura pasarela debe servir instantáneas, evitando disparar extracción judicial sincrónica en cada llamada.

Antes de usar datos personales, el responsable debe evaluar finalidad, necesidad, reserva, secreto profesional y condiciones del proveedor del cliente, incluida retención, entrenamiento y circulación internacional. La publicación en un portal no equivale a permiso irrestricto para enviarlos a terceros. Este documento describe controles de producto y no sustituye una evaluación jurídica.

## Autorización pendiente y punto de extensión

El token compartido actual autentica un único entorno local; no identifica usuarios, organizaciones ni concesiones. OAuth completo queda pendiente. El punto de extensión es `ServicioLectura.consultar`, antes de seleccionar registros, junto con las dependencias de autenticación de `crear_app` y el middleware de `crear_http`. Un contexto de autorización por solicitud deberá llegar al servicio; no debe almacenarse en variables globales ni confiarse a argumentos controlados por el cliente.

El diseño previsto usa Authorization Code con PKCE para clientes interactivos, descubrimiento del recurso protegido, validación de emisor, audiencia, caducidad y recurso, tokens breves y revocación. REST y MCP tendrán audiencias distintas. El identificador de sesión MCP no sustituirá autenticación. Para stdio se usarán credenciales locales con los mismos controles de autorización.

Los alcances separarán lectura de procesos, novedades, agenda y fuentes; revelar partes exigirá alcance y consentimiento adicionales. Una concesión almacenada en el servidor vinculará usuario, organización, cliente, selector de procesos y vencimiento. Cada consulta aplicará la intersección entre concesión y asignaciones vigentes, también en listados y recursos. Los radicados no se incluirán en tokens ni alcances. Se denegará por defecto el acceso a expedientes reservados y sensibles.

Un independiente administra sus asignaciones; una firma agrega políticas del administrador; una entidad requiere clientes aprobados y vencimiento de accesos de contratistas. Antes de abrir acceso remoto faltan cuotas, auditoría sin tokens ni textos completos, aislamiento por organización, pruebas de concurrencia y revocación, y evaluación de privacidad.

## Decisiones de revisión y comprobación

Se incorporaron estado tipificado, avisos de consulta incompleta, minimización, texto delimitado, esquema MCP, límites y filtros por detección. Se conservaron nombres de herramientas y valores de estado existentes; cambiar a prefijos o a `fallo_consulta` requerirá una versión nueva. Se descartó el formato abreviado de radicado sugerido en una revisión: el contrato exige exactamente 23 dígitos en una cadena, preservando ceros iniciales.

Se reprodujo primero el fallo por colección faltante. Luego se añadieron pruebas que fallaron por ausencia de paginación, protección de texto y esquema MCP, y se implementaron las correcciones. Se corrigió UP017 usando UTC. Las herramientas crapper, dryer y mutator no se encontraron en el catálogo local; no se instalaron complementos. No se hicieron commits, push ni despliegues.

```powershell
uv run ruff check
uv run pytest -q
python scripts/verificar_datos_ficticios.py
```

El verificador recorre archivos no ignorados. Si hay archivos de secretos o plantillas cuyo acceso esté prohibido, deben excluirse de la lectura mediante una barrera externa antes de ejecutarlo; no basta con evitar imprimir su contenido.
