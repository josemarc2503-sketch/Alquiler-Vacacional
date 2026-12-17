import { describe, expect, it } from 'vitest';
import { HashTable } from '../../src/shared/structures/hash-table.js';

describe('HashTable (H3.4)', () => {
    it('inserta, obtiene, verifica existencia y sobrescribe claves sin duplicar size', () => {
        const table = new HashTable<number>();
        expect(table.size).toBe(0);
        expect(table.get('listing-1')).toBeUndefined();
        expect(table.has('listing-1')).toBe(false);

        table.set('listing-1', 120);
        table.set('listing-2', 250);

        expect(table.size).toBe(2);
        expect(table.get('listing-1')).toBe(120);
        expect(table.get('listing-2')).toBe(250);
        expect(table.has('listing-1')).toBe(true);

        table.set('listing-1', 150);
        expect(table.size).toBe(2);
        expect(table.get('listing-1')).toBe(150);
    });

    it('maneja colisiones en el mismo bucket y elimina correctamente', () => {
        const table = new HashTable<string>(2);
        table.set('a', 'alfa');
        table.set('b', 'beta');
        table.set('c', 'gamma');
        table.set('d', 'delta');

        expect(table.size).toBe(4);
        expect(table.delete('b')).toBe(true);
        expect(table.delete('b')).toBe(false);
        expect(table.size).toBe(3);
        expect(table.has('b')).toBe(false);
        expect(table.get('a')).toBe('alfa');
        expect(table.get('c')).toBe('gamma');
        expect(table.get('d')).toBe('delta');
    });

    it('soporta 10.000 registros manteniendo búsqueda rápida y conteo exacto', () => {
        const table = new HashTable<number>(64);
        const total = 10_000;

        for (let i = 0; i < total; i++) {
            table.set(`item-${i}`, i * 10);
        }

        expect(table.size).toBe(total);

        const start = performance.now();
        for (let i = 0; i < total; i++) {
            expect(table.get(`item-${i}`)).toBe(i * 10);
        }
        const elapsedMs = performance.now() - start;

        expect(elapsedMs).toBeLessThan(500);
    });
});