import { describe, expect, it } from 'vitest';
import pg from 'pg';

describe('Integraci¢n PostgreSQL', () => {
  it('conecta y consulta la base de datos', async () => {
    const url = process.env.DATABASE_URL;
    if (!url) return;
    const client = new pg.Client({ connectionString: url });
    await client.connect();
    const res = await client.query('SELECT 1 AS ok');
    await client.end();
    expect(res.rows[0]?.ok).toBe(1);
  });
});
