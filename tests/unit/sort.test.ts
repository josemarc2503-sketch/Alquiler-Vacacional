// Pruebas de ordenamiento y búsqueda.
// Las marcadas con `it.todo` son tuyas: cuando implementes el algoritmo, cambia
// `it.todo('…')` por `it('…', () => { … })` y escribe la prueba.
import { describe, expect, it } from 'vitest';
import { bubbleSort, mergeSort, quickSort, type Compare } from '../../src/shared/algorithms/sort.js';

interface ListingSortItem {
  id: string;
  pricePerNight: number;
  rating: number;
  createdAt: number;
}

const byThreeCriteria: Compare<ListingSortItem> = (a, b) => {
  if (a.pricePerNight !== b.pricePerNight) return a.pricePerNight - b.pricePerNight;
  if (a.rating !== b.rating) return b.rating - a.rating;
  return b.createdAt - a.createdAt;
};

describe('sort algorithms (H4.1)', () => {
  const algorithms = [
    { name: 'bubbleSort', fn: bubbleSort },
    { name: 'mergeSort', fn: mergeSort },
    { name: 'quickSort', fn: quickSort },
  ] as const;

  for (const { name, fn } of algorithms) {
    it(`${name} handles empty and single-element arrays without mutating`, () => {
      expect(fn([], (a: number, b: number) => a - b)).toEqual([]);
      const single = [42];
      const copy = [...single];
      expect(fn(single, (a, b) => a - b)).toEqual([42]);
      expect(single).toEqual(copy);
    });

    it(`${name} sorts listings by 3 criteria without mutating original`, () => {
      const listings: ListingSortItem[] = [
        { id: 'l-1', pricePerNight: 120, rating: 4.5, createdAt: 100 },
        { id: 'l-2', pricePerNight: 80, rating: 4.8, createdAt: 200 },
        { id: 'l-3', pricePerNight: 80, rating: 4.8, createdAt: 300 },
        { id: 'l-4', pricePerNight: 80, rating: 4.2, createdAt: 400 },
        { id: 'l-5', pricePerNight: 120, rating: 4.9, createdAt: 50 },
      ];
      const snapshot = structuredClone(listings);

      const sorted = fn(listings, byThreeCriteria);

      expect(listings).toEqual(snapshot);
      expect(sorted.map((item) => item.id)).toEqual(['l-3', 'l-2', 'l-4', 'l-5', 'l-1']);
    });
  }

  it('mergeSort preserves relative order on ties (stability)', () => {
    const tagged = [
      { key: 1, tag: 'first' },
      { key: 1, tag: 'second' },
      { key: 1, tag: 'third' },
    ];
    const sorted = mergeSort(tagged, (a, b) => a.key - b.key);
    expect(sorted.map((item) => item.tag)).toEqual(['first', 'second', 'third']);
  });
});