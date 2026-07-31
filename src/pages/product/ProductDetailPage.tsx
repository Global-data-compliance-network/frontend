import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  FileText,
  LayoutTemplate,
  Loader2,
  MoreHorizontal,
  ShieldCheck,
  Upload,
  Users,
} from 'lucide-react'
import {
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
} from 'recharts'
import { AppShell } from '../../components/shell/AppShell'
import { TopNav } from '../../components/shell/TopNav'
import { useSimulatedLoad } from '../../hooks/useSimulatedLoad'
import { cn } from '../../lib/cn'
import { AppModal } from '../../components/ui/AppModal'
import { StatusBadge } from '../../components/ui/StatusBadge'
import {
  OutreachSlideover,
  buildOutreachBody,
} from '../../components/outreach/OutreachSlideover'
import { useToast } from '../../context/ToastContext'
import { losQuantityDetailLines } from '../../data/losPoQuantity'
import { dataRequestsForProduct } from '../../data/dataRequests'
import { DataRequestTimeline } from '../../components/dataRequest/DataRequestTimeline'
import {
  ALL_PRODUCTS,
  getPrimaryOutreachEmail,
  type Cert,
} from '../../data/productsCatalog'
import { certPillCn } from '../../lib/certColours'
import { formatAuditDate } from '../../lib/formatAuditDate'

type DetailTab = 'overview' | 'fields' | 'suppliers' | 'documents' | 'validation' | 'requests'

type ValidationFlagState = 'open' | 'confirmed' | 'overridden'

function Workflow() {
  const steps: Array<{ key: string; label: string; done: boolean; current?: boolean }> = [
    { key: 'a', label: 'Data Setup', done: true },
    { key: 'b', label: 'Supplier Outreach', done: true },
    { key: 'c', label: 'Data Collected', done: false, current: true },
    { key: 'd', label: 'Validation', done: false },
    { key: 'e', label: 'CB Packet', done: false },
  ]

  return (
    <div className="flex flex-wrap items-center gap-2">
      {steps.map((s, idx) => (
        <div key={s.key} className="flex items-center gap-2">
          <div
            className={cn(
              'flex items-center gap-2 rounded-full border-[0.5px] border-gdcn-border bg-white px-2.5 py-1 text-micro font-semibold shadow-card',
              s.done && 'border-emerald-200 bg-emerald-50 text-emerald-900',
              s.current && 'border-blue-200 bg-blue-50 text-gdcn-blue',
              !s.done && !s.current && 'text-gdcn-muted',
            )}
          >
            {s.done ? (
              <Check className="h-3.5 w-3.5 text-emerald-700" strokeWidth={2.5} />
            ) : s.current ? (
              <span className="grid h-3.5 w-3.5 place-items-center">
                <span className="h-2 w-2 rounded-full bg-gdcn-blue" />
              </span>
            ) : (
              <span className="grid h-3.5 w-3.5 place-items-center">
                <span className="h-2 w-2 rounded-full bg-neutral-300" />
              </span>
            )}
            <span>{s.label}</span>
          </div>
          {idx < steps.length - 1 ? (
            <ChevronRight className="h-3.5 w-3.5 text-gdcn-muted" />
          ) : null}
        </div>
      ))}
    </div>
  )
}

