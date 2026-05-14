/** e.g. May 14 2026 — used for audit attribution lines (no comma). */
export function formatAuditDate(d: Date = new Date()) {
  const month = d.toLocaleDateString('en-US', { month: 'short' })
  return `${month} ${d.getDate()} ${d.getFullYear()}`
}
