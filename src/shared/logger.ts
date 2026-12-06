function isDebugEnabled(): boolean {
  if (process.env.NODE_ENV === 'production') return false;
  return process.env.DEBUG === 'true';
}

function stamp(): string {
  return new Date().toISOString();
}

function formatMeta(meta?: unknown): string {
  if (meta === undefined || meta === null || meta === '') return '';
  if (meta instanceof Error) {
    return process.env.NODE_ENV === 'production'
      ? ` ${meta.message}`
      : ` ${meta.stack ?? meta.message}`;
  }
  if (typeof meta === 'string') return ` ${meta}`;
  try {
    return ` ${JSON.stringify(meta)}`;
  } catch {
    return ' [meta no serializable]';
  }
}

export const logger = {
  info(message: string, meta?: unknown): void {
    console.log(`${stamp()} INFO  ${message}${formatMeta(meta)}`);
  },
  warn(message: string, meta?: unknown): void {
    console.warn(`${stamp()} WARN  ${message}${formatMeta(meta)}`);
  },
  error(message: string, error?: unknown): void {
    console.error(`${stamp()} ERROR ${message}${formatMeta(error)}`);
  },
  debug(message: string, meta?: unknown): void {
    if (isDebugEnabled()) {
      console.log(`${stamp()} DEBUG ${message}${formatMeta(meta)}`);
    }
  },
};