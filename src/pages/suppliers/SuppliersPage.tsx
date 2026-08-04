import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown, MoreHorizontal, Search, Plus, FileText, Image as ImageIcon } from 'lucide-react'
import { AppShell } from '../../components/shell/AppShell'
import { TopNav } from '../../components/shell/TopNav'
import { AppSlideover } from '../../components/ui/AppSlideover'
import { AppModal } from '../../components/ui/AppModal'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useSimulatedLoad } from '../../hooks/useSimulatedLoad'
import { useToast } from '../../context/ToastContext'
import { certPillCn } from '../../lib/certColours'
import { cn } from '../../lib/cn'
import { StatusBadge } from '../../components/ui/StatusBadge'
import type { Cert } from '../../data/productsCatalog'
import {
  COUNTRY_FILTERS,
  STATUS_FILTERS,
  SUPPLIER_ROWS,
  type SupplierRow,
  type SupplierStatus,
  getSupplierExtra,
  getSupplierOutreach,
  materialsForSupplier,
} from './suppliersData'

const FLAG_BY_COUNTRY: Record<string, string> = {
  Bangladesh: '🇧🇩',
  Portugal: '🇵🇹',
  Italy: '🇮🇹',
  India: '🇮🇳',
  China: '🇨🇳',
}

type SortKey = 'name' | 'country' | 'rateDesc' | 'rateAsc' | 'last'

function statusPill(s: SupplierStatus) {
  if (s === 'Responded') return 'bg-emerald-50 text-emerald-800 ring-emerald-200/70'
  if (s === 'Pending') return 'bg-amber-50 text-amber-900 ring-amber-200/70'
  return 'bg-red-50 text-red-800 ring-red-200/70'
}

function rateColor(n: number) {
  if (n >= 80) return 'text-emerald-700'
  if (n >= 50) return 'text-amber-800'
  return 'text-gdcn-red'
}

