import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import {
  ChevronDown,
  Filter,
  LayoutGrid,
  List,
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { AppShell } from '../../components/shell/AppShell'
import { TopNav } from '../../components/shell/TopNav'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useSimulatedLoad } from '../../hooks/useSimulatedLoad'
import { useToast } from '../../context/ToastContext'
import { cn } from '../../lib/cn'
import type { Cert, Season, TcStatus, CatalogProduct } from '../../data/productsCatalog'
import {
  ALL_PRODUCTS,
  PAGE_SIZE,
  TOTAL_SKU_COUNT,
  getPrimaryOutreachEmail,
} from '../../data/productsCatalog'
import { CsvImportModal } from '../../components/csv/CsvImportModal'
import {
  OutreachSlideover,
  buildOutreachBody,
} from '../../components/outreach/OutreachSlideover'
import { ProductGridView, certPill, statusPill } from './ProductsViewBits'
import { ProductsDataTable } from './ProductsDataTable'

const CERTS: Cert[] = ['GOTS', 'GRS', 'OCS', 'RCS']
const STATUSES: TcStatus[] = [
  'TC Ready',
  'Validation Pending',
  'Missing Data',
  'CB Sent',
  'Published',
]
const SEASONS: Season[] = ['SS26', 'AW26', 'SS25']

const SKU_TO_WORKFLOW: Record<string, string> = {
  'LOS-2026-004': 'wf1',
  'DJA-2026-011': 'wf2',
  'MWS-2026-009': 'wf3',
  'RPJ-2026-006': 'wf4',
}

type SortKey =
  | 'updated'
  | 'completeAsc'
  | 'completeDesc'
  | 'alpha'
  | 'missing'

function toggle<T>(set: Set<T>, v: T) {
  const n = new Set(set)
  if (n.has(v)) n.delete(v)
  else n.add(v)
  return n
}

function applyFilters(
  rows: CatalogProduct[],
  q: string,
  certs: Set<Cert>,
  statuses: Set<TcStatus>,
  season: Season | null,
) {
  let out = rows
  if (q.trim()) {
    const s = q.trim().toLowerCase()
    out = out.filter((r) => r.name.toLowerCase().includes(s) || r.sku.toLowerCase().includes(s))
  }
  if (certs.size) out = out.filter((r) => certs.has(r.cert))
  if (statuses.size) out = out.filter((r) => statuses.has(r.status))
  if (season) out = out.filter((r) => r.season === season)
  return out
}

function sortRows(rows: CatalogProduct[], key: SortKey) {
  const copy = [...rows]
  if (key === 'updated') {
    copy.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
  } else if (key === 'completeAsc') {
    copy.sort((a, b) => a.completeness - b.completeness)
  } else if (key === 'completeDesc') {
    copy.sort((a, b) => b.completeness - a.completeness)
  } else if (key === 'alpha') {
    copy.sort((a, b) => a.name.localeCompare(b.name))
  } else if (key === 'missing') {
    copy.sort((a, b) => a.completeness - b.completeness)
  }
  return copy
}

function withStatus(
  r: CatalogProduct,
  overrides: Record<string, TcStatus>,
): CatalogProduct {
  const s = overrides[r.id]
  return s ? { ...r, status: s } : r
}

