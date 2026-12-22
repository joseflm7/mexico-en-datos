# México en datos

Dashboard interactivo con estadísticas oficiales de México: población, economía, educación y salud.

**Demo:** https://joseflm7.github.io/mexico-en-datos/

## Qué incluye

- **Datos que se actualizan solos:** cada día una tarea de GitHub Actions consulta las APIs de Banxico (SIE) e INEGI (BIE), guarda las cifras nuevas y vuelve a publicar la página.
- **Buscador de datos:** encuentra cualquier cifra escribiendo, por ejemplo, “Veracruz”, “inflación noviembre 2026”, “PIB 2020” o “dólar”.
- **Indicadores clave:** población, escolaridad, inflación, desempleo, crecimiento del PIB y tipo de cambio.
- **Comparativo por estado:** población y grado promedio de escolaridad de los 32 estados, con ficha de cada estado (lugar nacional, % del país y diferencia contra el promedio).
- **Economía:** crecimiento del PIB desde 2018, inflación desde 2015 contra el rango meta de Banxico, desempleo e informalidad laboral.
- **Salud:** afiliación a servicios de salud y reparto por institución.
- Cada gráfica tiene vista de tabla, tooltips y fuente oficial. Modo claro/oscuro automático y diseño responsive.

## Tecnologías

React 19 · Vite · Chart.js (react-chartjs-2) · Node.js · APIs REST (Banxico SIE, INEGI BIE) · GitHub Actions + GitHub Pages

## Fuentes de datos

INEGI: Censo de Población y Vivienda 2020, Encuesta Intercensal 2025, Sistema de Cuentas Nacionales, INPC y ENOE. Banco de México (rango meta de inflación).

## Cómo funciona la actualización

`scripts/actualizar.mjs` descarga las series configuradas en `scripts/fuentes.config.mjs`, verifica que el título oficial de cada serie coincida con lo esperado y actualiza `src/data/series.json`. Si una fuente falla, conserva los datos anteriores de esa serie, así la página nunca se rompe. Los tokens de las APIs se guardan como *secrets* del repositorio (`INEGI_TOKEN` y `BANXICO_TOKEN`).

## Ejecutar en local

```bash
npm install
npm run dev

# opcional: descargar datos recientes
INEGI_TOKEN=... BANXICO_TOKEN=... npm run actualizar
```

---

Hecho por [José Francisco López Macías](https://github.com/joseflm7) · Ingeniería en Sistemas Computacionales, Tecnológico de Veracruz.
