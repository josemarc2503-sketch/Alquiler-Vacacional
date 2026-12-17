\# Medición de memoria — H3.5



\## Contexto de la medición



Se midió el uso de memoria en \*\*DevTools → Memory\*\* (Heap snapshot / memoria del proceso) antes y después de cargar \*\*10.000 registros\*\* en la aplicación.



\## Capturas



\- \*\*Antes de cargar 10.000 registros:\*\* `!\[Memoria antes de cargar 10.000 registros](./memoria-antes.png)`

\- \*\*Después de cargar 10.000 registros:\*\* `!\[Memoria después de cargar 10.000 registros](./memoria-despues.png)`

\- \*\*Después de liberar referencias / GC:\*\* `!\[Memoria tras liberación y GC](./memoria-despues-gc.png)`



\## Qué ocupa memoria y cómo la libera el recolector de basura



Al cargar 10.000 registros en memoria, el consumo aumenta principalmente por el \*heap\* de V8/JavaScript: cada objeto o registro almacena sus propiedades, cadenas de texto (\*strings\*), referencias internas y metadatos de forma/estructura, además de las colecciones o estructuras (arreglos, mapas o tablas hash) que mantienen vivas esas referencias y los \*buffers\* o estructuras intermedias creadas durante el parseo o serialización. El recolector de basura (GC, mediante marcado y barrido / \*mark-and-sweep\* y compactación generacional en V8) libera esa memoria únicamente cuando los objetos dejan de ser alcanzables desde raíces activas (variables de alcance, closures, estructuras globales o respuestas pendientes); si un arreglo, caché o referencia externa sigue apuntando a los 10.000 registros, el GC no puede recolectarlos y la memoria permanece retenida.

