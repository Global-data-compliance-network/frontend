/** Canonical TC vs PO quantity story for LOS-2026-004 / PO-23184 — use everywhere. */
export const LOS_PO_QUANTITY = {
  tcKg: 750,
  poKg: 800,
  gapKg: 50,
  tolerancePct: 5,
  pdfFile: 'GOTS_TC_PO23184_draft.pdf',
  pdfField: 'output_certified_weight',
} as const

export function losQuantityDetailLines() {
  const { tcKg, poKg, gapKg, tolerancePct } = LOS_PO_QUANTITY
  return {
    headerFlag: 'PO quantity matches TC quantity — FLAGGED',
    tcLine: `TC document shows: ${tcKg} kg`,
    poLine: `PO-23184 requires: ${poKg} kg`,
    shortfallLine: `Shortfall: ${gapKg} kg (exceeds ${tolerancePct}% tolerance)`,
    extractionNote: `Extracted from ${LOS_PO_QUANTITY.pdfFile} field '${LOS_PO_QUANTITY.pdfField}'`,
  }
}
