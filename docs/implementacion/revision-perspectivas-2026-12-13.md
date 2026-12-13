# Revisión de perspectivas — 13 de diciembre de 2026

## Alcance y criterios

Se revisaron `perspectivas.md`, `video_spec.md` y `perspectivas_hallazgos.md` de la carpeta temporal indicada. `perspectivas_juez.md` tenía cero bytes: no contenía hallazgos. El archivo vecino `perspectivas_hallazgos.md` sí contiene las cuatro perspectivas en tres revisiones; se incorporaron sus observaciones del juez y las restantes. Los hallazgos repetidos se consolidan abajo, sin omitir sus variantes.

Esta es una versión nueva de pulido: conserva las 17 escenas, los 89 segundos, las seis fuentes, los cuatro perfiles actuales y los módulos del video. No cambia metodología de términos, permisos, consultas, colas ni reglas de reserva. No se inventan responsables, convenios, direcciones o correos oficiales. No se modificó `scripts/qa_rama.py` ni se hizo commit, push o despliegue. No se leyeron los archivos ni directorios excluidos por el operador.

Estados: **corregido** significa que se modificó la versión actual; **no aplica** identifica una observación ya resuelta en la versión de entrada o una propuesta incompatible con el alcance, con el motivo indicado. Las limitaciones de verificación se consignan al final; no equivalen a una aprobación para producción.

## Hallazgos visuales transversales

