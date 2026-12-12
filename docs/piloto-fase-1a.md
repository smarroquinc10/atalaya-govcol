# Plan operativo del piloto: Fase 1a

Este plan dice quién entra a la Fase 1a, cómo se le invita, qué se acuerda con cada participante, qué pasa cada semana, qué se mide, cómo se atiende una falla y cuándo se puede pasar a la Fase 1b. Desarrolla lo decidido en `priorizacion.md` y `backlog.md`; no lo modifica. La sección 11 registra qué cambió frente al borrador anterior después de la revisión.

**Estado de hoy.** [Hecho] Existe un prototipo con datos ficticios en https://atalayagovcol.tech (respaldo: https://atalaya-govcol.vercel.app). Las historias P0, sin las cuales la fase no arranca, aún no son issues (`backlog.md`). Los umbrales no están fijados (`priorizacion.md`) y el operador está por definir (`fichas.md`, R38). Con esas condiciones pendientes, la fase no ha abierto. [Supuesto] No hay participantes admitidos ni carteras reales cargadas: ningún documento base registra lo contrario, y el equipo lo confirma al aprobar este plan. La fase no abre hasta cumplir los criterios de la sección 2.1.

**Convenciones**

- **[Hecho]:** consta en los documentos del repositorio o en el planteamiento del reto. Se cita el archivo o el número de historia del backlog.
- **[Supuesto]:** lo asumimos y falta verificarlo.
- **[Recomendación]:** propuesta de este plan, pendiente de aprobación del equipo y de [ENTIDAD RESPONSABLE].

Las referencias como [S6] o [H1] remiten a `evidencia.md` y se copian tal como figuran en los documentos base. Esta versión no cotejó ese archivo ni el texto de las normas. Por eso las normas se citan con número y año, y todo alcance normativo lleva «por verificar».

Este plan no propone cifras, porcentajes, umbrales ni duraciones: donde hace falta un número, dice quién lo fija y cuándo. Sí propone dos cosas que no vienen de los documentos base: un ritmo de trabajo semanal (sección 5) y una composición mínima de las cohortes (sección 3). Ambas son [Recomendación] y esperan aprobación (decisión abierta 9).

## 1. Alcance

[Hecho: `priorizacion.md`]

| Grupo | Roles | Condición |
|---|---|---|
| Cohorte principal | R1 (abogado independiente o firma pequeña), R2 (dependiente judicial y practicante), R8 (firma mediana) | Procesos de lo contencioso, civil, familia sin menores ni reserva, y laboral, solo en despachos con cobertura verificada |
| Cohorte asistida | R25 (consultorios jurídicos) y, por su conducto, R26 (persona en causa propia) | Un supervisor docente mantiene la vigilancia; R26 no entra sola |
| Base desde el primer día | R32, R37, R38 | Accesibilidad, estado público de fuentes y operador definido |

Quedan fuera de esta fase las entidades públicas (van en la 1b), lo penal, los procesos con reserva, los de familia con menores, las fuentes ajenas a la Rama y el correo como fuente (historia 28, bloqueada). SGDE y SIUGJ solo se enlazan y nunca figuran como vigiladas (historia 1). Si un consultorio de universidad pública cabe en esta fase es una decisión abierta (sección 2.3).

La fase debe demostrar que la cobertura es confiable sobre una cartera conocida y que, cuando falla, la falla se ve. Si no lo demuestra, el resultado es un fracaso documentado (criterio 6 de `priorizacion.md`).

**Carácter del servicio.** [Hecho: contexto del repositorio] Atalaya es una propuesta presentada al reto de la Rama Judicial en el GovTech Hackathon 2026. Eso no la convierte en un servicio oficial de la Rama. [Hecho: `producto.md`] Su carácter se define con la Rama Judicial y, si no es oficial, la interfaz lo dice. [Recomendación] Mientras esa definición no exista, la interfaz, la invitación y los avisos la presentan como propuesta al reto y no como servicio oficial.

## 2. Criterios de entrada

### 2.1 Para abrir la fase

| Criterio | Base | Estado hoy |
|---|---|---|
| Historias P0 (1 a 15) cerradas con su criterio de aceptación | Hecho: `backlog.md` | Pendiente. Los issues aún no se han creado; el avance de cada historia no consta en los documentos base |
| Operador y responsable del tratamiento definidos y publicados, con canal de incidentes y retención | Hecho: historia 14; `fichas.md` (R38) dice que el operador está por definir | Por definir; este plan usa [ENTIDAD RESPONSABLE] |
| Matriz de cobertura por fuente y despacho, publicada. La puerta pide que la matriz exista; no pide que CPNU, SAMAI y Publicaciones Procesales cubran todos los despachos | Hecho: criterio 1 e historia 1. Supuesto [S6]: la cobertura misma. Recomendación: el formato de matriz | Por verificar |
| Política de tratamiento, texto de autorización, atención a titulares y alcance del borrado al retiro, revisados con asesoría jurídica (Ley 1581 de 2012 [H4]; alcance por verificar) | Hecho: `producto.md` lo señala como faltante. Recomendación: que sea puerta de entrada | Pendiente |
| Umbrales de las métricas fijados y anotados en la sección 6 | Hecho: `priorizacion.md` dice que se fijan antes de empezar y que hoy no hay dato para proponerlos | Por fijar |
| Tamaño de las cohortes, duración de la observación, tramos de comparación y umbral mínimo de publicación, fijados junto con los umbrales | Recomendación | Por fijar |
| Procedimiento de la cartera de control definido: regla de selección de procesos, quién revisa a mano en la fuente oficial, cada cuánto y cómo se registra | Hecho: la historia 13 pide la cartera de control. Recomendación: el procedimiento y la regla | Pendiente |
| Comunicación enviada a los equipos de cada plataforma, con el contacto para pedir que se suspenda una consulta | Recomendación. La cumple el equipo por su cuenta; la respuesta de la plataforma no es puerta (criterio 5) | Por gestionar |
| La interfaz y los materiales dicen que Atalaya es una propuesta al reto y si es o no un servicio oficial de la Rama | Hecho: `producto.md`, apariencia de oficialidad. Recomendación: extenderlo a los materiales | Por definir con la Rama Judicial; mientras tanto aplica la regla de la sección 1 |
| Ambiente del piloto separado del prototipo público y del repositorio | Recomendación | Pendiente |

