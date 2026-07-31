import type { Dispatch, MouseEvent, SetStateAction } from 'react'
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
            : 'bg-neutral-100 text-neutral-900 ring-neutral-200/80'
  return cn(
    'inline-flex max-w-[170px] rounded-full px-2 py-[2px] text-[11px] font-medium ring-1 ring-inset',
    base,
    strong && 'ring-2 ring-gdcn-blue/35',
  )
}

export function completenessBar(pct: number, compact = false) {
  const color =
    pct >= 80 ? 'bg-emerald-600' : pct >= 50 ? 'bg-amber-500' : 'bg-red-600'
  return (
    <div
      className={cn('flex items-center', compact ? 'w-[100px] gap-2' : 'w-[112px] gap-2.5')}
      title={`TC completeness ${pct}%`}
    >
      <div className="h-[3px] min-w-0 flex-1 overflow-hidden rounded-full bg-neutral-200/90">
        <div className={cn('h-full rounded-full transition-[width]', color)} style={{ width: `${pct}%` }} />
      </div>
      <span className="w-7 shrink-0 text-right text-[11px] font-medium tabular-nums text-neutral-600">
        {pct}%
      </span>
    </div>
  )
}

export function actionLabel(status: TcStatus) {
  if (status === 'Missing Data') return 'Send outreach'
  if (status === 'Validation Pending') return 'Review flags'
  if (status === 'TC Ready') return 'Generate TC packet'
  if (status === 'CB Sent') return 'View TC packet'
  return 'View TC packet'
}

export function isPrimaryAction(status: TcStatus) {
  return status === 'Missing Data'
}

export function deadlineCell(product: CatalogProduct) {
  if (!product.deadline) {
    return <span className="text-[12px] text-neutral-400">—</span>
  }
  const { label, urgency } = product.deadline
  return (
    <span
      className={cn(
        'inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ring-1 ring-inset',
        urgency === 'overdue'
          ? 'bg-red-50 text-red-800 ring-red-200/50'
          : 'bg-amber-50 text-amber-900 ring-amber-200/50',
      )}
      title={urgency === 'overdue' ? 'Retailer deadline overdue' : 'Retailer deadline upcoming'}
    >
      {label}
    </span>
  )
}

/** Inline retailer tag — sits next to product name, not a whole column of dashes. */
export function retailerTag(request: string | null) {
  if (!request) return null
  const short = request.replace(/\s*req\.?$/i, '').trim()
  return (
    <span className="shrink-0 rounded border border-neutral-200/80 bg-neutral-50 px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-neutral-600">
      {short}
    </span>
  )
}

export function ProductNameCell({ product }: { product: CatalogProduct }) {
  return (
    <div className="min-w-[220px] max-w-[280px]">
      <div className="flex items-center gap-2">
        <span className="truncate text-[13px] font-medium leading-snug text-gdcn-heading">
          {product.name}
        </span>
        {retailerTag(product.retailerRequest)}
      </div>
      <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0 text-[11px] text-gdcn-muted">
        <span className="font-mono text-[10.5px] tracking-tight">{product.sku}</span>
        <span className="text-neutral-300" aria-hidden>
          ·
        </span>
        <span>{product.category}</span>
        <span className="text-neutral-300" aria-hidden>
          ·
        </span>
        <span className="font-medium text-neutral-500">{product.season}</span>
      </div>
    </div>
  )
}

export function RowActionButton({
  status,
  onClick,
}: {
  status: TcStatus
  onClick: (e: MouseEvent) => void
}) {
  const label = actionLabel(status)
  if (isPrimaryAction(status)) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="whitespace-nowrap rounded-md bg-gdcn-blue px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-blue-700"
      >
        {label}
      </button>
    )
  }
  return (
    <button
      type="button"
      onClick={onClick}
      className="whitespace-nowrap text-[12px] font-medium text-gdcn-blue transition hover:text-blue-800 hover:underline"
    >
      {label}
    </button>
  )
}

export function SupplierPopover({ count, names }: { count: number; names: string[] }) {
  const label = String(count)
  return (
    <span className="group relative inline-block">
      <button
        type="button"
        className="text-[12px] tabular-nums text-gdcn-muted underline decoration-neutral-300 underline-offset-2 transition hover:text-gdcn-heading hover:decoration-neutral-400"
        onClick={(e) => e.stopPropagation()}
      >
        {label}
      </button>
      <span className="pointer-events-none absolute left-0 top-[calc(100%+6px)] z-40 hidden min-w-[200px] rounded-md border border-gdcn-border bg-white p-2.5 text-[12px] shadow-[0_8px_30px_rgba(15,23,42,0.12)] group-hover:block">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-gdcn-muted">
          {count} supplier{count === 1 ? '' : 's'}
        </p>
        <ul className="mt-1.5 space-y-1 text-gdcn-heading">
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

export const productsTableTh =
  'px-3 py-2.5 text-left text-[10px] font-semibold uppercase tracking-[0.06em] text-gdcn-muted'

export const productsTableTd = 'px-3 py-2.5 align-middle'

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
          className="rounded-lg border border-gdcn-border bg-white p-3.5 text-left transition hover:border-neutral-300 hover:shadow-[0_2px_8px_rgba(15,23,42,0.06)]"
        >
          <div className="flex items-start justify-between gap-2">
            <ProductNameCell product={r} />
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
              className="mt-1 h-3.5 w-3.5 rounded border-neutral-300"
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-gdcn-border/80 pt-3">
            <div className="flex items-center gap-2">
              <span className={certPillCn(r.cert)}>{r.cert}</span>
              <StatusBadge variant="tc" status={r.status} />
            </div>
            {completenessBar(r.completeness, true)}
          </div>
        </button>
      ))}
    </div>
  )
}
