# Roles de Atalaya

## Resumen ejecutivo

Quien tiene procesos ante la justicia o con el Estado revisa hoy seis o más plataformas, proceso por proceso (planteamiento del reto). Este análisis identifica 45 roles en seis segmentos y concluye que lo que está en juego para Atalaya es la confianza en la cobertura, más que la bandeja: un solo término perdido por una omisión silenciosa basta para que una firma o una entidad vuelvan a su método anterior.

El piloto tiene dos fases. La Fase 1a reúne a litigantes que ya conocen sus radicados (independientes, dependientes y firmas medianas) y a un consultorio jurídico como cohorte asistida, y opera solo en despachos y fuentes con consulta verificable. La Fase 1b suma una oficina jurídica pública cuando la Fase 1a demuestre cobertura confiable y exista acuerdo de tratamiento. Lo penal, los procesos con reserva y la integración masiva quedan fuera, y la interfaz lo dice. Accesibilidad, estado público de fuentes y operador definido son base desde el primer día.

## Mapa de roles por segmento

| Segmento | Roles | Fase |
|---|---|---|
| 1. Litigio individual y auxiliares | R1 independiente, R2 dependiente, R3 curador, R4 auxiliares, R5 perito, R6 penalista, R43 insolvencia y centros de conciliación | R1 y R2 en 1a; R6 fuera; resto en segunda ola |
| 2. Firmas, empresas y organizaciones | R7 firma grande, R8 firma mediana, R9 especializada, R10 jurídica de empresa, R11 demandantes masivos, R12 bancos, R13 aseguradoras, R14 servicios públicos, R15 EPS e IPS, R16 proveedores privados, R41 sindicatos, R42 propiedad horizontal y juntas comunales | R8 en 1a; R12, R14 a R16 sujetos a convenio; resto en segunda ola |
| 3. El Estado como litigante | R17 oficina jurídica, R18 recepción y cumplimiento, R19 litigio masivo estatal, R20 ANDJE y eKOGUI, R21 Fiscalía demandada, R44 entidades demandantes o víctimas | R17 y R18 en 1b; resto en segunda ola |
| 4. Ministerio Público, defensa pública e intermediarios | R22 procuradores, R23 defensores públicos, R24 personerías y casas de justicia, R25 consultorios, R40 comisarías y defensores de familia | R25 en 1a; R23 y R40 fuera; resto en segunda ola |
| 5. Ciudadanía | R26 causa propia, R27 demandado sin radicado, R28 víctimas, R29 SRPA, R30 privados de la libertad, R31 mayores, R32 discapacidad, R33 rural, R34 pueblos étnicos, R35 migrantes, R36 medidas de protección | R26 en 1a vía R25; R32 base; R28 a R30 y R36 fuera |
| 6. Control social, verificación y gobierno | R37 veedurías y academia, R38 fuentes y operador, R39 tecnología y seguridad, R45 notarías, registro y cámaras | R37 y R38 base; R45 fuera |

## Documentos

- `fichas.md`: una ficha por rol.
- `matriz.md`: necesidad de cada rol por capacidad.
- `conflictos.md`: conflictos entre roles, resolución y decisiones por cerrar.
- `priorizacion.md`: criterios, fases y condiciones del piloto.
- `backlog.md`: 31 historias priorizadas, listas para convertirse en *issues*.
- `evidencia.md`: hechos y normas con URL oficial, y lo que sigue sin respaldo.

Toda cifra usada en el análisis lleva fuente en `evidencia.md`. Lo que no la tiene se rotula SUPUESTO. Las cifras del reto no tienen URL confirmada y no se usan para priorizar.

## Cómo se hizo

Seis lentes analizaron el problema por separado: abogados, firmas, Estado, ciudadanía, evidencia (hechos y normas con fuente oficial) y una lente adversaria que buscó fallas en las demás. Participaron tres fabricantes de modelos de lenguaje: Anthropic en las lentes temáticas y en la síntesis, OpenAI (Codex) en la lente adversaria y Google (Gemini) como juez. El juez evaluó la síntesis a ciegas, sin saber qué fabricante la escribió, y propuso roles faltantes, señaló afirmaciones sin respaldo y sugirió mejoras. Se aplicaron las que tenían sentido: seis roles nuevos (R40 a R45), el piloto partido en dos fases, el control de cadencia de consulta como P0 y el rótulo SUPUESTO en las afirmaciones sin fuente que el juez cuestionó. No se aceptó su observación sobre la fecha de consulta, porque la fecha es correcta.

---

Sergio Marroquín Cabrera
Profesional FEAB
