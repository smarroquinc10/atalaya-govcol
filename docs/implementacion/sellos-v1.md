# Registro y sellado diario

El registro local usa SHA-256, JSON con claves ordenadas, NFC y versión del
normalizador. Cada captura referencia la anterior del proceso. La consulta
pública por huella devuelve la fecha UTC, fuente, URL y material canónico.
En producción requiere `ATALAYA_SELLOS_DB` en almacenamiento persistente.
Una consulta sin registro disponible no debe anunciar un sello verificable.

Se investigó el servicio público [FreeTSA](https://www.freetsa.org/index_en.php),
que documenta solicitudes RFC 3161 sin costo y verificación mediante OpenSSL.
El script `scripts/sellar_raiz_diaria.py` genera el resumen de las huellas de un
día UTC terminado y transmite solamente ese resumen. Conserva solicitud,
respuesta y certificados, y verifica la respuesta antes de anunciar éxito.
Repetirlo reutiliza los archivos; una raíz distinta obliga a revisión.

Ejecutar una vez al día desde un trabajador persistente:

```text
uv run python scripts/sellar_raiz_diaria.py --db RUTA_DEL_REGISTRO
```

No se instaló un programador. El ensayo con una raíz exclusivamente ficticia
del 11 de diciembre recibió HTTP 500 del servicio y no produjo una firma verificable.
Los artefactos del ensayo están en `output/sellos-prueba/`. La confianza en la autoridad, la conservación de su cadena, la
revocación y el valor probatorio en Colombia permanecen **por verificar**.
Una firma del resumen no certifica que el contenido original sea verdadero.
