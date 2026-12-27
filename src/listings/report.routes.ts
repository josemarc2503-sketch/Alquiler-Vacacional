import { Router } from "express";
import type { Pool } from "pg";
import { getAlojamientosReport } from "./report.repository.js";

export function createReportRouter(pool: Pool): Router {
    const router = Router();

    router.get("/alojamientos", async (_req, res, next) => {
        try {
            const data = await getAlojamientosReport(pool);
            res.json({ data });
        } catch (err) {
            next(err);
        }
    });

    return router;
}