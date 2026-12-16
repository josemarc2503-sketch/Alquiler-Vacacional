// Historia H3.4 · Tabla hash con manejo de colisiones. Escríbela a mano.
// NO uses Map ni objetos como diccionario por dentro: el punto es construir la tuya.
//
// Pasos sugeridos:
//   1. Un arreglo de "cubetas" (buckets) de tamaño fijo, por ejemplo 64.
//   2. Una función hash que convierta la clave (texto) en un índice de ese arreglo.
//   3. Colisiones por encadenamiento: cada cubeta guarda una lista de pares [clave, valor].
//   4. Cuando el factor de carga (elementos / cubetas) pase de 0.75, duplica el arreglo
//      y reubica todo (rehash).
//
// Criterio de aceptación: búsqueda en tiempo constante promedio con 10.000 registros.

type HashEntry<V> = [string, V];
type Bucket<V> = HashEntry<V>[];

export class HashTable<V> {
  #buckets: Bucket<V>[];
  #size = 0;
  readonly #maxLoadFactor = 0.75;

  constructor(initialCapacity = 64) {
    const capacity = initialCapacity > 0 ? initialCapacity : 64;
    this.#buckets = Array.from({ length: capacity }, () => []);
  }

  #hash(key: string, bucketCount = this.#buckets.length): number {
    let hash = 2166136261;
    for (let i = 0; i < key.length; i++) {
      hash ^= key.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0) % bucketCount;
  }

  #rehashIfNeeded(): void {
    const nextLoadFactor = (this.#size + 1) / this.#buckets.length;
    if (nextLoadFactor <= this.#maxLoadFactor) {
      return;
    }

    const oldBuckets = this.#buckets;
    const newCapacity = oldBuckets.length * 2;
    this.#buckets = Array.from({ length: newCapacity }, () => []);
    this.#size = 0;

    for (const bucket of oldBuckets) {
      for (const [key, value] of bucket) {
        this.set(key, value);
      }
    }
  }

  set(key: string, value: V): void {
    const currentIndex = this.#hash(key);
    const currentBucket = this.#buckets[currentIndex];

    for (const entry of currentBucket) {
      if (entry[0] === key) {
        entry[1] = value;
        return;
      }
    }

    this.#rehashIfNeeded();

    const targetIndex = this.#hash(key);
    this.#buckets[targetIndex].push([key, value]);
    this.#size++;
  }

  get(key: string): V | undefined {
    const index = this.#hash(key);
    const bucket = this.#buckets[index];

    for (const [entryKey, entryValue] of bucket) {
      if (entryKey === key) {
        return entryValue;
      }
    }

    return undefined;
  }

  has(key: string): boolean {
    return this.get(key) !== undefined;
  }

  delete(key: string): boolean {
    const index = this.#hash(key);
    const bucket = this.#buckets[index];

    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i][0] === key) {
        bucket.splice(i, 1);
        this.#size--;
        return true;
      }
    }

    return false;
  }

  get size(): number {
    return this.#size;
  }
}
