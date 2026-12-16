import { describe, expect, it } from 'vitest';
import { UndoRedoManager } from '../../src/shared/structures/undo-redo.js';

describe('UndoRedoManager (H3.2)', () => {
    it('permite deshacer (Ctrl+Z) y rehacer (Ctrl+Y) en orden LIFO', () => {
        const history = new UndoRedoManager('Estado 0');

        history.apply('Estado 1');
        history.apply('Estado 2');
        expect(history.state).toBe('Estado 2');

        expect(history.undo()).toBe('Estado 1');
        expect(history.undo()).toBe('Estado 0');
        expect(history.canUndo).toBe(false);

        expect(history.redo()).toBe('Estado 1');
        expect(history.redo()).toBe('Estado 2');
        expect(history.canRedo).toBe(false);
    });

    it('limpia redoStack al aplicar un nuevo estado después de deshacer', () => {
        const history = new UndoRedoManager(1);
        history.apply(2);
        history.apply(3);

        history.undo(); // vuelve a 2, queda 3 en redo
        expect(history.canRedo).toBe(true);

        history.apply(99); // nueva rama
        expect(history.canRedo).toBe(false);
        expect(history.undo()).toBe(2);
    });
});