**Matriz de cobertura.** [Recomendación] Cada cruce de fuente y despacho toma uno de los estados de la historia 1: consultada y verificada, solo enlace o no cubierta. Un despacho entra a la lista de cobertura verificada cuando al menos una fuente consultada pasó el contraste manual para él. Cuáles fuentes bastan en cada especialidad lo decide el equipo al cerrar la matriz. Si una fuente no pasa la verificación, se declara no cubierta y el piloto sigue con las demás, siempre que el equipo deje por escrito que el alcance declarado sigue siendo viable.

**Cartera de control.** [Hecho: `producto.md`] Atalaya solo consulta radicados registrados por usuarios. Por eso la cartera de control no puede armarse con procesos reales antes de que haya carteras cargadas. [Recomendación] Lo que queda listo antes de abrir es el procedimiento. La regla de selección se fija por escrito para que nadie escoja los procesos después de ver resultados. El procedimiento se ensaya en la semana 0 con radicados ficticios y se aplica en la semana 2 a las carteras cargadas. La observación no empieza sin la cartera de control operando, y esta solo se amplía con la misma regla.

**Plataformas y permisos.** [Recomendación] El contacto y el permiso son cosas distintas.

- **Contacto.** Lo cumple el equipo solo: envía la comunicación e identifica cada petición con el contacto del proyecto (`producto.md`).
- **Permiso.** Depende de cada fuente. [Hecho: `producto.md`] No se conocen términos de uso de CPNU que permitan o prohíban la consulta automatizada (por verificar). Si la matriz de fuentes del hito 1 muestra que una fuente exige autorización, esa fuente queda como solo enlace hasta tenerla y no frena a las demás.

### 2.2 Para admitir a un participante de la cohorte principal

- [Hecho: `priorizacion.md`; `fichas.md`, R2] Es R1 o R8, o un R2 autorizado por un abogado participante. El acceso del R2 depende de esa autorización y termina con ella.
- [Hecho: criterio 2] Conoce los radicados de su cartera.
- [Hecho: `priorizacion.md`] Sus procesos son de las especialidades de la sección 1 y cursan en despachos de la lista de cobertura verificada. No registra procesos penales, con reserva ni de familia con menores. [Recomendación] Tampoco registra procesos con menores en las demás especialidades.
- [Hecho: condición del piloto en `priorizacion.md`] Mantiene durante toda la fase su vigilancia actual, sea un proveedor o la revisión manual. Sin vigilancia paralela no hay admisión.
- [Hecho: criterio 5] No es entidad pública ni necesita contratar con una para participar.
- [Recomendación] Acepta entregar cada semana el contraste entre lo que halló su vigilancia paralela y lo que mostró Atalaya.
- [Recomendación] Decide, bajo su responsabilidad profesional, qué procesos registra, y los nombra con un alias sin nombres de partes ni otros datos personales.

### 2.3 Para admitir a un consultorio

- [Hecho] El consultorio designa un supervisor docente que mantiene la vigilancia de la cartera. La persona en causa propia participa solo por su conducto.
- [Hecho] La cohorte valida lenguaje claro y traspaso, que dependen de las historias 21 y 18, ambas P1. [Recomendación] El consultorio entra cuando la 21 esté cerrada, y el ejercicio de traspaso se programa cuando lo esté la 18.
- [Hecho] Si la explicación en lenguaje claro usa modelos de lenguaje en un servicio externo, hay entrega de datos a un tercero. Se evalúa bajo la Ley 1581 de 2012 (alcance por verificar) antes de activarla (`producto.md`).
- [Hecho] Dato mínimo de usuarios vulnerables. Ningún caso con menores o con reserva.
- [Recomendación] Una universidad pública es una entidad pública, y el criterio 5 excluye lo que exija contratar con una. Mientras la asesoría jurídica no resuelva si el acuerdo con su consultorio cae en esa exclusión, esos consultorios no se invitan ni se admiten (decisión abierta 7).

## 3. Reclutamiento

Todo es [Recomendación], salvo lo marcado.

**Tamaño.** No se propone un número. [Hecho] Ningún rol tiene población verificada [S7]. El equipo fija el tamaño de cada cohorte junto con los umbrales. Lo limitan dos capacidades: la de revisar a mano la cartera de control y la de consulta moderada a cada fuente (historia 3).

**Composición mínima.** Al menos un R1, una firma R8 con al menos un R2 y un consultorio. Es un mínimo estructural, un participante por cada rol que `priorizacion.md` pone en la fase, y no un tamaño. Las cuatro especialidades deben quedar representadas. Se procura incluir a una persona que use lector de pantalla o navegue con teclado.

**Origen de los candidatos.** [Hecho] Hay tres entrevistas, todas de perfiles jurídicos. Se invita primero a esas personas y se les piden referidos. A los consultorios se llega por su dirección, no por los estudiantes. Mientras la decisión 7 siga abierta, solo se invita a consultorios de universidades privadas. Se publica una convocatoria en el sitio.

**Pasos**

1. Invitación de una página.
2. Conversación de elegibilidad contra la sección 2.2 o 2.3, con demostración del prototipo de datos ficticios.
3. El candidato entrega la lista de sus despachos, sin radicados, y el equipo la cruza con la matriz de cobertura.
4. Firma de los acuerdos de la sección 4.
5. Alta en la semana 1.

**Lo que la invitación dice sin adornos**

