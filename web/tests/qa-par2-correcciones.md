# Correcciones de qa_par2 — 13 de diciembre de 2026

Se agruparon las 655 líneas FALLA del informe indicado por el operador. No se
eliminó contenido ni se hicieron commits, push o despliegues. No se accedió a
los archivos de entorno ni a los directorios excluidos por el operador.

## Diagnóstico y cambios

| Ocurrencias | Hallazgo | Tratamiento |
| ---: | --- | --- |
| 490 | El clic inicial de presentación puede ocurrir antes de la hidratación. | El botón de todas las escenas se habilita cuando React puede atenderlo. Se mantienen las 17 escenas y la exigencia del QA. |
| 78 | El guion cuenta filtros de cartera, audiencias y solicitudes como consultas globales duplicadas. | Se identifica la finalidad del control. Dos consultas globales o una consulta global junto a la principal siguen fallando. |
| 49 | El destino se compara inmediatamente después de una espera fija de 700 ms. | Se espera el destino exacto, con límite de 45 s; un destino distinto sigue fallando. |
| 22 | La existencia de fases se comprueba antes de que termine su renderizado. | Se exige primero que aparezca la línea visible, con límite de 30 s; no se omite la validación de nodos ni colores. |
| 4 | La lista de enlaces se lee antes de llegar al perfil o cargar las tarjetas. | El cambio de perfil espera su URL y el recorrido espera el primer enlace visible. Una lista vacía sigue fallando. |
| 2 | Se presupone una única actuación por fecha del estado. | Se exige al menos una aparición y se verifica cada una, incluidos sus enlaces oficiales o avisos de indisponibilidad. |
| 1 | El botón móvil de búsqueda puede recibir el clic antes de responder. | Se habilita tras la hidratación; el guion espera su visibilidad antes de pulsarlo. |
| 6 | Menos de la mitad de los procesos muestran plazo. | **Pendiente**. Se conserva la comprobación, sin inventar vencimientos ni rebajar el umbral. |
| 3 | Respuestas HTTP 502. | **Pendiente**. No se silencian errores de consola ni se sustituyen respuestas reales. |

El catálogo local contiene diez procesos; ninguno tiene `finTermino` explícito
en las actuaciones almacenadas y ocho tienen historial parcial. Esto no basta
para atribuir la falta de plazos a un defecto del cálculo. Los tres HTTP 502
requieren evidencia del servidor para establecer su causa.

## Registro de comprobaciones

1. Lectura de las reglas del proyecto, `ub-mode` y la documentación local de
   navegación de Next antes de cambiar componentes.
2. Agrupación de las fallas por causa para conservar el alcance de las pruebas.
3. El intento de navegador Python local falló por `WinError 5`; se consultó el
   conector Playwright instalado. Allí se comprobó que la presentación cargada
   muestra 17 escenas y que el campo de audiencias tiene otra finalidad.
4. La herramienta de ejecución arbitraria del conector exigió aprobación,
   no disponible en esta sesión; no se ejecutó ese fragmento.
5. Regresiones de hidratación vistas fallar antes de modificar los controles.
   Las regresiones de navegación y fechas duplicadas también se ejecutaron
   contra `HEAD:scripts/qa_rama.py`: fallaron por destino antiguo y por dos
   actuaciones de la misma fecha, respectivamente.
6. Con los cambios: **72 pruebas JavaScript y 13 Python aprobadas**.
   Las pruebas incluyen destinos erróneos, estados ausentes, duplicación real
   de consultas, plazos sin confirmar, documentos y conservación de datos.
7. TypeScript (`tsc --noEmit --incremental false`), ESLint de ambos componentes
   y `git diff --check` aprobados. No se inició Next para evitar la carga
   automática de archivos de entorno.

No se ejecutó nuevamente la aceptación completa contra una versión desplegada
con estos cambios. Las cifras anteriores clasifican el informe original;
**no son un nuevo resultado de 646 fallas resueltas**. La cobertura de plazos y
los HTTP 502 permanecen abiertos.