| ID | Hallazgo y páginas | Estado | Resolución o motivo |
| --- | --- | --- | --- |
| V01 | Marcadores de responsable, contacto, teléfono y dirección en el pie de las seis páginas | corregido | `Pie.tsx` identifica el proyecto independiente y la ausencia de designación por convenio. No publica canales inventados. Se eliminaron también los marcadores de privacidad, seguridad, accesibilidad y términos de uso. |
| V02 | Selector de perfil cortado en móvil, en todas las rutas | corregido | `BarraRecorrido` permite varias líneas y limita el ancho de los botones. Conserva los nombres y `aria-pressed` usados por la aceptación. |
| V03 | Rol activo indistinguible de los otros | corregido | Fondo azul institucional, texto blanco y peso destacado para el botón seleccionado. |
| V04 | Modo de demostración confundido con la aplicación | corregido | Franja ámbar con la descripción de cuentas de ejemplo. No se vuelve fija para evitar otra capa superpuesta. |
| V05 | Barra inferior oscura tapa formulario, tarjetas o pie en móvil | corregido | Se retira su visualización duplicada. La navegación superior y el menú conservan sus acciones; se elimina la reserva de espacio inferior innecesaria. |
| V06 | Accesibilidad flotante sobre el campo o los párrafos | corregido | En móvil ocupa espacio propio en el flujo y despliega los ajustes en varias líneas. En escritorio conserva el lateral aprobado. |
| V07 | Aviso superior pequeño y gris sobre gris | corregido | Fuente de 14 px, interlineado de 1,5 y texto oscuro. |
| V08 | Tres acciones del formulario con el mismo peso | corregido | Consultar es primario azul; subir Excel conserva borde; agregar renglón es una acción de texto. Se mantienen las acciones y etiquetas de aceptación. |
| V09 | Instrucciones técnicas y letra pequeña bajo el campo | corregido | Instrucción de un radicado por renglón y copia desde Excel, a 16 px. Los atajos siguen funcionando y se ocultan en pantallas pequeñas o táctiles. |
| V10 | Textos de ayuda apiñados y vacío excesivo antes del pie | corregido | Separación entre instrucciones y controles; menor relleno inferior del contenido. |
| V11 | Diagrama oscuro o incompleto en escritorio | corregido | Se ubica la importación del sistema de tokens antes de las declaraciones CSS, para conservar colores y utilidades de dibujo. Se verificaron seis conexiones, ancho visible y colores calculados claros en Chromium. No se fuerza relleno sobre todos los trazos, lo que deformaría el SVG. |
| V12 | Perfiles estrechos y desalineados respecto a la portada | corregido | El selector usa el ancho común de página. |
| V13 | Párrafos completos subrayados en tarjetas | corregido | La tarjeta no subraya el párrafo; se subraya únicamente el título. |
| V14 | Actualizar consulta parece texto estático; ejemplo sin contenedor | corregido | Tarjeta con borde, fondo y espacio interno; botón secundario con símbolo de actualización. |
| V15 | Radicado del ejemplo se corta mal | corregido | El bloque permite salto sin desbordar y tiene separación de los metadatos. No se fuerza un ancho fijo que falle al aumentar la letra. |
| V16 | Se promete radicado listo pero el campo está vacío | corregido | `/consulta` pasa como valor inicial el primer radicado público del catálogo existente. No se inventa un expediente ni se consulta automáticamente por esta precarga. |
| V17 | Presentación dice seis plataformas y muestra cinco | corregido | La escena usa `FUENTES_VIDEO`, incluida Correo, igual que el diagrama. No se agrega una séptima plataforma ajena al guion. |
| V18 | Campos de la escena parecen formularios reales | corregido | Rótulo visible de ilustración y aviso de no escribir; cursor normal. Siguen siendo elementos gráficos, no campos editables. No se desactivan los controles funcionales de toda la presentación. |
| V19 | Contador de escena se parte y tiene poco contraste tipográfico | corregido | Contador sin salto, sin encogimiento y con tamaño de 16 px. |
| V20 | Demasiadas barras superiores y espacio vacío de la escena | corregido | Se elimina la barra móvil duplicada, se distingue el control del revisor y se completa la sexta tarjeta. Se conserva la estructura aprobada del encabezado. |
| V21 | Ayuda mezcla abogado, despacho y Entidad | corregido | Bloques separados para Ciudadano, Abogado, Entidad y Juzgado, con funciones y límites concretos. |
| V22 | Enlaces de ayuda, fuentes y pie con sangrías inconsistentes | corregido | Se elimina el relleno horizontal de esos enlaces y de la lista del pie. Se conserva el área táctil vertical. |
| V23 | Colores explicados solo con texto; rojo confundido con vencido | corregido | Muestras de A tiempo, Atención, Vence pronto y Vencido, acompañadas de texto. No se modifica el cálculo. |
| V24 | Fuentes en columna estrecha con poca jerarquía | corregido | Ancho de página; tarjetas en dos columnas y una en móvil; alcance inicial agrupado con nombres destacados. |
| V25 | Estado de fuentes perdido en texto corrido | corregido | Etiquetas neutrales para sin registros y respuesta; ámbar para falla. Una respuesta pasada no se presenta como disponibilidad actual. |
| V26 | Faltan SIUGJ, SGDE y Correo en el estado operativo | corregido | Se muestran como Sin conexión, con alcance específico. Audiencias permanece como servicio complementario, sin sustituir las seis fuentes. |
| V27 | Iniciar sesión no parece acción principal en `/registrar` | corregido | Botón primario y contenedor alineado, con altura y espacio de lectura suficientes. |
| V28 | Ciudadano ve una exigencia profesional sin salida clara | corregido | Explicación del acceso profesional, enlace a consulta sin cuenta e instrucción para seleccionar el perfil de demostración. No se cambia de rol sin acción de la persona. |
| V29 | Pie domina visualmente una pantalla profesional casi vacía | corregido | La pantalla de acceso ahora explica la diferencia de perfiles y ofrece dos caminos claros; se reduce el espacio vacío global. Se conserva el alcance institucional aprobado. |

## Funcionaria, abogado, juez y entidad

