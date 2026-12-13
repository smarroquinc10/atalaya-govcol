# Carga masiva y cartera local — versión 2

Fecha: 12 de diciembre de 2026. Sin commit, push ni despliegue.

## Estado de integración

La interfaz, la cartera local y el servicio de consulta están implementados. **La ruta `/api/consulta/lote` no se creó y la ruta individual no se modificó en este trabajo**: el pedido contiene una prohibición expresa de tocar `web/app/api/` porque otro proceso trabaja allí. Se solicitó aclaración al operador. Hasta autorizar e integrar los dos adaptadores siguientes, el botón masivo conserva la cola e informa que el servicio no está disponible. La consulta individual sigue usando la ruta preexistente.

### Cambios concretos pendientes de autorización

Reemplazar el adaptador de `web/app/api/consulta/route.ts` por:

```ts
import { servicioConfigurado } from "@/lib/consulta-configurada";
export const runtime = "nodejs";
export const maxDuration = 60;
export async function POST(request: Request) {
  return servicioConfigurado().individual(request);
}
```

Crear `web/app/api/consulta/lote/route.ts`:

```ts
import { servicioConfigurado } from "@/lib/consulta-configurada";
export const runtime = "nodejs";
export const maxDuration = 60;
export async function POST(request: Request) {
  return servicioConfigurado().lote(request);
}
```

Ambos adaptadores son necesarios: conservar el contador antiguo en la consulta individual permitiría exceder el cupo global. No basta conectar solo la ruta masiva. Revisar los cambios concurrentes antes de integrar. Las pruebas anteriores de la ruta individual pertenecen al otro proceso y no se alteraron.

## Cupo y ejecución

- `ATALAYA_LIMITE_LOTE`: 20 por omisión; máximo 50, límite de Croma. Se valida en servidor además de limitar la selección de la interfaz.
- `ATALAYA_LIMITE_DIA`: 20 por omisión; cuenta ítems reservados, nunca peticiones HTTP.
- `ATALAYA_LIMITE_IP`: 20 por omisión; también cuenta ítems. El proxy debe eliminar encabezados de origen del cliente y establecer un `x-forwarded-for` confiable. Sin IP se usa un único cupo conservador compartido.
- `CROMA_API_KEY`: solo en el entorno del servidor; no se leen archivos `.env` en el código ni en la prueba manual.
- `ATALAYA_CUPO_DB`: ruta al archivo SQLite **persistente**, compartido por todos los workers de un mismo servidor. En producción, sin esta variable no se llama a Croma. En desarrollo se usa `.atalaya/cupo.sqlite`.
- Runtime Node 24. SQLite reserva ambos cupos en una transacción `BEGIN IMMEDIATE`. Persiste tras reinicios y evita carreras entre workers. Solo guarda día, contador y un HMAC de la IP con sal aleatoria persistente; nunca radicados, respuestas o partes.
- **Límite de despliegue:** este almacenamiento es para un servidor persistente con varios workers. No proporciona un cupo global entre máquinas con discos independientes ni funciones efímeras. No desplegar en esa topología sin sustituir el almacén por una base transaccional compartida. No se hizo despliegue.
- Las reservas no se reembolsan ante fallos: evita gastar créditos adicionales con reintentos después de una respuesta perdida. No hay reintento automático facturable. Se reinicia el día según Bogotá.
- Mismo origen por protocolo, host y puerto; `sec-fetch-site` debe ser `same-origin` cuando venga presente. Datos del lote por POST; los enlaces de fichas locales usan fragmentos `#`, que no viajan al servidor.
- Rama Judicial usa una petición batch de hasta 50 ítems; entidades 03, 23 y 33 usan SAMAI individualmente. Presupuesto total de 52 segundos: los SAMAI que no alcancen a iniciarse quedan pendientes en la cola. La reserva de cuota es conservadora para toda la tanda.

## Documentos y fuentes

