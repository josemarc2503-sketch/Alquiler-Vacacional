import type { Pool } from "pg";

export interface CrearReservaTxInput {
    alojamientoId: number;
    huespedId: number;
    fechaInicio: string;
    fechaFin: string;
    totalEstimado: number;
}

export async function crearReservaConRegistroTx(
    pool: Pool,
    input: CrearReservaTxInput
) {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const listingRes = await client.query<{ id: number }>(
            `SELECT id FROM alojamientos WHERE id = $1`,
            [input.alojamientoId]
        );
        if (listingRes.rowCount === 0) {
            throw new Error("ALOJAMIENTO_NO_ENCONTRADO");
        }

        const reservaRes = await client.query<{ id: number; estado: string }>(
            `INSERT INTO reservas (
         alojamiento_id,
         huesped_id,
         fecha_inicio,
         fecha_fin,
         total_estimado,
         estado
       )
       VALUES ($1, $2, $3, $4, $5, 'confirmada')
       RETURNING id, estado`,
            [
                input.alojamientoId,
                input.huespedId,
                input.fechaInicio,
                input.fechaFin,
                input.totalEstimado,
            ]
        );

        // Agrega aquí el INSERT/UPDATE de tu segunda tabla en la misma transacción.

        await client.query("COMMIT");
        return reservaRes.rows[0];
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
}