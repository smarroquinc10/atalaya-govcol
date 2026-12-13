# Corrección de qa_video3 — 13 de diciembre de 2026

- El informe tiene cuatro fallas: V-050 y V-074, en escritorio y celular. Todas provienen de `inner_text()` aplicado a SVG.
- Se agregó en `test_qa_video_browser.py` una regresión que llama al verificador real. La prueba aislada falló primero con `Node is not an HTMLElement` y pasó después del cambio.
- Se corrigió `scripts/qa_rama.py`, donde reside la causa: solo leer texto cuando el catálogo exige texto. Se conserva la comprobación de presencia y cantidad. Los trazos horizontales se comprueban por geometría y trazo pintado, pues su caja puede tener alto cero.
- Las regresiones de navegador usan los componentes reales en 390 y 1440 píxeles, exigen los seis pulsos y rechazan gráficos ocultos, pulsos faltantes y texto HTML oculto.
- No se modificaron los componentes, los videos, la línea de fases, el semáforo, Buscar proceso ni Volver.

## Verificación

- ESLint: pasó con `--ignore-pattern output/` (el recorrido sin esa exclusión encuentra un directorio de resultados sin permiso de lectura).
- `tsc --noEmit --incremental false`: pasó.
- `node --test --test-isolation=none tests/*.test.mjs`: 234 pruebas aprobadas.
- Pruebas aisladas del verificador y de validación de evidencia: 3 aprobadas.
- Pytest del proyecto, con `.venv/Scripts/python.exe`, `PYTHONPATH=src`, carga automática de complementos desactivada y `pytest_asyncio.plugin`: 111 aprobadas y 61 errores de permisos del entorno. El Python global carece de `mcp` y carga un complemento Tavern incompatible.
- Playwright local: bloqueado por `PermissionError [WinError 5]` al crear la tubería de comunicación. Las regresiones de navegador quedan pendientes de ejecución; no se afirma que el informe completo haya pasado.
- Sin commit, push ni despliegue.
