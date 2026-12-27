import type { Pool } from "pg";

export interface AlojamientoReporteRow {
    alojamiento_id: number;
    titulo: string;
    categoria: string;
    ubicacion: string;
    anfitrion_id: number;
    total_reservas: number;
    ingresos_totales: string;
    total_resenas: number;
    promedio_resenas: string | null;
}

const REPORTE_ALOJAMIENTOS_SQL = `
  WITH reservas_agg AS (
    SELECT
      alojamiento_id,
      COUNT(*)::int AS total_reservas,
      SUM(total_estimado) AS ingresos_totales
    FROM reservas
    WHERE estado <> 'cancelada'
    GROUP BY alojamiento_id
  ),
  resenas_agg AS (
    SELECT
      alojamiento_id,
      COUNT(*)::int AS total_resenas,
      ROUND(AVG(calificacion)::numeric, 2) AS promedio_resenas
    FROM resenas
    GROUP BY alojamiento_id
  )
  SELECT
    a.id AS alojamiento_id,
    a.titulo,
    a.categoria,
    a.ubicacion,
    a.anfitrion_id,
    COALESCE(ra.total_reservas, 0) AS total_reservas,
    COALESCE(ra.ingresos_totales, 0) AS ingresos_totales,
    COALESCE(res.total_resenas, 0) AS total_resenas,
    res.promedio_resenas
  FROM alojamientos a
  LEFT JOIN reservas_agg ra ON ra.alojamiento_id = a.id
  LEFT JOIN resenas_agg res ON res.alojamiento_id = a.id
  ORDER BY ingresos_totales DESC, total_reservas DESC
`;

export async function getAlojamientosReport(
    pool: Pool
): Promise<AlojamientoReporteRow[]> {
    const result = await pool.query<AlojamientoReporteRow>(REPORTE_ALOJAMIENTOS_SQL);
    return result.rows;
}