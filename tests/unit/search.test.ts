import { describe, expect, it } from 'vitest';
import {
    binarySearch,
    buildSearchIndex,
    searchByText,
} from '../../src/shared/algorithms/search.js';

interface ListingRecord {
    id: number;
    title: string;
    city: string;
}

describe('search utilities (H4.2)', () => {
    it('binarySearch finds existing elements and returns -1 when missing', () => {
        const numbers = [10, 20, 30, 40, 50, 60];
        const cmp = (a: number, b: number) => a - b;

        expect(binarySearch(numbers, 10, cmp)).toBe(0);
        expect(binarySearch(numbers, 40, cmp)).toBe(3);
        expect(binarySearch(numbers, 60, cmp)).toBe(5);
        expect(binarySearch(numbers, 35, cmp)).toBe(-1);
        expect(binarySearch([], 10, cmp)).toBe(-1);
    });

    it('searchByText normalizes accents and case across multiple terms', () => {
        const listings: ListingRecord[] = [
            { id: 1, title: 'Cabaña en la montaña', city: 'Mérida' },
            { id: 2, title: 'Apartamento vista al mar', city: 'Lechería' },
            { id: 3, title: 'Estudio céntrico', city: 'Caracas' },
        ];

        const index = buildSearchIndex(listings, (l) => [l.title, l.city]);
        const results = searchByText(index, 'cabana merida');

        expect(results.map((r) => r.id)).toEqual([1]);
    });

    it('searchByText filters 10,000 records in under 100ms', () => {
        const listings: ListingRecord[] = Array.from({ length: 10_000 }, (_, i) => ({
            id: i + 1,
            title: `Alojamiento ${i + 1} ${i % 25 === 0 ? 'Terraza' : 'Estándar'}`,
            city: i % 2 === 0 ? 'Caracas' : 'Valencia',
        }));

        const index = buildSearchIndex(listings, (l) => [l.title, l.city]);

        const start = performance.now();
        const results = searchByText(index, 'terraza caracas', 200);
        const elapsedMs = performance.now() - start;

        expect(results.length).toBeGreaterThan(0);
        expect(elapsedMs).toBeLessThan(100);
    });
});