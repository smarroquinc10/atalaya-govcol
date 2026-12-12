# Atalaya: guion de presentación (5 minutos)

Versión del 12 de diciembre de 2026. Todo lo que aparece en pantalla son datos ficticios de demostración. La única consulta en vivo se rotula como tal.

Detalle técnico y fuentes de cada afirmación: [arquitectura.md](arquitectura.md).

---

## Guion

| Tiempo | En pantalla | Qué se dice |
|---|---|---|
| **0:00–0:40** · Problema | Una lámina: las seis fuentes y las cifras del reto. | «En Colombia hay 6.234 despachos judiciales. Más de 4.800 ya tienen expediente electrónico, más de 700 son de lo contencioso y SAMAI gestiona más de 4,9 millones de procesos. La información existe, pero está repartida entre el correo y cinco plataformas que no se hablan. Una abogada nos contó que sigue unos cincuenta procesos y los revisa uno por uno, en seis lugares. Nos pidió una sola cosa: que le digamos qué cambió.» |
| **0:40–1:20** · `/registrar` | Se pegan cinco radicados ficticios, uno con un dígito de menos. Validación y confirmación del proceso. | «Así se empieza: pegar la lista, con guiones o sin ellos. Atalaya dice cuál está mal y por qué, y pide confirmar que el proceso es el suyo. Antes de vigilarlo, le muestra las últimas actuaciones para que nada urgente quede escondido.» |
| **1:20–2:10** · `/bandeja` | La bandeja con tres grupos: con novedades, no pudimos consultar, sin cambios detectados. | «Esta es la pantalla de todos los días. Arriba, lo que cambió. Segundo, lo que no pudimos consultar, nunca escondido. Al final, plegado, lo que no cambió. Cada novedad se marca como leída, pendiente o archivada, como un correo.» |
| **2:10–2:50** · `/proceso` | Se abre un proceso con una actuación nueva y su línea de procedencia. Se pulsa «Consultar ahora» (única llamada en vivo, rotulada). | «Cada actuación dice de dónde salió, cuándo la obtuvimos y lleva a la fuente oficial. Esta consulta es en vivo, por la API de Croma. Si una plataforma exige iniciar sesión, Atalaya no lo hace por usted: le lleva hasta la puerta.» |
| **2:50–3:15** · `/agenda` | Fechas publicadas por la fuente; una sin fecha publicada. | «La agenda muestra solo las fechas que publica la fuente. Si no hay fecha, lo decimos. Atalaya no calcula términos: eso sigue siendo del abogado.» |
| **3:15–3:45** · `/fuentes` | Estado de cada fuente: último intento, último éxito, límite conocido. | «Aquí está la parte que nadie muestra: qué fuente funcionó hoy, cuál falló y qué no cubrimos. "Sin cambios" y "no pudimos consultar" no son lo mismo, y aquí nunca se confunden.» |
| **3:45–4:20** · Arquitectura | Una lámina (ver abajo). | «Next.js en Vercel, Postgres con seguridad por fila en Supabase, datos por Croma y correo por Resend. Una cuenta honesta: el cupo del reto da 150 consultas en vivo al mes, unos cinco procesos vigilados a diario. Para los cincuenta de nuestra abogada hace falta más cupo, y el sistema reserva créditos antes de gastarlos.» |
| **4:20–4:40** · Hoja de ruta | Tres fases en una lámina. | «Hoy, demostración con datos ficticios. Después, un piloto cerrado con pocos abogados y una entidad pública, en paralelo a su revisión habitual. Luego, más fuentes, en la medida en que haya acceso autorizado.» |
| **4:40–5:00** · Petición | Lámina de cierre con lo que pedimos. | «No buscamos personas por nombre, no entramos donde se exige sesión y guardamos el mínimo dato. Atalaya no notifica ni reemplaza el expediente. Le pedimos a la Rama Judicial cuatro cosas para el piloto.» (ver abajo) |

---

## Lámina de arquitectura

