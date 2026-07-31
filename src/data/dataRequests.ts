import type { Cert } from './productsCatalog'

/** Mirrors architecture.md §2 DataRequest entity: one request to one supplier for one product/BOM scope. */
export type DataRequestStage = 'Invited' | 'In Progress' | 'Completed' | 'Overdue'

/** Mirrors architecture.md §2 SubmittedField — an individual value or document a supplier provided. */
export type SubmittedField = {
  label: string
  value: string
  source: 'Supplier portal' | 'ERP pull' | 'Manual entry'
  submittedAt: string
}

/** Mirrors architecture.md §2 ValidationResult — one per submitted field or per submission. */
export type ValidationResult = {
  rule: string
  status: 'Pass' | 'Fail' | 'Needs Review'
  reason?: string
}

export type CbApplicationStatus = 'Draft' | 'Sent to CB' | 'Signed/Returned' | null

export type DataRequest = {
  id: string
  productSku: string
  productName: string
  supplierName: string
  bomItem: string
  standard: Cert
  stage: DataRequestStage
  invitedAt: string
  daysSinceInvite: number
  reminderSent: boolean
  managerFlaggedAt: string | null
  submittedFields: SubmittedField[]
  validationResults: ValidationResult[]
  cbApplicationStatus: CbApplicationStatus
}

export const DATA_REQUESTS: DataRequest[] = [
  {
    id: 'dr-1',
    productSku: 'LOS-2026-004',
    productName: 'Linen Overshirt SS26',
    supplierName: 'Green Textile BD',
    bomItem: 'Organic linen shell fabric',
    standard: 'GOTS',
    stage: 'Completed',
    invitedAt: 'May 5 2026',
    daysSinceInvite: 6,
    reminderSent: false,
    managerFlaggedAt: null,
    submittedFields: [
      {
        label: 'Transaction certificate',
        value: 'GOTS_TC_Factory07_LOS004.pdf',
        source: 'Supplier portal',
        submittedAt: 'May 10 2026',
      },
      {
        label: 'Output certified weight',
        value: '750 kg',
        source: 'Supplier portal',
        submittedAt: 'May 11 2026',
      },
      {
        label: 'Batch reference',
        value: 'B-BD-441',
        source: 'Supplier portal',
        submittedAt: 'May 11 2026',
      },
    ],
    validationResults: [
      { rule: 'Supplier match', status: 'Pass' },
      { rule: 'SC validity', status: 'Pass' },
      { rule: 'Product category', status: 'Pass' },
      {
        rule: 'Quantity vs PO',
        status: 'Needs Review',
        reason: 'TC shows 750kg shipped; purchase order PO-23184 requires 800kg (50kg shortfall, exceeds 5% tolerance).',
      },
      { rule: 'TC fields complete', status: 'Pass' },
      { rule: 'Batch references', status: 'Pass' },
      { rule: 'Standard version', status: 'Pass' },
    ],
    cbApplicationStatus: 'Draft',
  },
  {
    id: 'dr-2',
    productSku: 'LOS-2026-004',
    productName: 'Linen Overshirt SS26',
    supplierName: 'Porto Mills',
    bomItem: 'Fabric processing (dyeing, finishing)',
    standard: 'GOTS',
    stage: 'Completed',
    invitedAt: 'Apr 26 2026',
    daysSinceInvite: 2,
    reminderSent: false,
    managerFlaggedAt: null,
    submittedFields: [
      {
        label: 'Scope certificate',
        value: 'SCOPE_PortoMills_2026.pdf',
        source: 'Supplier portal',
        submittedAt: 'Apr 28 2026',
      },
      {
        label: 'Chain-of-custody step',
        value: 'Dyeing — completed',
        source: 'Supplier portal',
        submittedAt: 'Apr 28 2026',
      },
    ],
    validationResults: [
      { rule: 'Supplier match', status: 'Pass' },
      { rule: 'SC validity', status: 'Pass' },
      { rule: 'Product category', status: 'Pass' },
      { rule: 'Chain-of-custody completeness', status: 'Pass' },
    ],
    cbApplicationStatus: 'Draft',
  },
  {
    id: 'dr-3',
    productSku: 'DJA-2026-011',
    productName: 'Denim Jacket AW26',
    supplierName: 'Chittagong Yarn Co.',
    bomItem: 'Recycled cotton yarn',
    standard: 'GRS',
    stage: 'Overdue',
    invitedAt: 'May 1 2026',
    daysSinceInvite: 15,
    reminderSent: true,
    managerFlaggedAt: 'May 11 2026',
    submittedFields: [],
    validationResults: [],
    cbApplicationStatus: null,
  },
  {
    id: 'dr-4',
    productSku: 'RPJ-2026-006',
    productName: 'Recycled Polyester Jacket',
    supplierName: 'Sinopec Fibre',
    bomItem: 'Recycled polyester fill',
    standard: 'RCS',
    stage: 'In Progress',
    invitedAt: 'May 8 2026',
    daysSinceInvite: 8,
    reminderSent: true,
    managerFlaggedAt: null,
    submittedFields: [
      {
        label: 'Recycled content %',
        value: '62%',
        source: 'Supplier portal',
        submittedAt: 'May 13 2026',
      },
    ],
    validationResults: [
      {
        rule: 'Recycled content vs threshold',
        status: 'Fail',
        reason: 'RCS requires a minimum of 95% recycled content for this claim; submitted value is 62%.',
      },
      {
        rule: 'Certificate registry lookup',
        status: 'Fail',
        reason: 'Certificate number CERT-RPJ-2291 could not be found in the RCS registry — request a corrected certificate number.',
      },
    ],
    cbApplicationStatus: null,
  },
]

export function dataRequestsForProduct(sku: string): DataRequest[] {
  return DATA_REQUESTS.filter((r) => r.productSku === sku)
}

export function stagePillTone(stage: DataRequestStage) {
  if (stage === 'Completed') return 'bg-emerald-50 text-emerald-800 ring-emerald-200/70'
  if (stage === 'In Progress') return 'bg-amber-50 text-amber-900 ring-amber-200/70'
  if (stage === 'Overdue') return 'bg-red-50 text-red-800 ring-red-200/70'
  return 'bg-neutral-100 text-neutral-800 ring-neutral-200/70'
}

export function validationStatusTone(status: ValidationResult['status']) {
  if (status === 'Pass') return 'text-emerald-700'
  if (status === 'Fail') return 'text-gdcn-red'
  return 'text-amber-700'
}
