import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Copy, Download, ExternalLink, Share2 } from 'lucide-react'
import { Bar, BarChart, ResponsiveContainer, XAxis } from 'recharts'
import { AppShell } from '../../components/shell/AppShell'
import { TopNav } from '../../components/shell/TopNav'
import { AppSlideover } from '../../components/ui/AppSlideover'
import { MiniQr } from '../../components/ui/MiniQr'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { useSimulatedLoad } from '../../hooks/useSimulatedLoad'
import { useToast } from '../../context/ToastContext'
import { certPillCn } from '../../lib/certColours'
import { cn } from '../../lib/cn'

type PState = 'Published' | 'Draft — Ready' | 'Incomplete'

type PCard = {
  id: string
  product: string
  sku: string
  season: string
  pct: number
  state: PState
  certDemo?: 'OCS'
  url?: string
  actions: ('view' | 'dl' | 'share' | 'publish' | 'preview' | 'complete')[]
}

const INITIAL_CARDS: PCard[] = [
  {
    id: '1',
    product: 'Linen Overshirt SS26',
    sku: 'LOS-2026-004',
    season: 'SS26',
    pct: 92,
    state: 'Published',
    url: 'gdcn.io/p/los-2026-004',
    actions: ['view', 'dl', 'share'],
  },
  {
    id: '2',
    product: 'Cotton canvas tote SS26',
    sku: 'CCT-2026-001',
    season: 'SS26',
    pct: 95,
    state: 'Published',
    url: 'gdcn.io/p/cct-2026-001',
    actions: ['view', 'dl', 'share'],
  },
  {
    id: '3',
    product: 'Merino wool sweater AW26',
    sku: 'MWS-2026-009',
    season: 'AW26',
    pct: 88,
    certDemo: 'OCS',
    state: 'Draft — Ready',
    actions: ['publish', 'preview', 'dl'],
  },
  {
    id: '4',
    product: 'Linen trousers SS26',
    sku: 'LTR-2026-002',
    season: 'SS26',
    pct: 71,
    state: 'Draft — Ready',
    actions: ['publish', 'preview', 'dl'],
  },
  {
    id: '5',
    product: 'Denim jacket AW26',
    sku: 'DJA-2026-011',
    season: 'AW26',
    pct: 61,
    state: 'Incomplete',
    actions: ['complete'],
  },
  {
    id: '6',
    product: 'Recycled nylon puffer AW26',
    sku: 'RNP-2026-003',
    season: 'AW26',
    pct: 34,
    state: 'Incomplete',
    actions: ['complete'],
  },
]

type Tab = 'all' | 'pub' | 'draft' | 'inc'

