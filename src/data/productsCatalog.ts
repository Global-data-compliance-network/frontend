export type Cert = 'GOTS' | 'GRS' | 'OCS' | 'RCS'
export type TcStatus =
  | 'TC Ready'
  | 'Validation Pending'
  | 'Missing Data'
  | 'CB Sent'
  | 'Published'

export type Season = 'SS26' | 'AW26' | 'SS25'

export type DeadlineUrgency = 'overdue' | 'upcoming'

export type ProductDeadline = {
  label: string
  urgency: DeadlineUrgency
}

export type SupplierRosterEntry = {
  name: string
  role: string
  country: string
}

export type CatalogProduct = {
  id: string
  name: string
  sku: string
  po: string
  category: string
  season: Season
  cert: Cert
  suppliers: number
  supplierNames: string[]
  supplierRoster?: SupplierRosterEntry[]
  completeness: number
  status: TcStatus
  updatedAt: string
  outreachEmail?: string
  missingTcFields?: string[]
  deadline: ProductDeadline | null
  retailerRequest: string | null
}

const SUPPLIERS = [
  'Green Textile BD',
  'Porto Mills',
  'Chittagong Yarn Co.',
  'Dhaka Factory 07',
  'Dharwad Cotton',
  'Sinopec Fibre',
] as const

