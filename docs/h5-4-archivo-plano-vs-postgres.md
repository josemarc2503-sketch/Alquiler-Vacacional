# H5.4 — Archivo plano contra PostgreSQL

## Contexto y decisión
En **Alquiler-Vacacional**, la persistencia principal del dominio reside en **PostgreSQL** (`alojamientos`, `reservas`, `resenas` y `usuarios`), mientras que el archivo plano (`OperationLog` / `operaciones.log`) queda acotado a registro operativo o diagnóstico local, nunca como almacén principal de reservas.

## Comparación técnica

| Aspecto | Archivo plano (`operaciones.log` / JSON / CSV) | PostgreSQL (`app` / `app_test`) |
| :--- | :--- | :--- |
| **Transacciones (ACID)** | Difícil de garantizar; un corte o fallo a medias puede dejar registros parciales | Transacciones explícitas con `pool.connect()`, `BEGIN`, `COMMIT` y `ROLLBACK` (`src/bookings/booking.transaction.ts`) |
| **Concurrencia** | Riesgo de sobrescritura o condiciones de carrera entre instancias | Bloqueos a nivel de fila y aislamiento transaccional nativo |
| **Integridad referencial** | Validación manual; sin garantías de llaves foráneas al leer | `FOREIGN KEY`, `CHECK` (como `total_estimado > 0`), `UNIQUE` y tipado estricto |
| **Consultas y reportes** | Requiere leer, parsear y agrupar en memoria; escala mal | `JOIN`, `GROUP BY`, CTEs (`WITH`) y validación con `EXPLAIN ANALYZE` |
| **Pruebas y CI** | Pruebas unitarias rápidas y aisladas | Pruebas de integración contra `TEST_DATABASE_URL` (`tests/integration/booking-tx.test.ts`) |

## Reglas de convivencia
- **Usar PostgreSQL** para altas, cambios de estado (`estado`, `total_estimado`), transacciones multi-tabla y reportes.
- **Usar archivo plano** solo para bitácora secundaria, trazas de depuración o exportaciones puntuales de solo lectura.
- **Evitar doble fuente de verdad**: no duplicar escrituras de reservas en archivo plano y en `reservas` sin un mecanismo claro de conciliación.
- **Preservar compatibilidad**: mantener encapsulado `OperationLog` para no romper las pruebas unitarias existentes mientras se consolida el flujo relacional.