export function ProductDetailPage() {
  const { sku } = useParams()
  const navigate = useNavigate()
  const resolvedSku = sku ?? 'LOS-2026-004'
  const loaded = useSimulatedLoad(600)
  const { pushToast } = useToast()

  const product = useMemo(
    () => ALL_PRODUCTS.find((p) => p.sku === resolvedSku) ?? ALL_PRODUCTS[0],
    [resolvedSku],
  )

  const tcRadial = useMemo(
    () => [{ name: 'tc', value: product.completeness, fill: '#16a34a' }],
    [product.completeness],
  )

  const dataRequests = useMemo(() => dataRequestsForProduct(product.sku), [product.sku])

  const qtyCopy = losQuantityDetailLines()

  const [tab, setTab] = useState<DetailTab>('fields')
  const [docOpen, setDocOpen] = useState<string | null>(null)
  const [mailOpen, setMailOpen] = useState(false)
  const [validationFlag, setValidationFlag] = useState<ValidationFlagState>('open')
  const [overrideModalOpen, setOverrideModalOpen] = useState(false)
  const [overrideReason, setOverrideReason] = useState(
    'Weight difference within acceptable commercial tolerance',
  )
  const [overrideNote, setOverrideNote] = useState('')

  const isLos = product.sku === 'LOS-2026-004'
  const validationChecklistSummary =
    validationFlag === 'overridden'
      ? '7 of 7 checks passed'
      : validationFlag === 'confirmed'
        ? '6 of 7 checks passed — 1 flag confirmed'
        : '6 of 7 checks passed — 1 flag to resolve'
  const [parseFailedState, setParseFailedState] = useState<'failed' | 'parsed'>('failed')
  const [parseRetryBusy, setParseRetryBusy] = useState(false)
  const [manualTcOpen, setManualTcOpen] = useState(false)
  const [manualTc, setManualTc] = useState({
    seller: '',
    buyer: '',
    weight: '',
    batch: '',
  })
  const manualTcDirty =
    manualTc.seller !== '' ||
    manualTc.buyer !== '' ||
    manualTc.weight !== '' ||
    manualTc.batch !== ''

  useEffect(() => {
    setDocOpen(null)
  }, [tab])

  return (
    <AppShell>
      <TopNav alertCount={7} />

      <div className="flex-1 overflow-y-auto">
        <div className="space-y-4 p-4 lg:p-5">
          {!loaded ? (
            <div className="space-y-3">
              <div className="h-4 w-56 animate-pulse rounded bg-neutral-200/80" />
              <div className="h-28 animate-pulse rounded-lg bg-neutral-200/70" />
              <div className="h-40 animate-pulse rounded-lg bg-neutral-200/60" />
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-1 text-[12px] text-gdcn-muted">
                <Link to="/products" className="font-medium hover:text-gdcn-heading">
                  Products
                </Link>
                <ChevronRight className="h-3.5 w-3.5" />
                <span className="text-gdcn-heading">{product.name}</span>
              </div>

              <div className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-4 shadow-card">
                <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-start">
                  <div className="min-w-0">
                    <div className="text-[17px] font-semibold tracking-tight text-gdcn-heading">
                      {product.name}
                    </div>
                    <div className="mt-1 font-mono text-[12px] text-gdcn-muted">SKU: {product.sku}</div>
                    <div className="mt-0.5 text-[12px] text-gdcn-muted">
                      {product.suppliers} supplier{product.suppliers === 1 ? '' : 's'}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {['Tops', product.season, isLos ? 'Portugal' : 'Bangladesh'].map((t) => (
                        <span
                          key={t}
                          className="rounded-md bg-neutral-100 px-2 py-0.5 text-micro font-semibold text-gdcn-heading ring-1 ring-inset ring-neutral-200/70"
                        >
                          {t}
                        </span>
                      ))}
                      <span className={certPillCn(product.cert)}>{product.cert}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      className="rounded-md bg-gdcn-blue px-3 py-2 text-[12px] font-semibold text-white shadow-card hover:bg-blue-700"
                      onClick={() => setMailOpen(true)}
                    >
                      Send outreach
                    </button>
                    <button
                      type="button"
                      className="rounded-md border-[0.5px] border-gdcn-border bg-white px-3 py-2 text-[12px] font-semibold text-gdcn-heading shadow-card hover:shadow-elevated"
                      onClick={() => setTab('validation')}
                    >
                      Go to validation
                    </button>
                    <button
                      type="button"
                      className="grid h-9 w-9 place-items-center rounded-lg border-[0.5px] border-gdcn-border bg-white shadow-card hover:shadow-elevated"
                      aria-label="More"
                      onClick={() => navigate('/suppliers')}
                    >
                      <MoreHorizontal className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                  </div>
                </div>

                <div className="mt-4 border-t border-gdcn-border pt-4">
                  <Workflow />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 min-[1200px]:grid-cols-[minmax(160px,20%)_minmax(0,55%)_minmax(240px,25%)] min-[1200px]:items-start">
                <aside className="min-w-0 rounded-lg border-[0.5px] border-gdcn-border bg-[#fafafa] p-2">
                  {(
                    [
                      { k: 'overview' as const, label: 'Overview', icon: LayoutTemplate },
                      { k: 'fields' as const, label: 'Data Fields', icon: FileText, dot: 4 },
                      { k: 'suppliers' as const, label: 'Suppliers', icon: Users },
                      { k: 'requests' as const, label: 'Data Requests', icon: ClipboardList },
                      { k: 'documents' as const, label: 'Documents', icon: Upload },
                      { k: 'validation' as const, label: 'Validation', icon: ShieldCheck },
                    ] as const
                  ).map((item) => {
                    const Icon = item.icon
                    const active = tab === item.k
                    return (
                      <button
                        key={item.k}
                        type="button"
                        onClick={() => setTab(item.k)}
                        className={cn(
                          'relative flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-[13px] font-semibold transition',
                          active
                            ? 'bg-white text-gdcn-heading shadow-card ring-1 ring-black/5'
                            : 'text-gdcn-muted hover:bg-white/70 hover:text-gdcn-heading',
                        )}
                      >
                        <Icon className="h-4 w-4" strokeWidth={1.75} />
                        <span className="flex-1">{item.label}</span>
                        {'dot' in item && item.dot ? (
                          <span className="h-2 w-2 rounded-full bg-gdcn-red ring-2 ring-white" />
                        ) : null}
                      </button>
                    )
                  })}
                </aside>

                <main className="min-w-0">
                  {tab === 'overview' ? (
                    isLos ? (
                      <div className="space-y-4">
                        <div className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-4 shadow-card">
                          <div className="text-[15px] font-semibold text-gdcn-heading">
                            Linen Overshirt SS26
                          </div>
                          <div className="mt-1 font-mono text-[12px] text-gdcn-muted">LOS-2026-004</div>
                          <div className="mt-2 text-[13px] text-gdcn-muted">
                            SS26 · Tops · Cert standard:{' '}
                            <span className={certPillCn('GOTS')}>GOTS</span>
                          </div>
                          <div className="mt-1 text-[13px] text-gdcn-muted">
                            Country of manufacture:{' '}
                            <span className="font-medium text-gdcn-heading">Portugal</span>
                          </div>
                          <div className="mt-4">
                            <div className="rounded-md border border-emerald-200/70 bg-emerald-50/80 px-3 py-2 text-[12px]">
                              <span className="font-semibold text-emerald-900">
                                TC Readiness: 92% — Ready
                              </span>
                            </div>
                          </div>
                        </div>

                        <section className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-4 shadow-card">
                          <div className="text-[13px] font-semibold text-gdcn-heading">Next actions</div>
                          <ol className="mt-3 space-y-3 text-[13px]">
                            <li className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                              <span className="text-gdcn-heading">
                                <span aria-hidden>🔴 </span>
                                Resolve quantity mismatch — PO-23184 shows 800kg, TC shows 750kg
                              </span>
                              <button
                                type="button"
                                className="shrink-0 text-left text-[12px] font-semibold text-gdcn-blue hover:underline"
                                onClick={() => setTab('validation')}
                              >
                                Go to Validation →
                              </button>
                            </li>
                            <li className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                              <span className="text-gdcn-heading">
                                <span aria-hidden>🟡 </span>
                                Batch reference missing — required for GOTS TC submission
                              </span>
                              <button
                                type="button"
                                className="shrink-0 text-left text-[12px] font-semibold text-gdcn-blue hover:underline"
                                onClick={() => setTab('fields')}
                              >
                                Go to Data Fields →
                              </button>
                            </li>
                          </ol>
                        </section>

                        <section className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-4 shadow-card">
                          <div className="text-[13px] font-semibold text-gdcn-heading">Suppliers</div>
                          <ul className="mt-3 divide-y divide-gdcn-border text-[13px]">
                            {[
                              ['Green Textile BD', 'GOTS SC valid Dec 2026'],
                              ['Porto Mills', 'GOTS SC valid Aug 2026'],
                              ['Rimini Labels Srl', 'OCS SC valid Nov 2026'],
                            ].map(([name, cert]) => (
                              <li
                                key={name}
                                className="flex flex-col gap-0.5 py-2 first:pt-0 last:pb-0 sm:flex-row sm:justify-between"
                              >
                                <span className="font-medium text-gdcn-heading">{name}</span>
                                <span className="text-gdcn-muted">{cert}</span>
                              </li>
                            ))}
                          </ul>
                        </section>
                      </div>
                    ) : (
                      <div className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-4 text-[13px] text-gdcn-muted shadow-card">
                        High-level readiness, owner, and recent milestones — placeholder in this demo.
                      </div>
                    )
                  ) : null}

                  {tab === 'fields' ? (
                    <div className="space-y-4">
                      <div>
                        <div className="text-[15px] font-semibold text-gdcn-heading">Data completeness</div>
                        <div className="mt-0.5 text-[12px] text-gdcn-muted">
                          22 of 26 fields complete — 4 missing
                        </div>
                      </div>

                      <section className="rounded-lg border-[0.5px] border-gdcn-border bg-white shadow-card">
                        <div className="border-b border-gdcn-border px-3 py-2 text-[13px] font-semibold text-gdcn-heading">
                          GOTS TC fields
                        </div>
                        <div className="overflow-x-auto">
                          <table className="min-w-[860px] w-full border-collapse text-[13px]">
                            <thead className="bg-[#fafafa] text-left text-micro font-semibold text-gdcn-muted">
                              <tr>
                                <th className="border-b border-gdcn-border px-3 py-2">Field</th>
                                <th className="border-b border-gdcn-border px-3 py-2">Required by</th>
                                <th className="border-b border-gdcn-border px-3 py-2">Value</th>
                                <th className="border-b border-gdcn-border px-3 py-2">Source</th>
                                <th className="border-b border-gdcn-border px-3 py-2">Verified</th>
                                <th className="border-b border-gdcn-border px-3 py-2">Updated</th>
                              </tr>
                            </thead>
                            <tbody className="text-gdcn-heading">
                              <tr className="border-b border-gdcn-border">
                                <td className="px-3 py-2 text-gdcn-muted">Buyer name</td>
                                <td className="px-3 py-2 text-gdcn-muted">Zalando</td>
                                <td className="px-3 py-2 text-gdcn-muted">Teddy Group GmbH</td>
                                <td className="px-3 py-2 text-gdcn-muted">Contract</td>
                                <td className="px-3 py-2 text-gdcn-muted">Yes</td>
                                <td className="px-3 py-2 text-gdcn-muted">May 9</td>
                              </tr>
                              <tr className="border-b border-gdcn-border">
                                <td className="px-3 py-2 text-gdcn-muted">Seller name</td>
                                <td className="px-3 py-2 text-gdcn-muted">
                                  <span className="inline-flex items-center gap-1">
                                    <span className={certPillCn('GOTS')}>GOTS</span>
                                    <span>TC</span>
                                  </span>
                                </td>
                                <td className="px-3 py-2 text-gdcn-muted">Green Textile BD</td>
                                <td className="px-3 py-2 text-gdcn-muted">SC</td>
                                <td className="px-3 py-2 text-gdcn-muted">Yes</td>
                                <td className="px-3 py-2 text-gdcn-muted">May 8</td>
                              </tr>
                              <tr className="border-b border-gdcn-border bg-amber-50/60">
                                <td className="px-3 py-2 font-medium">Output weight</td>
                                <td className="px-3 py-2 text-gdcn-muted">
                                  <span className="inline-flex items-center gap-1">
                                    <span className={certPillCn('GOTS')}>GOTS</span>
                                    <span>TC</span>
                                  </span>
                                </td>
                                <td className="px-3 py-2">
                                  <span
                                    className="cursor-help border-b border-dashed border-amber-600 font-medium text-amber-950"
                                    title="AI flag: TC shows 750kg vs PO 800kg (50kg shortfall)"
                                  >
                                    750kg (flagged)
                                  </span>
                                </td>
                                <td className="px-3 py-2 text-gdcn-muted">Factory 07 upload</td>
                                <td className="px-3 py-2 text-gdcn-muted">Pending</td>
                                <td className="px-3 py-2 text-gdcn-muted">May 11</td>
                              </tr>
                              <tr className="border-l-2 border-gdcn-red">
                                <td className="px-3 py-2 font-medium">Batch reference</td>
                                <td className="px-3 py-2 text-gdcn-muted">
                                  <span className="inline-flex items-center gap-1">
                                    <span className={certPillCn('GOTS')}>GOTS</span>
                                    <span>TC</span>
                                  </span>
                                </td>
                                <td className="px-3 py-2 font-semibold text-gdcn-red">Missing</td>
                                <td className="px-3 py-2 text-gdcn-muted">—</td>
                                <td className="px-3 py-2 text-gdcn-muted">—</td>
                                <td className="px-3 py-2 text-gdcn-muted">—</td>
                              </tr>
                              {isLos ? (
                                <tr className="border-b border-gdcn-border">
                                  <td className="px-3 py-2 text-gdcn-muted">Country of origin</td>
                                  <td className="px-3 py-2 text-gdcn-muted">
                                    <span className="inline-flex items-center gap-1">
                                      <span className={certPillCn('GOTS')}>GOTS</span>
                                      <span>TC</span>
                                    </span>
                                  </td>
                                  <td className="px-3 py-2 text-gdcn-heading">
                                    Portugal (assembly) · France (raw material)
                                  </td>
                                  <td className="px-3 py-2 text-gdcn-muted">Supplier</td>
                                  <td className="px-3 py-2 text-gdcn-muted">Yes</td>
                                  <td className="px-3 py-2 text-gdcn-muted">May 7</td>
                                </tr>
                              ) : null}
                            </tbody>
                          </table>
                        </div>
                      </section>
                    </div>
                  ) : null}

                  {tab === 'suppliers' ? (
                    <div className="space-y-3">
                      {[
                        {
                          name: 'Green Textile BD',
                          email: 'sourcing@greentextilebd.com',
                          role: 'Raw Material',
                          country: 'Bangladesh',
                          total: 10,
                          complete: 8,
                          missing: 2,
                          flagged: 0,
                          status: 'Responded' as const,
                          last: 'May 2',
                          certLine: 'GOTS SC valid Dec 2026',
                        },
                        {
                          name: 'Porto Mills',
                          email: 'ops@portomills.pt',
                          role: 'Fabric Processing',
                          country: 'Portugal',
                          total: 8,
                          complete: 7,
                          missing: 0,
                          flagged: 1,
                          status: 'Responded' as const,
                          last: 'May 3',
                          certLine: 'GOTS SC valid Aug 2026',
                        },
                        {
                          name: 'Rimini Labels Srl',
                          email: 'compliance@riminilabels.it',
                          role: 'Trims',
                          country: 'Italy',
                          total: 4,
                          complete: 4,
                          missing: 0,
                          flagged: 0,
                          status: 'Responded' as const,
                          last: 'Apr 28',
                          certLine: 'OCS SC valid Nov 2026',
                        },
                      ].map((s) => (
                        <div
                          key={s.name}
                          className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-3 shadow-card"
                        >
                          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                            <div className="min-w-0">
                              <div className="text-[13px] font-semibold text-gdcn-heading">{s.name}</div>
                              <div className="text-micro text-gdcn-muted">{s.email}</div>
                              <div className="mt-2 flex flex-wrap items-center gap-2">
                                <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-micro font-semibold ring-1 ring-inset ring-neutral-200/70">
                                  {s.role}
                                </span>
                                <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-micro font-semibold ring-1 ring-inset ring-neutral-200/70">
                                  {s.country}
                                </span>
                                <span className="text-micro text-gdcn-muted">
                                  {s.total} fields, {s.complete} complete
                                  {s.missing > 0 ? `, ${s.missing} missing` : ''}
                                  {s.flagged > 0 ? `, ${s.flagged} flagged` : ''}
                                </span>
                                <StatusBadge variant="supplier" status={s.status} />
                                <span className="text-micro text-gdcn-muted">Last contact: {s.last}</span>
                              </div>
                              <div className="mt-2 text-micro text-gdcn-muted">{s.certLine}</div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                className="rounded-md bg-gdcn-blue px-3 py-1.5 text-[12px] font-semibold text-white shadow-card hover:bg-blue-700"
                                onClick={() => setMailOpen(true)}
                              >
                                Send outreach
                              </button>
                              <button
                                type="button"
                                className="rounded-md border-[0.5px] border-gdcn-border bg-white px-3 py-1.5 text-[12px] font-semibold text-gdcn-heading shadow-card"
                                onClick={() => navigate('/suppliers')}
                              >
                                View
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  {tab === 'requests' ? (
                    <div className="space-y-3">
                      <p className="text-[12px] text-gdcn-muted">
                        Every supplier request for this product — stage, what was submitted, and every
                        validation flag with the reason it failed.
                      </p>
                      {dataRequests.length === 0 ? (
                        <div className="rounded-lg border-[0.5px] border-gdcn-border bg-white px-4 py-8 text-center text-[13px] text-gdcn-muted shadow-card">
                          No data requests yet for this product.
                        </div>
                      ) : (
                        dataRequests.map((r) => <DataRequestTimeline key={r.id} request={r} />)
                      )}
                    </div>
                  ) : null}

                  {tab === 'documents' ? (
                    <div
                      className={cn(
                        'grid gap-4',
                        docOpen ? 'min-[1200px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]' : '',
                      )}
                    >
                      <div className="rounded-lg border-[0.5px] border-gdcn-border bg-white shadow-card">
                        <div className="border-b border-gdcn-border px-3 py-2 text-[13px] font-semibold text-gdcn-heading">
                          Documents
                        </div>
                        <div className="divide-y divide-gdcn-border">
                          {[
                            {
                              id: '1',
                              file: 'GOTS_TC_Factory07_LOS004.pdf',
                              type: 'Transaction certificate (TC)',
                              std: 'GOTS',
                              sup: 'Green Textile BD',
                              date: 'May 10 2026',
                              exp: isLos ? 'Dec 31 2026' : '—',
                              parsed: 'Parsed',
                              v: 'Valid',
                            },
                            {
                              id: '2',
                              file: 'SCOPE_PortoMills_2026.pdf',
                              type: 'Scope certificate',
                              std: 'GOTS',
                              sup: 'Porto Mills',
                              date: 'Apr 28 2026',
                              exp: 'Jan 12 2027',
                              parsed: 'Parsed',
                              v: 'Valid',
                            },
                            {
                              id: '3',
                              file: 'PO_23184_signed.pdf',
                              type: 'Purchase order',
                              std: '—',
                              sup: 'Teddy Group',
                              date: 'May 2 2026',
                              exp: '—',
                              parsed: 'Parsed',
                              v: 'Review',
                            },
                            {
                              id: '4',
                              file: 'Invoice_77821.pdf',
                              type: 'Commercial invoice',
                              std: '—',
                              sup: 'Green Textile BD',
                              date: 'May 9 2026',
                              exp: '—',
                              parsed: 'Parsed',
                              v: 'Valid',
                            },
                            {
                              id: '5',
                              file: 'Weight_slip_batch_B12.pdf',
                              type: 'Weight documentation',
                              std: '—',
                              sup: 'Factory 07',
                              date: 'May 11 2026',
                              exp: '—',
                              parsed: 'Flagged',
                              v: 'Needs review',
                            },
                          ].map((d) => (
                            <button
                              key={d.id}
                              type="button"
                              onClick={() => setDocOpen((cur) => (cur === d.id ? null : d.id))}
                              className={cn(
                                'flex w-full flex-col gap-1 px-3 py-2 text-left transition hover:bg-neutral-50',
                                docOpen === d.id && 'bg-blue-50/40',
                              )}
                            >
                              <div className="text-[13px] font-semibold text-gdcn-heading">{d.file}</div>
                              <div className="flex flex-wrap items-center gap-x-1 text-micro text-gdcn-muted">
                                <span>{d.type}</span>
                                <span>·</span>
                                {d.std === '—' ? (
                                  <span>—</span>
                                ) : (
                                  <span className={certPillCn(d.std as Cert)}>{d.std}</span>
                                )}
                                <span>·</span>
                                <span>{d.sup}</span>
                              </div>
                              <div className="text-micro text-gdcn-muted">
                                {d.date} · Expiry {d.exp} · {d.parsed} · {d.v}
                              </div>
                            </button>
                          ))}
                          <div className="px-3 py-3">
                            <div className="text-[13px] font-semibold text-gdcn-heading">
                              GOTS_TC_PortoMills_draft2.pdf
                            </div>
                            <div className="mt-1 text-micro text-gdcn-muted">
                              TC · <span className={certPillCn('GOTS')}>GOTS</span> · Uploaded by: Porto Mills
                            </div>
                            <div className="mt-2 flex flex-wrap items-center gap-2">
                              <span className="text-micro text-gdcn-muted">AI parse status:</span>
                              {parseFailedState === 'failed' ? (
                                <StatusBadge variant="alert" tone="critical" status="Parse failed" />
                              ) : (
                                <>
                                  <span className="text-micro font-semibold text-emerald-800">Parsed</span>
                                  <StatusBadge variant="alert" tone="warning" status="Warning" />
                                </>
                              )}
                              <span className="text-micro text-gdcn-muted">Validation result: —</span>
                            </div>
                            <div className="mt-3 flex flex-wrap gap-2">
                              <button
                                type="button"
                                disabled={parseRetryBusy}
                                className="rounded-md border-[0.5px] border-gdcn-border bg-white px-2.5 py-1.5 text-[12px] font-semibold text-gdcn-heading shadow-card disabled:opacity-60"
                                onClick={() => {
                                  setParseRetryBusy(true)
                                  window.setTimeout(() => {
                                    setParseFailedState('parsed')
                                    setParseRetryBusy(false)
                                  }, 1500)
                                }}
                              >
                                {parseRetryBusy ? (
                                  <span className="inline-flex items-center gap-1">
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={2} />
                                    Retrying…
                                  </span>
                                ) : (
                                  'Retry parse'
                                )}
                              </button>
                              <button
                                type="button"
                                className="rounded-md bg-gdcn-blue px-2.5 py-1.5 text-[12px] font-semibold text-white shadow-card"
                                onClick={() => setManualTcOpen(true)}
                              >
                                Enter manually
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {docOpen ? (
                        <div className="rounded-lg border-[0.5px] border-gdcn-border bg-white shadow-card">
                          <div className="grid min-[1200px]:grid-cols-2">
                            <div className="border-b border-gdcn-border min-[1200px]:border-b-0 min-[1200px]:border-r">
                              <div className="border-b border-gdcn-border px-3 py-2 text-[13px] font-semibold text-gdcn-heading">
                                Preview
                              </div>
                              <div className="h-[260px] bg-[#f3f4f6] p-3">
                                <div className="mx-auto h-full max-w-[220px] rounded-md border border-dashed border-gdcn-border bg-white p-3 text-micro text-gdcn-muted shadow-inner">
                                  Mock PDF preview
                                  <div className="mt-2 space-y-2">
                                    <div className="h-2 rounded bg-neutral-200" />
                                    <div className="h-2 rounded bg-neutral-200" />
                                    <div className="h-2 w-2/3 rounded bg-neutral-200" />
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div>
                              <div className="border-b border-gdcn-border px-3 py-2 text-[13px] font-semibold text-gdcn-heading">
                                AI extracted fields
                              </div>
                              <div className="overflow-x-auto">
                                <table className="w-full border-collapse text-[12px]">
                                  <thead className="bg-[#fafafa] text-left text-micro text-gdcn-muted">
                                    <tr>
                                      <th className="border-b border-gdcn-border px-2 py-2">Field</th>
                                      <th className="border-b border-gdcn-border px-2 py-2">Value</th>
                                    </tr>
                                  </thead>
                                  <tbody className="text-gdcn-heading">
                                    {[
                                      ['Seller', 'Green Textile BD'],
                                      ['Buyer', 'Teddy Group GmbH'],
                                      ['Standard', 'GOTS'],
                                      ['Net weight', '750 kg'],
                                    ].map(([k, v]) => (
                                      <tr key={k} className="border-b border-gdcn-border">
                                        <td className="px-2 py-2 text-gdcn-muted">{k}</td>
                                        <td className="px-2 py-2">{v}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  {tab === 'validation' ? (
                    <div className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-4 shadow-card">
                      <div className="text-[15px] font-semibold text-gdcn-heading">Validation checklist</div>
                      <div className="mt-1 text-[12px] text-gdcn-muted">
                        {isLos ? validationChecklistSummary : '6 of 7 checks passed — 1 flag to resolve'}
                      </div>
                      <div className="mt-4 space-y-2">
                        {(
                          [
                            { label: 'Supplier match', state: 'pass' as const },
                            { label: 'SC validity', state: 'pass' as const },
                            { label: 'Product category', state: 'pass' as const },
                            {
                              label: 'Quantity vs PO',
                              state:
                                isLos && validationFlag === 'overridden'
                                  ? ('pass' as const)
                                  : ('flag' as const),
                              qty: true,
                            },
                            { label: 'TC fields complete', state: 'pass' as const },
                            { label: 'Batch references', state: 'pass' as const },
                            { label: 'Standard version', state: 'pass' as const },
                          ] as const
                        ).map((item) => {
                          const isQtyRow = 'qty' in item && item.qty
                          const showQtyFlag =
                            isQtyRow &&
                            isLos &&
                            validationFlag === 'open' &&
                            item.state === 'flag'
                          const showQtyConfirmed =
                            isQtyRow && isLos && validationFlag === 'confirmed'
                          const showQtyOverridden =
                            isQtyRow && isLos && validationFlag === 'overridden'
                          const rowLabel = showQtyFlag
                            ? qtyCopy.headerFlag
                            : item.label
                          const statusLabel = showQtyConfirmed
                            ? 'Confirmed — pending supplier correction'
                            : showQtyOverridden
                              ? 'Overridden'
                              : item.state === 'pass'
                                ? 'Passed'
                                : 'Flagged'

                          return (
                            <div key={item.label}>
                              <div
                                className={cn(
                                  'flex items-center justify-between rounded-md border-[0.5px] border-gdcn-border px-3 py-2',
                                  showQtyFlag && 'bg-amber-50/50',
                                  showQtyConfirmed && 'bg-blue-50/60',
                                  showQtyOverridden && 'bg-neutral-100',
                                )}
                              >
                                <div className="flex items-center gap-2 text-[13px] font-medium text-gdcn-heading">
                                  {item.state === 'pass' && !showQtyFlag && !showQtyConfirmed ? (
                                    <CheckCircle2
                                      className="h-4 w-4 text-emerald-700"
                                      strokeWidth={1.75}
                                    />
                                  ) : showQtyConfirmed ? (
                                    <span
                                      className="grid h-4 w-4 place-items-center text-[10px]"
                                      aria-hidden
                                    >
                                      🔵
                                    </span>
                                  ) : showQtyFlag ? (
                                    <span
                                      className="grid h-4 w-4 place-items-center text-[10px]"
                                      aria-hidden
                                    >
                                      ⚠️
                                    </span>
                                  ) : showQtyOverridden ? (
                                    <ShieldCheck
                                      className="h-4 w-4 text-neutral-500"
                                      strokeWidth={1.75}
                                    />
                                  ) : (
                                    <ShieldCheck
                                      className="h-4 w-4 text-amber-700"
                                      strokeWidth={1.75}
                                    />
                                  )}
                                  {rowLabel}
                                </div>
                                <div
                                  className={cn(
                                    'max-w-[200px] text-right text-micro font-semibold',
                                    showQtyOverridden
                                      ? 'text-neutral-600'
                                      : showQtyConfirmed
                                        ? 'text-blue-800'
                                        : 'text-gdcn-muted',
                                  )}
                                >
                                  {statusLabel}
                                </div>
                              </div>
                              {showQtyFlag ? (
                                <div className="mt-2 rounded-md border border-amber-200/80 bg-amber-50/40 px-3 py-2 text-[12px] leading-snug text-gdcn-heading">
                                  <div>{qtyCopy.tcLine}</div>
                                  <div>{qtyCopy.poLine}</div>
                                  <div className="font-medium">{qtyCopy.shortfallLine}</div>
                                  <p className="mt-2 text-[11px] italic text-gdcn-muted">
                                    {qtyCopy.extractionNote}
                                  </p>
                                </div>
                              ) : null}
                              {showQtyConfirmed ? (
                                <p className="mt-2 text-[12px] leading-snug text-gdcn-heading">
                                  Flagged and logged. Supplier notified to resubmit correct weight
                                  documentation.
                                </p>
                              ) : null}
                              {showQtyOverridden ? (
                                <p className="mt-1 text-[11px] italic text-gdcn-muted">
                                  Overridden by Account owner — {formatAuditDate()}
                                </p>
                              ) : null}
                            </div>
                          )
                        })}
                      </div>

                      {isLos && validationFlag === 'open' ? (
                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            type="button"
                            className="rounded-md bg-gdcn-blue px-3 py-1.5 text-[12px] font-semibold text-white shadow-card"
                            onClick={() => {
                              setValidationFlag('confirmed')
                              pushToast(
                                'success',
                                'Flag confirmed — supplier notification queued',
                              )
                            }}
                          >
                            Confirm flag
                          </button>
                          <button
                            type="button"
                            className="rounded-md border-[0.5px] border-gdcn-border bg-white px-3 py-1.5 text-[12px] font-semibold text-gdcn-heading shadow-card"
                            onClick={() => setOverrideModalOpen(true)}
                          >
                            Override
                          </button>
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                </main>

                <aside className="min-w-0 min-[1200px]:sticky min-[1200px]:top-3">
                  <div className="rounded-lg border-[0.5px] border-gdcn-border bg-[#fafafa] p-3 shadow-card">
                    <div className="relative h-[210px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadialBarChart
                          innerRadius="68%"
                          outerRadius="100%"
                          data={tcRadial}
                          startAngle={90}
                          endAngle={-270}
                        >
                          <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                          <RadialBar
                            background={{ fill: '#e5e7eb' }}
                            dataKey="value"
                            cornerRadius={10}
                          />
                        </RadialBarChart>
                      </ResponsiveContainer>
                      <div className="pointer-events-none absolute inset-0 grid place-items-center">
                        <div className="text-center">
                          <div className="text-[20px] font-semibold text-gdcn-heading">
                            {product.completeness}%
                          </div>
                          <div className="text-micro text-gdcn-muted">TC completeness</div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 space-y-2 text-[12px]">
                      <div className="flex items-center justify-between rounded-md border-[0.5px] border-gdcn-border bg-white px-2 py-1.5">
                        <span className="text-gdcn-muted">TC Readiness</span>
                        <span className="font-semibold text-emerald-700">
                          {product.completeness}% — Ready
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 space-y-2">
                      <button
                        type="button"
                        className="w-full rounded-md bg-gdcn-blue px-3 py-2 text-[12px] font-semibold text-white shadow-card hover:bg-blue-700"
                        onClick={() => setMailOpen(true)}
                      >
                        Send outreach to suppliers
                      </button>
                      <button
                        type="button"
                        className="w-full rounded-md bg-emerald-600 px-3 py-2 text-[12px] font-semibold text-white shadow-card hover:bg-emerald-700"
                        onClick={() =>
                          navigate('/validation', { state: { openWorkflow: 'wf1' } })
                        }
                      >
                        Generate CB packet
                      </button>
                      <button
                        type="button"
                        className="w-full rounded-md border-[0.5px] border-gdcn-border bg-white px-3 py-2 text-[12px] font-semibold text-gdcn-heading shadow-card"
                        onClick={() => console.log('missing fields report')}
                      >
                        Download missing fields report
                      </button>
                    </div>
                  </div>
                </aside>
              </div>
            </>
          )}
        </div>
      </div>

      <AppModal
        open={overrideModalOpen}
        onClose={() => setOverrideModalOpen(false)}
        title="Override validation flag"
        widthClassName="max-w-[480px]"
      >
        <div className="space-y-3 text-[13px]">
          <label className="block">
            <span className="text-[12px] font-semibold text-gdcn-heading">Reason for override</span>
            <select
              className="mt-1 w-full rounded-lg border-[0.5px] border-gdcn-border bg-white px-3 py-2 text-gdcn-heading outline-none"
              value={overrideReason}
              onChange={(e) => setOverrideReason(e.target.value)}
            >
              <option>Weight difference within acceptable commercial tolerance</option>
              <option>Replacement TC has been requested</option>
              <option>Error in original PO — corrected version uploaded</option>
              <option>Other (add note)</option>
            </select>
          </label>
          <label className="block">
            <span className="text-[12px] font-semibold text-gdcn-heading">Add a note (optional)</span>
            <textarea
              className="mt-1 min-h-[88px] w-full resize-y rounded-lg border-[0.5px] border-gdcn-border px-3 py-2 outline-none"
              value={overrideNote}
              onChange={(e) => setOverrideNote(e.target.value)}
              placeholder="Optional context for the audit trail…"
            />
          </label>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              className="rounded-md border-[0.5px] border-gdcn-border bg-white px-3 py-1.5 text-[12px] font-semibold text-gdcn-heading shadow-card"
              onClick={() => setOverrideModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="rounded-md bg-gdcn-blue px-3 py-1.5 text-[12px] font-semibold text-white shadow-card hover:bg-blue-700"
              onClick={() => {
                setOverrideModalOpen(false)
                setValidationFlag('overridden')
                pushToast('success', 'Override recorded by Account owner')
              }}
            >
              Confirm override
            </button>
          </div>
        </div>
      </AppModal>

      <OutreachSlideover
        open={mailOpen}
        onClose={() => setMailOpen(false)}
        draft={{
          toEmail: getPrimaryOutreachEmail(product),
          subject: `Compliance data request — ${product.name} / ${product.po}`,
          body: buildOutreachBody(product.name, product.missingTcFields ?? []),
        }}
        onSend={() => {
          const supplier = product.supplierNames[0] ?? 'supplier'
          pushToast('success', `Outreach sent to ${supplier}`)
        }}
      />

      <AppModal
        open={manualTcOpen}
        onClose={() => setManualTcOpen(false)}
        title="Enter TC fields manually"
        widthClassName="max-w-[520px]"
        discardConfirm
        dirty={manualTcDirty}
      >
        <div className="space-y-3 text-[13px]">
          <p className="text-gdcn-muted">
            Transcribe the key fields from GOTS_TC_PortoMills_draft2.pdf for internal review.
          </p>
          {(
            [
              ['seller', 'Seller name', manualTc.seller],
              ['buyer', 'Buyer name', manualTc.buyer],
              ['weight', 'Output certified weight (kg)', manualTc.weight],
              ['batch', 'Batch / shipment reference', manualTc.batch],
            ] as const
          ).map(([key, label, val]) => (
            <label key={key} className="block">
              <span className="text-[12px] font-semibold text-gdcn-heading">{label}</span>
              <input
                className="mt-1 w-full rounded-lg border-[0.5px] border-gdcn-border px-3 py-2 outline-none"
                value={val}
                onChange={(e) =>
                  setManualTc((m) => ({ ...m, [key]: e.target.value }))
                }
              />
            </label>
          ))}
          <button
            type="button"
            className="w-full rounded-md bg-gdcn-blue py-2 text-[12px] font-semibold text-white"
            onClick={() => {
              pushToast('success', 'Manual TC values saved for review')
              setManualTcOpen(false)
            }}
          >
            Save for validation
          </button>
        </div>
      </AppModal>
    </AppShell>
  )
}
