// Cola (FIFO: el primero en entrar es el primero en salir).
// Implementada con nodos enlazados para mantener enqueue y dequeue en O(1).

type QueueNode<T> = {
  value: T;
  next: QueueNode<T> | null;
};

export class Queue<T> {
  #head: QueueNode<T> | null = null;
  #tail: QueueNode<T> | null = null;
  #size = 0;

  /** Agrega un elemento al final de la cola. O(1). */
  enqueue(value: T): void {
    const node: QueueNode<T> = { value, next: null };

    if (this.#tail === null) {
      this.#head = node;
      this.#tail = node;
    } else {
      this.#tail.next = node;
      this.#tail = node;
    }

    this.#size++;
  }

  /** Quita y devuelve el primer elemento de la cola, o undefined si está vacía. O(1). */
  dequeue(): T | undefined {
    if (this.#head === null) {
      return undefined;
    }

    const dequeuedValue = this.#head.value;
    this.#head = this.#head.next;
    this.#size--;

    if (this.#head === null) {
      this.#tail = null;
    }

    return dequeuedValue;
  }

  /** Devuelve el primer elemento sin quitarlo, o undefined si está vacía. O(1). */
  peek(): T | undefined {
    return this.#head?.value;
  }

  get size(): number {
    return this.#size;
  }

  isEmpty(): boolean {
    return this.#size === 0;
  }

  clear(): void {
    this.#head = null;
    this.#tail = null;
    this.#size = 0;
  }
}