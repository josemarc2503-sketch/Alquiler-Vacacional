import { Stack } from './stack.js';

export class UndoRedoManager<T> {
    private readonly undoStack = new Stack<T>();
    private readonly redoStack = new Stack<T>();
    private current: T;

    constructor(initialState: T) {
        this.current = initialState;
    }

    get state(): T {
        return this.current;
    }

    get canUndo(): boolean {
        return !this.undoStack.isEmpty();
    }

    get canRedo(): boolean {
        return !this.redoStack.isEmpty();
    }

    /** Aplica un nuevo estado y guarda el anterior para poder deshacer. */
    apply(nextState: T): T {
        this.undoStack.push(this.current);
        this.redoStack.clear();
        this.current = nextState;
        return this.current;
    }

    /** Equivalente a Ctrl+Z: vuelve al último estado guardado. */
    undo(): T {
        const previous = this.undoStack.pop();
        if (previous === undefined) {
            return this.current;
        }
        this.redoStack.push(this.current);
        this.current = previous;
        return this.current;
    }

    /** Equivalente a Ctrl+Y: reaplica el último estado deshecho. */
    redo(): T {
        const next = this.redoStack.pop();
        if (next === undefined) {
            return this.current;
        }
        this.undoStack.push(this.current);
        this.current = next;
        return this.current;
    }
}