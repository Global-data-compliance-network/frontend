export type Cert = 'GOTS' | 'GRS' | 'OCS' | 'RCS'
export type TcStatus =
  | 'TC Ready'
  | 'Validation Pending'
  | 'Missing Data'
  | 'CB Sent'
  | 'Published'

export type Season = 'SS26' | 'AW26' | 'SS25'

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
  /** DPP / passport completeness % — distinct from TC completeness. */
  dppCompleteness: number
  status: TcStatus
  updatedAt: string
  outreachEmail?: string
  missingTcFields?: string[]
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
    dppCompleteness: 75,
    status: 'TC Ready',
    updatedAt: '2026-05-12',
  },
  {
    id: '2',
    name: 'Denim jacket AW26',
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
    dppCompleteness: 68,
    status: 'Validation Pending',
    updatedAt: '2026-05-11',
  },
  {
    id: '3',
    name: 'Organic cotton tee SS26',
    sku: 'OCT-2026-007',
    po: 'PO-23167',
    category: 'Basics',
    season: 'SS26',
    cert: 'GOTS',
    suppliers: 2,
    supplierNames: ['Green Textile BD', 'Dharwad Cotton'],
    outreachEmail: 'sourcing@greentextilebd.com',
    missingTcFields: [
      'Product category code (HS)',
      'Spinning lot references',
      'Finishing chemical declaration',
    ],
    completeness: 61,
    dppCompleteness: 55,
    status: 'Missing Data',
    updatedAt: '2026-05-10',
  },
  {
    id: '4',
    name: 'Recycled nylon puffer AW26',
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
    dppCompleteness: 40,
    status: 'Missing Data',
    updatedAt: '2026-05-09',
  },
  {
    id: '5',
    name: 'Merino wool sweater AW26',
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
    dppCompleteness: 72,
    status: 'TC Ready',
    updatedAt: '2026-05-08',
  },
  {
    id: '6',
    name: 'Linen trousers SS26',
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
    dppCompleteness: 65,
    status: 'Validation Pending',
    updatedAt: '2026-05-07',
  },
  {
    id: '7',
    name: 'Recycled polyester jacket AW26',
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
    dppCompleteness: 38,
    status: 'Missing Data',
    updatedAt: '2026-05-06',
  },
  {
    id: '8',
    name: 'Cotton canvas tote SS26',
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
    dppCompleteness: 82,
    status: 'CB Sent',
    updatedAt: '2026-05-05',
  },
]

function synth(i: number): CatalogProduct {
  const certs: Cert[] = ['GOTS', 'GRS', 'OCS', 'RCS']
  const statuses: TcStatus[] = [
    'TC Ready',
    'Validation Pending',
    'Missing Data',
    'CB Sent',
    'Published',
  ]
  const seasons: Season[] = ['SS26', 'AW26', 'SS25']
  const cert = certs[i % 4]
  const status = statuses[i % 5]
  const season = seasons[i % 3]
  const n = i + 9
  return {
    id: `gen-${n}`,
    name: `Portfolio SKU ${season} #${n}`,
    sku: `GEN-2026-${String(n).padStart(3, '0')}`,
    po: `PO-${23000 + n}`,
    category: 'General',
    season,
    cert,
    suppliers: (n % 4) + 1,
    supplierNames: ['Porto Mills', 'Green Textile BD'].slice(0, (n % 4) + 1),
    outreachEmail: 'ops@portomills.pt',
    missingTcFields:
      status === 'Missing Data' ? ['Certificate reference', 'Lot codes'] : [],
    completeness: 30 + (n * 7) % 65,
    dppCompleteness: 25 + (n * 3) % 55,
    status,
    updatedAt: '2026-04-20',
  }
}

export const ALL_PRODUCTS: CatalogProduct[] = [...base, ...Array.from({ length: 40 }, (_, k) => synth(k))]

export const PAGE_SIZE = 8

export function getPrimaryOutreachEmail(product: CatalogProduct): string {
  return product.outreachEmail ?? 'suppliers@teddygroup.com'
}