- Atalaya es una propuesta presentada al reto de la Rama Judicial. No es un servicio oficial de la Rama mientras no se defina lo contrario (sección 1).
- Atalaya no es canal de notificación, no cuenta términos y no reemplaza la revisión de la fuente oficial (`producto.md`).
- La vigilancia paralela es obligatoria: durante el piloto el trabajo aumenta antes de disminuir.
- Atalaya puede fallar. Cuando falle, el participante recibe la evidencia (historia 14).
- La participación es voluntaria y el retiro, libre, con exporte y con el borrado que describa la política de retención (sección 4).
- Atalaya nunca pide dinero ni credenciales (historia 11).

**Reglas.** No hay prioridad por tamaño de cartera ni por pago. Los datos de candidatos y participantes se guardan fuera del repositorio.

## 4. Acuerdos

[Hecho] La política de tratamiento y el texto de autorización están por definir con asesoría jurídica (`producto.md`). [Recomendación] Los demás acuerdos se redactan con la misma asesoría. El contenido mínimo es este:

| Acuerdo | Quién lo acepta | Contenido mínimo |
|---|---|---|
| Participación | Todo participante | Alcance y carácter de prototipo no oficial. Vigilancia paralela obligatoria. Atalaya no notifica ni cuenta términos. «La detección no acredita notificación ni inicio de término»: es el texto fijo de la historia 8 [H1] y una regla del producto; su relación con el art. 8 de la Ley 2213 de 2022 está por verificar [N3]. No se promete tiempo de entrega de avisos (historia 20). Habrá ejercicios, incluida la suspensión controlada de una fuente. Retiro con exporte y borrado según la política de retención |
| Tratamiento de datos | Todo participante | Responsable: [ENTIDAD RESPONSABLE]. Finalidad limitada al piloto. Datos tratados: cuenta, radicados, alias sin datos personales, bitácora y registro de accesos. Retención publicada (historia 14), con lo que se borra al retiro y lo que se conserva. Derechos del titular (Ley 1581 de 2012 [H4]; alcance por verificar) |
| Reserva del equipo | Cada integrante con acceso al ambiente del piloto | Mínimo privilegio y registro de accesos. Prohibición de usar o divulgar carteras. Los radicados reales no salen del ambiente ni entran al repositorio |
| Autorización del dependiente | El abogado y cada R2 | Procesos asignados. Revocación inmediata. Termina con la autorización del abogado (historia 10) |
| Contraste semanal | Abogado o firma | Entrega de lo hallado por la vigilancia paralela, solo con radicado, fecha y tipo de actuación, sin partes ni documentos |
| Consultorio | Universidad, supervisor docente y estudiantes | El supervisor responde por la vigilancia. Traspaso con aceptación y revocación al salir (historia 18). Quién vigila en vacaciones y en el cambio de cohorte |
| Consentimiento de la persona en causa propia | Cada R26 | Qué ve el consultorio. La explicación en lenguaje claro es automática y no oficial (historia 21). Revocable |
| Uso de resultados | Todo participante | Los informes públicos solo llevan datos agregados, por encima del umbral mínimo de publicación y sin desglose por participante ni por despacho. Las citas textuales requieren permiso |

El equipo, por su parte, se obliga a:

- mantener público el estado de las fuentes;
- entregar la evidencia de cada incidente;
- suspender una consulta cuando la fuente lo pida;
- avisar antes de cualquier cambio que afecte la cobertura;
- borrar los datos de quien se retire, con el alcance que fije la política de retención.

**Borrado, retención y evidencia.** [Hecho: historia 14] La retención se publica. [Recomendación] Antes de la semana 1, [ENTIDAD RESPONSABLE] define con asesoría jurídica y deja en esa página:

- qué se borra cuando alguien se retira: cuenta, radicados, alias y asignaciones;
- qué se conserva, por qué y hasta cuándo: registro de incidentes, registro de accesos, bitácora y respaldos;
- qué pasa con un incidente abierto que toca los procesos de quien se retira.

El participante lo conoce antes de firmar. Mientras eso no esté definido, ningún texto promete borrado total.

La evidencia de un incidente se arma sin copiar documentos (historia 7). Lleva el texto de la actuación del radicado registrado, el enlace a la fuente con su fecha de consulta y el registro de consultas. De un estado con varios procesos solo se entrega la entrada del radicado registrado (`producto.md`). Cada participante recibe evidencia solo de sus procesos.

## 5. Cronograma por semanas

Todo es [Recomendación]: los documentos base no fijan ritmo ni etapas. Las semanas son relativas, no fechas: la semana 1 es la primera en que un participante carga su cartera. La semana es la unidad de trabajo propuesta, no una duración comprometida. Cada etapa cierra por su puerta y, si no la cumple, se repite las veces que haga falta. La duración de la observación (N) se fija con los umbrales antes de la semana 1.

| Semana | Cohorte principal | Cohorte asistida | Puerta de cierre |
|---|---|---|---|
| Alistamiento (sin duración fijada: depende del operador y de la asesoría jurídica) | Criterios 2.1, reclutamiento y acuerdos | Contacto con consultorios y acuerdos | Criterios 2.1 cumplidos y acuerdos de la cohorte principal firmados |
| 0. Ensayo | El equipo recorre alta, bandeja, exporte, un incidente simulado y el procedimiento de la cartera de control, con radicados de la lista ficticia de `scripts/verificar_datos_ficticios.py` | No participa | Recorrido, protocolo de incidentes y procedimiento de control completos; decisión de abrir |
| 1. Alta | Carga de radicados (historia 4), cobertura por proceso a la vista (1), asignación de dependientes (10), avisos configurados (11) | No participa | Cada proceso muestra su cobertura por fuente y ninguno figura «al día» sin confirmación (5) |
| 2. Línea base | Los participantes confirman la revisión inicial. La primera consulta no genera avisos (`producto.md`). El equipo aplica la regla de selección y hace la primera revisión manual de la cartera de control. Primer contraste | No participa | Revisión inicial confirmada, cartera de control operando y primer contraste recibido de cada participante |
| 3 a N. Observación | Ciclo semanal y ejercicios (abajo) | Entra cuando la principal cierre la semana 2 y la historia 21 esté cerrada: alta, línea base y ciclo semanal a cargo del supervisor docente | Reunión semanal: continuar, pausar o detener |
| N+1. Cierre de medición | Se congelan las métricas. Entrevistas de cierre. Evaluación de la sección 8 | Entrevistas con supervisor docente y estudiantes | Cada criterio de salida queda como cumplido o no cumplido, con evidencia |
| N+2. Informe y decisión | Informe con datos agregados en el repositorio. Quien se retira recibe exporte y el borrado previsto en la política de retención | Igual | Decisión registrada: pasar a 1b, extender o detener |

