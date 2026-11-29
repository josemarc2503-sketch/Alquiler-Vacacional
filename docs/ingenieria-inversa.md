## 2. Problemas detectados en Airbnb y mejoras aplicadas en `clon/`

1. **Sobrecarga de scripts de terceros y bajo rendimiento inicial:** Airbnb carga múltiples paquetes de JavaScript de rastreo y analítica que elevan el tiempo de bloqueo (*Total Blocking Time*). **Solución:** Implementación en HTML, CSS y JavaScript puro sin dependencias externas pesadas.
2. **Desplazamiento acumulativo del diseño (*CLS*) al cargar imágenes:** Las tarjetas con fotos dinámicas pueden generar saltos verticales si no reservan su proporción. **Solución:** Uso de `aspect-ratio: 4 / 3` en `.card-media` y carga diferida (`loading="lazy"`) en las imágenes.
3. **Saturación de opciones y contraste/accesibilidad en controles:** Algunos controles secundarios y botones de acción carecen de etiquetas descriptivas claras o presentan exceso de elementos. **Solución:** Paleta propia de alto contraste (`#0f766e` sobre `#ffffff`) y atributos `aria-label` descriptivos en botones de favoritos y pines del mapa.

## 3. Comparativa de Lighthouse (Antes vs. Después)

| Métrica | Airbnb (Antes) | `clon/` (Después) |
| :--- | :---: | :---: |
| **Performance (Rendimiento)** | `XX` | `YY` |
| **Accessibility (Accesibilidad)** | `XX` | `YY` |
| **Best Practices (Prácticas recomendadas)** | `XX` | `YY` |
| **SEO** | `XX` | `YY` |


