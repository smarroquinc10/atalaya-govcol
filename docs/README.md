# Documentación de Atalaya GovCol

Índice de toda la documentación del repositorio, agrupado por tema. Volver a la [portada](../README.md) o a la [especificación del producto](../SPEC.md).

## Por dónde empezar

| Si usted es | Empiece por |
|---|---|
| Jurado o evaluador | [vision.md](vision.md), [producto.md](producto.md) y [presentacion.md](presentacion.md) |
| Ingeniería | [arquitectura.md](arquitectura.md), [fuentes/matriz.md](fuentes/matriz.md) y [COMO-TRABAJAR-INGENIERIA.md](COMO-TRABAJAR-INGENIERIA.md) |
| Diseño | [diseno/README.md](diseno/README.md), [diseno/lenguaje.md](diseno/lenguaje.md) y [diseno/sistema/DESIGN.md](diseno/sistema/DESIGN.md) |
| Jurídica | [legal/politica-tratamiento.md](legal/politica-tratamiento.md) y [legal/evaluacion-impacto-datos.md](legal/evaluacion-impacto-datos.md) |

## Convenciones de marcado

- En [arquitectura.md](arquitectura.md): **[H]** hecho verificado, **[S]** supuesto pendiente de verificar, **[D]** decisión del equipo.
- En [fuentes/matriz.md](fuentes/matriz.md): **V** verificado, **R** reportado sin respaldo en la ficha, **P** pendiente.
- Ningún documento contiene datos reales de procesos, partes o correos: los ejemplos son ficticios.

## Producto

| Archivo | Contenido |
|---|---|
| [vision.md](vision.md) | Visión: las cinco cualidades que guían las decisiones, lo que la visión prohíbe y lo que necesitan las firmas para priorizar Atalaya |
| [producto.md](producto.md) | Propuesta de producto, arquitectura mínima viable, riesgos transversales y plan de trabajo por hitos |
| [issues-iniciales.md](issues-iniciales.md) | Tareas iniciales, también publicadas como issues |
| [piloto-fase-1a.md](piloto-fase-1a.md) | Documento del piloto de la Fase 1a |
| [gobernanza-sostenibilidad.md](gobernanza-sostenibilidad.md) | Gobernanza y sostenibilidad del proyecto |
| [transparencia.md](transparencia.md) | Transparencia del proyecto |
| [../SPEC.md](../SPEC.md) | Especificación verificable: alcance, actores, fuentes, modelo de novedades, requisitos no funcionales, interfaces y criterios de aceptación |

## Arquitectura

| Archivo | Contenido |
|---|---|
| [arquitectura.md](arquitectura.md) | Arquitectura e infraestructura, alimentación de la base, diseño de confianza, riesgos, referentes y dominio |
| [arquitectura-indexacion.md](arquitectura-indexacion.md) | Arquitectura de indexación |
| [capacidad-indexacion.md](capacidad-indexacion.md) | Capacidad de indexación; la acompaña el script `scripts/capacidad_indexacion.py` |
| [backlog-indexacion.md](backlog-indexacion.md) | Backlog de indexación |
| [COMO-TRABAJAR-INGENIERIA.md](COMO-TRABAJAR-INGENIERIA.md) | Cómo trabaja el equipo de ingeniería |

## Fuentes

| Archivo | Contenido |
|---|---|
| [fuentes/README.md](fuentes/README.md) | Las seis fuentes y la escala del reto |
| [fuentes/matriz.md](fuentes/matriz.md) | Matriz de fuentes, orden recomendado de conectores, solicitudes formales y revisión adversarial |
| [fuentes/correo.md](fuentes/correo.md) | Ficha técnica del correo (buzón institucional) |
| [fuentes/sgde.md](fuentes/sgde.md) | Ficha técnica del SGDE (expediente electrónico) |
| [fuentes/samai.md](fuentes/samai.md) | Ficha técnica de SAMAI (Consejo de Estado y contencioso administrativo) |
| [fuentes/cpnu.md](fuentes/cpnu.md) | Ficha técnica de la CPNU (Consulta de Procesos Nacional Unificada) |
| [fuentes/publicaciones-procesales.md](fuentes/publicaciones-procesales.md) | Ficha técnica de Publicaciones Procesales |
| [fuentes/siugj.md](fuentes/siugj.md) | Ficha técnica del SIUGJ (incluye la especialidad laboral) |
| [fuentes/croma.md](fuentes/croma.md) | Ficha técnica de Croma, intermediario comercial de datos judiciales |