**Ciclo semanal de la observación**

1. El participante usa la bandeja en su revisión habitual, sin dejar la vigilancia paralela. Marca cada novedad como vista, revisada en la fuente oficial o gestionada (historia 9).
2. El participante entrega el contraste semanal. Si no lo entrega, la semana queda «sin dato».
3. El equipo revisa a mano la cartera de control en la fuente oficial y actualiza el tablero interno (historia 13).
4. El equipo se reúne y revisa omisiones, incidentes y estado de fuentes.
5. Los participantes reciben una nota con los incidentes de la semana, los cambios de cobertura y lo que deben seguir revisando a mano.

**Ejercicios dentro de la observación, en este orden**

| Ejercicio | Cuándo | Qué se observa |
|---|---|---|
| Caída de fuente | Con la primera caída real. Si no ocurre, el operador suspende un conector de forma controlada (historia 3) | Lista de verificación de la sección 6 |
| Hueco de cobertura y reasignación | Después del anterior, sobre un proceso de práctica con datos ficticios, rotulado como tal | El participante detecta el hueco, vuelve al canal oficial y reasigna la novedad urgente sin perderla ni exponerla. Quien tiene cartera de una sola persona no queda exento: reasigna a su R2 si lo tiene y, si no, a un dependiente de práctica, que es un integrante del equipo autorizado por el participante solo para ese proceso ficticio. Cualquier excepción se aprueba con los umbrales, antes de la semana 1 |
| Retiro de una tarea | Solo cuando los umbrales se hayan cumplido durante el tramo fijado de antemano | El participante retira una tarea de registro (la hoja manual, un reporte duplicado). Nunca retira la revisión de la fuente oficial ni su proveedor. La cartera de control y el contraste siguen igual antes y después |
| Lenguaje claro (asistida) | Con la historia 21 cerrada | Las personas identifican el siguiente paso |
| Traspaso (asistida) | Con la historia 18 cerrada. Se hace coincidir con un cambio real de cohorte si cae dentro del piloto | El receptor acepta, el supervisor valida y el acceso del saliente se revoca en el mismo acto. No condiciona el paso a la 1b (sección 8) |

## 6. Métricas

[Hecho] `priorizacion.md` fija qué se mide. [Recomendación] Las definiciones, la forma de obtenerlas y las métricas añadidas son de este plan. Los umbrales, los tramos y las reglas de cómputo se anotan en esta sección antes de la semana 1 y no se ajustan después de ver los datos.

### Estructurales

| Métrica | Definición | Cómo se obtiene | Umbral |
|---|---|---|---|
| Omisiones dentro del alcance | Actuación posterior a la línea base, de un proceso registrado, en una fuente que la matriz declara consultada para ese proceso, que Atalaya no mostró aunque hubo una consulta exitosa cuando ya estaba publicada. Se clasifica por causa: conector o extracción del documento | Cartera de control y contraste semanal | Por fijar |
| Huecos declarados | Actuación que la vigilancia paralela o la revisión manual hallaron en una fuente declarada solo enlace o no cubierta para ese proceso. No es omisión | Contraste semanal y cartera de control | Descriptiva |
| Errores de declaración de cobertura | Cruce de fuente y despacho que la matriz declaraba consultado y verificado y que la fuente en realidad no cubría, o al revés | Cartera de control y reportes | Cualquier caso es incidente: se corrige la matriz y se avisa a los afectados |
| Falsa calma | Proceso que mostró «sin novedades» cuando la última consulta había fallado o estaba atrasada | Registro de consultas contra lo mostrado | Invariante (la historia 2 dice «nunca»): cualquier caso es incidente crítico |
| Retraso de detección | Diferencia entre la fecha de publicación en la fuente y la de detección (historia 8) | Registro de consultas, si la fuente expone la fecha de publicación. Si no la expone, la revisión manual solo dice cuándo se observó la actuación. El retraso se reporta entonces como intervalo entre observaciones o como «no calculable», nunca como medida exacta | Por fijar |
| Duplicados y fusiones erróneas | Una actuación mostrada más de una vez, o dos distintas mostradas como una (historia 6) | Cartera de control y reportes | Por fijar |
| Novedades sin responsable | Novedad de un proceso que, al detectarse, no tenía persona asignada (historia 10). En carteras de una sola persona, el titular es el responsable | Bitácora y asignaciones | Por fijar |
| Pendientes sin gestionar | Novedad que se queda en «vista» sin pasar a revisada en la fuente oficial o gestionada (historia 9: «visto» no cierra el pendiente) | Bitácora | Por fijar: desde cuándo un pendiente pide atención |
| Comportamiento ante una caída | Por cada caída, real o simulada: (1) ¿el proceso mostró «no se pudo consultar» con la última consulta exitosa?, (2) ¿el estado público la reflejó?, (3) ¿el aviso listó la fuente caída?, (4) ¿el participante fue a la fuente oficial? | Lista de verificación por caída | Un «no» en las tres primeras es incidente (historias 2 y 13, `producto.md`). La cuarta, por fijar |
| Cobertura declarada | Procesos por estado (consultada, solo enlace, no cubierta) y cruces de la matriz que pasaron o no la verificación [S6] | Página pública de cobertura (historia 1) | Descriptiva |
| Consulta moderada | Consultas por fuente, retrocesos, controles de acceso encontrados y suspensiones pedidas por una fuente (historia 3) | Registro de consultas | Límite por fuente: por fijar |
| Aislamiento y dato mínimo | Resultado de la prueba automática de aislamiento (historia 10). Avisos que identificaron el caso con algo más que alias y radicado: partes, enlaces de audiencia, enlaces de inicio de sesión u otros datos personales, también dentro del alias (historia 11). La fuente, la hora de consulta, las fuentes que fallaron, los textos fijos y la forma de verificar el aviso son obligatorios y no cuentan como exposición (`producto.md`) | Pruebas, reportes y registro de accesos | Invariante: cualquier exposición es incidente crítico |
| Accesibilidad | Alta, bandeja y ficha completadas con lector de pantalla y teclado (historia 12). Hallazgos críticos abiertos | Prueba con usuarios | Hallazgos críticos cerrados (`producto.md`, hito 3) |
| Tarea retirada | Qué tarea retiró cada participante, y las omisiones dentro del alcance antes y después, medidas sobre la cartera de control con el mismo procedimiento | Cartera de control; el contraste semanal como segunda fuente | Por fijar: cuántos participantes y qué tramos se comparan |
| Contrastes recibidos | Semanas con contraste entregado y semanas sin él, por participante | Registro del equipo | Descriptiva |