| ID | Hallazgo consolidado | Estado | Resolución o motivo |
| --- | --- | --- | --- |
| P01 | Apariencia de servicio oficial sin responsable | corregido | V01 y V07: independencia visible y ausencia de designación explícita. Completar una designación real no puede resolverse inventando datos en código. |
| P02 | Inventar dirección o correo con dominio gubernamental | no aplica | Se rechaza esa propuesta de algunas revisiones: no hay evidencia de titularidad ni habilitación. Se informa el estado real. |
| P03 | Desbloquear automáticamente `/registrar` o cambiar a Abogado | no aplica | El acceso profesional es parte del modelo existente. V28 corrige la confusión sin alterar permisos; el selector permite abrir el formulario como profesional de demostración. |
| P04 | Video promete vigilancia matutina y cifras fijas mezcladas con cartera | no aplica | La versión de entrada ya tiene `/bandeja` operativo y `/presentacion/bandeja` separado; `procesosVideo()` usa expedientes ficticios. No se reintroducen las cifras fijas de revisiones anteriores. |
| P05 | Crear pestañas para separar dos bandejas en `/bandeja` | no aplica | Ya son rutas distintas; agregar pestañas duplicaría una separación existente. |
| P06 | Expediente real mezclado con tutela ficticia de Cartagena | no aplica | La ruta antigua ya redirige a `/presentacion/proceso/00000310300020990000100`, identificador ficticio; `FichaVideo` no usa el catálogo real. | (FICTICIO)
| P07 | Plazos, fases y duración ficticios junto a radicados reales | no aplica | Los módulos de presentación ya usan exclusivamente expedientes ficticios. No se guardan esos ejemplos en la cartera operativa. |
| P08 | Fase lineal y fin estimado pueden parecer predicción | corregido | Se cambia Fin estimado por Fecha de referencia ilustrativa y vence por en simulación, vencería. Se conserva la advertencia de que no es plazo ni predicción y la metodología aprobada. |
| P09 | Semáforo ilustrativo parece cálculo oficial | corregido | Aviso destacado dentro del componente: ejemplo de colores, no calcula términos del proceso. Se conserva el aviso existente y la secuencia 20, 7, 5 y 2 del video. |
| P10 | Eliminar semáforo, fases o todo conteo de días | no aplica | Suprimirlos rompería el video y la metodología aprobados. P07–P09 mantienen la separación y explican el alcance. |
| P11 | Auto atribuido a un juzgado existente | no aplica | La versión recibida ya dice DESPACHO FICTICIO DEL VIDEO y usa un radicado ficticio. |
| P12 | Recorte del auto pierde el aviso de ficción | corregido | Marca FICTICIO dentro de la pieza documental, atravesando su contenido, además del aviso textual existente. |
| P13 | Anexos PDF aparentan descargas que fallan | corregido | Cada tarjeta indica vista previa simulada, sin archivo PDF adjunto. No se fabrican documentos judiciales. |
| P14 | Huella literal del video aparenta certificación | no aplica | La versión recibida ya no publica esa huella en `SelloVideo`; explica que no hay captura oficial ni huella calculada. |
| P15 | Sello circular y errata FUente | corregido | FUENTE y texto Ejemplo, no es constancia dentro del sello, junto al aviso de que no es certificación judicial. |
| P16 | Eliminar sellos o renombrar los reales como si fueran falsos | no aplica | `SelloCaptura` ya explica que la huella compara una captura, sin acreditar autenticidad, notificación ni valor probatorio por sí sola. Se conserva la función aprobada. |
| P17 | Explicación del fallo parece parte de la providencia | corregido | Se mantiene fuera del extracto y se antepone Esto no es el fallo. El texto sigue identificado como ilustrativo. |
| P18 | Botón de correo promete abrir un buzón inexistente | corregido | Acción rotulada Integración con el buzón · demostración; el diálogo explica que no hay acceso al correo. |
| P19 | Insignia verde SIRNA aparenta verificación oficial | corregido | Texto Simulación. No consultó a SIRNA y color ámbar. Aviso explícito: no acredita tarjeta, vigencia, identidad, correo ni representación y no concede acceso. |
| P20 | Agregar casillas para autorizar acceso desde la simulación | no aplica | Una casilla local no acredita correo ni poder; el simulador no concede acceso. La revisión operativa existente se conserva. |
| P21 | Checks de fuentes aparentan conexiones realizadas | no aplica | El diagrama del video ya identifica expresamente los checks como ilustrativos y enlaza al alcance real. V26 evita que Correo, SGDE o SIUGJ parezcan conectados en el estado operativo. Se conserva el diagrama aprobado. |
| P22 | Eliminar Correo de las seis fuentes | no aplica | Es parte del video aprobado. Se conserva como integración propuesta, expresamente sin acceso al buzón. |
| P23 | Audiencias reemplaza una fuente en la dona | no aplica | La dona reproduce la distribución ilustrativa aprobada, no un inventario de conectores. El inventario de alcance sí muestra las seis fuentes y separa Audiencias como complemento. |
| P24 | Fila reservada parece contener un expediente real | corregido | Aviso junto a la fila: no contiene datos reservados; los resultados marcados como reservados se excluyen de la consulta pública; los perfiles de ejemplo no acreditan autorización. |
| P25 | Quitar candado y enmascaramiento del video | no aplica | Son parte de la escena aprobada; P24 evita atribuirles custodia real. No se cambian las reglas de exclusión ni las pruebas de reserva. |
| P26 | Privacidad no describe destinatarios ni conservación | corregido | Se explican servidor, intermediario, radicados, respuestas, IP de la cola y permanencia local de alias/notas. Se advierte que borrar el navegador no borra la cola y que plazo de conservación y canal remoto deben definirse antes de cuentas reales. |
| P27 | Presentar una base institucional cifrada como ya activa | no aplica | La página de seguridad ya distingue diseño preparado de despliegue efectivo. La ayuda aclara que los datos actuales permanecen en el navegador. |
| P28 | Pérdida de metadatos al cambiar equipo | corregido | Aviso de exportar respaldo en carga y ayuda. Se explica que la exportación descarga un archivo y que la persona decide con quién compartirlo. No se promete sincronización inexistente. |
| P29 | Afirmar que el almacenamiento local es solo para ciudadanos | no aplica | Sería falso en esta versión: también los perfiles de demostración usan el navegador. Se informa el alcance real. |
| P30 | Firma del video y Entidad de la plataforma confundidas | corregido | Ayuda describe trabajo en equipo por dependencias y aclara que no habilita automáticamente una firma ni conexión institucional. Se conservan los cuatro roles actuales, requeridos por la aceptación. |
| P31 | Mil procesos frente a 20 inmediatos y 300 por carga | corregido | La carga indica que mil es una ilustración del video, no un cupo garantizado. Se conservan el límite por carga y la dependencia del servicio; no se promete capacidad no demostrada. |
| P32 | Ningún plazo perdido u otras garantías absolutas | no aplica | La versión de entrada ya usa Revise sus fechas y advierte que no garantiza novedades ni cumplimiento de plazos. No se restaura una promesa absoluta. |
| P33 | Resultados instantáneos.Puede sin espacio | no aplica | La cadena no aparece en los componentes actuales. |
| P34 | Fotografías y voz no suministradas | no aplica | No se sustituyen los recursos aprobados con otros inventados. Producir una pista o nuevas fotografías excede el pulido rápido; el recorrido conserva sus fondos y duración. |
| P35 | Reemplazar todas las advertencias por una sola franja | no aplica | La franja distingue la demostración, pero auto, sello y semáforo conservan avisos propios para que un recorte no pierda su contexto. |
| P36 | Repositorio público expone archivo de casos reales | no aplica | Es una hipótesis de la revisión, no evidencia de publicación indebida. El catálogo público existente sustenta las consultas y `qa_rama.py`; no se borra ni se publica nada. No se verificó la visibilidad remota del repositorio ni se presume autorización para modificarla. |
| P37 | Aparato real sin prueba táctil | no aplica | No hay teléfono físico disponible en esta sesión. Se verificó composición HTML en Chromium a dos anchos; no se afirma aceptación táctil. La limitación queda expresamente abierta para la validación del entorno. |

