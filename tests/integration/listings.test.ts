import http from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool, type Pool } from '../../src/shared/db.ts';

const databaseUrl = process.env.DATABASE_URL;

describe.skipIf(!databaseUrl)('Integracion API Alojamientos (H5.1)', () => {
  let pool: Pool;
  let server: http.Server;
  let baseUrl: string;
  let hostId: number;
  let createdListingId: number;

  beforeAll(async () => {
    pool = createPool(databaseUrl!);
    const userRes = await pool.query<{ id: number }>(
      `INSERT INTO usuarios (nombre, correo, rol)
       VALUES ($1, $2, 'anfitrion')
       ON CONFLICT (correo) DO UPDATE SET nombre = EXCLUDED.nombre
       RETURNING id`,
      ['Anfitrion H5.1', `anfitrion.h51.${Date.now()}@estanciaclara.test`],
    );
    hostId = userRes.rows[0]!.id;

    const app = createApp({ pool });
    server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    const port = typeof address === 'object' && address ? address.port : 3000;
    baseUrl = `http://127.0.0.1:${port}/api/listings`;
  });

  afterAll(async () => {
    if (createdListingId) {
      await pool.query('DELETE FROM alojamientos WHERE id = $1', [createdListingId]);
    }
    if (hostId) {
      await pool.query('DELETE FROM usuarios WHERE id = $1', [hostId]);
    }
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await pool.end();
  });

  it('crea, lista, consulta, edita y elimina un alojamiento', async () => {
    const createRes = await fetch(baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        anfitrion_id: hostId,
        titulo: 'Cabana del Bosque',
        categoria: 'Cabanas',
        ubicacion: 'Merida, Venezuela',
        precio_noche: 95.5,
        max_huespedes: 4,
        latitud: 8.5667,
        longitud: -71.2167,
      }),
    });
    expect(createRes.status).toBe(201);
    const created = (await createRes.json()) as { id: number; titulo: string; precio_noche: number };
    createdListingId = created.id;
    expect(created.titulo).toBe('Cabana del Bosque');
    expect(created.precio_noche).toBe(95.5);

    const listRes = await fetch(baseUrl);
    expect(listRes.status).toBe(200);
    const list = (await listRes.json()) as Array<{ id: number }>;
    expect(list.some((item) => item.id === createdListingId)).toBe(true);

    const getRes = await fetch(`${baseUrl}/${createdListingId}`);
    expect(getRes.status).toBe(200);

    const patchRes = await fetch(`${baseUrl}/${createdListingId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ titulo: 'Cabana del Bosque Renovada', precio_noche: 110 }),
    });
    expect(patchRes.status).toBe(200);
    const updated = (await patchRes.json()) as { titulo: string; precio_noche: number };
    expect(updated.titulo).toBe('Cabana del Bosque Renovada');
    expect(updated.precio_noche).toBe(110);

    const deleteRes = await fetch(`${baseUrl}/${createdListingId}`, { method: 'DELETE' });
    expect(deleteRes.status).toBe(204);
    createdListingId = 0;

    const afterDeleteRes = await fetch(`${baseUrl}/${created.id}`);
    expect(afterDeleteRes.status).toBe(404);
  });
});