## Diseño

| Archivo | Contenido |
|---|---|
| [diseno/README.md](diseno/README.md) | Principios de diseño y brief de experiencia, transparencia y amigabilidad |
| [diseno/COMO-TRABAJAR.md](diseno/COMO-TRABAJAR.md) | Cómo trabaja el equipo de diseño |
| [diseno/lenguaje.md](diseno/lenguaje.md) | Guía de lenguaje |
| [diseno/investigacion/hallazgos-iniciales.md](diseno/investigacion/hallazgos-iniciales.md) | Hallazgos de las primeras entrevistas |
| [diseno/marca/README.md](diseno/marca/README.md) | Marca: uso y variantes del logotipo |
| [diseno/marca/](diseno/marca/) | Variantes de la marca en SVG (horizontal, vertical, compacta, icono, negativo y monocromo, en versiones GovCol y Vigilancia), favicon y propuesta de logotipo en PNG |
| [diseno/marca/generar_marca.py](diseno/marca/generar_marca.py) | Script que genera la marca |
| [diseno/marca/propuestas/](diseno/marca/propuestas/) | Propuestas exploradas de símbolo y logotipo |
| [diseno/sistema/DESIGN.md](diseno/sistema/DESIGN.md) | Sistema de diseño |
| [diseno/sistema/plan-impacto.md](diseno/sistema/plan-impacto.md) | Plan de impacto del sistema de diseño |
| [diseno/sistema/tokens.css](diseno/sistema/tokens.css) | Tokens de diseño en CSS |
| [diseno/sistema/chequeo-plantilla.mjs](diseno/sistema/chequeo-plantilla.mjs) | Script de chequeo de la plantilla del sistema de diseño |
| [diseno/sistema/especimen.png](diseno/sistema/especimen.png) | Espécimen del sistema de diseño; también en versión [celular](diseno/sistema/especimen-celular.png) y [oscura](diseno/sistema/especimen-oscuro.png) |

## Roles

| Archivo | Contenido |
|---|---|
| [roles/README.md](roles/README.md) | Resumen ejecutivo, mapa de roles por segmento y cómo se hizo el análisis |
| [roles/fichas.md](roles/fichas.md) | Una ficha por rol |
| [roles/matriz.md](roles/matriz.md) | Necesidad de cada rol por capacidad |
| [roles/conflictos.md](roles/conflictos.md) | Conflictos entre roles, resolución y decisiones por cerrar |
| [roles/priorizacion.md](roles/priorizacion.md) | Criterios, fases y condiciones del piloto |
| [roles/backlog.md](roles/backlog.md) | Historias priorizadas, listas para convertirse en issues |
| [roles/evidencia.md](roles/evidencia.md) | Hechos y normas con URL oficial, y lo que sigue sin respaldo |
| [roles/issues.json](roles/issues.json) | Datos de issues en formato JSON |

## Legal

| Archivo | Contenido |
|---|---|
| [legal/politica-tratamiento.md](legal/politica-tratamiento.md) | Política de tratamiento de datos personales |
| [legal/tratamiento-datos.md](legal/tratamiento-datos.md) | Análisis del tratamiento de datos |
| [legal/evaluacion-impacto-datos.md](legal/evaluacion-impacto-datos.md) | Evaluación de impacto sobre los datos personales |
| [legal/autorizacion-correo.md](legal/autorizacion-correo.md) | Autorización para el reenvío de correos |
| [legal/terminos-uso.md](legal/terminos-uso.md) | Términos de uso |

## Presentación

| Archivo | Contenido |
|---|---|
| [presentacion.md](presentacion.md) | Presentación del proyecto, con el plan B ante fallas en vivo |
| [defensa-jurado.md](defensa-jurado.md) | Preparación de la defensa ante el jurado |

## Fuera de `docs/`

| Archivo | Contenido |
|---|---|
| [../README.md](../README.md) | Portada del repositorio |
| [../CONTRIBUTING.md](../CONTRIBUTING.md) | Cómo trabajar en el repositorio |
| [../web/README.md](../web/README.md) | Guía del prototipo web |
