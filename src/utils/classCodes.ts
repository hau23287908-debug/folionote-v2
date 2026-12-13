export function normalizeClassCodes(
  input?: string[] | string,
  fallback?: string,
): string[] {
  const raw = Array.isArray(input)
    ? input
    : typeof input === 'string'
      ? input.split(/[,;\n]+/)
      : [];
  const merged = fallback ? [...raw, fallback] : raw;
  const seen = new Set<string>();
  const result: string[] = [];

  for (const item of merged) {
    const code = item.trim().toUpperCase();
    if (!code || seen.has(code)) continue;
    seen.add(code);
    result.push(code);
  }
  return result;
}
