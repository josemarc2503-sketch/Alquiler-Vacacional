import type { Pool } from '../shared/db.ts';
import type { CreateListingInput, Listing, UpdateListingInput } from './listing.model.ts';

type ListingRow = {
  id: number;
  anfitrion_id: number;
  titulo: string;
  categoria: Listing['categoria'];
  ubicacion: string;
  precio_noche: string | number;
  max_huespedes: number;
  latitud: string | number;
  longitud: string | number;
  creado_en: Date | string;
};

function mapRow(row: ListingRow): Listing {
  return {
    id: row.id,
    anfitrion_id: row.anfitrion_id,
    titulo: row.titulo,
    categoria: row.categoria,
    ubicacion: row.ubicacion,
    precio_noche: Number(row.precio_noche),
    max_huespedes: row.max_huespedes,
    latitud: Number(row.latitud),
    longitud: Number(row.longitud),
    creado_en: row.creado_en instanceof Date ? row.creado_en.toISOString() : String(row.creado_en),
  };
}

export function createListingRepository(pool: Pool) {
  return {
    async findAll(): Promise<Listing[]> {
      const result = await pool.query<ListingRow>(
        `SELECT id, anfitrion_id, titulo, categoria, ubicacion, precio_noche, max_huespedes, latitud, longitud, creado_en
         FROM alojamientos
         ORDER BY id DESC`,
      );
      return result.rows.map(mapRow);
    },

    async findById(id: number): Promise<Listing | null> {
      const result = await pool.query<ListingRow>(
        `SELECT id, anfitrion_id, titulo, categoria, ubicacion, precio_noche, max_huespedes, latitud, longitud, creado_en
         FROM alojamientos
         WHERE id = $1`,
        [id],
      );
      const row = result.rows[0];
      return row ? mapRow(row) : null;
    },

    async create(input: CreateListingInput): Promise<Listing> {
      const result = await pool.query<ListingRow>(
        `INSERT INTO alojamientos
          (anfitrion_id, titulo, categoria, ubicacion, precio_noche, max_huespedes, latitud, longitud)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING id, anfitrion_id, titulo, categoria, ubicacion, precio_noche, max_huespedes, latitud, longitud, creado_en`,
        [
          input.anfitrion_id,
          input.titulo,
          input.categoria,
          input.ubicacion,
          input.precio_noche,
          input.max_huespedes,
          input.latitud,
          input.longitud,
        ],
      );
      return mapRow(result.rows[0]!);
    },

    async update(id: number, input: UpdateListingInput): Promise<Listing | null> {
      const fields: string[] = [];
      const values: unknown[] = [];
      let index = 1;

      if (input.titulo !== undefined) {
        fields.push(`titulo = $${index++}`);
        values.push(input.titulo);
      }
      if (input.categoria !== undefined) {
        fields.push(`categoria = $${index++}`);
        values.push(input.categoria);
      }
      if (input.ubicacion !== undefined) {
        fields.push(`ubicacion = $${index++}`);
        values.push(input.ubicacion);
      }
      if (input.precio_noche !== undefined) {
        fields.push(`precio_noche = $${index++}`);
        values.push(input.precio_noche);
      }
      if (input.max_huespedes !== undefined) {
        fields.push(`max_huespedes = $${index++}`);
        values.push(input.max_huespedes);
      }
      if (input.latitud !== undefined) {
        fields.push(`latitud = $${index++}`);
        values.push(input.latitud);
      }
      if (input.longitud !== undefined) {
        fields.push(`longitud = $${index++}`);
        values.push(input.longitud);
      }

      if (fields.length === 0) {
        return this.findById(id);
      }

      values.push(id);
      const result = await pool.query<ListingRow>(
        `UPDATE alojamientos
         SET ${fields.join(', ')}
         WHERE id = $${index}
         RETURNING id, anfitrion_id, titulo, categoria, ubicacion, precio_noche, max_huespedes, latitud, longitud, creado_en`,
        values,
      );
      const row = result.rows[0];
      return row ? mapRow(row) : null;
    },

    async remove(id: number): Promise<boolean> {
      const result = await pool.query(
        'DELETE FROM alojamientos WHERE id = $1',
        [id],
      );
      return (result.rowCount ?? 0) > 0;
    },
  };
}