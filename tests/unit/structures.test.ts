// Pruebas pendientes de tus estructuras de datos (épica E3).
// Cuando implementes cada una, reemplaza `it.todo` por pruebas reales.
// Criterio de H8.1: al menos 20 pruebas unitarias en verde al final del semestre.
import { describe, expect, it } from 'vitest';
import { DoublyLinkedList } from '../../src/shared/structures/linked-list.js';

describe('DoublyLinkedList (H3.1)', () => {
  it('append y prepend agregan al final y al inicio', () => {
    const list = new DoublyLinkedList<string>();
    list.append('B');
    list.prepend('A');
    list.append('C');

    expect(list.size).toBe(3);
    expect(list.toArray()).toEqual(['A', 'B', 'C']);
  });

  it('removeAt elimina por posición y reconecta los vecinos', () => {
    const list = new DoublyLinkedList<number>();
    list.append(10);
    list.append(20);
    list.append(30);
    list.append(40);

    expect(list.removeAt(-1)).toBeUndefined();
    expect(list.removeAt(10)).toBeUndefined();

    expect(list.removeAt(1)).toBe(20);
    expect(list.size).toBe(3);
    expect(list.toArray()).toEqual([10, 30, 40]);

    expect(list.removeAt(0)).toBe(10);
    expect(list.toArray()).toEqual([30, 40]);

    expect(list.removeAt(1)).toBe(40);
    expect(list.size).toBe(1);
    expect(list.toArray()).toEqual([30]);
  });

  it('toArray recorre de inicio a fin', () => {
    const list = new DoublyLinkedList<string>();
    expect(list.toArray()).toEqual([]);

    list.append('uno');
    list.append('dos');
    list.append('tres');

    expect(list.toArray()).toEqual(['uno', 'dos', 'tres']);
  });
});
