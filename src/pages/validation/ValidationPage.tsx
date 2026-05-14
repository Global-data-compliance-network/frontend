import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
} from 'lucide-react'
import type { Cert } from '../../data/productsCatalog'
import { losQuantityDetailLines } from '../../data/losPoQuantity'
import { AppShell } from '../../components/shell/AppShell'
import { TopNav } from '../../components/shell/TopNav'
import { AppModal } from '../../components/ui/AppModal'
import { useSimulatedLoad } from '../../hooks/useSimulatedLoad'
import { useToast } from '../../context/ToastContext'
import { certPillCn } from '../../lib/certColours'
import { formatAuditDate } from '../../lib/formatAuditDate'
import { cn } from '../../lib/cn'

type WfFilter = 'all' | 'flagged' | 'passed' | 'cb'

type CheckRow = { k: string; ok: boolean; flagKey?: string }

type Workflow = {
  id: string
  title: string
  sku: string
  po: string
  cert: Cert
  summary: string
  sub: string
  passCount: number
  total: number
  checks: CheckRow[]
  aiNote?: string
  cbReady: boolean
}

function buildWorkflows(wf1QtyOverridden: boolean): Workflow[] {
  const wf1Checks: CheckRow[] = [
    { k: 'Supplier match', ok: true },
    { k: 'SC validity', ok: true },
    { k: 'Product category', ok: true },
    { k: 'Quantity vs PO', ok: wf1QtyOverridden, flagKey: 'qty' },
    { k: 'TC fields complete', ok: true },
    { k: 'Batch references', ok: true },
    { k: 'Standard version', ok: true },
  ].map((c) =>
    c.flagKey === 'qty' && wf1QtyOverridden ? { ...c, ok: true, flagKey: undefined } : c,
  )

  const pass1 = wf1Checks.filter((c) => c.ok).length
  const total1 = wf1Checks.length
  const all1 = pass1 === total1
  const lines = losQuantityDetailLines()

  return [
    {
      id: 'wf1',
      title: 'Linen Overshirt SS26',
      sku: 'LOS-2026-004',
      po: 'PO-23184',
      cert: 'GOTS',
      summary: `${pass1}/${total1} checks passed`,
      sub: all1 ? 'CB Packet Ready' : 'Flags to resolve',
      passCount: pass1,
      total: total1,
      checks: wf1Checks,
      aiNote: wf1QtyOverridden
        ? undefined
        : `Model cross-checked ${lines.poLine.toLowerCase()} against TC net weight submitted by Green Textile BD (${lines.tcLine.toLowerCase()}); flagged for human review.`,
      cbReady: all1,
    },
    {
      id: 'wf2',
      title: 'Denim jacket AW26',
      sku: 'DJA-2026-011',
      po: 'PO-23201',
      cert: 'GRS',
      summary: '7/7 checks passed',
      sub: 'CB Packet Ready',
      passCount: 7,
      total: 7,
      checks: [
        { k: 'Supplier match', ok: true },
        { k: 'SC validity', ok: true },
        { k: 'Product category', ok: true },
        { k: 'Recycled content', ok: true },
        { k: 'TC fields complete', ok: true },
        { k: 'Mass balance', ok: true },
        { k: 'Standard version', ok: true },
      ],
      cbReady: true,
    },
    {
      id: 'wf3',
      title: 'Merino wool sweater AW26',
      sku: 'MWS-2026-009',
      po: 'PO-23198',
      cert: 'OCS',
      summary: '7/7 checks passed',
      sub: 'Ready for archival',
      passCount: 7,
      total: 7,
      checks: [
        { k: 'Supplier match', ok: true },
        { k: 'SC validity', ok: true },
        { k: 'Product category', ok: true },
        { k: 'Organic claim', ok: true },
        { k: 'TC fields complete', ok: true },
        { k: 'Farm trace', ok: true },
        { k: 'Standard version', ok: true },
      ],
      cbReady: false,
    },
    {
      id: 'wf4',
      title: 'Recycled polyester jacket',
      sku: 'RPJ-2026-006',
      po: 'PO-23209',
      cert: 'RCS',
      summary: '2/7 checks passed',
      sub: 'Multiple warnings',
      passCount: 2,
      total: 7,
      checks: [
        { k: 'Supplier match', ok: false },
        { k: 'SC validity', ok: false },
        { k: 'Product category', ok: false },
        { k: 'Recycled content', ok: false },
        { k: 'TC fields complete', ok: true },
        { k: 'Mass balance', ok: false },
        { k: 'Standard version', ok: true },
      ],
      cbReady: false,
    },
  ]
}

const CB_OPTIONS = ['Intertek', 'SGS', 'Bureau Veritas', 'Control Union'] as const

