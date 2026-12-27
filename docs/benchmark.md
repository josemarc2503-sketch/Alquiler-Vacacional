# Benchmark de ordenamiento - Sprint 4 (H4.3)

## Entorno de medicion
- **Comando:** `npm run bench` (`src/shared/algorithms/benchmark.ts`)
- **Entorno:** Windows / Node.js
- **Tamanos evaluados:** `1.000`, `10.000` y `100.000` numeros aleatorios

## Tabla de tiempos (ms)

| Algoritmo | 1.000 elementos | 10.000 elementos | 100.000 elementos |
| :--- | ---: | ---: | ---: |
| Burbuja (O(n2)) | 10.8 ms | 482.0 ms | omitido |
| Mergesort | 1.1 ms | 2.5 ms | 32.3 ms |
| Quicksort | 0.9 ms | 2.3 ms | 11.2 ms |
| `Array.prototype.sort` | 0.2 ms | 1.9 ms | 20.7 ms |

## Grafico comparativo (10.000 elementos, escala visual)

```text
Burbuja (O(n2))      | ######################################## (482.0 ms)
Mergesort (O(n log n)) | # (2.5 ms)
Quicksort (O(n log n)) | # (2.3 ms)
Array.prototype.sort    | # (1.9 ms)
```

## Analisis con notacion Big-O

| Algoritmo | Mejor caso | Caso promedio | Peor caso | Espacio auxiliar | Estabilidad |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Burbuja | O(n) | O(n2) | O(n2) | O(1) | Estable |
| Mergesort | O(n log n) | O(n log n) | O(n log n) | O(n) | Estable |
| Quicksort | O(n log n) | O(n log n) | O(n2) | O(log n) | No estable |
| `Array.prototype.sort` | O(n) | O(n log n) | O(n log n) | O(n) | Estable |

- **Crecimiento de Burbuja:** al pasar de 1.000 a 10.000 elementos salto de 10.8 ms a 482.0 ms (~44.6x), confirmando su comportamiento cuadratico.
- **Mergesort vs. Quicksort:** ambos quedan en el orden de pocos milisegundos hasta 100.000 registros; `Quicksort` fue el mas rapido en 100.000 (11.2 ms), mientras `Mergesort` (32.3 ms) mantiene estabilidad garantizada para el ordenamiento multicriterio de H4.1.
- **Comparacion con nativo:** `Quicksort` incluso supero a `Array.prototype.sort` (20.7 ms) en la corrida de 100.000 elementos.
