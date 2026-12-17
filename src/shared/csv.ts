export type CsvRow = string[];

export type CsvOptions = {
    delimiter?: string;
};

function escapeField(value: unknown, delimiter: string): string {
    const text = value === null || value === undefined ? '' : String(value);
    const needsQuotes =
        text.includes(delimiter) ||
        text.includes('"') ||
        text.includes('\n') ||
        text.includes('\r');

    if (!needsQuotes) {
        return text;
    }

    return `"${text.replaceAll('"', '""')}"`;
}

export function toCsv(rows: ReadonlyArray<ReadonlyArray<unknown>>, options?: CsvOptions): string {
    const delimiter = options?.delimiter ?? ',';
    if (delimiter.length !== 1) {
        throw new Error('El delimitador CSV debe ser un solo carácter');
    }

    return rows
        .map((row) => row.map((cell) => escapeField(cell, delimiter)).join(delimiter))
        .join('\n');
}

export function rowsToCsvObjects<T extends Record<string, unknown>>(
    items: ReadonlyArray<T>,
    columns: ReadonlyArray<keyof T>,
    options?: CsvOptions,
): string {
    const header = columns.map((col) => String(col));
    const body = items.map((item) => columns.map((col) => item[col]));
    return toCsv([header, ...body], options);
}

export function parseCsv(input: string, options?: CsvOptions): CsvRow[] {
    const delimiter = options?.delimiter ?? ',';
    if (delimiter.length !== 1) {
        throw new Error('El delimitador CSV debe ser un solo carácter');
    }

    if (input.length === 0) {
        return [];
    }

    const rows: CsvRow[] = [];
    let currentRow: string[] = [];
    let currentField = '';
    let inQuotes = false;

    for (let i = 0; i < input.length; i++) {
        const char = input[i];

        if (inQuotes) {
            if (char === '"') {
                if (input[i + 1] === '"') {
                    currentField += '"';
                    i++;
                } else {
                    inQuotes = false;
                }
            } else {
                currentField += char;
            }
            continue;
        }

        if (char === '"') {
            if (currentField.length > 0) {
                throw new Error(`Comilla inesperada en la posición ${i}`);
            }
            inQuotes = true;
        } else if (char === delimiter) {
            currentRow.push(currentField);
            currentField = '';
        } else if (char === '\r') {
            if (input[i + 1] === '\n') {
                i++;
            }
            currentRow.push(currentField);
            rows.push(currentRow);
            currentRow = [];
            currentField = '';
        } else if (char === '\n') {
            currentRow.push(currentField);
            rows.push(currentRow);
            currentRow = [];
            currentField = '';
        } else {
            currentField += char;
        }
    }

    if (inQuotes) {
        throw new Error('CSV mal formado: comilla doble sin cerrar');
    }

    if (currentField.length > 0 || currentRow.length > 0) {
        currentRow.push(currentField);
        rows.push(currentRow);
    }

    return rows;
}