export function pickDaily<T>(items: readonly T[], date: Date = new Date()): T {
  const start = Date.UTC(date.getUTCFullYear(), 0, 1);
  const today = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  const day = Math.floor((today - start) / 86_400_000);
  return items[((day % items.length) + items.length) % items.length];
}