export function ProductsPage() {
  const loaded = useSimulatedLoad(600)
  const navigate = useNavigate()
  const { pushToast } = useToast()
  const [query, setQuery] = useState('')
  const dq = useDebouncedValue(query, 220)

  const [certSet, setCertSet] = useState<Set<Cert>>(new Set())
  const [statusSet, setStatusSet] = useState<Set<TcStatus>>(new Set())
  const [season, setSeason] = useState<Season | null>(null)

  const [sortKey, setSortKey] = useState<SortKey>('updated')
  const [sortOpen, setSortOpen] = useState(false)

  const [view, setView] = useState<'table' | 'grid'>('table')

  const [page, setPage] = useState(1)

  const [selected, setSelected] = useState<Set<string>>(new Set())

  const [menuId, setMenuId] = useState<string | null>(null)
  const [csvOpen, setCsvOpen] = useState(false)
  const [statusOverrides, setStatusOverrides] = useState<Record<string, TcStatus>>({})
  const [outreachRow, setOutreachRow] = useState<CatalogProduct | null>(null)
  const [bulkOutreach, setBulkOutreach] = useState(false)

  const filtered = useMemo(
    () => applyFilters(ALL_PRODUCTS, dq, certSet, statusSet, season),
    [dq, certSet, statusSet, season],
  )
  const sorted = useMemo(() => sortRows(filtered, sortKey), [filtered, sortKey])

  const mergedSorted = useMemo(
    () => sorted.map((r) => withStatus(r, statusOverrides)),
    [sorted, statusOverrides],
  )

  useEffect(() => {
    setPage(1)
  }, [dq, certSet, statusSet, season, sortKey])

  const pageCount = Math.max(1, Math.ceil(mergedSorted.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const pageSlice = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE
    return mergedSorted.slice(start, start + PAGE_SIZE)
  }, [mergedSorted, safePage])

  const gridSlice = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE
    return mergedSorted.slice(start, start + PAGE_SIZE)
  }, [mergedSorted, safePage])

  const allSelectedOnPage =
    pageSlice.length > 0 && pageSlice.every((r) => selected.has(r.id))
  const someSelected = selected.size > 0

  useEffect(() => {
    const onDoc = (e: Event) => {
      if (!menuId) return
      const t = e.target as HTMLElement
      if (t.closest('[data-gdcn-row-menu="true"]')) return
      setMenuId(null)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [menuId])

  const sortLabel: Record<SortKey, string> = {
    updated: 'Last updated',
    completeAsc: 'Completeness ↑',
    completeDesc: 'Completeness ↓',
    alpha: 'Alphabetical',
    missing: 'Most missing',
  }

  const clearAllFilters = () => {
    setQuery('')
    setCertSet(new Set())
    setStatusSet(new Set())
    setSeason(null)
  }

  const bulkProducts = useMemo(
    () => ALL_PRODUCTS.filter((p) => selected.has(p.id)),
    [selected],
  )

  const bulkMissing = useMemo(() => {
    const set = new Set<string>()
    for (const p of bulkProducts) {
      for (const f of p.missingTcFields ?? []) set.add(f)
    }
    return [...set]
  }, [bulkProducts])

  const primaryBulkEmail =
    bulkProducts[0] ? getPrimaryOutreachEmail(bulkProducts[0]) : ''

  const handleRowAction = (r: CatalogProduct, e: { stopPropagation(): void }) => {
    e.stopPropagation()
    if (r.status === 'Missing Data') {
      setOutreachRow(r)
      return
    }
    if (r.status === 'Validation Pending') {
      const wf = SKU_TO_WORKFLOW[r.sku]
      navigate('/validation', { state: wf ? { openWorkflow: wf } : undefined })
      return
    }
    if (r.status === 'TC Ready') {
      const wf = SKU_TO_WORKFLOW[r.sku]
      navigate('/validation', { state: wf ? { openWorkflow: wf } : undefined })
      return
    }
    navigate(`/products/${encodeURIComponent(r.sku)}`)
  }

  const emptyFiltered = loaded && sorted.length === 0

  return (
    <AppShell>
      <TopNav alertCount={7} />

      <div className="flex-1 overflow-y-auto">
        <div className="space-y-4 p-4 lg:p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div>
              <h1 className="text-[17px] font-semibold tracking-tight text-gdcn-heading">
                Products
              </h1>
              <p className="mt-0.5 text-[12px] text-gdcn-muted">48 SKUs — SS26 collection</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="rounded-md bg-gdcn-blue px-3 py-2 text-[12px] font-semibold text-white shadow-card transition hover:bg-blue-700"
                onClick={() => setCsvOpen(true)}
              >
                Upload CSV
              </button>
              <button
                type="button"
                className="rounded-md border-[0.5px] border-gdcn-border bg-white px-3 py-2 text-[12px] font-semibold text-gdcn-heading shadow-card transition hover:shadow-elevated"
                onClick={() => console.log('add product manually')}
              >
                <span className="inline-flex items-center gap-1">
                  <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                  Add product manually
                </span>
              </button>
            </div>
          </div>

          <div
            className={cn(
              'sticky top-0 z-20 -mx-4 border-b border-gdcn-border bg-white/90 px-4 py-3 backdrop-blur lg:-mx-5 lg:px-5',
            )}
          >
            <div className="flex flex-col gap-3 min-[1200px]:flex-row min-[1200px]:items-center min-[1200px]:justify-between">
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <div className="flex h-9 w-full max-w-[420px] items-center gap-2 rounded-lg border-[0.5px] border-transparent bg-[#f3f4f6] px-3">
                  <Search className="h-4 w-4 text-gdcn-muted" strokeWidth={1.75} />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by product name or SKU…"
                    className="w-full bg-transparent text-[13px] text-gdcn-heading placeholder:text-gdcn-muted outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {CERTS.map((c) => {
                    const on = certSet.has(c)
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setCertSet((s) => toggle(s, c))}
                        className={cn(
                          'rounded-full px-2.5 py-1 text-micro font-semibold ring-1 ring-inset transition',
                          on ? certPill(c, true) : 'bg-white text-gdcn-muted ring-gdcn-border',
                        )}
                      >
                        {c}
                      </button>
                    )
                  })}
                </div>

                <div className="hidden h-5 w-px bg-gdcn-border min-[1200px]:block" />

                <div className="flex flex-wrap gap-1.5">
                  {STATUSES.map((s) => {
                    const on = statusSet.has(s)
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setStatusSet((x) => toggle(x, s))}
                        className={cn(
                          'rounded-full px-2.5 py-1 text-micro font-semibold ring-1 ring-inset transition',
                          on ? statusPill(s, true) : 'bg-white text-gdcn-muted ring-gdcn-border',
                        )}
                      >
                        {s}
                      </button>
                    )
                  })}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {SEASONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSeason((cur) => (cur === s ? null : s))}
                      className={cn(
                        'rounded-full px-2.5 py-1 text-micro font-semibold ring-1 ring-inset transition',
                        season === s
                          ? 'bg-neutral-900 text-white ring-neutral-900'
                          : 'bg-white text-gdcn-muted ring-gdcn-border hover:text-gdcn-heading',
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setSortOpen((v) => !v)}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border-[0.5px] border-gdcn-border bg-white px-2.5 text-[12px] font-semibold text-gdcn-heading shadow-card"
                  >
                    {sortLabel[sortKey]}
                    <ChevronDown className="h-4 w-4 text-gdcn-muted" />
                  </button>
                  {sortOpen ? (
                    <div className="absolute right-0 z-30 mt-1 w-48 rounded-lg border-[0.5px] border-gdcn-border bg-white p-1 shadow-elevated">
                      {(Object.keys(sortLabel) as SortKey[]).map((k) => (
                        <button
                          key={k}
                          type="button"
                          className={cn(
                            'flex w-full rounded-md px-2 py-1.5 text-left text-[12px] font-medium transition',
                            sortKey === k ? 'bg-blue-50 text-gdcn-blue' : 'hover:bg-neutral-50',
                          )}
                          onClick={() => {
                            setSortKey(k)
                            setSortOpen(false)
                          }}
                        >
                          {sortLabel[k]}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div className="ml-auto flex items-center rounded-lg border-[0.5px] border-gdcn-border bg-white p-0.5 shadow-card">
                  <button
                    type="button"
                    className={cn(
                      'grid h-8 w-9 place-items-center rounded-md transition',
                      view === 'table' ? 'bg-[#f3f4f6] text-gdcn-heading' : 'text-gdcn-muted',
                    )}
                    onClick={() => setView('table')}
                    aria-label="Table view"
                  >
                    <List className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    className={cn(
                      'grid h-8 w-9 place-items-center rounded-md transition',
                      view === 'grid' ? 'bg-[#f3f4f6] text-gdcn-heading' : 'text-gdcn-muted',
                    )}
                    onClick={() => setView('grid')}
                    aria-label="Grid view"
                  >
                    <LayoutGrid className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-2 text-[12px] font-medium text-gdcn-muted">
              {sorted.length === TOTAL_SKU_COUNT ? (
                <>
                  Showing{' '}
                  <span className="tabular-nums text-gdcn-heading">{TOTAL_SKU_COUNT}</span> products
                </>
              ) : (
                <>
                  Showing{' '}
                  <span className="tabular-nums text-gdcn-heading">{sorted.length}</span> of{' '}
                  <span className="tabular-nums text-gdcn-heading">{TOTAL_SKU_COUNT}</span> products
                </>
              )}
            </div>
          </div>

          {!loaded ? (
            <div className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-4 shadow-card">
              <div className="h-4 w-40 animate-pulse rounded bg-neutral-200/80" />
              <div className="mt-3 space-y-2">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="h-9 animate-pulse rounded bg-neutral-200/70" />
                ))}
              </div>
            </div>
          ) : emptyFiltered ? (
            <div className="rounded-lg border-[0.5px] border-gdcn-border bg-white px-6 py-12 text-center shadow-card">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f3f4f6] text-gdcn-muted">
                <Filter className="h-6 w-6" strokeWidth={1.75} />
              </div>
              <div className="mt-3 text-[15px] font-semibold text-gdcn-heading">
                No products match your filters
              </div>
              <p className="mt-1 text-[13px] text-gdcn-muted">
                Try adjusting your search or clearing filters
              </p>
              <button
                type="button"
                className="mt-4 rounded-md bg-gdcn-blue px-4 py-2 text-[12px] font-semibold text-white shadow-card"
                onClick={clearAllFilters}
              >
                Clear all filters
              </button>
            </div>
          ) : view === 'table' ? (
            <div className="overflow-hidden rounded-lg border border-gdcn-border bg-white">
              <ProductsDataTable
                rows={pageSlice}
                selected={selected}
                allSelectedOnPage={allSelectedOnPage}
                onTogglePageSelect={() => {
                  setSelected((prev) => {
                    const n = new Set(prev)
                    if (allSelectedOnPage) {
                      pageSlice.forEach((r) => n.delete(r.id))
                    } else {
                      pageSlice.forEach((r) => n.add(r.id))
                    }
                    return n
                  })
                }}
                onToggleRow={(id) =>
                  setSelected((prev) => {
                    const n = new Set(prev)
                    if (n.has(id)) n.delete(id)
                    else n.add(id)
                    return n
                  })
                }
                onRowClick={(sku) => navigate(`/products/${encodeURIComponent(sku)}`)}
                onRowAction={handleRowAction}
                menuId={menuId}
                onMenuToggle={(id) => setMenuId((v) => (v === id ? null : id))}
                onMenuAction={(act, product) => {
                  setMenuId(null)
                  if (act === 'Edit') navigate(`/products/${encodeURIComponent(product.sku)}`)
                }}
              />

              <div className="flex items-center justify-between gap-3 border-t border-gdcn-border bg-neutral-50/50 px-4 py-2.5">
                <div className="text-[12px] text-gdcn-muted">
                  Showing{' '}
                  <span className="font-mono tabular-nums text-gdcn-heading">
                    {(safePage - 1) * PAGE_SIZE + 1}–
                    {Math.min(safePage * PAGE_SIZE, mergedSorted.length)}
                  </span>{' '}
                  of <span className="tabular-nums text-gdcn-heading">{TOTAL_SKU_COUNT}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    className="inline-flex h-8 items-center gap-1 rounded-md border-[0.5px] border-gdcn-border bg-white px-2 text-[12px] font-semibold text-gdcn-heading shadow-card disabled:opacity-40"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Prev
                  </button>
                  <button
                    type="button"
                    className="inline-flex h-8 items-center gap-1 rounded-md border-[0.5px] border-gdcn-border bg-white px-2 text-[12px] font-semibold text-gdcn-heading shadow-card disabled:opacity-40"
                    disabled={safePage >= pageCount}
                    onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <ProductGridView rows={gridSlice} selected={selected} setSelected={setSelected} />
          )}
        </div>
      </div>

      <CsvImportModal
        open={csvOpen}
        onClose={() => setCsvOpen(false)}
        onImported={() => pushToast('success', '48 products imported successfully')}
      />

      <OutreachSlideover
        open={outreachRow !== null}
        onClose={() => setOutreachRow(null)}
        draft={
          outreachRow
            ? {
                toEmail: getPrimaryOutreachEmail(outreachRow),
                subject: `Compliance data request — ${outreachRow.name} / ${outreachRow.po}`,
                body: buildOutreachBody(
                  outreachRow.name,
                  outreachRow.missingTcFields ?? [],
                ),
              }
            : { toEmail: '', subject: '', body: '' }
        }
        onSend={() => {
          if (!outreachRow) return
          const primary = outreachRow.supplierNames[0] ?? 'supplier'
          setStatusOverrides((m) => ({ ...m, [outreachRow.id]: 'Validation Pending' }))
          pushToast('success', `Outreach sent to ${primary}`)
        }}
      />

      <OutreachSlideover
        open={bulkOutreach}
        onClose={() => setBulkOutreach(false)}
        draft={{
          toEmail: primaryBulkEmail,
          subject: `Compliance data request — ${bulkProducts.length} SKUs (bulk)`,
          body: buildOutreachBody(
            bulkProducts.map((p) => `${p.name} (${p.sku})`).join(', '),
            bulkMissing,
          ),
        }}
        onSend={() => {
          const name = bulkProducts[0]?.supplierNames[0] ?? 'suppliers'
          pushToast('success', `Outreach sent to ${name}`)
          setBulkOutreach(false)
        }}
      />

      <AnimatePresence>
        {someSelected ? (
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-5 left-1/2 z-[55] flex w-[min(640px,calc(100vw-2rem))] -translate-x-1/2 items-center justify-between gap-4 rounded-lg border border-gdcn-border bg-white px-4 py-2.5 shadow-[0_12px_40px_rgba(15,23,42,0.14)]"
          >
            <div className="text-[13px] font-semibold text-gdcn-heading">
              {selected.size} selected
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="rounded-md bg-gdcn-blue px-3 py-1.5 text-[12px] font-semibold text-white shadow-card"
                onClick={() => setBulkOutreach(true)}
              >
                Send outreach to all ({selected.size})
              </button>
              <button
                type="button"
                className="rounded-md border-[0.5px] border-gdcn-border bg-white px-3 py-1.5 text-[12px] font-semibold text-gdcn-heading shadow-card"
                onClick={() =>
                  pushToast('success', `Exported ${selected.size} products (demo)`)
                }
              >
                Export CSV
              </button>
              <button
                type="button"
                className="rounded-md border-[0.5px] border-red-200 bg-red-50 px-3 py-1.5 text-[12px] font-semibold text-gdcn-red shadow-card"
                onClick={() => pushToast('warning', 'Bulk delete is disabled in demo')}
              >
                Delete
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </AppShell>
  )
}