export function SuppliersPage() {
  const loaded = useSimulatedLoad(600)
  const { pushToast } = useToast()
  const [q, setQ] = useState('')
  const dq = useDebouncedValue(q, 200)
  const [countries, setCountries] = useState<Set<string>>(new Set())
  const [statuses, setStatuses] = useState<Set<SupplierStatus>>(new Set())
  const [sortKey, setSortKey] = useState<SortKey>('name')
  const [sortOpen, setSortOpen] = useState(false)
  const [menuId, setMenuId] = useState<string | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [detailTab, setDetailTab] = useState<'profile' | 'certs' | 'outreach'>('profile')
  const [rows, setRows] = useState<SupplierRow[]>(SUPPLIER_ROWS)
  const [outreachMap, setOutreachMap] = useState(() =>
    Object.fromEntries(SUPPLIER_ROWS.map((r) => [r.id, getSupplierOutreach(r)])),
  )
  const [addOpen, setAddOpen] = useState(false)
  const [addForm, setAddForm] = useState({ name: '', country: COUNTRY_FILTERS[0] as string, email: '' })
  const timersRef = useRef<number[]>([])

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t))
    }
  }, [])

  function sendOutreach(row: SupplierRow) {
    const current = outreachMap[row.id] ?? getSupplierOutreach(row)
    setOutreachMap((prev) => ({
      ...prev,
      [row.id]: { ...(prev[row.id] ?? getSupplierOutreach(row)), sentAt: 'Just now' },
    }))
    pushToast('success', `Outreach sent to ${row.name}`)
    if (current.replied) return
    const timer = window.setTimeout(() => {
      setRows((prev) =>
        prev.map((x) => (x.id === row.id ? { ...x, status: 'Responded', lastContacted: 'Just now' } : x)),
      )
      const materials = materialsForSupplier(row)
      setOutreachMap((prev) => ({
        ...prev,
        [row.id]: {
          ...(prev[row.id] ?? getSupplierOutreach(row)),
          replied: true,
          repliedAt: 'Just now',
          replyMessage: `Hi team, attached are the requested documents for ${row.name}. Happy to answer any follow-up questions.`,
          materials,
        },
      }))
      pushToast(
        'success',
        `${row.name} replied with ${materials.length} document${materials.length === 1 ? '' : 's'} — now visible to your brand team`,
      )
    }, 2600)
    timersRef.current.push(timer)
  }

  function handleAddSupplier() {
    const name = addForm.name.trim()
    if (!name) return
    const id = `new-${Date.now()}`
    const newRow: SupplierRow = {
      id,
      name,
      flag: FLAG_BY_COUNTRY[addForm.country] ?? '🌍',
      country: addForm.country,
      productsCount: 0,
      productNames: [],
      certs: [],
      responseRate: 0,
      lastContacted: 'Never',
      status: 'Pending',
    }
    setRows((prev) => [newRow, ...prev])
    setOutreachMap((prev) => ({
      ...prev,
      [id]: {
        ...getSupplierOutreach(newRow),
        toEmail: addForm.email.trim() || `sourcing@${name.toLowerCase().replace(/\s+/g, '')}.com`,
      },
    }))
    setAddOpen(false)
    setAddForm({ name: '', country: COUNTRY_FILTERS[0] as string, email: '' })
    pushToast('success', `${name} added — send them an outreach request to start collecting documents`)
  }

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      const t = e.target as HTMLElement
      if (!menuId) return
      if (t.closest('[data-supp-menu="true"]')) return
      setMenuId(null)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [menuId])

  const filtered = useMemo(() => {
    let out = [...rows]
    if (dq.trim()) {
      const s = dq.toLowerCase()
      out = out.filter((r) => r.name.toLowerCase().includes(s) || r.country.toLowerCase().includes(s))
    }
    if (countries.size) out = out.filter((r) => countries.has(r.country))
    if (statuses.size) out = out.filter((r) => statuses.has(r.status))
    if (sortKey === 'name') out.sort((a, b) => a.name.localeCompare(b.name))
    if (sortKey === 'country') out.sort((a, b) => a.country.localeCompare(b.country))
    if (sortKey === 'rateDesc') out.sort((a, b) => b.responseRate - a.responseRate)
    if (sortKey === 'rateAsc') out.sort((a, b) => a.responseRate - b.responseRate)
    if (sortKey === 'last') out.sort((a, b) => a.lastContacted.localeCompare(b.lastContacted))
    return out
  }, [rows, dq, countries, statuses, sortKey])

  const active = activeId ? rows.find((r) => r.id === activeId) ?? null : null
  const extra = active ? getSupplierExtra(active) : null
  const outreach = active ? outreachMap[active.id] ?? getSupplierOutreach(active) : null

  return (
    <AppShell>
      <TopNav alertCount={7} />

      <div className="flex-1 overflow-y-auto">
        <div className="space-y-4 p-4 lg:p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div>
              <h1 className="text-[17px] font-semibold tracking-tight text-gdcn-heading">Suppliers</h1>
              <p className="mt-0.5 text-[12px] text-gdcn-muted">32 active suppliers across 8 countries</p>
            </div>
            <button
              type="button"
              className="rounded-md border-[0.5px] border-gdcn-border bg-white px-3 py-2 text-[12px] font-semibold text-gdcn-heading shadow-card transition hover:shadow-elevated"
              onClick={() => setAddOpen(true)}
            >
              <span className="inline-flex items-center gap-1">
                <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                Add supplier manually
              </span>
            </button>
          </div>

          <div className="sticky top-0 z-20 -mx-4 border-b border-gdcn-border bg-white/90 px-4 py-3 backdrop-blur lg:-mx-5 lg:px-5">
            <div className="flex flex-col gap-3 min-[1200px]:flex-row min-[1200px]:items-center min-[1200px]:justify-between">
              <div className="flex h-9 w-full max-w-[360px] items-center gap-2 rounded-lg bg-[#f3f4f6] px-3">
                <Search className="h-4 w-4 text-gdcn-muted" strokeWidth={1.75} />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search suppliers…"
                  className="w-full bg-transparent text-[13px] text-gdcn-heading placeholder:text-gdcn-muted outline-none"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {COUNTRY_FILTERS.map((c) => {
                  const on = countries.has(c)
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() =>
                        setCountries((prev) => {
                          const n = new Set(prev)
                          if (n.has(c)) n.delete(c)
                          else n.add(c)
                          return n
                        })
                      }
                      className={cn(
                        'rounded-full px-2.5 py-1 text-micro font-semibold ring-1 ring-inset transition',
                        on ? 'bg-neutral-900 text-white ring-neutral-900' : 'bg-white text-gdcn-muted ring-gdcn-border',
                      )}
                    >
                      {c}
                    </button>
                  )
                })}
                <div className="hidden h-5 w-px bg-gdcn-border min-[1200px]:block" />
                {STATUS_FILTERS.map((s) => {
                  const on = statuses.has(s)
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() =>
                        setStatuses((prev) => {
                          const n = new Set(prev)
                          if (n.has(s)) n.delete(s)
                          else n.add(s)
                          return n
                        })
                      }
                      className={cn(
                        'rounded-full px-2.5 py-1 text-micro font-semibold ring-1 ring-inset transition',
                        on ? cn(statusPill(s), 'ring-2') : 'bg-white text-gdcn-muted ring-gdcn-border',
                      )}
                    >
                      {s}
                    </button>
                  )
                })}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setSortOpen((v) => !v)}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border-[0.5px] border-gdcn-border bg-white px-2.5 text-[12px] font-semibold shadow-card"
                  >
                    Sort
                    <ChevronDown className="h-4 w-4 text-gdcn-muted" />
                  </button>
                  {sortOpen ? (
                    <div className="absolute right-0 z-30 mt-1 w-48 rounded-lg border-[0.5px] border-gdcn-border bg-white p-1 shadow-elevated">
                      {(
                        [
                          ['name', 'Name A–Z'],
                          ['country', 'Country A–Z'],
                          ['rateDesc', 'Response rate ↓'],
                          ['rateAsc', 'Response rate ↑'],
                          ['last', 'Last contacted'],
                        ] as const
                      ).map(([k, label]) => (
                        <button
                          key={k}
                          type="button"
                          className="flex w-full rounded-md px-2 py-1.5 text-left text-[12px] font-medium hover:bg-neutral-50"
                          onClick={() => {
                            setSortKey(k as SortKey)
                            setSortOpen(false)
                            console.log('sort', k)
                          }}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          {!loaded ? (
            <div className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-3 shadow-card">
              <div className="h-4 w-48 animate-gdcn-shimmer rounded bg-neutral-200/75" />
              <div className="mt-3 space-y-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-10 animate-gdcn-shimmer rounded bg-neutral-200/70" />
                ))}
              </div>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden rounded-lg border-[0.5px] border-gdcn-border bg-white shadow-card"
            >
              <div className="overflow-x-auto">
                <table className="min-w-[1060px] w-full border-collapse">
                  <thead className="bg-[#fafafa] text-left text-micro font-semibold text-gdcn-muted">
                    <tr>
                      <th className="border-b border-gdcn-border px-3 py-2">Supplier name</th>
                      <th className="border-b border-gdcn-border px-3 py-2">Country</th>
                      <th className="border-b border-gdcn-border px-3 py-2">Active products</th>
                      <th className="border-b border-gdcn-border px-3 py-2">Certifications held</th>
                      <th className="border-b border-gdcn-border px-3 py-2">Response rate</th>
                      <th className="border-b border-gdcn-border px-3 py-2">Last contacted</th>
                      <th className="border-b border-gdcn-border px-3 py-2">Status</th>
                      <th className="border-b border-gdcn-border px-3 py-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((r) => (
                      <tr
                        key={r.id}
                        onClick={() => {
                          setActiveId(r.id)
                          setDetailTab('profile')
                        }}
                        className="cursor-pointer text-[13px] text-gdcn-heading transition hover:bg-neutral-50"
                      >
                        <td className="border-b border-gdcn-border px-3 py-2.5">
                          <span className="font-semibold hover:underline">{r.name}</span>
                        </td>
                        <td className="border-b border-gdcn-border px-3 py-2.5 text-gdcn-muted">
                          <span className="text-gdcn-heading">
                            {r.flag} {r.country}
                          </span>
                        </td>
                        <td className="border-b border-gdcn-border px-3 py-2.5">
                          <span className="group relative inline-block text-gdcn-muted">
                            <button
                              type="button"
                              className="cursor-default text-[13px] hover:underline"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {r.productsCount} products
                            </button>
                            <span className="pointer-events-none absolute left-0 top-[calc(100%+6px)] z-40 hidden w-[220px] rounded-lg border-[0.5px] border-gdcn-border bg-white p-2 text-[12px] shadow-elevated group-hover:block">
                              <div className="text-micro font-semibold text-gdcn-muted">Products</div>
                              <ul className="mt-1 max-h-40 space-y-1 overflow-y-auto">
                                {r.productNames.map((p) => (
                                  <li key={p} className="truncate">
                                    {p}
                                  </li>
                                ))}
                              </ul>
                            </span>
                          </span>
                        </td>
                        <td className="border-b border-gdcn-border px-3 py-2.5">
                          <div className="flex flex-wrap gap-1">
                            {r.certs.map((c) => (
                              <span
                                key={`${r.id}-${c.label}`}
                                className={cn(
                                  certPillCn(c.label as Cert),
                                  c.expired && 'opacity-70 ring-1 ring-red-300',
                                )}
                              >
                                {c.label}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="border-b border-gdcn-border px-3 py-2.5">
                          <span className={cn('font-semibold tabular-nums', rateColor(r.responseRate))}>
                            {r.responseRate}%
                          </span>
                        </td>
                        <td className="border-b border-gdcn-border px-3 py-2.5 text-[12px] text-gdcn-muted">
                          {r.lastContacted}
                        </td>
                        <td className="border-b border-gdcn-border px-3 py-2.5">
                          <StatusBadge variant="supplier" status={r.status} />
                        </td>
                        <td className="relative border-b border-gdcn-border px-2 py-2">
                          <div className="flex items-center gap-1.5" data-supp-menu="true">
                            <button
                              type="button"
                              className="rounded-md border-[0.5px] border-gdcn-border bg-white px-2 py-1 text-micro font-semibold shadow-card hover:shadow-elevated"
                              onClick={(e) => {
                                e.stopPropagation()
                                sendOutreach(r)
                              }}
                            >
                              Send outreach
                            </button>
                            <button
                              type="button"
                              className="grid h-8 w-8 place-items-center rounded-md border-[0.5px] border-gdcn-border bg-white shadow-card"
                              onClick={(e) => {
                                e.stopPropagation()
                                setMenuId((v) => (v === r.id ? null : r.id))
                              }}
                              aria-label="Menu"
                            >
                              <MoreHorizontal className="h-4 w-4" strokeWidth={1.75} />
                            </button>
                            {menuId === r.id ? (
                              <div className="absolute right-2 top-10 z-30 w-40 rounded-lg border-[0.5px] border-gdcn-border bg-white p-1 shadow-elevated">
                                {(['Edit', 'Archive', 'Export'] as const).map((a) => (
                                  <button
                                    key={a}
                                    type="button"
                                    className="flex w-full rounded-md px-2 py-1.5 text-left text-[12px] hover:bg-neutral-50"
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      setMenuId(null)
                                      console.log(a, r.id)
                                    }}
                                  >
                                    {a}
                                  </button>
                                ))}
                              </div>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      <AppSlideover
        open={!!active}
        onClose={() => setActiveId(null)}
        title={active?.name}
        widthClassName="max-w-[480px]"
      >
        {active && extra ? (
          <div className="space-y-4 p-4">
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-gdcn-muted">
              <span className="text-lg">{active.flag}</span>
              <span className="font-medium text-gdcn-heading">{active.country}</span>
              {extra.roles.map((role) => (
                <span
                  key={role}
                  className="rounded-md bg-blue-50 px-2 py-0.5 text-micro font-semibold text-blue-900 ring-1 ring-blue-200/70"
                >
                  {role}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                ['Active products', String(active.productsCount)],
                ['Certs held', String(active.certs.length)],
                ['Response rate', `${active.responseRate}%`],
                ['Avg response', '3.2 days'],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-2.5 shadow-card">
                  <div className="text-micro text-gdcn-muted">{k}</div>
                  <div className="mt-0.5 text-[15px] font-semibold text-gdcn-heading">{v}</div>
                </div>
              ))}
            </div>

            <div className="flex gap-1 rounded-lg bg-[#eceef2] p-1">
              {(
                [
                  ['profile', 'Profile'],
                  ['certs', 'Certifications'],
                  ['outreach', 'Outreach'],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setDetailTab(k)}
                  className={cn(
                    'flex-1 rounded-md py-1.5 text-micro font-semibold transition',
                    detailTab === k
                      ? 'bg-white text-gdcn-heading shadow-card ring-1 ring-black/5'
                      : 'text-gdcn-muted hover:text-gdcn-heading',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            {detailTab === 'outreach' && outreach ? (
              <div className="space-y-3">
                {!outreach.sentAt ? (
                  <div className="rounded-lg border-[0.5px] border-dashed border-gdcn-border bg-[#fafafa] p-4 text-center">
                    <p className="text-[12px] text-gdcn-muted">No outreach sent yet.</p>
                    <button
                      type="button"
                      className="mt-2 rounded-md bg-gdcn-blue px-3 py-1.5 text-[12px] font-semibold text-white shadow-card"
                      onClick={() => active && sendOutreach(active)}
                    >
                      Send outreach
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="rounded-lg border-[0.5px] border-gdcn-border bg-[#f5f8ff] p-3">
                      <div className="flex items-center justify-between gap-2 text-micro font-semibold text-gdcn-muted">
                        <span className="truncate font-mono">To: {outreach.toEmail}</span>
                        <span className="shrink-0">{outreach.sentAt}</span>
                      </div>
                      <div className="mt-1.5 text-[12px] font-semibold text-gdcn-heading">{outreach.subject}</div>
                      <p className="mt-1 whitespace-pre-line text-[12px] leading-relaxed text-gdcn-heading">
                        {outreach.body}
                      </p>
                    </div>

                    {outreach.replied ? (
                      <div className="rounded-lg border-[0.5px] border-emerald-200 bg-emerald-50/50 p-3">
                        <div className="flex items-center justify-between gap-2 text-micro font-semibold text-emerald-800">
                          <span>Reply from {active?.name}</span>
                          <span className="shrink-0">{outreach.repliedAt}</span>
                        </div>
                        <p className="mt-1.5 text-[12px] leading-relaxed text-gdcn-heading">
                          {outreach.replyMessage}
                        </p>
                      </div>
                    ) : (
                      <div className="rounded-lg border-[0.5px] border-dashed border-amber-200 bg-amber-50/40 p-3 text-[12px] font-medium text-amber-900">
                        Awaiting reply…
                      </div>
                    )}

                    {outreach.materials.length > 0 ? (
                      <div>
                        <div className="text-[13px] font-semibold text-gdcn-heading">
                          Materials uploaded by supplier
                        </div>
                        <p className="mt-0.5 text-micro text-gdcn-muted">
                          Visible to every brand user on this account.
                        </p>
                        <div className="mt-2 space-y-1.5">
                          {outreach.materials.map((m) => (
                            <div
                              key={m.name}
                              className="flex items-center justify-between gap-2 rounded-md border-[0.5px] border-gdcn-border bg-white px-2.5 py-2"
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                {m.kind === 'IMG' ? (
                                  <ImageIcon className="h-3.5 w-3.5 shrink-0 text-gdcn-muted" strokeWidth={1.75} />
                                ) : (
                                  <FileText className="h-3.5 w-3.5 shrink-0 text-gdcn-muted" strokeWidth={1.75} />
                                )}
                                <span className="truncate text-[12px] font-medium text-gdcn-heading">
                                  {m.name}
                                </span>
                              </div>
                              <div className="flex shrink-0 items-center gap-2">
                                <span className="text-micro text-gdcn-muted">{m.sizeLabel}</span>
                                <button
                                  type="button"
                                  className="rounded-md border-[0.5px] border-gdcn-border bg-white px-2 py-1 text-micro font-semibold shadow-card"
                                  onClick={() =>
                                    pushToast('info', `Opening ${m.name} (demo) — visible to your brand team`)
                                  }
                                >
                                  View
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </>
                )}
              </div>
            ) : detailTab === 'profile' ? (
              <div className="space-y-3">
                <div className="rounded-lg border-[0.5px] border-gdcn-border bg-[#fafafa] p-3 text-[12px]">
                  <div className="grid gap-2">
                    <div>
                      <span className="text-micro font-semibold text-gdcn-muted">Address</span>
                      <div className="text-gdcn-heading">{extra.address}</div>
                    </div>
                    <div>
                      <span className="text-micro font-semibold text-gdcn-muted">Contact email</span>
                      <div className="font-mono text-gdcn-heading">{extra.email}</div>
                    </div>
                    <div>
                      <span className="text-micro font-semibold text-gdcn-muted">ERP system</span>
                      <div className="text-gdcn-heading">{extra.erp}</div>
                    </div>
                  </div>
                </div>
                <div>
                  <div className="text-[13px] font-semibold text-gdcn-heading">Linked products</div>
                  <div className="mt-2 overflow-hidden rounded-lg border-[0.5px] border-gdcn-border">
                    <table className="w-full border-collapse text-[12px]">
                      <thead className="bg-[#fafafa] text-left text-micro text-gdcn-muted">
                        <tr>
                          <th className="border-b border-gdcn-border px-2 py-2">Product</th>
                          <th className="border-b border-gdcn-border px-2 py-2">SKU</th>
                          <th className="border-b border-gdcn-border px-2 py-2">%</th>
                        </tr>
                      </thead>
                      <tbody>
                        {extra.linked.map((row) => (
                          <tr key={row.sku} className="border-b border-gdcn-border">
                            <td className="px-2 py-2 text-gdcn-heading">{row.product}</td>
                            <td className="px-2 py-2 font-mono text-micro text-gdcn-muted">{row.sku}</td>
                            <td className="px-2 py-2 tabular-nums text-gdcn-muted">{row.contribution}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {extra.certifications.map((c) => (
                  <div
                    key={c.certNo}
                    className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-3 shadow-card"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={certPillCn(c.standard as Cert)}>{c.standard}</span>
                        </div>
                        <div className="mt-1 font-mono text-micro text-gdcn-muted">{c.certNo}</div>
                        <div className="mt-1 text-micro text-gdcn-muted">Issuer: {c.issuer}</div>
                        <div
                          className={cn(
                            'mt-1 text-micro font-medium',
                            c.daysLeft < 0 ? 'text-gdcn-red' : 'text-gdcn-muted',
                          )}
                        >
                          Expires {c.expiry} · {c.daysLeft < 0 ? `${-c.daysLeft}d overdue` : `${c.daysLeft}d left`}
                        </div>
                        <div className="mt-1 text-micro">
                          AI:{' '}
                          <span className="font-semibold text-gdcn-heading">{c.ai}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="shrink-0 rounded-md border-[0.5px] border-gdcn-border bg-white px-2 py-1 text-micro font-semibold shadow-card"
                        onClick={() => console.log('view document', c.certNo)}
                      >
                        View document
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </AppSlideover>

      <AppModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add supplier manually"
        widthClassName="max-w-[420px]"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleAddSupplier()
          }}
          className="space-y-3"
        >
          <div>
            <label className="text-micro font-semibold text-gdcn-muted">Supplier name</label>
            <input
              required
              autoFocus
              value={addForm.name}
              onChange={(e) => setAddForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Anatolia Weaving Co."
              className="mt-1 w-full rounded-md border-[0.5px] border-gdcn-border px-2.5 py-1.5 text-[13px] text-gdcn-heading outline-none focus:ring-2 focus:ring-gdcn-blue/20"
            />
          </div>
          <div>
            <label className="text-micro font-semibold text-gdcn-muted">Country</label>
            <select
              value={addForm.country}
              onChange={(e) => setAddForm((f) => ({ ...f, country: e.target.value }))}
              className="mt-1 w-full rounded-md border-[0.5px] border-gdcn-border px-2.5 py-1.5 text-[13px] text-gdcn-heading outline-none focus:ring-2 focus:ring-gdcn-blue/20"
            >
              {COUNTRY_FILTERS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-micro font-semibold text-gdcn-muted">Contact email</label>
            <input
              type="email"
              value={addForm.email}
              onChange={(e) => setAddForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="sourcing@supplier.com"
              className="mt-1 w-full rounded-md border-[0.5px] border-gdcn-border px-2.5 py-1.5 text-[13px] text-gdcn-heading outline-none focus:ring-2 focus:ring-gdcn-blue/20"
            />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="rounded-md border-[0.5px] border-gdcn-border bg-white px-3 py-1.5 text-[12px] font-semibold text-gdcn-heading shadow-card transition hover:bg-neutral-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-gdcn-blue px-3 py-1.5 text-[12px] font-semibold text-white shadow-card transition hover:bg-blue-700"
            >
              Add supplier
            </button>
          </div>
        </form>
      </AppModal>
    </AppShell>
  )
}