**Reglas de cómputo** [Recomendación]

- **Antes del alta.** Las actuaciones anteriores al alta pertenecen a la revisión inicial (historia 5) y no cuentan como omisión. Si la revisión inicial no trajo una actuación ya publicada en una fuente consultada, se registra aparte como defecto de línea base.
- **Durante una caída o una suspensión.** Mientras el proceso muestre «no se pudo consultar», la falla está a la vista y no hay omisión. Si después de la primera consulta exitosa Atalaya no muestra lo publicado en ese intervalo, cuenta como omisión. El tiempo sin consulta se reporta en el retraso, con su causa.
- **Sin contraste.** Una semana sin contraste es «sin dato». Nunca se lee como «sin omisiones».
- **Medición independiente.** La cartera de control no depende del participante. La regla de selección toma procesos de cada participante, para poder comparar antes y después de retirar una tarea.
- **Responsabilidad.** La aceptación del responsable, la suplencia y el escalamiento son de la historia 16 (P1, 1b) y no se miden en esta fase.
- **Alias.** El alias no lleva nombres de partes ni otros datos personales. Lo dice el acuerdo y conviene que el formulario de alta lo recuerde. Un alias con datos personales que llegue a un aviso se trata como incidente y se corrige con el participante.

### Cualitativas

Se recogen en sesiones de observación y en las entrevistas de cierre.

- ¿El participante distingue sin ayuda entre novedad, sin novedad y fuente fallida?
- ¿Entiende las tres fechas, y que la detección no acredita notificación?
- ¿Qué sigue revisando a mano, qué dejó de revisar y por qué? Esta pregunta detecta la confianza excesiva.
- Para R2: ¿la bitácora y los estados le sirven para mostrar qué revisó?
- Para R8: ¿la separación de carteras le basta para proteger el secreto profesional?
- Ante un incidente: ¿la evidencia recibida le permitió decidir cuánto confiar?
- Para la cohorte asistida: ¿la persona identifica el siguiente paso? ¿El supervisor docente da por completo el traspaso?

[Hecho] El «uso habitual» no cuenta como prueba de valor. [Recomendación] Tampoco cuentan la frecuencia de ingreso ni la satisfacción declarada.

Los datos por proceso se quedan en el ambiente del piloto. Al repositorio solo llegan agregados, sin radicados ni partes. [Recomendación] Esos agregados siguen el criterio de la historia 26 y el cuidado de R37:

- se publican solo por encima de un umbral mínimo, cuyo valor se fija antes de la semana 1;
- no se desglosan por participante ni por despacho;
- no ordenan despachos por desempeño;
- si una cohorte es tan pequeña que el agregado deja reconocer una cartera, se publica solo el total de la fase o la descripción cualitativa.

## 7. Protocolo de incidentes

Todo es [Recomendación], salvo las historias citadas.

**Qué es un incidente.** Cualquier diferencia entre lo que publicó una fuente cubierta y lo que Atalaya mostró, cualquier exposición de datos y cualquier petición de una fuente.

| Nivel | Casos | Efecto inmediato |
|---|---|---|
| Crítico | Omisión silenciosa. Falsa calma. Cobertura declarada que no era real. Un usuario ve o infiere un proceso que no tiene asignado. Aviso con partes, enlace de audiencia o enlace de inicio de sesión. Suplantación de Atalaya. Una fuente pide parar o aparece un control de acceso | Contención, aviso a los afectados y evaluación de pausa |
| Alto | Caída de fuente bien señalada pero sostenida. Duplicados o fusiones erróneas repetidos. Enlaces rotos a la fuente oficial | Aviso en el estado de fuentes y corrección priorizada |
| Menor | Texto confuso o problema de uso sin efecto sobre cobertura ni datos | Se registra y se agenda |

Los plazos de respuesta por nivel los fija el operador y se publican en la página de la historia 14. [ENTIDAD RESPONSABLE] designa antes de la semana 0 los cargos que atienden: operador de turno, responsable de conectores, responsable de datos y contacto con participantes.

**Pasos**

1. **Registrar.** El incidente entra por el canal publicado (historia 14) o por el tablero interno (historia 13). Se anota quién lo reporta, cuándo, qué fuente y qué nivel.
2. **Contener.** Según el caso, se marca la fuente o el proceso como «no se pudo consultar», se suspende el conector sin desplegar código (historia 3) o se revoca el acceso (historia 10).
3. **Avisar.** Los afectados reciben un aviso que identifica el caso solo con alias y radicado, con la instrucción de revisar la fuente oficial. Si la causa puede tocar otros procesos del mismo despacho o fuente, se avisa a todos los que los tengan.
4. **Entregar evidencia.** Qué publicó la fuente, qué captó Atalaya y qué mostró (historia 14), con los límites de la sección 4.
5. **Corregir y verificar** contra la cartera de control antes de reactivar.
6. **Cerrar.** La causa y la corrección quedan en el registro de incidentes. Al estado público de fuentes va un resumen sin radicados ni partes; el historial por fuente llega con la historia 26 (P1). Todo incidente, también el corregido, entra al informe final (sección 8).

