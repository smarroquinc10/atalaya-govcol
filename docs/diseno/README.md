# Diseño: experiencia, transparencia y amigabilidad

Esta carpeta es de la diseñadora del proyecto. Aquí viven la investigación, los principios, los flujos, los prototipos y la guía de lenguaje.

**Versión vigente de navegación (decisión de las 22:46):** [reestructura de roles del 12 de diciembre de 2026](reestructura-roles-2026-12-12.md). Sustituye las enumeraciones históricas de perfiles; conserva los principios siguientes.

Primera lectura: [hallazgos iniciales de investigación](investigacion/hallazgos-iniciales.md).

## B. Principios de diseño

1. **Todo dato muestra su procedencia.** Cada actuación, documento o aviso lleva fuente, fecha y hora de consulta y enlace al original. *Se verifica:* una prueba automática falla si un registro llega a la interfaz sin esos tres campos.
2. **"Sin novedades" y "no se pudo consultar" son estados distintos.** Cada consulta termina en un resultado con nombre: con novedades, sin novedades, falló, no cubierto o requiere acción del usuario. *Se verifica:* la bandeja nunca muestra "al día" si falló alguna fuente aplicable a los procesos del usuario.
3. **Primero lo que cambió; el original, a un toque.** La bandeja abre con las novedades desde la última visita y cada una lleva directo al documento o a la plataforma oficial. *Se verifica:* en pruebas, los usuarios responden "¿qué pasó en mis procesos desde ayer?" sin ayuda y llegan al original sin pasar por otra pantalla.
4. **Lenguaje claro sin perder el término procesal.** El texto original de la actuación se conserva y al lado va una explicación breve. Los mensajes de error dicen qué pasó, qué implica y qué hacer. *Se verifica:* los textos salen de una guía y un glosario versionados en el repositorio, y ninguna sigla aparece sin su nombre completo la primera vez.
5. **Accesible según WCAG 2.2 nivel AA.** Navegación completa por teclado, foco visible, contraste mínimo de 4,5:1 en texto, objetivos táctiles de al menos 24 × 24 px y ningún estado comunicado solo con color. *Se verifica:* revisión automática en cada cambio de interfaz y prueba manual con lector de pantalla en las tres pantallas clave.
6. **Primero el celular.** Las tareas principales se completan en una pantalla de 320 px de ancho, sin desplazamiento horizontal. *Se verifica:* las tres pantallas clave se prueban en un celular de gama media con datos móviles.
7. **Mínimo dato, control del usuario.** Se guarda solo lo necesario para seguir los procesos registrados; el usuario ve qué autorizó y puede revocarlo, exportar o borrar. Lo que genere un modelo de lenguaje va marcado y nunca reemplaza el texto original. *Se verifica:* existe la pantalla "Mis autorizaciones y datos" y un inventario público de los datos que se tratan.

## F. Brief para la diseñadora

**Encargo.** Usted responde por la experiencia, la transparencia y la amigabilidad. Ninguna pantalla se da por terminada sin procedencia visible, estados de error diseñados y revisión de accesibilidad.

### Entregables

1. Informe de investigación, cuatro perfiles de usuario y mapa del recorrido actual.
2. Arquitectura de información y flujos: registrar procesos, revisión diaria y qué pasa cuando una fuente falla.
3. Prototipos de las tres pantallas clave, primero para celular y luego para escritorio.
4. Sistema de diseño mínimo: ítem de novedad, sello de procedencia, indicador de estado de fuente y línea de tiempo, cada uno con sus estados y notas de accesibilidad.
5. Guía de lenguaje claro, glosario y biblioteca de mensajes.
6. Lista de verificación WCAG 2.2 AA e informes de prueba.
7. Plan e informe de las pruebas de usabilidad.

Todo queda en `/docs/diseno`, con los archivos fuente enlazados y las decisiones registradas en issues.

### Pantallas clave

**Bandeja de novedades.** Responde "¿qué pasó en mis procesos desde la última vez?".