La [documentación de Rama Judicial](https://docs.usecroma.com/guides/colombia/rama-judicial.md) establece 10 créditos por ítem batch y entrega las primeras 40 actuaciones disponibles. No se recorta adicionalmente ninguna actuación recibida; si el total excede lo recibido se informa que la lista es parcial.

`actions[].has_documents` solo informa existencia: el botón abre CPNU, sin enlace profundo inventado. La [documentación de SAMAI](https://docs.usecroma.com/guides/colombia/samai.md) define `attachments` como **conteo**, y `details.documents_url` como enlace al expediente digital, no como archivo PDF. Se muestra ese enlace con su descripción correcta. Si una respuesta trae adjuntos con URL oficial explícita, cada uno se expone como anexo; nunca se fabrica un PDF a partir del conteo. Los títulos libres de adjuntos no se reenvían para evitar exponer partes; se usa una etiqueta ordinal. No se reenvían notas, sujetos, partes ni documentos de identidad.

Publicaciones Procesales: véase [la investigación y decisión de navegación manual](../fuentes/publicaciones-procesales.md). Las condiciones enlazadas por el portal impiden asumir autorización de extracción. Por eso no se creó un conector de descarga en `src/`, ni una ruta que descargue PDF. El enlace oficial sí incorpora despacho y fecha. Los ejemplos de estados con sus anexos son ficticios y se rotulan expresamente.

## Navegador y archivos

SheetJS CE 0.20.3, Apache 2.0, instalada desde la distribución oficial; lectura en navegador de XLSX, XLS y CSV. Plantillas descargables generadas en el navegador con ocho columnas en el orden pedido y tres filas ficticias. Los radicados de las plantillas Excel son celdas de texto. CSV no tiene tipos: al abrirlo en Excel se debe importar el radicado como texto.

Se valida cada fila y se conserva el resultado: formato de radicado, correo, tipo, fecha real y días enteros no negativos. Excel numérico se rechaza por posible pérdida de precisión. Se aceptan fechas de Excel formateadas. Filas vacías se omiten; duplicadas conservan la primera válida; errores no se consultan. Máximo de archivo: 10 MB; no se limita a 20 filas la importación. Las consultas sí se hacen por tandas explícitas y el resto queda visible.

La cartera conserva metadatos y novedades en localStorage. Un nuevo anexo reabre la novedad y no borra anexos anteriores. Guardar dos veces no duplica procesos ni novedades. Las opciones de bandeja resaltan; no esconden novedades. Los documentos solo se abren en su fuente. Las fechas de notificación y días importados son referencias: **no generan una fecha límite**. “Mis fechas” solo aplica tonos a la fecha explícita que el usuario registra.

## Registro de verificación

- Pruebas escritas antes de las funciones de importación, presentación de novedades, fechas, servicio batch y cupo; se observaron los fallos iniciales y luego su corrección.
- Prueba adicional XLS/fecha Excel: reprodujo el rechazo de una fecha válida; se corrigió leyendo la fecha de la celda formateada, sin inferirla de una conversión numérica del radicado.
- Prueba viva única mediante `node scripts/probar-lote-vivo.mjs`: clave presente en el entorno, dos radicados de la lista autorizada, HTTP 200, ambos `found=false`. No se imprimieron clave, radicados ni respuestas originales. Se reservan dos ítems; un marcador local impide repetirla por accidente.
- El ensayo de navegador de la interfaz usa respuestas simuladas de Croma; no equivale a una prueba de la ruta aún pendiente. Verificó guardar dos procesos y distinguir encontrado/no encontrado; a 320 px, ancho de documento 320 px.

### Salidas finales

```text
pnpm lint: código 0, sin errores ni advertencias.
pnpm build: código 0; Compiled successfully; Generating static pages (27/27).
Advertencia de build: metadataBase no está configurado; Next usa http://localhost:3000.
node --test tests/*.test.mjs: tests 20; pass 20; fail 0.
ESLint complexity máximo 9 en funciones nuevas: código 0.
uv run python scripts/verificar_datos_ficticios.py: código 0.
Sin radicados ni correos reales.
Prueba viva: HTTP 200; ítem 0 ok=true/encontrado=false; ítem 1 ok=true/encontrado=false.
```

Navegador: registro, ficha local, bandeja y agenda sin desplazamiento horizontal a 320 px; una fecha ficticia se guardó y mostró “3 días o menos”. Al elegir “Para revisar”, 11 novedades del ejemplo permanecieron visibles y ninguna tuvo atributo `hidden`. Se cerraron el navegador y el servidor local de pruebas. La verificación visual no equivale a una certificación completa de WCAG.

## Archivos de esta versión

Interfaz y datos: `web/app/{registrar,bandeja,agenda,cartera,como-funciona,fuentes}/page.tsx`, `web/app/page.tsx`, `web/app/proceso/[id]/page.tsx`, `web/app/globals.css`, `web/data/demo.ts`, `web/components/{Registro,CargaMasiva,CarteraLocal,DocumentosConsulta,EstadosPublicados,Planeador,Revision,Actuacion,Sello,TiraFuentes,Navegacion,Pie}.tsx`.

También se ajustó `web/components/portada/Convergencia.tsx` para no contar fuentes sin consulta automática como respuestas exitosas. Se conserva el formato horario de 24 horas que exige expresamente DESIGN.md v2; no se cambia el formato aprobado por una recomendación contradictoria de la revisión de textos.

Lógica y servicio preparado: `web/lib/{carga,cartera,fechas,lectura,publicaciones,formato,consulta-servidor,consulta-configurada,cupo-servidor}.ts`.

Pruebas: `web/tests/{cartera,novedades-web,planeador,lote-servicio,cupo}.test.mjs`; prueba viva: `web/scripts/probar-lote-vivo.mjs`.

Dependencias y archivos locales: `web/package.json`, `web/pnpm-lock.yaml`, `web/.gitignore`. Documentación: este archivo y `docs/fuentes/publicaciones-procesales.md`, que conserva el reconocimiento previo como antecedente.

## Integración v3 · 12 de diciembre de 2026

La ruta `/api/consulta/lote` ya está integrada. Comparte la reserva persistente
con la ruta individual; esta conserva su respaldo público CPNU, el enrutamiento
por entidad y sus mensajes. Ambas recorren las páginas y distinguen resultados
parciales. Esta adenda reemplaza únicamente el estado de integración pendiente
que figura en el registro histórico anterior.

La carga guarda primero los procesos en la cartera y registra los trabajos en
`/api/consulta/cola`. El navegador recibe resultados sin recargar. El trabajador
`pnpm worker` debe ejecutarse en un servidor persistente; hasta cuatro
consultas simultáneas y veinte por lote/día, además del tope global compartido.
Al cerrar el navegador la cola continúa solo si ese trabajador está activo.
Un intento interrumpido se conserva como incierto y no se cobra otra vez de
forma automática. Los trabajos aún no iniciados continúan con el siguiente cupo.

Se requieren `ATALAYA_CUPO_DB`, `ATALAYA_COLA_DB` y `ATALAYA_SELLOS_DB` apuntando
al mismo almacenamiento persistente para todos los procesos del servidor.
No usar discos efímeros de funciones aisladas: SQLite local no es un almacén
distribuido entre regiones. No se cambió la configuración del alojamiento.
El límite global cuenta consultas de procesos; el costo de paginación y reintentos
depende del intermediario y debe limitarse también en la cuenta del proveedor.

La cola almacena solo radicados y resultados públicos; las notas y contactos de
la importación permanecen en el navegador. El almacenamiento privado cifrado
requiere conectar la migración preparada al repositorio autenticado.
