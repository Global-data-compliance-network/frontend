export type SupplierStatus = 'Responded' | 'Pending' | 'Overdue'

export type SupplierRow = {
  id: string
  name: string
  flag: string
  country: string
  productsCount: number
  productNames: string[]
  certs: Array<{ label: string; expired?: boolean }>
  responseRate: number
  lastContacted: string
  status: SupplierStatus
}

export const SUPPLIER_ROWS: SupplierRow[] = [
  {
    id: '1',
    name: 'Green Textile BD',
    flag: '🇧🇩',
    country: 'Bangladesh',
    productsCount: 6,
    productNames: [
      'Linen overshirt SS26',
      'Organic cotton tee SS26',
      'Denim jacket AW26',
      'Recycled nylon puffer AW26',
      'Cotton canvas tote SS26',
      'Linen trousers SS26',
    ],
    certs: [
      { label: 'GOTS' },
      { label: 'GRS' },
    ],
    responseRate: 78,
    lastContacted: '3 days ago',
    status: 'Responded',
  },
  {
    id: '2',
    name: 'Porto Mills',
    flag: '🇵🇹',
    country: 'Portugal',
    productsCount: 4,
    productNames: ['Linen overshirt SS26', 'Merino wool sweater AW26', 'Coimbra Weave lot', 'Denim trims'],
    certs: [{ label: 'GOTS' }],
    responseRate: 91,
    lastContacted: '2 days ago',
    status: 'Responded',
  },
  {
    id: '3',
    name: 'Chittagong Yarn Co.',
    flag: '🇧🇩',
    country: 'Bangladesh',
    productsCount: 3,
    productNames: ['Merino wool sweater AW26', 'Denim jacket AW26', 'Recycled polyester jacket AW26'],
    certs: [{ label: 'GRS' }],
    responseRate: 45,
    lastContacted: '11 days ago',
    status: 'Overdue',
  },
  {
    id: '4',
    name: 'Rimini Labels Srl',
    flag: '🇮🇹',
    country: 'Italy',
    productsCount: 8,
    productNames: [
      'SS26 trims batch',
      'Hang tags EU lot',
      'Care labels pack A',
      'Care labels pack B',
      'Barcode rolls',
      'Patch set 12',
      'Woven label reorder',
      'Heat transfer trial',
    ],
    certs: [{ label: 'OCS' }],
    responseRate: 95,
    lastContacted: '5 days ago',
    status: 'Responded',
  },
  {
    id: '5',
    name: 'Dharwad Cotton',
    flag: '🇮🇳',
    country: 'India',
    productsCount: 2,
    productNames: ['Cotton canvas tote SS26', 'Organic cotton tee SS26'],
    certs: [{ label: 'OCS' }],
    responseRate: 82,
    lastContacted: '4 days ago',
    status: 'Responded',
  },
  {
    id: '6',
    name: 'Sinopec Fibre',
    flag: '🇨🇳',
    country: 'China',
    productsCount: 3,
    productNames: ['Recycled polyester jacket AW26', 'Synthetic blend PO', 'GRS fibre lot 09'],
    certs: [{ label: 'RCS' }],
    responseRate: 60,
    lastContacted: '3 days ago',
    status: 'Pending',
  },
  {
    id: '7',
    name: 'Dhaka Factory 07',
    flag: '🇧🇩',
    country: 'Bangladesh',
    productsCount: 5,
    productNames: ['Linen overshirt SS26', 'Factory lot A', 'Factory lot B', 'Packaging run', 'QC bundle'],
    certs: [{ label: 'GOTS' }],
    responseRate: 55,
    lastContacted: '8 days ago',
    status: 'Overdue',
  },
  {
    id: '8',
    name: 'Coimbra Weave',
    flag: '🇵🇹',
    country: 'Portugal',
    productsCount: 2,
    productNames: ['Linen trousers SS26', 'Portugal weaving trial'],
    certs: [{ label: 'GOTS' }, { label: 'OCS' }],
    responseRate: 88,
    lastContacted: '6 days ago',
    status: 'Responded',
  },
]

export const COUNTRY_FILTERS = ['Bangladesh', 'Portugal', 'Italy', 'India', 'China'] as const
export const STATUS_FILTERS: SupplierStatus[] = ['Responded', 'Pending', 'Overdue']

export type SupplierMaterial = {
  name: string
  kind: 'PDF' | 'IMG'
  sizeLabel: string
}

export type SupplierOutreach = {
  toEmail: string
  subject: string
  body: string
  sentAt: string | null
  replied: boolean
  repliedAt: string | null
  replyMessage: string | null
  materials: SupplierMaterial[]
}

export function materialsForSupplier(row: SupplierRow): SupplierMaterial[] {
  const slug = row.name.replace(/\s+/g, '_')
  const out: SupplierMaterial[] = row.certs.map((c) => ({
    name: `${c.label}_TransactionCertificate_${slug}.pdf`,
    kind: 'PDF',
    sizeLabel: '1.2 MB',
  }))
  out.push({ name: `Factory_audit_photos_${slug}.jpg`, kind: 'IMG', sizeLabel: '3.4 MB' })
  return out
}

