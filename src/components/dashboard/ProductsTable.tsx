import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Folder } from 'lucide-react'
import { cn } from '../../lib/cn'
import { certPillCn } from '../../lib/certColours'
import { StatusBadge } from '../ui/StatusBadge'
import {
  ALL_PRODUCTS,
  type CatalogProduct,
  type TcStatus,
} from '../../data/productsCatalog'
import { DashboardOutreachModal } from './DashboardOutreachModal'
import { useToast } from '../../context/ToastContext'

const DASHBOARD_SKUS = [
  'LOS-2026-004',
  'DJA-2026-011',
  'OCT-2026-007',
  'RNP-2026-003',
] as const

const OUTREACH_FIELDS: Record<string, string[]> = {
  'OCT-2026-007': [
    'Recycled content %',
    'Country of origin',
    'GOTS certificate number',
  ],
  'RNP-2026-003': [
    'Recycled content %',
    'Country of origin',
    'GRS transaction certificate reference',
  ],
}

function completenessColor(pct: number) {
  if (pct >= 80) return 'bg-gdcn-green'
  if (pct >= 50) return 'bg-gdcn-amber'
  return 'bg-gdcn-red'
}

export function ProductsTable() {
  const navigate = useNavigate()
  const { pushToast } = useToast()
  const [statusMap, setStatusMap] = useState<Record<string, TcStatus>>({})
  const [outreach, setOutreach] = useState<CatalogProduct | null>(null)

  const rows = useMemo(() => {
    return DASHBOARD_SKUS.map((sku) => ALL_PRODUCTS.find((p) => p.sku === sku)).filter(
      (p): p is CatalogProduct => Boolean(p),
    )
  }, [])

  return (
    <>
      <div className="rounded-lg border-[0.5px] border-gdcn-border bg-white shadow-card">
        <div className="flex items-center justify-between border-b border-gdcn-border px-3 py-2.5">
          <div className="text-[13px] font-semibold text-gdcn-heading">Portfolio</div>
          <button
            type="button"
            className="flex items-center gap-0.5 text-[12px] font-medium text-gdcn-blue hover:underline"
            onClick={() => navigate('/products')}
          >
            View all →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-[860px] w-full border-collapse">
            <thead>
              <tr className="text-left text-micro font-medium text-gdcn-muted">
                <th className="border-b border-gdcn-border px-3 py-2 font-medium">Product</th>
                <th className="border-b border-gdcn-border px-3 py-2 font-medium">Cert</th>
                <th className="border-b border-gdcn-border px-3 py-2 font-medium">Suppliers</th>
                <th
                  className="border-b border-gdcn-border px-3 py-2 font-medium"
                  title="Transaction certificate data completeness"
                >
                  TC completeness
                </th>
                <th className="border-b border-gdcn-border px-3 py-2 font-medium">TC Status</th>
                <th className="border-b border-gdcn-border px-3 py-2 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const selected = r.sku === 'LOS-2026-004'
                const status = statusMap[r.id] ?? r.status
                const n = r.suppliers
                const supLabel = `${n} supplier${n === 1 ? '' : 's'}`
                return (
                  <tr
                    key={r.sku}
                    onClick={() => navigate(`/products/${encodeURIComponent(r.sku)}`)}
                    className={cn(
                      'cursor-pointer text-table text-gdcn-heading transition',
                      'hover:bg-neutral-50',
                      selected && 'bg-blue-50/60',
                    )}
                  >
                    <td className="border-b border-gdcn-border px-3 py-2.5 align-middle">
                      <div className="flex items-center gap-2">
                        <div className="grid h-7 w-7 place-items-center rounded-md border-[0.5px] border-gdcn-border bg-[#f3f4f6]">
                          <Folder className="h-4 w-4 text-gdcn-blue" strokeWidth={1.75} />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate font-medium">{r.name}</div>
                          <div className="font-mono text-micro text-gdcn-muted">{r.sku}</div>
                        </div>
                      </div>
                    </td>
                    <td className="border-b border-gdcn-border px-3 py-2.5 align-middle">
                      <span className={certPillCn(r.cert)}>{r.cert}</span>
                    </td>
                    <td className="border-b border-gdcn-border px-3 py-2.5 align-middle">
                      <span className="text-[13px] text-gdcn-muted">{supLabel}</span>
                    </td>
                    <td
                      className="border-b border-gdcn-border px-3 py-2.5 align-middle"
                      title={`TC completeness: ${r.completeness}%`}
                    >
                      <div className="flex items-center gap-2">
                        <div className="h-1 w-[88px] max-w-[40vw] overflow-hidden rounded-full bg-neutral-100">
                          <div
                            className={cn('h-1 rounded-full', completenessColor(r.completeness))}
                            style={{ width: `${r.completeness}%` }}
                          />
                        </div>
                        <span className="text-micro font-medium tabular-nums text-gdcn-muted">
                          TC {r.completeness}%
                        </span>
                      </div>
                    </td>
                    <td className="border-b border-gdcn-border px-3 py-2.5 align-middle">
                      <StatusBadge variant="tc" status={status} />
                    </td>
                    <td className="border-b border-gdcn-border px-3 py-2.5 align-middle">
                      {status === 'Missing Data' ? (
                        <button
                          type="button"
                          className="rounded-md bg-gdcn-blue px-2 py-1 text-micro font-semibold text-white shadow-card transition hover:bg-blue-700"
                          onClick={(e) => {
                            e.stopPropagation()
                            setOutreach(r)
                          }}
                        >
                          Send outreach
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="rounded-md border-[0.5px] border-gdcn-border bg-white px-2 py-1 text-micro font-semibold text-gdcn-heading shadow-card transition hover:bg-neutral-50"
                          onClick={(e) => {
                            e.stopPropagation()
                            navigate(`/products/${encodeURIComponent(r.sku)}`)
                          }}
                        >
                          Open
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <DashboardOutreachModal
        open={outreach !== null}
        productName={outreach?.name ?? ''}
        supplierName={outreach?.supplierNames[0] ?? 'supplier'}
        missingFields={
          outreach
            ? (OUTREACH_FIELDS[outreach.sku] ??
              outreach.missingTcFields ?? [
                'Recycled content %',
                'Country of origin',
                'Certificate reference',
              ])
            : []
        }
        onClose={() => setOutreach(null)}
        onSend={() => {
          if (!outreach) return
          const name = outreach.supplierNames[0] ?? 'supplier'
          setStatusMap((m) => ({ ...m, [outreach.id]: 'Validation Pending' }))
          pushToast('success', `Outreach sent to ${name}`)
        }}
      />
    </>
  )
}
