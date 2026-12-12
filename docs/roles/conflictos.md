# Conflictos entre roles y cómo resolverlos

Las referencias entre corchetes remiten a `evidencia.md`. “Estado” indica si la resolución está decidida, propuesta o abierta.

| Conflicto | Roles | Cómo resolverlo | Estado |
|---|---|---|---|
| Transparencia frente a datos personales y reserva | R37 y ciudadanía ↔ partes, víctimas, menores | Que algo sea consultable no vuelve libre su reutilización [H4]. Permisos y minimización por contenido, sin índice abierto ni búsqueda por nombre. Reservados excluidos por defecto. La pantalla dice que hay providencias que nunca aparecen en los estados [H2] | Decidido; alcance de la exclusión, abierto |
| Demandante masivo o entidad frente al ciudadano contraparte | R12, R17, R19 ↔ R26, R27 | Mismas reglas de disponibilidad para ambos. Notas, estrategia y señales de lectura nunca llegan a la contraparte. No se revela quién sigue un proceso. Prevalece la reserva de cautelares | Decidido |
| Cartera grande frente a un solo asunto | R7, R11, R12 ↔ R26 | Reparto equitativo de la capacidad de consulta, sin prioridad por volumen o pago. Atraso visible por proceso (historia 25). La cadencia de consulta se controla desde el primer día (historia 3) | Decidido; reglas por escribir |
| Alta sin radicado frente a no buscar por nombre | R26, R27, R17 (por NIT) ↔ cualquier persona con proceso | No se abre búsqueda por nombre ni cédula. Alta asistida con despacho, fecha y radicado parcial. Las coincidencias por NIT pasan a revisión humana | Abierto: requiere concepto jurídico |
| Aviso inmediato frente a dato mínimo | R6, R23, R26, R33 ↔ R28, R36 | Por defecto, notificación del navegador o correo mínimo. Modo discreto sin tipo de proceso, despacho ni radicado. SMS o mensajería solo tras evaluación bajo la Ley 1581 [H4] | Decidido el defecto; SMS abierto |
| Leer el correo de notificaciones frente al acuse y al acceso | R7, R14, R15, R17 | Los términos corren desde el acuse o el acceso constatado [H1, N3]. La salvaguarda del “reenvío por regla del servidor” propuesta por el council está en disputa: el juez objetó que el acuse puede producirse en el servidor receptor al entregar el mensaje. Ninguna de las dos lecturas tiene fuente. No se construye entrada por correo hasta tener concepto jurídico y análisis técnico de los recibos de entrega y lectura (DSN y MDN) | Bloqueado hasta tener concepto |
| Delegación frente a autonomía y abuso | R24, R30, R31 ↔ R28, R32 | Consentimiento del titular, revocación inmediata y registro de accesos. El parentesco no autoriza por sí solo | Decidido; verificación proporcional por diseñar |
| Supervisión frente a separación de carteras | R10, R19, socios ↔ firmas con varios clientes | Permisos por asunto y no por organización. El supervisor ve solo la cartera que encargó. Aislamiento probado de forma automática | Decidido |
| Integración masiva frente a no evadir captchas | R12 a R16 ↔ la Rama y los demás usuarios | Sin vía autorizada no hay API por lotes ni acuerdo de nivel de servicio, y la interfaz lo dice. Cuotas y términos de uso contra la reventa subsidiada | Depende de convenio |
| Necesidad de vencimientos frente a no calcular términos | R1, R2, R7 | Atalaya muestra el término que publique la fuente, con su procedencia. El usuario puede registrar el suyo, rotulado como propio | Propuesto; abierto |
| Control y veeduría frente a reserva | R22, R37 ↔ partes | Procurador: alta por intervención concreta (alcance de la Ley 1755 de 2015, art. 27 [N2], por cotejar). Veedurías: solo agregados y estado de fuentes | Decidido |
| Lenguaje exacto frente a lenguaje claro | R1, R7 ↔ R4, R5, R15, R26 | El original siempre visible. La explicación va al lado, marcada como no oficial; opcional para profesionales | Decidido |
| Complementar frente a duplicar eKOGUI | R17, R20 | Atalaya entrega insumo de revisión y discrepancias; no reporta ni valora riesgo. eKOGUI es el sistema oficial [N1] | Decidido |
| Datos abiertos frente a reidentificación | R37 ↔ despachos pequeños | Umbral mínimo de agregación. No se ordenan despachos por desempeño. La cobertura incompleta se rotula | Decidido; umbral por definir |
| Verificación de oficios frente a “Atalaya no certifica” | R45 ↔ R38 | Atalaya remite a la fuente oficial y nunca afirma que un oficio es auténtico. Las providencias sobre cautelares no se insertan en los estados [H2]: la ausencia en Atalaya no prueba que un oficio sea falso | Decidido |
| Cartera de organización frente a representante que cambia | R41, R42, R17 ↔ la persona que sale | La cartera es de la organización. Traspaso con aceptación y revocación del saliente en el mismo acto | Decidido |
| Seguimiento tras remisión frente a reserva de familia | R40 ↔ menores y víctimas de violencia intrafamiliar | Fuera del piloto. Si se aborda, solo metadatos de existencia del proceso y despacho receptor, sin contenido | Abierto |

## Decisiones por cerrar antes del piloto

1. Quién opera Atalaya y quién es responsable del tratamiento (la responsabilidad sin operador definido podría remitir a la Constitución, art. 90 [N4], por cotejar).
2. Concepto jurídico y análisis técnico sobre el acuse de recibo, el art. 8 de la Ley 2213 [H1] y la Sentencia C-420 de 2020 [N3].
3. Si el MVP excluye todos los procesos con reserva, incluido el SRPA y los asuntos de familia con menores.
4. Si se permite el alta sin radicado completo y con qué verificación.
5. Convenio con la Rama para consulta masiva y política frente a proveedores privados.
6. La fuente oficial de las cuatro cifras del reto [S2].
7. Qué publican hoy el SPOA y la JEP en consulta pública [S3].

---

Sergio Marroquín Cabrera
Profesional FEAB