function defaultOutreachBody(row: SupplierRow): string {
  const certList = row.certs.length ? row.certs.map((c) => c.label).join(', ') : 'the outstanding'
  return `Hi ${row.name} team,

We're preparing our compliance file and need your latest ${certList} transaction certificates and supporting evidence for the linked products below.

Could you upload these at your earliest convenience?

Thanks,
Teddy Group Compliance`
}

const SUPPLIER_OUTREACH: Partial<Record<string, Partial<SupplierOutreach>>> = {
  '1': {
    sentAt: '5 days ago',
    replied: true,
    repliedAt: '3 days ago',
    replyMessage:
      "Hi team, please find attached our current GOTS and GRS transaction certificates plus factory audit photos for this season's lots. Let us know if anything else is needed.",
  },
  '3': {
    sentAt: '13 days ago',
    replied: false,
    replyMessage: null,
  },
  '7': {
    sentAt: '10 days ago',
    replied: false,
    replyMessage: null,
  },
}

export function getSupplierOutreach(row: SupplierRow): SupplierOutreach {
  const base: SupplierOutreach = {
    toEmail: `sourcing@${row.name.toLowerCase().replace(/\s+/g, '')}.com`,
    subject: `Documentation request — ${row.name}`,
    body: defaultOutreachBody(row),
    sentAt: row.status === 'Responded' ? row.lastContacted : row.status === 'Pending' ? null : row.lastContacted,
    replied: row.status === 'Responded',
    repliedAt: row.status === 'Responded' ? row.lastContacted : null,
    replyMessage:
      row.status === 'Responded'
        ? `Hi team, attached are the requested documents for ${row.name}. Happy to answer any follow-up questions.`
        : null,
    materials: row.status === 'Responded' ? materialsForSupplier(row) : [],
  }
  const seeded = SUPPLIER_OUTREACH[row.id]
  if (!seeded) return base
  return { ...base, ...seeded }
}

export type SupplierExtra = {
  roles: string[]
  address: string
  email: string
  erp: string
  linked: Array<{ product: string; sku: string; contribution: number }>
  certifications: Array<{
    standard: string
    certNo: string
    issuer: string
    expiry: string
    daysLeft: number
    ai: 'Verified' | 'Review'
  }>
}

const SUPPLIER_DETAIL: Partial<Record<string, Partial<SupplierExtra>>> = {
  '1': {
    roles: ['Fabric mill', 'Cut & sew partner'],
    address: 'Plot 12, Dhaka EPZ, Bangladesh',
    email: 'sourcing@greentextilebd.com',
    erp: 'SAP S/4HANA',
    linked: [
      { product: 'Linen overshirt SS26', sku: 'LOS-2026-004', contribution: 42 },
      { product: 'Organic cotton tee SS26', sku: 'OCT-2026-007', contribution: 38 },
      { product: 'Denim jacket AW26', sku: 'DJA-2026-011', contribution: 33 },
    ],
    certifications: [
      {
        standard: 'GOTS',
        certNo: 'CB-GOTS-99821',
        issuer: 'Control Union',
        expiry: 'Aug 12 2026',
        daysLeft: 89,
        ai: 'Verified',
      },
      {
        standard: 'GRS',
        certNo: 'CB-GRS-22109',
        issuer: 'Bureau Veritas',
        expiry: 'Jan 3 2027',
        daysLeft: 234,
        ai: 'Verified',
      },
    ],
  },
}

export function getSupplierExtra(row: SupplierRow): SupplierExtra {
  const base: SupplierExtra = {
    roles: ['Manufacturer'],
    address: '—',
    email: `ops@${row.name.toLowerCase().replace(/\s+/g, '')}.com`,
    erp: 'Unknown ERP',
    linked: row.productNames.slice(0, 4).map((product, i) => ({
      product,
      sku: `SKU-${row.id}${i}`,
      contribution: 20 + i * 11,
    })),
    certifications: row.certs.map((c, i) => ({
      standard: c.label,
      certNo: `CERT-${row.id}${i}-2026`,
      issuer: i % 2 === 0 ? 'Bureau Veritas' : 'Control Union',
      expiry: c.expired ? 'Jan 1 2025' : 'Dec 31 2026',
      daysLeft: c.expired ? -120 : 230 - i * 12,
      ai: c.expired ? ('Review' as const) : i === 0 ? ('Verified' as const) : ('Review' as const),
    })),
  }
  const seeded = SUPPLIER_DETAIL[row.id]
  if (!seeded) return base
  return {
    ...base,
    ...seeded,
    linked: seeded.linked ?? base.linked,
    certifications: seeded.certifications ?? base.certifications,
  }
}
