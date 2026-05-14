import type { Dispatch, SetStateAction } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Cert, TcStatus, CatalogProduct } from '../../data/productsCatalog'
import { cn } from '../../lib/cn'
import { certPillCn } from '../../lib/certColours'
import { StatusBadge } from '../../components/ui/StatusBadge'

export function certPill(cert: Cert, strong: boolean) {
  return cn(certPillCn(cert), strong && 'ring-2 ring-gdcn-blue/35')
}

export function statusPill(status: TcStatus, strong: boolean) {
  const base =
    status === 'TC Ready'
      ? 'bg-emerald-50 text-emerald-800 ring-emerald-200/70'
      : status === 'Validation Pending'
        ? 'bg-amber-50 text-amber-900 ring-amber-200/70'
        : status === 'Missing Data'
          ? 'bg-red-50 text-red-800 ring-red-200/70'
          : status === 'CB Sent'
            ? 'bg-blue-50 text-blue-800 ring-blue-200/70'
            : 'bg-neutral-100 text-neutral-900 ring-neutral-200/70'
  return cn(
    'inline-flex max-w-[170px] rounded-full px-2 py-[2px] text-[11px] font-medium ring-1 ring-inset',
    base,
    strong && 'ring-2 ring-gdcn-blue/35',
  )
}

export function completenessBar(pct: number) {
  const color =
    pct >= 80 ? 'bg-[#16a34a]' : pct >= 50 ? 'bg-[#d97706]' : 'bg-[#dc2626]'
  return (
    <div className="flex items-center gap-2" title={`TC completeness: ${pct}%`}>
      <div className="h-1 w-[88px] overflow-hidden rounded-full bg-neutral-100">
        <div className={cn('h-1 rounded-full', color)} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-micro font-medium tabular-nums text-gdcn-muted">TC {pct}%</span>
    </div>
  )
}

export function actionLabel(status: TcStatus) {
  if (status === 'Missing Data') return 'Send outreach'
  if (status === 'Validation Pending') return 'Review flags'
  if (status === 'TC Ready') return 'Generate packet'
  if (status === 'CB Sent') return 'View packet'
  return 'View passport'
}

export function SupplierPopover({ count, names }: { count: number; names: string[] }) {
  const label = `${count} supplier${count === 1 ? '' : 's'}`
  return (
    <span className="group relative inline-block">
      <button
        type="button"
        className="cursor-default text-[13px] text-gdcn-muted underline-offset-2 hover:underline"
        onClick={(e) => e.stopPropagation()}
      >
        {label}
      </button>
      <span className="pointer-events-none absolute left-0 top-[calc(100%+6px)] z-40 hidden w-[220px] rounded-lg border-[0.5px] border-gdcn-border bg-white p-2 text-[12px] text-gdcn-heading shadow-elevated group-hover:block">
        <div className="text-micro font-semibold text-gdcn-muted">Suppliers</div>
        <ul className="mt-1 space-y-1">
          {names.map((n) => (
            <li key={n} className="truncate">
              {n}
            </li>
          ))}
        </ul>
      </span>
    </span>
  )
}

export function ProductGridView({
  rows,
  selected,
  setSelected,
}: {
  rows: CatalogProduct[]
  selected: Set<string>
  setSelected: Dispatch<SetStateAction<Set<string>>>
}) {
  const navigate = useNavigate()
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 min-[1200px]:grid-cols-4">
      {rows.map((r) => (
        <button
          key={r.id}
          type="button"
          onClick={() => navigate(`/products/${encodeURIComponent(r.sku)}`)}
          className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-3 text-left shadow-card transition hover:shadow-elevated"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate text-[13px] font-semibold text-gdcn-heading">{r.name}</div>
              <div className="mt-0.5 font-mono text-micro text-gdcn-muted">{r.sku}</div>
            </div>
            <input
              type="checkbox"
              checked={selected.has(r.id)}
              onClick={(e) => e.stopPropagation()}
              onChange={() =>
                setSelected((prev) => {
                  const n = new Set(prev)
                  if (n.has(r.id)) n.delete(r.id)
                  else n.add(r.id)
                  return n
                })
              }
              className="mt-0.5 h-3.5 w-3.5 rounded border-gdcn-border"
            />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-1">
            <span className={certPillCn(r.cert)}>{r.cert}</span>
            <StatusBadge variant="tc" status={r.status} />
          </div>
          <div className="mt-3">{completenessBar(r.completeness)}</div>
        </button>
      ))}
    </div>
  )
}
