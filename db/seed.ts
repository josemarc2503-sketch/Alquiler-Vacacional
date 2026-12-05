// Datos de prueba (historia H10.3). Ejecuta: npm run seed
//
// Genera 10.000 registros de prueba distribuidos en las 6 tablas de EstanciaClara
// usando generate_series de PostgreSQL. Es idempotente y reproducible.
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('Falta DATABASE_URL. Copia .env.example a .env.');
  process.exit(1);
}

const TOTAL_USUARIOS = 1_000;
const TOTAL_ALOJAMIENTOS = 2_000;
const TOTAL_RESERVAS = 2_500;
const TOTAL_RESENAS = 1_490;
// + 10 comodidades + 3.000 relaciones alojamiento_comodidades = 10.000 registros exactos

const client = new pg.Client({ connectionString: url });
await client.connect();

try {
  await client.query('BEGIN');

  await client.query(`
    TRUNCATE TABLE
      alojamiento_comodidades,
      resenas,
      reservas,
      alojamientos,
      comodidades,
      usuarios
    RESTART IDENTITY CASCADE
  `);

  // 1. Usuarios (1.000: 1..250 anfitriones, 251..990 huespedes, 991..1000 admins)
  await client.query(
    `INSERT INTO usuarios (nombre, correo, rol, creado_en)
     SELECT
       'Usuario ' || n,
       'usuario' || n || '@estanciaclara.test',
       CASE
         WHEN n <= 250 THEN 'anfitrion'
         WHEN n <= 990 THEN 'huesped'
         ELSE 'admin'
       END,
       now() - (n || ' hours')::interval
     FROM generate_series(1, $1::int) AS n`,
    [TOTAL_USUARIOS],
  );

  // 2. Comodidades catálogo base (10)
  await client.query(`
    INSERT INTO comodidades (nombre, icono) VALUES
      ('Wi-Fi de alta velocidad', 'wifi'),
      ('Piscina privada', 'pool'),
      ('Aire acondicionado', 'snowflake'),
      ('Cocina equipada', 'utensils'),
      ('Estacionamiento gratuito', 'car'),
      ('Vista al mar', 'waves'),
      ('Jacuzzi', 'sparkles'),
      ('Zona de trabajo', 'laptop'),
      ('Parrillera / BBQ', 'flame'),
      ('Admisión de mascotas', 'paw-print')
  `);

  // 3. Alojamientos (2.000)
  await client.query(
    `INSERT INTO alojamientos (
       anfitrion_id, titulo, categoria, ubicacion,
       precio_noche, max_huespedes, latitud, longitud, creado_en
     )
     SELECT
       ((n - 1) % 250) + 1,
       (ARRAY['Villa', 'Cabaña', 'Apartamento', 'Loft', 'Posada', 'Chalet'])[1 + (n % 6)]
         || ' Estancia #' || n,
       (ARRAY['Playa', 'Cabanas', 'Ciudad', 'Lujo', 'Montana', 'Campo'])[1 + (n % 6)],
       (ARRAY[
         'Los Roques, Venezuela',
         'Mérida, Venezuela',
         'Caracas, Venezuela',
         'Isla de Margarita, Venezuela',
         'Colonia Tovar, Venezuela',
         'Morrocoy, Venezuela'
       ])[1 + (n % 6)],
       ROUND((45 + ((n * 17) % 350))::numeric, 2),
       1 + (n % 12),
       ROUND((8.0 + ((n % 400) * 0.01))::numeric, 6),
       ROUND((-71.0 + ((n % 800) * 0.01))::numeric, 6),
       now() - (n || ' minutes')::interval
     FROM generate_series(1, $1::int) AS n`,
    [TOTAL_ALOJAMIENTOS],
  );

  // 4. Relación N:M alojamiento_comodidades (3.000 asignaciones únicas)
  await client.query(`
    INSERT INTO alojamiento_comodidades (alojamiento_id, comodidad_id)
    SELECT
      ((n - 1) % 2000) + 1 AS alojamiento_id,
      ((n - 1) / 2000) * 3 + ((n % 3) + 1) AS comodidad_id
    FROM generate_series(1, 3000) AS n
  `);

  // 5. Reservas (2.500)
  await client.query(
    `INSERT INTO reservas (
       alojamiento_id, huesped_id, fecha_inicio, fecha_fin,
       total_estimado, estado, creado_en
     )
     SELECT
       ((n - 1) % 2000) + 1,
       251 + ((n - 1) % 740),
       CURRENT_DATE + ((n % 180) - 90),
       CURRENT_DATE + ((n % 180) - 90) + (2 + (n % 6)),
       ROUND(((2 + (n % 6)) * (50 + (n % 200)))::numeric, 2),
       (ARRAY['confirmada', 'pendiente', 'cancelada'])[1 + (n % 3)],
       now() - (n || ' minutes')::interval
     FROM generate_series(1, $1::int) AS n`,
    [TOTAL_RESERVAS],
  );

  // 6. Reseñas (1.490, respetando UNIQUE (alojamiento_id, usuario_id))
  await client.query(
    `INSERT INTO resenas (
       alojamiento_id, usuario_id, calificacion, comentario, creado_en
     )
     SELECT
       ((n - 1) % 1490) + 1,
       251 + ((n - 1) % 740),
       3 + (n % 3),
       'Excelente experiencia en el alojamiento #' || (((n - 1) % 1490) + 1) || ', muy limpio y cómodo.',
       now() - (n || ' minutes')::interval
     FROM generate_series(1, $1::int) AS n`,
    [TOTAL_RESENAS],
  );

  const { rows } = await client.query<{ total: string }>(`
    SELECT (
      (SELECT COUNT(*) FROM usuarios) +
      (SELECT COUNT(*) FROM comodidades) +
      (SELECT COUNT(*) FROM alojamientos) +
      (SELECT COUNT(*) FROM alojamiento_comodidades) +
      (SELECT COUNT(*) FROM reservas) +
      (SELECT COUNT(*) FROM resenas)
    )::text AS total
  `);

  await client.query('COMMIT');
  console.log(`Listo: ${Number(rows[0].total).toLocaleString('es-VE')} registros de prueba insertados en EstanciaClara.`);
} catch (error) {
  await client.query('ROLLBACK');
  console.error('No se pudieron cargar los datos:', (error as Error).message);
  process.exitCode = 1;
} finally {
  await client.end();
}
