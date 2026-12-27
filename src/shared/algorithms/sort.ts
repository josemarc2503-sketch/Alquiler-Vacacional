// Algoritmos de ordenamiento (Unidad 2 · Épica E4).
// Todos reciben una función de comparación, igual que Array.prototype.sort:
//   compare(a, b) < 0  → a va antes que b
//   compare(a, b) > 0  → b va antes que a
//   compare(a, b) = 0  → da igual
// Y todos devuelven un arreglo NUEVO: no modifican el original.

export type Compare<T> = (a: T, b: T) => number;

/**
 * EJEMPLO RESUELTO · Burbuja. O(n²). Sirve como línea base en el benchmark (H4.3).
 * Recorre el arreglo intercambiando vecinos desordenados; si en una pasada no hubo
 * intercambios, ya está ordenado y se detiene antes.
 */
export function bubbleSort<T>(items: readonly T[], compare: Compare<T>): T[] {
  const result = [...items];
  for (let end = result.length - 1; end > 0; end--) {
    let swapped = false;
    for (let i = 0; i < end; i++) {
      if (compare(result[i] as T, result[i + 1] as T) > 0) {
        [result[i], result[i + 1]] = [result[i + 1] as T, result[i] as T];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return result;
}

function merge<T>(left: readonly T[], right: readonly T[], compare: Compare<T>): T[] {
  const merged: T[] = [];
  let i = 0;
  let j = 0;

  while (i < left.length && j < right.length) {
    // <= preserva la estabilidad cuando compare(left[i], right[j]) === 0.
    if (compare(left[i] as T, right[j] as T) <= 0) {
      merged.push(left[i] as T);
      i++;
    } else {
      merged.push(right[j] as T);
      j++;
    }
  }

  while (i < left.length) {
    merged.push(left[i] as T);
    i++;
  }
  while (j < right.length) {
    merged.push(right[j] as T);
    j++;
  }

  return merged;
}

/** Historia H4.1 · Mergesort. O(n log n) y estable. Escrito a mano. */
export function mergeSort<T>(items: readonly T[], compare: Compare<T>): T[] {
  if (items.length <= 1) {
    return [...items];
  }
  const mid = Math.floor(items.length / 2);
  const left = mergeSort(items.slice(0, mid), compare);
  const right = mergeSort(items.slice(mid), compare);
  return merge(left, right, compare);
}

function partition<T>(arr: T[], low: number, high: number, compare: Compare<T>): number {
  const mid = low + Math.floor((high - low) / 2);
  const pivot = arr[mid] as T;
  let i = low;
  let j = high;

  while (i <= j) {
    while (compare(arr[i] as T, pivot) < 0) {
      i++;
    }
    while (compare(arr[j] as T, pivot) > 0) {
      j--;
    }
    if (i <= j) {
      [arr[i], arr[j]] = [arr[j] as T, arr[i] as T];
      i++;
      j--;
    }
  }

  return i;
}

function quickSortInPlace<T>(arr: T[], low: number, high: number, compare: Compare<T>): void {
  if (low >= high) return;
  const pivotIndex = partition(arr, low, high, compare);
  if (low < pivotIndex - 1) {
    quickSortInPlace(arr, low, pivotIndex - 1, compare);
  }
  if (pivotIndex < high) {
    quickSortInPlace(arr, pivotIndex, high, compare);
  }
}

/** Historia H4.1 · Quicksort. O(n log n) en promedio. Escrito a mano. */
export function quickSort<T>(items: readonly T[], compare: Compare<T>): T[] {
  const result = [...items];
  if (result.length > 1) {
    quickSortInPlace(result, 0, result.length - 1, compare);
  }
  return result;
}