**Casos con regla propia**

- **Una fuente pide parar, o aparece un captcha.** El conector de esa fuente se detiene y lo reporta; las demás siguen. No se evade ningún control (historia 3). Se reanuda solo con el visto bueno del responsable de la fuente: la corrección técnica no basta.
- **Exposición de datos.** Además de contener y avisar, [ENTIDAD RESPONSABLE] evalúa los deberes de reporte de la Ley 1581 de 2012 (alcance por verificar con asesoría jurídica).
- **Suplantación.** Se avisa a todos los participantes por el canal verificable, con la regla «Atalaya nunca pide dinero ni credenciales» (historia 11).
- **Un participante atribuye a Atalaya la pérdida de una actuación.** Se le entrega la evidencia y el caso sube a [ENTIDAD RESPONSABLE]. El equipo no da concepto jurídico sobre términos.

**Pausa.** Cada hecho tiene su alcance y su condición para reanudar:

| Hecho | Qué se pausa | Qué permite reanudar |
|---|---|---|
| Falsa calma confirmada | Altas nuevas. La fuente o los procesos afectados pasan a «no se pudo consultar»; todas las fuentes si no se puede acotar | Causa corregida y verificada contra la cartera de control |
| Omisión silenciosa sin causa identificada | Altas nuevas. La fuente implicada se muestra con incidente abierto en el estado de fuentes | Causa identificada, corregida y verificada contra la cartera de control |
| Exposición de datos | Altas nuevas y los accesos afectados; todo el ambiente si no se puede acotar | Causa corregida, prueba de aislamiento aprobada (historia 10) y afectados avisados |
| Petición de una fuente o control de acceso | Solo las consultas a esa fuente | Visto bueno del responsable de la fuente |
| Operador sin disponibilidad para atender incidentes | Altas nuevas y ejercicios | Operador disponible e incidentes del intervalo revisados |

El operador de turno ordena la pausa de inmediato, como contención. La reanudación la decide el cargo que [ENTIDAD RESPONSABLE] designe antes de la semana 0, con la evidencia de la tabla, y queda registrada. Durante la pausa, los participantes afectados reciben el aviso de apoyarse solo en su vigilancia paralela.

## 8. Criterios de salida a la Fase 1b

**Condiciones que ya fijan los documentos base**

| Condición | Evidencia | Base |
|---|---|---|
| La Fase 1a mostró cobertura confiable | La tabla siguiente | Hecho: `priorizacion.md`. Cómo se demuestra es recomendación |
| Acuerdo de tratamiento firmado con una entidad de cartera conocida y pocos responsables (R17 con R18) | Acuerdo | Hecho: `priorizacion.md` |
| Historias 16, 18 y 23 cerradas | Backlog | Hecho: `backlog.md`, P1 (1b) |

**Cómo se demuestra la cobertura confiable.** [Recomendación] Se da por demostrada cuando se cumplan todos estos criterios:

| Criterio | Evidencia | Base |
|---|---|---|
| Omisiones dentro del alcance, retraso y duplicados dentro de los umbrales durante el tramo fijado de antemano, y cada omisión con causa identificada | Tablero interno y contraste | Recomendación |
| Ninguna violación de invariantes durante el tramo de observación: falsa calma, exposición de procesos no asignados, avisos que identifican el caso con más que alias y radicado. Si ocurre una, el tramo vuelve a empezar después de corregida y verificada | Registro de incidentes | Historias 2, 10 y 11. Recomendación: reiniciar el tramo |
| Los participantes detectaron un hueco de cobertura, volvieron al canal oficial y reasignaron una novedad urgente sin perderla ni exponerla (cuántos: por fijar; sin excepciones que no se hayan aprobado antes de la semana 1) | Acta del ejercicio | Hecho: criterio de salida |
| Se retiró de verdad una tarea sin que aumentaran las omisiones | Cartera de control antes y después | Hecho: señal de valor |
| Al menos una caída de fuente, real o simulada, atendida según el protocolo | Lista de verificación | Recomendación |
| Ninguna petición de suspensión de una fuente sin resolver | Registro de incidentes | Recomendación |
| Informe de la Fase 1a publicado con todos los incidentes, también los corregidos: causa, corrección y si obligó a repetir observación | Repositorio | Recomendación |

Antes de la semana 1, el equipo anota junto con los umbrales qué incidentes obligan a repetir observación. Este plan propone que lo haga toda violación de un invariante; para las demás correcciones, el equipo decide la regla.

**Lo que no condiciona la 1b**

- **El traspaso validado en un consultorio.** Lo exigido es cerrar la historia 18; ningún documento base pide validarla en la cohorte asistida. Este plan recomienda hacer el ejercicio si esa cohorte llega a tiempo, porque la 1b prueba el empalme. Si el equipo quiere volverlo condición, lo aprueba antes de la semana 1 (decisión abierta 11).
- **Los resultados de lenguaje claro con R26.** Alimentan la decisión sobre la segunda ola.

[Recomendación] Al cerrar la semana N+1 hay tres salidas:

- pasar a la 1b;
- extender la 1a, con alcance y duración fijados por escrito;
- detener y publicar el fracaso con sus causas.

## 9. Riesgos

