# Hallazgos iniciales de investigación

Primeras conversaciones con abogados, recogidas en notas de voz en diciembre de 2026. Las citas son paráfrasis y se omiten nombres y datos de procesos.

## Participantes

| Código | Perfil |
|---|---|
| P1 | Abogada litigante, cartera propia de procesos |
| P2 | Abogado litigante |
| P3 | Abogado consultor tributario; litigó antes; trabaja en una firma con área de litigio |

## Hallazgos

1. **La revisión es manual y por proceso.** P1 sigue alrededor de 50 procesos y entra a las plataformas uno por uno.
2. **Lo que piden es un reporte diario con solo lo que cambió.** P2 propone un estado diario de los procesos que muestre únicamente los que tuvieron novedad y diga el tipo de decisión. La revisión de fondo sigue siendo responsabilidad del abogado.
3. **El acceso directo al expediente pesa mucho.** P2 valora el enlace directo, sobre todo cuando el expediente solo se abre con enlaces que vencen.
4. **El expediente se entiende mejor como una lista numerada de actuaciones.** P2 propone: 1 demanda, 2 acta de reparto, 3 auto admisorio, 4 traslado, 5 notificación a las otras partes, 6 contestación, con acceso a cada documento.
5. **Publicaciones Procesales castiga cualquier atraso.** Hay que filtrar hasta llegar a los estados del juzgado. Si el abogado deja de revisar dos días, debe abrir dos estados por cada despacho.
6. **La pregunta abierta es cómo alimentar la base.** P1 pregunta cómo se carga la relación inicial de procesos y despachos. Antes de buscar novedades, hay que resolver la incorporación de procesos.
7. **Los vencimientos son una necesidad explícita.** P2 pide un planeador que avise cuánto tiempo queda para contestar desde que se notifica un auto. Esto choca con el principio de no contar términos (ver «Decisión abierta» abajo).
8. **Ya existen soluciones privadas.** P3 cuenta que su firma paga dos plataformas privadas de vigilancia judicial y además le asigna la revisión diaria a un practicante. Antes de la virtualidad, la revisión era presencial en los juzgados. P3 insiste en que una persona siga revisando.

## Referente: reporte diario de una plataforma privada de vigilancia

Revisamos un informe diario real de una plataforma comercial. Se describe solo su estructura; los datos de procesos no se copian al repositorio.

- **Resumen diario por grupo:** procesos nuevos, novedades en despachos, actuaciones en altas cortes, entidades especiales, anotaciones de la consulta unificada de la Rama, anotaciones de SAMAI, agenda de diligencias, agenda de términos y tareas del abogado.
- **Un bloque por abogado.** Solo aparecen las fuentes con registros, agrupadas por radicado.
- **Columnas de cada actuación:** ciudad, despacho, radicado de 23 dígitos, fecha, etapa, tipo de proceso, partes, texto de la actuación, término (inicio y fin), fecha de registro y enlace al documento.
- **Adjuntos:** una hoja de cálculo con el detalle y un archivo de calendario (.ics) con las audiencias.
- **Lo que se ve:** la misma actuación aparece repetida en la consulta unificada y en SAMAI. Hace falta deduplicar y mostrar «una actuación, dos fuentes».

## Fuente: Publicaciones Procesales (revisión del sitio)

- **Cobertura:** publicaciones desde el 14 de mayo de 2024; las anteriores están en «Consulta histórica».
- **Filtros:** departamento, municipio, entidad, especialidad, despacho (código de 12 dígitos y nombre) y rango de fechas.
- **Lo que no tiene:** búsqueda por radicado de proceso. Se consulta por despacho y fecha, y después hay que buscar el radicado dentro de cada estado.
- **Accesibilidad:** el sitio ya trae controles de contraste, tamaño de letra y lengua de señas.
- **Robots:** `robots.txt` no restringe rutas. Los términos de uso del portal de la Rama están pendientes de revisión (issue de la matriz de fuentes).

## Decisión abierta para el equipo

**¿Atalaya muestra vencimientos?** Los usuarios lo piden (hallazgo 7), pero contar términos mal puede hacer perder un plazo. Hay tres opciones:

- No mostrar vencimientos.
- Mostrar el término que publica la fuente, sin calcularlo.
- Calcular una fecha estimada con advertencia visible.

Se decide en el issue correspondiente.
