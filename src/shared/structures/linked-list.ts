// Historia H3.1 · Lista doblemente enlazada. Escríbela a mano (sin IA que la genere).
// Cada nodo conoce a su anterior y a su siguiente. Úsala para el historial o la
// secuencia de tu producto (ej.: cola de reproducción, historial de un paciente).
//
// Pista: guarda referencias a `head` (primero) y `tail` (último) y un contador.
// Completa los métodos y activa las pruebas en tests/unit/structures.test.ts.
class DoublyNode<T> {
  value: T;
  next: DoublyNode<T> | null = null;
  prev: DoublyNode<T> | null = null;

  constructor(value: T) {
    this.value = value;
  }
}

export class DoublyLinkedList<T> {
  private head: DoublyNode<T> | null = null;
  private tail: DoublyNode<T> | null = null;
  private count = 0;

  get size(): number {
    return this.count;
  }
  prepend(value: T): void {
    const node = new DoublyNode(value);

    if (this.head === null) {
      this.head = node;
      this.tail = node;
    } else {
      node.next = this.head;
      this.head.prev = node;
      this.head = node;
    }

    this.count += 1;
  }
  toArray(): T[] {
    const result: T[] = [];
    let current = this.head;

    while (current !== null) {
      result.push(current.value);
      current = current.next;
    }

    return result;
  }
  append(value: T): void {
    const node = new DoublyNode(value);

    if (this.tail === null) {
      this.head = node;
      this.tail = node;
    } else {
      node.prev = this.tail;
      this.tail.next = node;
      this.tail = node;
    }

    this.count += 1;
  }
  removeAt(index: number): T | undefined {
    if (index < 0 || index >= this.count) {
      return undefined;
    }

    let current = this.head;
    for (let i = 0; i < index; i += 1) {
      current = current!.next;
    }

    const target = current!;
    const removedValue = target.value;

    if (target.prev !== null) {
      target.prev.next = target.next;
    } else {
      this.head = target.next;
    }

    if (target.next !== null) {
      target.next.prev = target.prev;
    } else {
      this.tail = target.prev;
    }

    this.count -= 1;
    return removedValue;
  }
} 