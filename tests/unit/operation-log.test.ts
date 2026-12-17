import { afterEach, describe, expect, it } from 'vitest';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openOperationLog } from '../../src/shared/operation-log.js';

const tempDirs: string[] = [];

afterEach(async () => {
    while (tempDirs.length > 0) {
        const dir = tempDirs.pop();
        if (dir) {
            await rm(dir, { recursive: true, force: true });
        }
    }
});

describe('OperationLog (H5.2)', () => {
    it('escribe entradas JSON en modo append sin sobrescribir registros anteriores', async () => {
        const dir = await mkdtemp(join(tmpdir(), 'op-log-'));
        tempDirs.push(dir);
        const logPath = join(dir, 'operaciones.log');

        const log1 = await openOperationLog(logPath);
        await log1.write({ action: 'create', entity: 'listing', id: 1 });
        await log1.close();

        const log2 = await openOperationLog(logPath);
        await log2.write({ action: 'update', entity: 'listing', id: 1 });
        await log2.close();

        const raw = await readFile(logPath, 'utf8');
        const lines = raw.trim().split('\n');

        expect(lines).toHaveLength(2);
        const first = JSON.parse(lines[0]);
        const second = JSON.parse(lines[1]);

        expect(first.action).toBe('create');
        expect(first.entity).toBe('listing');
        expect(first.id).toBe(1);
        expect(typeof first.timestamp).toBe('string');

        expect(second.action).toBe('update');
        expect(second.entity).toBe('listing');
        expect(second.id).toBe(1);
    });

    it('lanza error si se intenta escribir después de cerrar el log', async () => {
        const dir = await mkdtemp(join(tmpdir(), 'op-log-'));
        tempDirs.push(dir);
        const logPath = join(dir, 'operaciones.log');

        const log = await openOperationLog(logPath);
        await log.close();
        // Llamar close() de nuevo debe ser seguro (idempotente)
        await log.close();

        await expect(
            log.write({ action: 'delete', entity: 'booking', id: 5 }),
        ).rejects.toThrow('OperationLog ya está cerrado');
    });
});