| Riesgo | Base | Mitigación |
|---|---|---|
| La cobertura por despacho resulta menor que la esperada. Lo laboral que se gestiona en SIUGJ solo se enlaza | Supuesto [S6]; hecho en `producto.md` | Verificar antes de reclutar. Reclutar por despacho verificado. Publicar la matriz. Una fuente sin cobertura se declara y no frena a las demás |
| Confianza excesiva: alguien deja de revisar la fuente oficial y Atalaya omite algo | Hecho: `producto.md` | Vigilancia paralela en el acuerdo. Texto fijo en cada aviso. Solo se retiran tareas de registro. La entrevista pregunta qué se dejó de revisar |
| Una fuente cambia sin aviso y el conector falla en silencio, o la extracción de un documento omite un radicado | Supuesto: `producto.md` | Cartera de control revisada a mano. Pruebas de contrato por conector. Enlace siempre al documento completo |
| Las consultas cargan un portal y la fuente bloquea | Hecho: `priorizacion.md` | Historia 3. Tamaño de cohorte atado a la capacidad de consulta. Comunicación previa a cada plataforma. Si una exige permiso, queda como solo enlace |
| No se definen el operador ni el responsable del tratamiento | Hecho: `fichas.md` (R38) | Es puerta de entrada: sin esto no hay semana 0 |
| Datos de terceros y secreto profesional: las partes no autorizaron a Atalaya | Hecho: `producto.md` | Solo radicados registrados. Sin búsqueda por nombre. Alias sin partes. No se guardan documentos. Prueba de aislamiento. Asesoría jurídica antes de abrir |
| Apariencia de oficialidad | Hecho: `producto.md` | Definirlo con la Rama. Mientras tanto, la interfaz, la invitación y los avisos dicen que es una propuesta al reto y no un servicio oficial |
| Hay actuaciones que las fuentes cubiertas no publican, como las providencias sobre cautelares [H2] | Hecho: `fichas.md` (R45); alcance normativo por verificar | Declararlo en la página de cobertura y en el acuerdo |
| El contraste depende de la disciplina del participante | Supuesto | La cartera de control no depende de ellos. Formato de contraste mínimo. La semana sin contraste es «sin dato» |
| Pocos candidatos aceptan, por el doble trabajo y el recelo sobre su cartera | Supuesto | Invitación franca. Alias. El exporte que reemplaza la hoja manual (historia 15) como beneficio concreto |
| La rotación y las vacaciones del consultorio dejan la cartera sin vigilancia | Hecho: `fichas.md` (R25) | Supervisor docente. Traspaso con revocación. El acuerdo dice quién vigila en vacaciones |
| Buena parte de la cartera de familia de un consultorio involucra menores y queda excluida | Supuesto | Confirmarlo con cada consultorio en la conversación de elegibilidad |
| Una explicación en lenguaje claro equivocada lleva a una persona a no actuar | Supuesto | Marca de generada automáticamente y no oficial. Texto original al lado. Aviso «esto puede exigir que usted actúe». Remisión al consultorio. Se puede desactivar |
| Las historias 18 y 21 no están a tiempo | Hecho: son P1 | La cohorte asistida entra después y no frena a la principal ni el paso a la 1b |
| Un proceso cambia de instancia o de despacho antes de cerrar la historia 17 | Supuesto: `producto.md` | El participante lo reporta y se trata como hueco de cobertura |
| Datos reales llegan al repositorio público | Hecho: `producto.md` | Ambiente separado. Informes agregados. Verificación con `scripts/verificar_datos_ficticios.py` |
| Los agregados de una cohorte pequeña dejan reconocer una cartera | Hecho: `fichas.md` (R37) advierte la reidentificación en despachos pequeños | Umbral mínimo de publicación. Sin desglose por participante ni por despacho |
| Se promete un borrado que la conservación de evidencia no deja cumplir | Supuesto | Política de retención definida antes de firmar. Ningún texto promete borrado total |

## 10. Decisiones abiertas

Estas decisiones condicionan el inicio y este plan no las puede tomar.

1. **Operador y responsable del tratamiento.** Quién ocupa el lugar de [ENTIDAD RESPONSABLE].
2. **Umbrales y reglas de medición.** El equipo fija todo esto antes de la semana 1:
   - los umbrales;
   - el tamaño de las cohortes;
   - la duración de la observación y los tramos de comparación;
   - la regla de selección de la cartera de control;
   - el umbral mínimo de publicación;
   - qué incidentes reinician la observación;
   - cómo se demuestra la reasignación en carteras de una sola persona.
3. **Carácter oficial.** Si Atalaya se presenta o no como servicio oficial de la Rama. Haber sido presentada al reto no lo resuelve.
4. **Tutelas.** R1 y R25 las siguen (`fichas.md`), pero `priorizacion.md` no las nombra entre las especialidades de la 1a. [Recomendación] Decidirlo antes de reclutar; mientras tanto, no se registran.
5. **Fechas.** La historia 8 habla de actuación, publicación y detección; `producto.md`, de actuación, consulta y detección. Este plan no puede resolver la diferencia entre dos documentos base. Mientras siga abierta, el retraso se mide como dice la sección 6, y hay que confirmar qué fuentes exponen la fecha de publicación.
6. **Historia 23.** Su criterio pide validar el formato con usuarios reales de una entidad, y a la vez es requisito de entrada de la 1b. [Recomendación] Hacer esa validación como investigación durante la observación, sin abrir cuenta a la entidad.
7. **Universidades públicas.** Si el acuerdo con el consultorio de una universidad pública es compatible con el criterio 5. Lo resuelve la asesoría jurídica antes de reclutar; mientras tanto, no se admiten.
8. **Retención y borrado.** Qué se borra al retiro y qué se conserva. Lo define [ENTIDAD RESPONSABLE] con asesoría jurídica.
9. **Ritmo semanal y composición mínima.** Son propuestas de este plan; el equipo las aprueba o las cambia.
10. **Comunicación a las plataformas.** Si enviarla es puerta de entrada, como propone este plan, o una gestión paralela.
11. **Traspaso y Fase 1b.** Si validar el traspaso en un consultorio condiciona la 1b. Este plan no lo exige.

## 11. Revisión aplicada

La revisión del borrador anterior traía 22 puntos. Se aceptaron los que señalan una contradicción interna, una imprecisión frente a los documentos base o un vacío operativo. No se aceptó lo que contradice un documento base ni lo que este plan no puede decidir. Resultado: 15 aceptados, 5 aceptados en parte, 1 rechazado y 1 que no pedía cambio.

