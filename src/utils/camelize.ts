/** JSON columns keep their keys exactly as stored. */
const RAW_JSON_KEYS = new Set(['specifications', 'acceptedTermsSnapshot', 'rating', 'checkResults']);

const toCamel = (key: string): string => key.replace(/_([a-z0-9])/g, (_, c: string) => c.toUpperCase());

/** Turns database column names (snake_case) into the app's camelCase, deeply. */
export function camelizeKeys<T>(value: unknown): T {
  if (Array.isArray(value)) return value.map((item) => camelizeKeys(item)) as T;
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, inner] of Object.entries(value as Record<string, unknown>)) {
      const camel = toCamel(key);
      out[camel] = RAW_JSON_KEYS.has(camel) ? inner : camelizeKeys(inner);
    }
    return out as T;
  }
  return value as T;
}