const SYNTH_PRODUCTS: Array<{
  name: string
  category: string
  season: Season
  cert: Cert
  status: TcStatus
  completeness: number
  deadline: ProductDeadline | null
  retailerRequest: string | null
}> = [
  { name: 'Recycled Cotton Hoodie AW26', category: 'Knitwear', season: 'AW26', cert: 'GRS', status: 'Missing Data', completeness: 42, deadline: { label: 'Jun 12', urgency: 'overdue' }, retailerRequest: 'Zalando req.' },
  { name: 'Merino Crew Neck AW26', category: 'Knitwear', season: 'AW26', cert: 'OCS', status: 'Validation Pending', completeness: 74, deadline: null, retailerRequest: null },
  { name: 'Hemp Blend Chino SS26', category: 'Bottoms', season: 'SS26', cert: 'GOTS', status: 'TC Ready', completeness: 86, deadline: { label: 'Jul 15', urgency: 'upcoming' }, retailerRequest: null },
  { name: 'Recycled Polyester Swim Short SS26', category: 'Swimwear', season: 'SS26', cert: 'GRS', status: 'Missing Data', completeness: 38, deadline: { label: 'Jun 12', urgency: 'overdue' }, retailerRequest: 'H&M req.' },
  { name: 'Organic Rib Tank SS26', category: 'Basics', season: 'SS26', cert: 'GOTS', status: 'Validation Pending', completeness: 68, deadline: { label: 'Jul 4', urgency: 'upcoming' }, retailerRequest: null },
  { name: 'Tencel Wide Leg Trouser AW26', category: 'Bottoms', season: 'AW26', cert: 'OCS', status: 'TC Ready', completeness: 89, deadline: null, retailerRequest: null },
  { name: 'Recycled Wool Blazer AW26', category: 'Tailoring', season: 'AW26', cert: 'GRS', status: 'CB Sent', completeness: 94, deadline: null, retailerRequest: null },
  { name: 'Organic Poplin Shirt SS26', category: 'Tops', season: 'SS26', cert: 'GOTS', status: 'Published', completeness: 97, deadline: null, retailerRequest: null },
  { name: 'RCS Fleece Zip AW26', category: 'Outerwear', season: 'AW26', cert: 'RCS', status: 'Missing Data', completeness: 51, deadline: { label: 'Jun 12', urgency: 'overdue' }, retailerRequest: 'Zalando req.' },
  { name: 'Linen Camp Collar Shirt SS26', category: 'Tops', season: 'SS26', cert: 'GOTS', status: 'TC Ready', completeness: 83, deadline: { label: 'Jul 4', urgency: 'upcoming' }, retailerRequest: null },
  { name: 'Recycled Nylon Windbreaker AW26', category: 'Outerwear', season: 'AW26', cert: 'GRS', status: 'Validation Pending', completeness: 59, deadline: { label: 'Jun 12', urgency: 'overdue' }, retailerRequest: null },
  { name: 'Organic French Terry Hoodie SS26', category: 'Knitwear', season: 'SS26', cert: 'GOTS', status: 'Missing Data', completeness: 47, deadline: { label: 'Jul 4', urgency: 'upcoming' }, retailerRequest: 'H&M req.' },
  { name: 'GRS Denim Shirt Dress AW26', category: 'Dresses', season: 'AW26', cert: 'GRS', status: 'TC Ready', completeness: 80, deadline: null, retailerRequest: null },
  { name: 'Organic Cotton Polo SS26', category: 'Tops', season: 'SS26', cert: 'GOTS', status: 'Validation Pending', completeness: 72, deadline: null, retailerRequest: null },
  { name: 'Recycled Cashmere Beanie AW26', category: 'Accessories', season: 'AW26', cert: 'GRS', status: 'TC Ready', completeness: 88, deadline: null, retailerRequest: null },
  { name: 'OCS Jersey Legging SS26', category: 'Basics', season: 'SS26', cert: 'OCS', status: 'Missing Data', completeness: 55, deadline: { label: 'Jun 12', urgency: 'overdue' }, retailerRequest: null },
  { name: 'Hemp Denim Skirt AW26', category: 'Bottoms', season: 'AW26', cert: 'GOTS', status: 'CB Sent', completeness: 93, deadline: null, retailerRequest: null },
  { name: 'Recycled PET Parka AW26', category: 'Outerwear', season: 'AW26', cert: 'GRS', status: 'Validation Pending', completeness: 63, deadline: { label: 'Jul 15', urgency: 'upcoming' }, retailerRequest: 'Zalando req.' },
  { name: 'Organic Muslin Dress SS26', category: 'Dresses', season: 'SS26', cert: 'GOTS', status: 'TC Ready', completeness: 85, deadline: null, retailerRequest: null },
  { name: 'RCS Active Legging SS26', category: 'Sportswear', season: 'SS26', cert: 'RCS', status: 'Missing Data', completeness: 41, deadline: { label: 'Jun 12', urgency: 'overdue' }, retailerRequest: null },
  { name: 'Tencel Slip Dress AW26', category: 'Dresses', season: 'AW26', cert: 'OCS', status: 'TC Ready', completeness: 90, deadline: { label: 'Jul 4', urgency: 'upcoming' }, retailerRequest: null },
  { name: 'Organic Corduroy Jacket AW26', category: 'Outerwear', season: 'AW26', cert: 'GOTS', status: 'Validation Pending', completeness: 66, deadline: null, retailerRequest: null },
  { name: 'Recycled Wool Crew SS26', category: 'Knitwear', season: 'SS26', cert: 'GRS', status: 'Published', completeness: 96, deadline: null, retailerRequest: null },
  { name: 'GRS Puffer Vest AW26', category: 'Outerwear', season: 'AW26', cert: 'GRS', status: 'Missing Data', completeness: 36, deadline: { label: 'Jun 12', urgency: 'overdue' }, retailerRequest: 'H&M req.' },
  { name: 'Organic Linen Short SS26', category: 'Bottoms', season: 'SS26', cert: 'GOTS', status: 'TC Ready', completeness: 87, deadline: null, retailerRequest: null },
  { name: 'Recycled Cotton Jogger AW26', category: 'Loungewear', season: 'AW26', cert: 'GRS', status: 'Validation Pending', completeness: 70, deadline: { label: 'Jul 4', urgency: 'upcoming' }, retailerRequest: null },
  { name: 'OCS Swim Trunk SS26', category: 'Swimwear', season: 'SS26', cert: 'OCS', status: 'TC Ready', completeness: 82, deadline: null, retailerRequest: null },
  { name: 'Hemp Knit Cardigan AW26', category: 'Knitwear', season: 'AW26', cert: 'GOTS', status: 'Missing Data', completeness: 49, deadline: { label: 'Jul 15', urgency: 'upcoming' }, retailerRequest: null },
  { name: 'RCS Workwear Jacket SS26', category: 'Outerwear', season: 'SS26', cert: 'RCS', status: 'CB Sent', completeness: 92, deadline: null, retailerRequest: null },
  { name: 'Organic Fleece Half-Zip AW26', category: 'Knitwear', season: 'AW26', cert: 'GOTS', status: 'TC Ready', completeness: 84, deadline: null, retailerRequest: null },
  { name: 'Recycled Denim Barrel Jean SS26', category: 'Denim', season: 'SS26', cert: 'GRS', status: 'Validation Pending', completeness: 58, deadline: { label: 'Jun 12', urgency: 'overdue' }, retailerRequest: 'Zalando req.' },
  { name: 'Tencel Wrap Top SS26', category: 'Tops', season: 'SS26', cert: 'OCS', status: 'Missing Data', completeness: 44, deadline: null, retailerRequest: null },
  { name: 'Organic Terry Robe AW26', category: 'Loungewear', season: 'AW26', cert: 'GOTS', status: 'TC Ready', completeness: 79, deadline: { label: 'Jul 4', urgency: 'upcoming' }, retailerRequest: null },
  { name: 'GRS Quilted Liner AW26', category: 'Outerwear', season: 'AW26', cert: 'GRS', status: 'Published', completeness: 98, deadline: null, retailerRequest: null },
  { name: 'Recycled Nylon Board Short SS26', category: 'Swimwear', season: 'SS26', cert: 'GRS', status: 'Validation Pending', completeness: 64, deadline: null, retailerRequest: null },
  { name: 'Organic Oxford Shirt AW26', category: 'Tops', season: 'AW26', cert: 'GOTS', status: 'Missing Data', completeness: 52, deadline: { label: 'Jun 12', urgency: 'overdue' }, retailerRequest: null },
  { name: 'RCS Track Pant SS26', category: 'Sportswear', season: 'SS26', cert: 'RCS', status: 'TC Ready', completeness: 81, deadline: null, retailerRequest: null },
  { name: 'Hemp Blend Tee Pack SS26', category: 'Basics', season: 'SS26', cert: 'GOTS', status: 'TC Ready', completeness: 90, deadline: { label: 'Jul 15', urgency: 'upcoming' }, retailerRequest: null },
  { name: 'Recycled Wool Peacoat AW26', category: 'Outerwear', season: 'AW26', cert: 'GRS', status: 'CB Sent', completeness: 95, deadline: null, retailerRequest: null },
  { name: 'Organic Ribbed Bodysuit SS26', category: 'Basics', season: 'SS26', cert: 'GOTS', status: 'Validation Pending', completeness: 67, deadline: null, retailerRequest: 'H&M req.' },
]