export function ValidationPage() {
  const location = useLocation()
  const loaded = useSimulatedLoad(600)
  const { pushToast } = useToast()
  const [wfTab, setWfTab] = useState<WfFilter>('all')
  const [open, setOpen] = useState<string | null>('wf1')
  const [wf1QtyOverridden, setWf1QtyOverridden] = useState(false)
  const [overrideAttribution, setOverrideAttribution] = useState<string | null>(null)

  const [cbOpen, setCbOpen] = useState(false)
  const [cbStep, setCbStep] = useState(1)
  const [cbCb, setCbCb] = useState<string>('Bureau Veritas')
  const [genBusy, setGenBusy] = useState(false)
  const [genDone, setGenDone] = useState(false)

  useEffect(() => {
    const st = location.state as { openWorkflow?: string } | null
    const id = st?.openWorkflow
    if (id) {
      setOpen(id)
      setWfTab('all')
      window.history.replaceState(null, '', location.pathname)
    }
  }, [location.state, location.pathname])

  const workflows = useMemo(() => buildWorkflows(wf1QtyOverridden), [wf1QtyOverridden])

  const tabCounts = useMemo(() => {
    return {
      all: workflows.length,
      flagged: workflows.filter((w) => w.passCount < w.total).length,
      passed: workflows.filter((w) => w.passCount === w.total && !w.cbReady).length,
      cb: workflows.filter((w) => w.cbReady).length,
    }
  }, [workflows])

  const list = useMemo(() => {
    if (wfTab === 'all') return workflows
    if (wfTab === 'flagged') return workflows.filter((w) => w.passCount < w.total)
    if (wfTab === 'passed') return workflows.filter((w) => w.passCount === w.total && !w.cbReady)
    return workflows.filter((w) => w.cbReady)
  }, [wfTab, workflows])

  const resetCb = () => {
    setCbStep(1)
    setGenBusy(false)
    setGenDone(false)
    setCbCb('Bureau Veritas')
  }

  const qtyCopy = losQuantityDetailLines()

  return (
    <AppShell>
      <TopNav alertCount={7} />
      <div className="flex-1 overflow-y-auto">
        <div className="space-y-4 p-4 lg:p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div>
              <h1 className="text-[17px] font-semibold text-gdcn-heading">Validation</h1>
              <p className="mt-0.5 text-[12px] text-gdcn-muted">
                TC-to-PO matching and AI analysis — 3 suppliers on LOS-2026-004
              </p>
            </div>
            <div className="rounded-md bg-amber-50 px-2.5 py-1.5 text-[12px] font-semibold text-amber-900 ring-1 ring-amber-200/70">
              3 workflows require attention
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', `All (${tabCounts.all})`] as const,
                ['flagged', `Flagged (${tabCounts.flagged})`] as const,
                ['passed', `Passed (${tabCounts.passed})`] as const,
                ['cb', `CB Packet Ready (${tabCounts.cb})`] as const,
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setWfTab(k)
                  console.log('validation filter', k)
                }}
                className={cn(
                  'rounded-full px-2.5 py-1 text-micro font-semibold ring-1 ring-inset transition',
                  wfTab === k
                    ? 'bg-neutral-900 text-white ring-neutral-900'
                    : 'bg-white text-gdcn-muted ring-gdcn-border hover:text-gdcn-heading',
                )}
              >
                {label}
              </button>
            ))}
          </div>

          {!loaded ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-16 animate-gdcn-shimmer rounded-lg bg-neutral-200/70" />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {list.map((w) => {
                const exp = open === w.id
                return (
                  <motion.div
                    key={w.id}
                    layout
                    className="rounded-lg border-[0.5px] border-gdcn-border bg-white shadow-card"
                  >
                    <button
                      type="button"
                      onClick={() => setOpen(exp ? null : w.id)}
                      className="flex w-full items-start justify-between gap-3 px-3 py-3 text-left transition hover:bg-neutral-50"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[13px] font-semibold text-gdcn-heading">{w.title}</span>
                          <span className="font-mono text-micro text-gdcn-muted">{w.po}</span>
                          <span className={certPillCn(w.cert)}>{w.cert}</span>
                        </div>
                        <div className="mt-1 text-[12px] text-gdcn-muted">
                          {w.summary}
                          {w.sub ? <span className="text-gdcn-heading"> · {w.sub}</span> : null}
                        </div>
                      </div>
                      <ChevronDown
                        className={cn(
                          'mt-0.5 h-4 w-4 shrink-0 text-gdcn-muted transition',
                          exp && 'rotate-180',
                        )}
                      />
                    </button>
                    {exp ? (
                      <div className="border-t border-gdcn-border px-3 py-3">
                        <div className="space-y-2">
                          {w.checks.map((c) => {
                            const isQtyFlag = w.id === 'wf1' && c.flagKey === 'qty' && !c.ok
                            return (
                              <div key={c.k}>
                                <div
                                  className={cn(
                                    'flex items-center justify-between rounded-md border-[0.5px] border-gdcn-border px-2.5 py-2',
                                    !c.ok && 'bg-amber-50/50',
                                  )}
                                >
                                  <div className="flex items-center gap-2 text-[13px] font-medium text-gdcn-heading">
                                    {isQtyFlag ? (
                                      <AlertTriangle className="h-4 w-4 text-amber-700" strokeWidth={1.75} />
                                    ) : (
                                      <CheckCircle2
                                        className={cn(
                                          'h-4 w-4',
                                          c.ok ? 'text-emerald-700' : 'text-amber-700',
                                        )}
                                        strokeWidth={1.75}
                                      />
                                    )}
                                    <span>
                                      {isQtyFlag ? `⚠ ${qtyCopy.headerFlag}` : c.k}
                                    </span>
                                  </div>
                                  <span className="text-micro font-semibold text-gdcn-muted">
                                    {c.ok ? 'Passed' : 'Flagged'}
                                  </span>
                                </div>
                                {isQtyFlag ? (
                                  <div className="mt-2 rounded-md border border-amber-200/80 bg-amber-50/40 px-2.5 py-2 text-[12px] leading-snug text-gdcn-heading">
                                    <div>{qtyCopy.tcLine}</div>
                                    <div>{qtyCopy.poLine}</div>
                                    <div className="font-medium">{qtyCopy.shortfallLine}</div>
                                    <p className="mt-2 text-[11px] italic text-gdcn-muted">
                                      {qtyCopy.extractionNote}
                                    </p>
                                  </div>
                                ) : null}
                                {w.id === 'wf1' && c.k === 'Quantity vs PO' && wf1QtyOverridden && (
                                  <p className="mt-1 text-[11px] italic text-gdcn-muted">
                                    {overrideAttribution}
                                  </p>
                                )}
                              </div>
                            )
                          })}
                        </div>
                        {w.aiNote ? (
                          <p className="mt-3 rounded-md border border-amber-200/70 bg-amber-50/50 p-2 text-[12px] italic leading-snug text-gdcn-muted">
                            {w.aiNote}
                          </p>
                        ) : null}
                        <div className="mt-3 flex flex-wrap gap-2">
                          {w.id === 'wf1' && !wf1QtyOverridden ? (
                            <>
                              <button
                                type="button"
                                className="rounded-md bg-gdcn-blue px-3 py-1.5 text-[12px] font-semibold text-white shadow-card"
                                onClick={() => {
                                  pushToast('success', 'Flag confirmed — proceed to CB review')
                                }}
                              >
                                Confirm flag
                              </button>
                              <button
                                type="button"
                                className="rounded-md border-[0.5px] border-gdcn-border bg-white px-3 py-1.5 text-[12px] font-semibold shadow-card"
                                onClick={() => {
                                  setWf1QtyOverridden(true)
                                  setOverrideAttribution(
                                    `Overridden by eleonora@teddygroup.com — ${formatAuditDate()}`,
                                  )
                                  pushToast(
                                    'warning',
                                    'All checks passed — CB packet ready to generate',
                                  )
                                }}
                              >
                                Override
                              </button>
                            </>
                          ) : null}
                          <button
                            type="button"
                            disabled={!w.cbReady}
                            title={
                              !w.cbReady ? 'Resolve all validation flags to generate packet' : undefined
                            }
                            className={cn(
                              'inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-[12px] font-semibold shadow-card',
                              w.cbReady
                                ? 'bg-gdcn-blue text-white'
                                : 'cursor-not-allowed border-[0.5px] border-gdcn-border bg-neutral-100 text-gdcn-muted opacity-50',
                            )}
                            onClick={() => {
                              if (!w.cbReady) return
                              resetCb()
                              setCbOpen(true)
                            }}
                          >
                            <FileCheck2 className="h-3.5 w-3.5" strokeWidth={2} />
                            Generate CB packet →
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </motion.div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <AppModal
        open={cbOpen}
        onClose={() => {
          setCbOpen(false)
          resetCb()
        }}
        title="CB packet"
        widthClassName="max-w-[760px]"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 text-micro font-semibold text-gdcn-muted">
            {[1, 2, 3].map((s) => (
              <span
                key={s}
                className={cn(
                  'rounded-full px-2 py-1 ring-1 ring-inset',
                  cbStep === s ? 'bg-blue-50 text-gdcn-blue ring-blue-200' : 'bg-white ring-gdcn-border',
                )}
              >
                Step {s}
              </span>
            ))}
          </div>

          {cbStep === 1 ? (
            <div className="space-y-3">
              <p className="text-[12px] text-gdcn-muted">
                Choose certification body portal. eCert submissions may require separate login.
              </p>
              <div className="space-y-2">
                {CB_OPTIONS.map((opt) => (
                  <label
                    key={opt}
                    className={cn(
                      'flex cursor-pointer items-center gap-2 rounded-lg border-[0.5px] border-gdcn-border px-3 py-2 shadow-card',
                      cbCb === opt && 'border-blue-200 bg-blue-50/40',
                    )}
                  >
                    <input type="radio" name="cb" checked={cbCb === opt} onChange={() => setCbCb(opt)} />
                    <span className="text-[13px] font-semibold text-gdcn-heading">{opt}</span>
                  </label>
                ))}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  className="rounded-md bg-gdcn-blue px-3 py-2 text-[12px] font-semibold text-white"
                  onClick={() => setCbStep(2)}
                >
                  Continue
                </button>
              </div>
            </div>
          ) : null}

          {cbStep === 2 ? (
            <div className="space-y-3">
              <div className="overflow-x-auto rounded-lg border-[0.5px] border-gdcn-border">
                <table className="w-full border-collapse text-[12px]">
                  <thead className="bg-[#fafafa] text-left text-micro text-gdcn-muted">
                    <tr>
                      <th className="border-b border-gdcn-border px-2 py-2">Field</th>
                      <th className="border-b border-gdcn-border px-2 py-2">Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(
                      [
                        ['Buyer', 'Teddy Group SpA', false],
                        ['Seller', 'Porto Mills', false],
                        ['Standard', 'GRS', false],
                        ['Product', 'Denim jacket AW26', true],
                        ['PO', 'PO-23201', false],
                        ['TC reference', 'GRS-TC-88921', true],
                        ['Shipment date', 'May 8 2026', false],
                        ['Net weight', '1,240 kg', true],
                        ['Recycled %', '82%', false],
                        ['Invoice ref', 'INV-22190', false],
                        ['Batch', 'B-DE-09', false],
                        ['Cert version', 'GRS 3.1', false],
                      ] as const
                    ).map(([k, v, edit]) => (
                      <tr key={k} className="border-b border-gdcn-border">
                        <td className="px-2 py-2 font-medium text-gdcn-heading">{k}</td>
                        <td className="px-2 py-2">
                          {edit ? (
                            <span className="inline-flex items-center gap-1 font-mono text-gdcn-muted">
                              {v}
                              <button
                                type="button"
                                className="text-gdcn-blue"
                                onClick={() => console.log('edit field', k)}
                              >
                                ✎
                              </button>
                            </span>
                          ) : (
                            <span className="text-gdcn-muted">{v}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-between">
                <button
                  type="button"
                  className="rounded-md border border-gdcn-border bg-white px-3 py-2 text-[12px] font-semibold"
                  onClick={() => setCbStep(1)}
                >
                  Back
                </button>
                <button
                  type="button"
                  className="rounded-md bg-gdcn-blue px-3 py-2 text-[12px] font-semibold text-white"
                  onClick={() => setCbStep(3)}
                >
                  Continue
                </button>
              </div>
            </div>
          ) : null}

          {cbStep === 3 ? (
            <div className="space-y-4">
              {!genDone ? (
                <>
                  <p className="text-[13px] text-gdcn-heading">
                    Confirm generation for <span className="font-semibold">{cbCb}</span>.
                  </p>
                  <button
                    type="button"
                    disabled={genBusy}
                    className="rounded-md bg-gdcn-blue px-3 py-2 text-[12px] font-semibold text-white disabled:opacity-50"
                    onClick={() => {
                      setGenBusy(true)
                      window.setTimeout(() => {
                        setGenBusy(false)
                        setGenDone(true)
                        pushToast('info', 'CB packet ready — download below')
                      }, 900)
                    }}
                  >
                    {genBusy ? 'Generating…' : 'Generate packet'}
                  </button>
                </>
              ) : (
                <div className="flex flex-col items-center gap-3 py-4 text-center">
                  <div className="grid h-12 w-12 place-items-center rounded-full bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="h-7 w-7" strokeWidth={2} />
                  </div>
                  <div className="text-[15px] font-semibold text-gdcn-heading">Packet ready</div>
                  <div className="flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      className="rounded-md border border-gdcn-border bg-white px-3 py-2 text-[12px] font-semibold shadow-card"
                      onClick={() => console.log('download pdf')}
                    >
                      Download PDF
                    </button>
                    <button
                      type="button"
                      className="rounded-md bg-gdcn-blue px-3 py-2 text-[12px] font-semibold text-white"
                      onClick={() => console.log('submit portal')}
                    >
                      Submit to CB portal ↗
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </AppModal>
    </AppShell>
  )
}
