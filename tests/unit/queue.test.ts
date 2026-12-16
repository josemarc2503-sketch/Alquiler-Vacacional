import { describe, expect, it } from 'vitest';
import { Queue } from '../../src/shared/structures/queue.js';

describe('Queue (H3.3)', () => {
    it('empieza vacía y devuelve undefined al hacer dequeue o peek', () => {
        const queue = new Queue<string>();
        expect(queue.isEmpty()).toBe(true);
        expect(queue.size).toBe(0);
        expect(queue.peek()).toBeUndefined();
        expect(queue.dequeue()).toBeUndefined();
    });

    it('respeta el orden FIFO en enqueue y dequeue', () => {
        const queue = new Queue<number>();
        queue.enqueue(10);
        queue.enqueue(20);
        queue.enqueue(30);

        expect(queue.size).toBe(3);
        expect(queue.peek()).toBe(10);
        expect(queue.dequeue()).toBe(10);
        expect(queue.dequeue()).toBe(20);
        expect(queue.dequeue()).toBe(30);
        expect(queue.isEmpty()).toBe(true);
        expect(queue.size).toBe(0);
    });

    it('reinicia head y tail correctamente al vaciarse y volver a usarse', () => {
        const queue = new Queue<string>();
        queue.enqueue('primero');
        expect(queue.dequeue()).toBe('primero');
        expect(queue.isEmpty()).toBe(true);

        queue.enqueue('segundo');
        queue.enqueue('tercero');
        expect(queue.peek()).toBe('segundo');
        expect(queue.dequeue()).toBe('segundo');
        expect(queue.dequeue()).toBe('tercero');
    });

    it('limpia la cola con clear', () => {
        const queue = new Queue<number>();
        queue.enqueue(1);
        queue.enqueue(2);
        queue.clear();

        expect(queue.isEmpty()).toBe(true);
        expect(queue.size).toBe(0);
        expect(queue.peek()).toBeUndefined();
    });
});