export function PassportsPage() {
  const navigate = useNavigate()
  const loaded = useSimulatedLoad(600)
  const { pushToast } = useToast()
  const [cards, setCards] = useState<PCard[]>(() => [...INITIAL_CARDS])
  const [portfolio, setPortfolio] = useState({ pub: 21, draft: 6, inc: 21 })
  const [tab, setTab] = useState<Tab>('all')
  const [preview, setPreview] = useState(false)
  const [previewSku, setPreviewSku] = useState('MWS-2026-009')
  const [dppTab, setDppTab] = useState<'mat' | 'cert' | 'carbon' | 'chain'>('mat')

  const publishCard = (sku: string) => {
    const current = cards.find((c) => c.sku === sku)
    if (!current || current.state === 'Published') return
    const wasDraft = current.state === 'Draft — Ready'
    const lower = sku.toLowerCase()
    const url = `gdcn.io/p/${lower}`
    setCards((prev) =>
      prev.map((c) =>
        c.sku === sku
          ? { ...c, state: 'Published' as const, url, actions: ['view', 'dl', 'share'] as const }
          : c,
      ),
    )
    if (wasDraft) {
      setPortfolio((p) => ({ ...p, pub: p.pub + 1, draft: Math.max(0, p.draft - 1) }))
    }
    setPreview(false)
    pushToast('success', `Passport published — ${url}`)
  }

  const list = useMemo(() => {
    if (tab === 'all') return cards
    if (tab === 'pub') return cards.filter((c) => c.state === 'Published')
    if (tab === 'draft') return cards.filter((c) => c.state === 'Draft — Ready')
    return cards.filter((c) => c.state === 'Incomplete')
  }, [tab, cards])

  const previewRow = cards.find((c) => c.sku === previewSku)

  return (
    <AppShell>
      <TopNav alertCount={7} />
      <div className="flex-1 overflow-y-auto">
        <div className="space-y-4 p-4 lg:p-5">
          <div>
            <h1 className="text-[17px] font-semibold text-gdcn-heading">Digital Product Passports</h1>
            <p className="mt-0.5 text-[12px] text-gdcn-muted">
              {portfolio.pub} published · {portfolio.draft} drafts ready · {portfolio.inc} incomplete
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', `All (48)`],
                ['pub', `Published (${portfolio.pub})`],
                ['draft', `Draft — Ready (${portfolio.draft})`],
                ['inc', `Incomplete (${portfolio.inc})`],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setTab(k)
                  console.log('passport filter', k)
                }}
                className={cn(
                  'rounded-full px-2.5 py-1 text-micro font-semibold ring-1 ring-inset transition',
                  tab === k
                    ? 'bg-neutral-900 text-white ring-neutral-900'
                    : 'bg-white text-gdcn-muted ring-gdcn-border hover:text-gdcn-heading',
                )}
              >
                {label}
              </button>
            ))}
          </div>

          {!loaded ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-[168px] animate-gdcn-shimmer rounded-lg border-[0.5px] border-gdcn-border bg-neutral-200/70 p-3"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((c) => (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-3 shadow-card transition hover:shadow-elevated"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <button
                        type="button"
                        className="truncate text-left text-[13px] font-semibold text-gdcn-heading hover:text-gdcn-blue hover:underline"
                        onClick={() => navigate(`/products/${encodeURIComponent(c.sku)}`)}
                      >
                        {c.product}
                      </button>
                      <div className="mt-0.5 font-mono text-micro text-gdcn-muted">{c.sku}</div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-micro text-gdcn-muted">
                        <span>{c.season}</span>
                        {c.certDemo ? <span className={certPillCn(c.certDemo)}>{c.certDemo}</span> : null}
                      </div>
                    </div>
                    <MiniQr seed={c.sku} />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span
                      className="text-[15px] font-semibold tabular-nums text-gdcn-heading"
                      title="Digital Product Passport completeness"
                    >
                      DPP {c.pct}%
                    </span>
                    <StatusBadge variant="passport" status={c.state} />
                  </div>
                  {c.url ? (
                    <div className="mt-2 truncate font-mono text-micro text-gdcn-blue">{c.url}</div>
                  ) : (
                    <div className="mt-2 font-mono text-micro text-gdcn-muted">—</div>
                  )}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {c.actions.includes('view') ? (
                      <button
                        type="button"
                        className="rounded-md border border-gdcn-border bg-white px-2 py-1 text-micro font-semibold shadow-card"
                        onClick={() => window.open(`https://${c.url}`, '_blank')}
                      >
                        <span className="inline-flex items-center gap-1">
                          <ExternalLink className="h-3.5 w-3.5" strokeWidth={2} />
                          View live
                        </span>
                      </button>
                    ) : null}
                    {c.actions.includes('publish') ? (
                      <button
                        type="button"
                        className="rounded-md bg-gdcn-blue px-2 py-1 text-micro font-semibold text-white shadow-card"
                        onClick={() => publishCard(c.sku)}
                      >
                        Publish now
                      </button>
                    ) : null}
                    {c.actions.includes('preview') ? (
                      <button
                        type="button"
                        className="rounded-md border border-gdcn-border bg-white px-2 py-1 text-micro font-semibold shadow-card"
                        onClick={() => {
                          setPreviewSku(c.sku)
                          setPreview(true)
                        }}
                      >
                        Preview
                      </button>
                    ) : null}
                    {c.actions.includes('dl') ? (
                      <button
                        type="button"
                        className="rounded-md border border-gdcn-border bg-white px-2 py-1 text-micro font-semibold shadow-card"
                        onClick={() => pushToast('success', `PDF downloaded (demo) — ${c.sku}`)}
                      >
                        <span className="inline-flex items-center gap-1">
                          <Download className="h-3.5 w-3.5" strokeWidth={2} />
                          PDF
                        </span>
                      </button>
                    ) : null}
                    {c.actions.includes('share') ? (
                      <button
                        type="button"
                        className="rounded-md border border-gdcn-border bg-white px-2 py-1 text-micro font-semibold shadow-card"
                        onClick={() => pushToast('success', 'Link copied (demo)')}
                      >
                        <span className="inline-flex items-center gap-1">
                          <Share2 className="h-3.5 w-3.5" strokeWidth={2} />
                          Share
                        </span>
                      </button>
                    ) : null}
                    {c.actions.includes('complete') ? (
                      <button
                        type="button"
                        className="rounded-md bg-amber-600 px-2 py-1 text-micro font-semibold text-white shadow-card"
                        onClick={() => navigate(`/products/${encodeURIComponent(c.sku)}`)}
                      >
                        Complete data →
                      </button>
                    ) : null}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      <AppSlideover
        open={preview}
        onClose={() => setPreview(false)}
        title=""
        widthClassName="max-w-[480px]"
      >
        <div className="min-h-full bg-white p-5 text-gdcn-heading">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-200 pb-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-widest text-neutral-500">
                Digital Product Passport
              </div>
              <div className="mt-1 text-[17px] font-semibold text-neutral-900">
                DPP Preview — {previewRow?.product ?? 'Product'}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="rounded-md bg-emerald-600 px-3 py-1.5 text-[12px] font-semibold text-white"
                onClick={() => previewSku && publishCard(previewSku)}
              >
                Publish now
              </button>
              <button
                type="button"
                className="rounded-md border border-neutral-200 bg-white px-3 py-1.5 text-[12px] font-semibold"
                onClick={() => pushToast('success', 'PDF ready (demo)')}
              >
                Download PDF
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-1 rounded-md border border-neutral-200 bg-white px-3 py-1.5 text-[12px] font-semibold"
                onClick={() => {
                  void navigator.clipboard?.writeText(`https://gdcn.io/p/${previewSku.toLowerCase()}`)
                  pushToast('success', 'URL copied')
                }}
              >
                <Copy className="h-3.5 w-3.5" /> Copy URL
              </button>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-neutral-200 bg-neutral-50/50 p-4">
            <div className="text-[13px] font-semibold text-neutral-900">Product metadata</div>
            <div className="mt-2 grid gap-2 text-[12px] text-neutral-600">
              <div>
                <span className="text-neutral-500">SKU </span>
                <span className="font-mono text-neutral-900">{previewRow?.sku}</span>
              </div>
              <div>
                <span className="text-neutral-500">Season </span>
                {previewRow?.season}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-neutral-500">Standard </span>
                {previewRow?.certDemo ? (
                  <span className={certPillCn(previewRow.certDemo)}>{previewRow.certDemo}</span>
                ) : (
                  <span>—</span>
                )}
              </div>
              <div>
                <span className="text-neutral-500">DPP completeness </span>
                <span className="font-medium text-neutral-900">DPP {previewRow?.pct ?? '—'}%</span>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-1">
            {(
              [
                ['mat', 'Materials'],
                ['cert', 'Certifications'],
                ['carbon', 'Carbon'],
                ['chain', 'Supply Chain'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setDppTab(k)}
                className={cn(
                  'rounded-full px-2.5 py-1 text-micro font-semibold ring-1 ring-inset transition',
                  dppTab === k
                    ? 'bg-neutral-900 text-white ring-neutral-900'
                    : 'bg-white text-neutral-600 ring-neutral-200',
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mt-4">
            {dppTab === 'mat' ? (
              <table className="w-full border-collapse text-[12px]">
                <thead>
                  <tr className="text-left text-micro text-neutral-500">
                    <th className="border-b border-neutral-200 py-2">Material</th>
                    <th className="border-b border-neutral-200 py-2">%</th>
                  </tr>
                </thead>
                <tbody className="text-neutral-800">
                  <tr className="border-b border-neutral-100">
                    <td className="py-2">Merino wool</td>
                    <td className="py-2 tabular-nums">78%</td>
                  </tr>
                  <tr className="border-b border-neutral-100">
                    <td className="py-2">Polyamide</td>
                    <td className="py-2 tabular-nums">22%</td>
                  </tr>
                </tbody>
              </table>
            ) : null}
            {dppTab === 'cert' ? (
              <div className="rounded-lg border border-neutral-200 bg-white p-3 text-[12px] text-neutral-700">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-neutral-900">OCS scope certificate</span>
                  <span className={certPillCn('OCS')}>OCS</span>
                </div>
                <div className="mt-1 font-mono text-micro text-neutral-500">CB-OCS-77102 · Control Union</div>
                <div className="mt-1 text-neutral-600">Valid through Jan 2027</div>
              </div>
            ) : null}
            {dppTab === 'carbon' ? (
              <div className="h-28 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={[{ k: 'Materials', v: 12 }, { k: 'Logistics', v: 4 }, { k: 'Retail', v: 2 }]}
                    barCategoryGap={12}
                  >
                    <XAxis
                      dataKey="k"
                      tick={{ fontSize: 11, fill: '#6b7280' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Bar dataKey="v" fill="#16a34a" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
                <div className="text-center text-micro text-neutral-500">kg CO₂e (demo)</div>
              </div>
            ) : null}
            {dppTab === 'chain' ? (
              <ol className="space-y-2 text-[12px] text-neutral-700">
                {[
                  ['Australia', 'Fibre origin'],
                  ['Bangladesh', 'Spin + knit'],
                  ['Portugal', 'Finishing'],
                  ['Germany', 'Distribution hub'],
                ].map(([country, role]) => (
                  <li key={country} className="flex justify-between border-b border-neutral-100 py-1.5">
                    <span className="font-medium text-neutral-900">{country}</span>
                    <span className="text-neutral-500">{role}</span>
                  </li>
                ))}
              </ol>
            ) : null}
          </div>

          <div className="mt-6 flex justify-center border-t border-neutral-100 pt-4">
            <MiniQr seed={`DPP-${previewSku}`} className="scale-125" />
          </div>
        </div>
      </AppSlideover>
    </AppShell>
  )
}
