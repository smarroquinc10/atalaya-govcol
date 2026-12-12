# Evidencia: hechos y normas

Consulta del 12 de diciembre de 2026. Cada afirmación de los documentos de `docs/roles/` que use un dato o una norma remite a esta tabla. Lo que no está aquí se rotula SUPUESTO en el documento donde aparece.

## Hechos con fuente

| Ref. | Hecho | Fuente oficial |
|---|---|---|
| H1 | Ley 2213 de 2022, art. 8: la notificación personal por mensaje de datos se entiende hecha 2 días hábiles después del envío; los términos corren desde el acuse de recibo o desde que se constate el acceso | http://www.secretariasenado.gov.co/senado/basedoc/ley_2213_2022.html |
| H2 | Ley 2213 de 2022, art. 9: estados y traslados virtuales; no se insertan en el estado las providencias sobre medidas cautelares, las que mencionan menores ni las de reserva legal | http://www.secretariasenado.gov.co/senado/basedoc/ley_2213_2022.html |
| H3 | CPACA, art. 201 (modificado por la Ley 2080 de 2021, art. 50): estados electrónicos consultables en línea, más mensaje de datos al canal digital | http://secretariasenado.gov.co/senado/basedoc/ley_1437_2011_pr004.html |
| H4 | Ley 1581 de 2012, arts. 4 y 10: principios de finalidad y de circulación restringida; el art. 10 exceptúa de autorización los datos públicos | http://www.secretariasenado.gov.co/senado/basedoc/ley_1581_2012.html |
| H5 | 327.299 procesos activos contra el Estado (corte 30 de junio de 2025); 12 entidades reúnen el 77,57 % | https://conocimientojuridico.defensajuridica.gov.co/wp-content/uploads/2025/11/Informe-de-Gestion-Tercer-Trimestre-2025.pdf (p. 46) |
| H6 | Ingresos de 2024 en la Rama Judicial: 1.896.322 en la jurisdicción ordinaria, 142.637 en lo contencioso administrativo y 952.251 tutelas | https://lector.ramajudicial.gov.co/SIBD/VIDEOTECA/Publicaciones/00000000/56629/16/ |
| H7 | 14,0 % de las personas de 18 años y más tuvo al menos un problema justiciable (2022-2023); ante ese problema, 48,9 % no hizo nada | https://www.dane.gov.co/files/operaciones/ECSC/bol-ECSC-NJ-2024.pdf |

H7 sustenta un argumento de acceso a la justicia. No prueba que la causa de la inacción sea la dispersión de plataformas.

## Normas citadas con URL que responde, contenido por cotejar

El 12 de diciembre de 2026 se comprobó que cada URL responde. No se cotejó el texto del artículo citado: hasta hacerlo, la lectura que se le atribuye es SUPUESTO.

| Ref. | Norma | Para qué se cita | URL | Estado |
|---|---|---|---|---|
| N1 | Decreto 104 de 2025, Ministerio de Justicia y del Derecho | eKOGUI como sistema oficial de la defensa jurídica del Estado | https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=257816 | Título confirmado en la página; alcance sobre eKOGUI por cotejar |
| N2 | Ley 1755 de 2015, art. 27 | Acceso de procuradores judiciales a información reservada | http://www.secretariasenado.gov.co/senado/basedoc/ley_1755_2015.html | Por cotejar |
| N3 | Sentencia C-420 de 2020, Corte Constitucional | Condicionamiento del cómputo de términos al acuse o al acceso | https://www.corteconstitucional.gov.co/relatoria/2020/C-420-20.htm | Por cotejar |
| N4 | Constitución Política, art. 90 | Responsabilidad patrimonial del Estado si un operador público causa daño | http://www.secretariasenado.gov.co/senado/basedoc/constitucion_politica_1991.html | Por cotejar |
| N5 | Ley 1564 de 2012 (CGP), arts. 531 y siguientes | Insolvencia de persona natural no comerciante ante centros de conciliación y jueces civiles municipales | http://www.secretariasenado.gov.co/senado/basedoc/ley_1564_2012.html | Por cotejar |

## Normas y datos sin URL oficial confirmada

| Ref. | Afirmación | Estado |
|---|---|---|
| S1 | Radicado único de 23 dígitos definido por el Acuerdo 201 de 1997 de la Sala Administrativa del Consejo Superior de la Judicatura | El título está verificado en el repositorio oficial de actos administrativos de la Rama (ver `docs/capacidad-indexacion.md`). La estructura por campos, tomada del reto, sigue por cotejar. Sin URL en este documento |
| S2 | Cifras del reto: 6.234 despachos; más de 4.800 con SGDE; más de 700 en lo contencioso administrativo; más de 4,9 millones de procesos en SAMAI | Premisa del reto, sin URL. No se usan para priorizar |
| S3 | Visibilidad pública del SPOA (consulta por número de noticia criminal) y de la JEP (estados y providencias en su Secretaría Judicial) | SUPUESTO en ambos sentidos. El juez del council afirmó que existen consultas públicas, sin citar fuente. Se verifica antes de describir la cobertura penal o de la JEP |
| S4 | El CUI sirve como llave alterna para seguir un proceso penal | SUPUESTO |
| S5 | En ejecución de penas el radicado difiere del de conocimiento | SUPUESTO. El juez sostuvo lo contrario (se conserva el radicado y cambian los dígitos finales), también sin fuente |
| S6 | Cobertura real de SAMAI, CPNU y Publicaciones Procesales por despacho | SUPUESTO hasta contrastarla con revisión manual |
| S7 | Tamaño de cada población de roles | SUPUESTO. Ningún rol tiene conteo verificado |

## Pregunta jurídica abierta: acuse de recibo y conectores de correo

La ley hace correr los términos desde el acuse o desde el acceso constatado [H1, N3]. Hay dos lecturas en disputa, ninguna con fuente:

- La propuesta del council: un conector que abra el buzón podría contar como “acceso”. Por eso planteó recibir solo correos reenviados por regla del servidor.
- La objeción del juez: el acuse puede producirse en el servidor receptor al entregar el mensaje, haya o no lectura o reenvío posterior. Si es así, el reenvío no protege nada ni agrava nada.

Antes de construir cualquier entrada por correo hacen falta un concepto jurídico y un análisis técnico de los recibos de entrega y de lectura (DSN y MDN) en los servidores institucionales.

---

Sergio Marroquín Cabrera
Profesional FEAB