```
Abogado (celular)  →  Atalaya en Vercel  →  Supabase (Postgres con RLS, cola, créditos)
                                    ↓
                          API de Croma → datos de la Rama Judicial
                                    ↓
                      Informe diario por correo (Resend)
```

Tres mensajes, uno por línea:

1. Cada dato lleva fuente, hora de obtención y enlace.
2. Cada consulta reserva su crédito antes de salir; si no hay cupo, el proceso dice «no consultado hoy».
3. Lo que el usuario aporta es privado; lo que viene de la fuente lleva su procedencia.

## Hoja de ruta

| Fase | Qué incluye | Condición para avanzar |
|---|---|---|
| Hoy | Cinco pantallas con datos ficticios, una consulta en vivo | Ensayo cronometrado y plan B probado |
| Piloto cerrado | Registro por invitación, informe diario, aislamiento por organización, canal de titulares, correo reenviado | Operador identificado, roles de datos definidos, condiciones de Croma por escrito, cupo suficiente |
| Ampliación | Más fuentes, precio público, exportación y borrado en un clic | Resultados del piloto comparados con la revisión manual de los abogados |

## Qué pedimos a la Rama Judicial

1. **Un canal oficial de datos de actuaciones por radicado,** abierto o con convenio, que permita vigilar sin intermediarios ni consultas una por una.
2. **El directorio de correos de los despachos en formato abierto y fechado,** para que un abogado sepa si un correo viene de una dirección oficial.
3. **Consulta por radicado en Publicaciones Procesales,** para cubrir estados y autos.
4. **Claridad sobre reutilización:** qué datos de las consultas públicas pueden almacenarse y mostrarse, y con qué límites, para diseñar el piloto dentro de la regla.

---

## Plan B si la API falla en vivo

1. **Un solo reintento.** Si falla, no se insiste.
2. **Convertir el fallo en demostración:** «Esto es justo lo que vería un abogado cuando la fuente falla: no le decimos que no hay novedades, le decimos que no pudimos mirar.»
3. **Seguir con la respuesta grabada**, rotulada «Datos de demostración».
4. **Si falla la red:** video del recorrido en el computador y en una memoria; último recurso, capturas en las láminas.

## Preguntas probables

| Pregunta | Respuesta |
|---|---|
| «¿Y SAMAI? ¿Y los estados?» | «Hoy cubrimos lo que entrega la fuente que consultamos y lo decimos proceso por proceso. Lo que no cubrimos aparece como fuera de cobertura, no como sin cambios.» |
| «¿En qué se diferencian de Monolegal o Litiga?» | «Bandeja de novedades en vez de buscador, procedencia en cada actuación, estado de las fuentes a la vista y la honestidad de decir cuándo no pudimos mirar.» |
| «¿Calculan términos?» | «No. Mostramos las fechas que publica la fuente. El cálculo sigue siendo del abogado.» |
| «¿Qué pasa con los datos personales?» | «Datos ficticios en la demostración. Para el piloto: operador identificado, roles de responsable y encargado, mínimo dato y canal para titulares aunque no tengan cuenta.» |
| «¿Por qué cinco procesos y no cincuenta?» | «Porque el cupo del reto da para 150 consultas al mes. Preferimos decirlo que prometer una vigilancia diaria que no se cumple.» |

## Lista previa a subir a la tarima

- Saldo de créditos revisado y reserva intacta.
- Caso con novedad preparado sobre datos ficticios y probado.
- Informe diario ya recibido en el buzón de la cuenta y abierto en una pestaña.
- Video y capturas en local.
- Sesión iniciada, notificaciones del sistema apagadas, brillo y tamaño de letra probados en el proyector.
- Ningún dato real en ninguna pantalla, captura ni video.
- Ninguna llave visible en terminal, pestañas ni historial.
- Pie «Herramienta independiente. No es un servicio de la Rama Judicial.» visible en el recorrido.
- Dos pasadas completas con reloj; se sabe qué bloque se recorta (el de `/agenda`) si el tiempo aprieta.