- Encabezado con fecha y hora de la última consulta completa y cuántas fuentes respondieron.
- Novedades agrupadas por proceso (alias, radicado, despacho).
- En cada ítem: tipo de actuación en lenguaje claro, texto original, fecha de la actuación, fuente, hora de consulta y enlace al original.
- Marca "para revisar", filtros (no vistas, por proceso, por fuente) y acción de marcar como vista.
- Aviso persistente cuando alguna fuente falló.
- Estados: primera vez, sin novedades con todas las fuentes consultadas, sin novedades con fuentes fallidas y sin conexión.

**Ficha de proceso con línea de tiempo unificada.** Responde "¿en qué va este proceso y dónde está el expediente?".

- Encabezado con alias, radicado copiable, despacho y las fuentes que aplican o no a ese proceso.
- Línea de tiempo de la más reciente a la más antigua.
- En cada entrada: fecha de la actuación, texto original, explicación opcional, fuente o fuentes y documentos con enlace al oficial, con aviso si el enlace pide ingreso.
- Marca visible cuando dos fuentes no coinciden.
- Botón "Abrir expediente en [plataforma]".
- Nota fija: Atalaya no cuenta términos.

**Estado de fuentes.** Responde "¿puedo confiar en que hoy se revisó todo?".

- Por fuente: nombre completo y sigla, qué aporta, estado, último intento, último éxito y procesos afectados.
- Estados posibles: funcionando, con fallas, no disponible, requiere su autorización, sin conector.
- Enlace para consultar directamente en la plataforma oficial mientras dura la falla.
- El estado se comunica con texto e ícono, no solo con color.

**Decisiones abiertas que le corresponden:**

- Cómo mostrar una discrepancia entre fuentes sin alarmar.
- Cómo indicar que la lectura de un PDF puede estar incompleta.
- Si la bandeja se agrupa por proceso o por fecha.
- Si se adoptan los lineamientos gráficos de gov.co, lo cual depende de la definición sobre oficialidad.

### Preguntas de investigación con usuarios

**Rutina actual**
1. ¿Cómo revisa hoy sus procesos, en qué orden recorre las fuentes y qué anota por fuera (hoja de cálculo, agenda, dependiente judicial)?
2. ¿Cuándo se le pasó una actuación, o estuvo a punto, y qué falló?
3. ¿Cómo sabe hoy que ya revisó todo?

**Confianza y transparencia**
4. ¿Qué necesita ver para confiar en un dato sin ir a la plataforma oficial, y qué lo haría ir de todos modos?
5. Si una fuente no pudo consultarse, ¿cómo y cuándo quiere enterarse, y qué haría?
6. ¿Distingue entre la fecha de la actuación, la de publicación y la fecha en que usted la vio? ¿Cuál le importa más?

**Novedades y avisos**
7. ¿Qué es para usted una novedad urgente y cómo la reconoce hoy?
8. ¿Por qué canal y con qué frecuencia quiere recibir avisos, y cuándo se vuelven ruido?

**Organización del trabajo**
9. ¿Cómo nombra y agrupa sus procesos (cliente, despacho, tipo)?
10. En firmas y entidades, ¿quién revisa, quién responde y cómo se reparte la carga?

**Privacidad**
11. ¿Estaría dispuesto a reenviar a Atalaya los correos de los despachos, y con qué condiciones?

**Lenguaje y accesibilidad**
12. ¿Qué términos de las actuaciones le resultan confusos (sobre todo a ciudadanos en causa propia)?
13. ¿Qué haría con una explicación generada por un modelo de lenguaje y marcada como tal?
14. ¿En qué dispositivo y en qué momento revisa, y usa lector de pantalla, ampliación u otra ayuda?

**Método sugerido.** Entrevista, observación de la revisión diaria real y prueba de prototipo con tareas. Conviene incluir dependientes judiciales, personas que usan lector de pantalla y ciudadanos sin formación jurídica. No se registran datos reales de procesos en notas ni grabaciones.

Versión posterior: [Perfil Entidad](perfil-entidad-2026-12-12.md), con dependencias, abogados, procesos compartidos con el perfil Abogado y criterios de aislamiento.