Las críticas visuales de jerarquía, densidad, alineación, consistencia, adaptación y redacción de cada página se cubren con V01–V29; las observaciones favorables sobre paleta, títulos, transparencia, fuentes tipográficas y estructura editorial se conservaron. Las alternativas incompatibles entre las tres revisiones se resuelven en P02, P03, P05, P10, P16, P20, P22, P23, P25, P29 y P35.

## Registro de implementación y verificación

1. Lectura de las revisiones y de la especificación; contraste con la versión actual. Lectura de `ub-mode` y de la guía CSS incluida en Next.js. La búsqueda puntual de las utilidades de complejidad, duplicación y mutación en el catálogo local no encontró coincidencias; no se instalaron herramientas.
2. Tres pruebas nuevas de comportamiento renderizado, antes del cambio: fallaron por falta de Correo, falta de marca FICTICIO y ausencia de SIUGJ en estados. El registro de fallo está en el directorio temporal del sistema.
3. Cambios mínimos de componentes, textos y CSS. Sin cambios en servicios, cálculos, permisos, scripts de aceptación ni datos del catálogo.
4. `pnpm lint`: aprobado. El lanzador de pnpm anunció Node 20 para su envoltorio; `node --version` informó 24.16.0 y el comando terminó correctamente.
5. `pnpm exec tsc --noEmit --incremental false`: aprobado. La opción adicional impide generar caché incremental en el repositorio.
6. `node --test --test-isolation=none`: 194 pruebas aprobadas, incluidas las tres regresiones nuevas.
7. `uv run pytest`: primer intento afectado por `PermissionError` al crear directorios temporales con modo 0700 en Windows. Repetición con adaptador temporal externo que conserva los permisos heredados de esos directorios: 164 pruebas aprobadas. Sin cambios ni omisiones en las pruebas del repositorio. Caché y bytecode desactivados o enviados fuera del repositorio.
8. El servidor Next de desarrollo no pudo arrancar: `spawn EPERM` al crear procesos secundarios. Se generaron fuera del repositorio páginas HTML con `renderToStaticMarkup` de los componentes reales y CSS compilado con Tailwind. Chromium verificó inicio, consulta, presentación, ayuda y fuentes en marcos de 390 y 1366 px: sin desbordamiento horizontal, todos los perfiles dentro del ancho y accesibilidad en flujo móvil. El SVG tuvo ancho visible de 343 y 568 px, texto `rgb(244, 246, 250)` y trazos `rgb(135, 150, 178)`. La presentación mostró seis tarjetas y Fuentes siete, contando Audiencias como complemento. Consulta incluyó un valor real de 23 dígitos.
9. La revisión automática rechazó las herramientas de redimensionamiento y ejecución ampliada. El capturador rechazó la ruta temporal por estar fuera de sus raíces permitidas. No se guardaron capturas nuevas dentro del repositorio. Las mediciones del HTML no sustituyen navegación hidratada, fuentes de letra finales, prueba física en móvil ni consultas en vivo. No se declara ejecutado el recorrido integral de `qa_rama.py`.
10. Se conservaron sus etiquetas de perfil, selector, campo Radicados a consultar, botones de consulta y menú. Pasó la prueba existente `test_qa_rama_respuestas.py`; el archivo `scripts/qa_rama.py` no tiene cambios. `git diff --check` sin errores de espacios.

Los archivos de trabajo, registros y HTML de comprobación se ubican bajo el directorio temporal de Windows (`atalaya-perspectivas-*`). Los dos registros que el conector del navegador generó automáticamente en `.playwright-mcp` se trasladaron a esa ubicación; se conservaron intactos los archivos anteriores del usuario.