| # | Punto de la revisión | Decisión | Qué se hizo o por qué no |
|---|---|---|---|
| 1 | Retirar la firma por ser dato personal | Rechazada | La firma identifica al autor y aparece igual en `priorizacion.md`, `backlog.md` y `fichas.md`. La regla de datos personales protege a participantes, partes y datos de prueba (`producto.md`); no hay base para aplicarla a la autoría. Quitarla solo aquí rompería el formato común. Si el equipo decide retirarla, el cambio es para todos los documentos |
| 2 | Corregir «no se proponen cifras ni plazos» y pasar el cronograma a etapas | Aceptada en parte | La frase era inexacta. Las convenciones dicen ahora que el plan propone un ritmo semanal y una composición mínima, ambos pendientes de aprobación (decisión 9). Las semanas se conservan: son relativas, cierran por puerta y no fijan duración. La composición mínima es estructural (un participante por rol), no un tamaño |
| 3 | Distinguir la propuesta al reto del carácter oficial | Aceptada | Sección 1, puerta de la 2.1, invitación, acuerdo de participación, riesgos y decisión 3 |
| 4 | No dar por comprobado el estado actual | Aceptada en parte | «No ha abierto» sí se sigue de los documentos base y se conserva con sus citas. «Sin participantes» no consta en ninguno y pasa a [Supuesto] por confirmar. La 2.1 aclara que la falta de issues no dice cuánto avanzó cada historia |
| 5 | Contradicción sobre la cartera de control | Aceptada en parte | La contradicción existía y se resolvió. No se adoptó tenerla operando con procesos reales antes de admitir carteras: `producto.md` solo permite consultar radicados registrados por usuarios. En su lugar, el procedimiento y la regla de selección quedan fijados antes de abrir, se ensayan en la semana 0 y se aplican en la semana 2. La observación no empieza sin ella |
| 6 | Cobertura verificada no es cobertura universal | Aceptada | La puerta es una matriz por fuente y despacho con los estados de la historia 1. Una fuente sin cobertura se declara y no frena el piloto |
| 7 | Dependencia externa convertida en puerta | Aceptada | La puerta pasa a ser una comunicación que el equipo envía por su cuenta; la respuesta de la plataforma no condiciona. Contacto y permiso quedan separados. Su aprobación es la decisión 10 |
| 8 | Universidades públicas | Aceptada | No se invitan ni se admiten mientras la asesoría jurídica no lo resuelva (2.3, sección 3 y decisión 7) |
| 9 | Traspaso en consultorio como requisito de la 1b | Aceptada | La sección 8 separa lo que fijan los documentos base de lo que propone este plan. El traspaso en consultorio sale de las condiciones; se mantiene el cierre de la historia 18 |
| 10 | Reasignación sin excepciones unilaterales | Aceptada | Se eliminó «no aplicable». La cartera de una sola persona reasigna a un dependiente de práctica sobre datos ficticios. Las excepciones se aprueban antes de la semana 1 |
| 11 | Definición de omisión | Aceptada | Tres indicadores: omisiones dentro del alcance, huecos declarados y errores de declaración. Las reglas de cómputo cubren lo anterior al alta y lo publicado durante una caída |
| 12 | Fecha de publicación y revisión manual | Aceptada en parte | Sin fecha de publicación, el retraso se reporta como intervalo o como «no calculable». No se resolvió la diferencia entre la historia 8 y `producto.md`: este plan no modifica documentos base y la deja como decisión 5 |
| 13 | Responsable y estado de gestión | Aceptada | Dos indicadores separados. Se aclara que la aceptación, la suplencia y el escalamiento son de la historia 16 y no se miden en la 1a |
| 14 | Qué significa «solo alias y radicado» | Aceptada | El invariante limita los identificadores del caso. Los metadatos operativos y los textos fijos son obligatorios. Se añadió la regla del alias |
| 15 | Señal de valor medible | Aceptada | La comparación antes y después se hace sobre la cartera de control. La semana sin contraste es «sin dato». Nueva métrica de contrastes recibidos |
| 16 | Reglas de pausa y reanudación | Aceptada | Tabla por hecho, con alcance, quién decide y condición. La petición de una fuente pausa solo esa fuente y exige su visto bueno |
| 17 | Borrado, retención y evidencia | Aceptada | La sección 4 dice qué debe definir la política antes de la semana 1 y cómo se arma la evidencia sin copiar documentos. No se fijó ningún plazo de retención: lo hace [ENTIDAD RESPONSABLE] (decisión 8) |
| 18 | Proteger los agregados | Aceptada | Umbral mínimo de publicación por fijar, sin desglose por participante ni despacho. El estado público básico queda separado del historial de la historia 26 |
| 19 | Trazabilidad normativa | Aceptada | Las convenciones declaran que no se cotejó `evidencia.md`. Los alcances normativos llevan «por verificar». El texto fijo de la historia 8 se presenta como regla del producto. Las referencias se conservan porque vienen de los documentos base y la revisión no demuestra error |
| 20 | Etiquetas de evidencia | Aceptada en parte | Se corrigieron las etiquetas que mezclaban hecho y recomendación: filas de la 2.1, la 2.2 punto por punto, la entrada de la sección 4 y la sección 8. No se etiquetó cada frase: revisadas contra los documentos base, las demás etiquetas de sección con sus excepciones marcadas son correctas, y repetirlas haría el plan más difícil de leer |
| 21 | El cierre debe mostrar los fallos corregidos | Aceptada | El criterio pide ninguna violación de invariantes durante el tramo, con reinicio si ocurre una. El informe incluye todos los incidentes |
| 22 | Conservar lo que ya cumple | Sin cambio | No pide corrección. Esta versión se volvió a revisar: no tiene menciones prohibidas, nombres de fabricantes, radicados ni porcentajes. Lo que dice sobre la firma y los tiempos se trata en los puntos 1 y 2 |

---

Sergio Marroquín Cabrera
Profesional FEAB
