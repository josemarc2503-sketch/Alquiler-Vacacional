// Historia H4.2 · Búsqueda binaria y búsqueda por texto reactiva.
// Requisito: para binarySearch, el arreglo debe estar ORDENADO con la misma función de comparación.
// Devuelve el índice del elemento o -1 si no está. Debe ser O(log n).
import type { Compare } from './sort.ts';

export function binarySearch<T>(sorted: readonly T[], target: T, compare: Compare<T>): number {
  let lo = 0;
  let hi = sorted.length - 1;

  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    const cmp = compare(sorted[mid] as T, target);

    if (cmp === 0) return mid;
    if (cmp < 0) lo = mid + 1;
    else hi = mid - 1;
  }

  return -1;
}

export interface SearchableItem<T> {
  item: T;
  haystack: string;
}

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function buildSearchIndex<T>(
  items: readonly T[],
  getFields: (item: T) => readonly string[],
): SearchableItem<T>[] {
  return items.map((item) => ({
    item,
    haystack: normalizeSearchText(getFields(item).join(' ')),
  }));
}

export function searchByText<T>(
  index: readonly SearchableItem<T>[],
  query: string,
  limit = 100,
): T[] {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) {
    return index.slice(0, limit).map((entry) => entry.item);
  }

  const terms = normalizedQuery.split(/\s+/).filter(Boolean);
  const matches: T[] = [];

  for (let i = 0; i < index.length; i++) {
    const entry = index[i] as SearchableItem<T>;
    let allMatch = true;
    for (let t = 0; t < terms.length; t++) {
      if (!entry.haystack.includes(terms[t] as string)) {
        allMatch = false;
        break;
      }
    }
    if (allMatch) {
      matches.push(entry.item);
      if (matches.length >= limit) break;
    }
  }

  return matches;
}