function buildSynth(i: number): CatalogProduct {
  const t = SYNTH_PRODUCTS[i]
  const n = i + 9
  const supplierCount = (n % 4) + 1
  return {
    id: `gen-${n}`,
    name: t.name,
    sku: `GEN-2026-${String(n).padStart(3, '0')}`,
    po: `PO-${23000 + n}`,
    category: t.category,
    season: t.season,
    cert: t.cert,
    suppliers: supplierCount,
    supplierNames: [...SUPPLIERS].slice(0, supplierCount),
    outreachEmail: 'ops@portomills.pt',
    missingTcFields:
      t.status === 'Missing Data'
        ? ['Recycled content %', 'Country of origin', 'Certificate reference']
        : t.status === 'Validation Pending'
          ? ['Lot traceability note']
          : [],
    completeness: t.completeness,
    status: t.status,
    updatedAt: `2026-05-${String(Math.max(1, 20 - (i % 18))).padStart(2, '0')}`,
    deadline: t.deadline,
    retailerRequest: t.retailerRequest,
  }
}

const base: CatalogProduct[] = [
  {
    id: '1',
    name: 'Linen Overshirt SS26',
    sku: 'LOS-2026-004',
    po: 'PO-23184',
    category: 'Tops',
    season: 'SS26',
    cert: 'GOTS',
    suppliers: 3,
    supplierNames: ['Green Textile BD', 'Porto Mills', 'Rimini Labels Srl'],
    supplierRoster: [
      { name: 'Green Textile BD', role: 'Raw Material', country: 'Bangladesh' },
      { name: 'Porto Mills', role: 'Fabric Processing', country: 'Portugal' },
      { name: 'Rimini Labels Srl', role: 'Trims', country: 'Italy' },
    ],
    outreachEmail: 'sourcing@greentextilebd.com',
    missingTcFields: [],
    completeness: 92,
    status: 'TC Ready',
    updatedAt: '2026-05-12',
    deadline: { label: 'Jul 4', urgency: 'upcoming' },
    retailerRequest: null,
  },
  {
    id: '2',
    name: 'Denim Jacket AW26',
    sku: 'DJA-2026-011',
    po: 'PO-23201',
    category: 'Denim',
    season: 'AW26',
    cert: 'GRS',
    suppliers: 4,
    supplierNames: ['Porto Mills', 'Chittagong Yarn Co.', 'Sinopec Fibre', 'Green Textile BD'],
    outreachEmail: 'ops@portomills.pt',
    missingTcFields: ['Recycle allocation note'],
    completeness: 78,
    status: 'Validation Pending',
    updatedAt: '2026-05-11',
    deadline: { label: 'Jul 15', urgency: 'upcoming' },
    retailerRequest: null,
  },
  {
    id: '3',
    name: 'Organic Cotton Tee SS26',
    sku: 'OCT-2026-007',
    po: 'PO-23167',
    category: 'Basics',
    season: 'SS26',
    cert: 'GOTS',
    suppliers: 3,
    supplierNames: ['Dhaka Factory 07', 'Green Textile BD', 'Dharwad Cotton'],
    outreachEmail: 'sourcing@greentextilebd.com',
    missingTcFields: [
      'Product category code (HS)',
      'Spinning lot references',
      'Finishing chemical declaration',
    ],
    completeness: 61,
    status: 'Missing Data',
    updatedAt: '2026-05-10',
    deadline: { label: 'Jun 12', urgency: 'overdue' },
    retailerRequest: 'Zalando req.',
  },
  {
    id: '4',
    name: 'Recycled Nylon Puffer AW26',
    sku: 'RNP-2026-003',
    po: 'PO-23215',
    category: 'Outerwear',
    season: 'AW26',
    cert: 'GRS',
    suppliers: 5,
    supplierNames: [
      'Green Textile BD',
      'Porto Mills',
      'Chittagong Yarn Co.',
      'Sinopec Fibre',
      'Dharwad Cotton',
    ],
    outreachEmail: 'sourcing@greentextilebd.com',
    missingTcFields: [
      'Recycled nylon content % by component',
      'Mass balance worksheet',
      'Transaction certificate references for nylon lots',
    ],
    completeness: 34,
    status: 'Missing Data',
    updatedAt: '2026-05-09',
    deadline: { label: 'Jun 12', urgency: 'overdue' },
    retailerRequest: 'H&M req.',
  },
  {
    id: '5',
    name: 'Merino Crew Neck AW26',
    sku: 'MWS-2026-009',
    po: 'PO-23198',
    category: 'Knitwear',
    season: 'AW26',
    cert: 'OCS',
    suppliers: 2,
    supplierNames: ['Chittagong Yarn Co.', 'Porto Mills'],
    outreachEmail: 'yarn@chittagongyarn.com',
    missingTcFields: [],
    completeness: 88,
    status: 'TC Ready',
    updatedAt: '2026-05-08',
    deadline: null,
    retailerRequest: null,
  },
  {
    id: '6',
    name: 'Linen Trousers SS26',
    sku: 'LTR-2026-002',
    po: 'PO-23156',
    category: 'Bottoms',
    season: 'SS26',
    cert: 'GOTS',
    suppliers: 3,
    supplierNames: ['Porto Mills', 'Green Textile BD', 'Dharwad Cotton'],
    outreachEmail: 'ops@portomills.pt',
    missingTcFields: ['Weaving draft specification'],
    completeness: 71,
    status: 'Validation Pending',
    updatedAt: '2026-05-07',
    deadline: { label: 'Jul 4', urgency: 'upcoming' },
    retailerRequest: null,
  },
  {
    id: '7',
    name: 'Recycled Polyester Jacket AW26',
    sku: 'RPJ-2026-006',
    po: 'PO-23209',
    category: 'Outerwear',
    season: 'AW26',
    cert: 'RCS',
    suppliers: 4,
    supplierNames: ['Sinopec Fibre', 'Green Textile BD', 'Porto Mills', 'Chittagong Yarn Co.'],
    outreachEmail: 'fiber@sinopec-cn.example',
    missingTcFields: ['Recycled content %', 'Feedstock declaration'],
    completeness: 45,
    status: 'Missing Data',
    updatedAt: '2026-05-06',
    deadline: { label: 'Jun 12', urgency: 'overdue' },
    retailerRequest: null,
  },
  {
    id: '8',
    name: 'Organic Canvas Tote SS26',
    sku: 'CCT-2026-001',
    po: 'PO-23142',
    category: 'Accessories',
    season: 'SS26',
    cert: 'OCS',
    suppliers: 1,
    supplierNames: ['Dharwad Cotton'],
    outreachEmail: 'yarn@dharwadcotton.in',
    missingTcFields: [],
    completeness: 95,
    status: 'CB Sent',
    updatedAt: '2026-05-05',
    deadline: null,
    retailerRequest: null,
  },
]

export const ALL_PRODUCTS: CatalogProduct[] = [
  ...base,
  ...Array.from({ length: SYNTH_PRODUCTS.length }, (_, k) => buildSynth(k)),
]

export const TOTAL_SKU_COUNT = ALL_PRODUCTS.length
export const PAGE_SIZE = 8

export function getPrimaryOutreachEmail(product: CatalogProduct): string {
  return product.outreachEmail ?? 'suppliers@teddygroup.com'
}

export function tcStatusLabel(status: TcStatus): string {
  if (status === 'CB Sent') return 'Sent to Certifier'
  return status
}
