# Decisión: huellas de actuaciones y presentación de vencimientos

Fecha: 12 de diciembre de 2026. Origen: propuesta del ingeniero de sistemas (huellas) y de la diseñadora (vencimientos en color). Método: consejo de nueve modelos de lenguaje de fabricantes distintos, con esfuerzo alto, sobre el diseño de `arquitectura-indexacion.md`. Ocho entregaron veredicto estructurado; las conclusiones de abajo son las coincidencias.

## 1. Huellas: identidad separada de versión

**Coincidencia unánime: el texto nunca entra en la identidad.** Si el texto o la fecha formaran parte de la clave, cada corrección de la fuente aparecería como una actuación nueva más una retirada, que es justo el falso cambio que se quiere evitar.

Regla adoptada:

- **Identidad fuerte**, solo si la fuente expone un identificador de actuación cuya estabilidad se comprobó: `SHA-256(codificación canónica de registro_fuente_id + id_actuacion_fuente)`. No incluye fecha, tipo, texto, posición ni ordinal.
- **Identidad débil**, cuando no hay identificador estable: `SHA-256(registro_fuente_id + fecha + tipo normalizado + ordinal)`, marcada `identidad_debil = true`. Se concilia por señales (fecha, tipo, texto) y nunca se da por definitiva; una reindexación que reordene registros puede moverla, y por eso se revisa en vez de alertar.
- **Identificador interno inmutable** para cada actuación, con los identificadores externos como alias. Así un cambio de identificadores internos de la plataforma no rompe el historial.
- **Versión**: `SHA-256` de una estructura canónica con claves ordenadas: tipo, fecha, texto o anotación, fechas de término publicadas y enlace canónico. Incluye la **versión del normalizador**, para que mejorar la normalización no se lea como cambio de la fuente.
- **Normalización conservadora**: NFC, espacios colapsados, saltos de línea unificados, sin caracteres de control ni de ancho cero. Se descarta NFKD para la versión, porque puede fusionar caracteres que la fuente distingue. El original se conserva siempre como evidencia.
- **Historial**: una identidad conocida con otra versión no crea fila nueva; guarda la versión anterior en `actuacion_version`. Dos actuaciones idénticas el mismo día se distinguen por el identificador de la fuente o, en identidad débil, por el ordinal.

Cambios pendientes en `arquitectura-indexacion.md`: sustituir NFKD por NFC en la huella de versión, añadir la versión del normalizador y el identificador interno con alias.

## 2. Vencimientos: línea de tiempo neutra

**Coincidencia unánime: la opción B.** Una línea de tiempo con las fechas que publica la fuente y una marca de “hoy”, sin colores de urgencia, rotulada “Transcrito de la fuente”. Es gráfica y no promete nada que Atalaya no pueda garantizar.

**Opción C como mejora del piloto, por mayoría.** Colores de cercanía solo sobre fechas que registra el propio abogado, rotuladas “Fecha registrada por usted”, y validadas con abogados reales antes de activarse.

**Descartada la opción D.** Que Atalaya calcule y coloree vencimientos exigiría contar días hábiles, suspensiones y errores de la fuente; un “verde” equivocado haría perder un término. Contradice el principio de que Atalaya no cuenta términos.


## Adenda del operador · 12 de diciembre de 2026 · cálculo asistido v1

El operador decidió incorporar el tablero **Términos** con cálculo asistido, datos
confirmados por el usuario y cálculo visible día por día. Esta decisión sustituye
las restricciones anteriores que afirmaban que Atalaya no calcula términos.
La agenda y el tablero comparten el mismo motor y los umbrales: más de cinco días
hábiles, A tiempo; de dos a cinco, Atención; uno o el mismo día, Vence pronto;
fecha pasada, Vencido; notificación sin confirmar, Sin confirmar. La forma y el
texto acompañan siempre el color. Los días calendario se registran explícitamente
(por ejemplo, tutela; el usuario verifica la norma aplicable).

Rótulo: “Cálculo según datos registrados”. Nota fija: “Cálculo de apoyo con los datos
que usted confirmó. No reemplaza la verificación en el expediente ni incluye
suspensiones que no haya registrado.”

Reglas versionadas: CO-L51-1983-v1/vacancia-20dic-10ene-v1/PCSJA26-12615-v1.
La vacancia es desactivable para cada despacho/término y las suspensiones propias
registran desde, hasta y nota. El acuerdo PCSJA26-12615 excluye el 13 al 17 de
noviembre de 2026 en el cálculo hábil y aparece citado en cada día excluido;
el usuario puede desactivarlo cuando corresponda una excepción. La referencia
oficial se encuentra en Publicaciones Procesales de la Rama Judicial, publicaciones
del 13 de noviembre de 2026 sobre el acuerdo PCSJA26-12615.
Los ejemplos permanecen rotulados como ficticios y usan el 11 de diciembre de
2026 como referencia; los términos propios usan la fecha actual en Bogotá.
