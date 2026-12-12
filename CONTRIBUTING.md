# Cómo contribuir

## Flujo de trabajo

1. Toma un issue abierto y asígnatelo. Si no existe, créalo con la plantilla que corresponda.
2. Crea una rama desde `main`: `diseno/<tema>`, `conector/<fuente>`, `fix/<tema>` o `docs/<tema>`.
3. Abre un pull request que cite el issue (`Cierra #N`). Todo cambio pasa por revisión.
4. No se hace push directo a `main`.

## Reglas del repositorio

- **Nunca se suben datos reales de procesos, partes, cédulas ni correos.** Para pruebas se usan datos ficticios en `tests/fixtures/`.
- **Nunca se suben claves ni tokens.** Las credenciales van en variables de entorno; `.env` está ignorado.
- Cada dato que muestre la herramienta debe indicar su fuente y la fecha de consulta.
- Español con ortografía colombiana en la interfaz y la documentación.
- Lenguaje claro: el usuario es un abogado, una entidad o un ciudadano, no un ingeniero.

## Carpetas

| Carpeta | Contenido | Responsable |
|---|---|---|
| `docs/diseno/` | Investigación, principios, flujos, prototipos, guía visual | Diseño |
| `docs/fuentes/` | Ficha de cada una de las seis fuentes: acceso, datos, límites, términos de uso | Programación |
| `src/` | Código | Programación |
| `tests/` | Pruebas y datos ficticios | Programación |
