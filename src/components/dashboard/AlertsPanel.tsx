import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { cn } from '../../lib/cn'
import { AppModal } from '../ui/AppModal'
import { useToast } from '../../context/ToastContext'

type Severity = 'critical' | 'warning'

type FixAction =
  | {
      kind: 'sc-expiry'
      supplier: string
      cert: string
      expiry: string
      toast: string
    }
  | {
      kind: 'tc-blocked'
      po: string
      detail: string
      toast: string
    }
  | {
      kind: 'overdue'
      supplier: string
      days: number
      toast: string
    }
  | {
      kind: 'generic'
      title: string
      body: string
    }

type Alert = {
  id: string
  severity: Severity
  type: string
  body: string
  ref: string
  fix: FixAction
}

const alerts: Alert[] = [
  {
    id: '1',
    severity: 'critical',
    type: 'SC EXPIRY',
    body: 'Scope cert for Dhaka Factory 07 expires in 8 days',
    ref: 'Organic Cotton Tee SS26 / OCT-2026-007',
    fix: {
      kind: 'sc-expiry',
      supplier: 'Dhaka Factory 07',
      cert: 'GOTS',
      expiry: 'Jun 20, 2026',
      toast: 'Renewal request sent to Dhaka Factory 07',
    },
  },
  {
    id: '2',
    severity: 'critical',
    type: 'TC BLOCKED',
    body: 'PO 23184 quantity mismatch — TC shows 750kg, PO requires 800kg',
    ref: 'Linen Overshirt SS26 / LOS-2026-004',
    fix: {
      kind: 'tc-blocked',
      po: 'PO-23184',
      detail: 'TC shows 750kg shipped; purchase order PO-23184 requires 800kg.',
      toast: 'Flagged for review',
    },
  },
  {
    id: '3',
    severity: 'critical',
    type: 'OVERDUE',
    body: 'Green Textile BD has not responded in 18 days',
    ref: 'Recycled Nylon Puffer AW26 / RNP-2026-003',
    fix: {
      kind: 'overdue',
      supplier: 'Green Textile BD',
      days: 18,
      toast: 'Reminder sent to Green Textile BD',
    },
  },
  {
    id: '4',
    severity: 'warning',
    type: 'SC EXPIRY',
    body: 'Scope cert for Porto Mills expires in 24 days',
    ref: 'Linen Overshirt SS26 / LOS-2026-004',
    fix: {
      kind: 'sc-expiry',
      supplier: 'Porto Mills',
      cert: 'GOTS',
      expiry: 'Jul 6, 2026',
      toast: 'Renewal request sent to Porto Mills',
    },
  },
  {
    id: '5',
    severity: 'warning',
    type: 'MISSING FIELD',
    body: 'Recycled content % missing from Denim Jacket AW26',
    ref: 'Denim Jacket AW26 / DJA-2026-011',
    fix: {
      kind: 'generic',
      title: 'Missing field — Denim Jacket AW26',
      body: 'Recycled content % is required before TC validation can proceed. Open the product record to upload evidence or request data from Porto Mills.',
    },
  },
  {
    id: '6',
    severity: 'warning',
    type: 'CERT MISMATCH',
    body: 'Certificate scope does not cover product category for Recycled Nylon Puffer AW26',
    ref: 'Recycled Nylon Puffer AW26 / RNP-2026-003',
    fix: {
      kind: 'generic',
      title: 'Certificate scope mismatch',
      body: 'The submitted certificate does not list this product category in its scope. Request an updated or category-matching certificate from the supplier before validation can pass.',
    },
  },
  {
    id: '7',
    severity: 'warning',
    type: 'OVERDUE',
    body: 'Chittagong Yarn Co. pending 11 days',
    ref: 'Denim Jacket AW26 / DJA-2026-011',
    fix: {
      kind: 'overdue',
      supplier: 'Chittagong Yarn Co.',
      days: 11,
      toast: 'Reminder sent to Chittagong Yarn Co.',
    },
  },
]

type Tab = 'all' | 'critical' | 'warnings'

export function AlertsPanel({ loaded }: { loaded: boolean }) {
  const { pushToast } = useToast()
  const [tab, setTab] = useState<Tab>('all')
  const [activeFix, setActiveFix] = useState<FixAction | null>(null)

  const visible = useMemo(() => {
    if (tab === 'critical') return alerts.filter((a) => a.severity === 'critical')
    if (tab === 'warnings') return alerts.filter((a) => a.severity === 'warning')
    return alerts
  }, [tab])

  const tabBtn = (key: Tab, label: string) => (
    <button
      key={key}
      type="button"
      onClick={() => setTab(key)}
      className={cn(
        'rounded-md px-2 py-1 text-micro font-semibold transition',
        tab === key
          ? 'bg-white text-gdcn-heading shadow-card ring-1 ring-black/5'
          : 'text-gdcn-muted hover:text-gdcn-heading',
      )}
    >
      {label}
    </button>
  )

  const modalTitle =
    activeFix?.kind === 'sc-expiry'
      ? 'Scope Certificate Expiry'
      : activeFix?.kind === 'tc-blocked'
        ? 'TC Blocked — Quantity Mismatch'
        : activeFix?.kind === 'overdue'
          ? 'Supplier Overdue'
          : activeFix?.kind === 'generic'
            ? activeFix.title
            : ''

  const handlePrimary = () => {
    if (!activeFix) return
    if (activeFix.kind !== 'generic') {
      pushToast('success', activeFix.toast)
    }
    setActiveFix(null)
  }

  return (
    <>
      <motion.div
        initial={false}
        animate={loaded ? { opacity: 1 } : { opacity: 0.85 }}
        transition={{ duration: 0.2 }}
        className="px-3 py-4 sm:px-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="text-section text-gdcn-heading">Alerts</div>
            <span className="rounded-full bg-red-50 px-2 py-0.5 text-micro font-bold text-gdcn-red ring-1 ring-red-200/60">
              7
            </span>
          </div>
        </div>

        <div className="mt-2 flex gap-1 rounded-lg bg-[#eceef2] p-1">
          {tabBtn('all', 'All')}
          {tabBtn('critical', 'Critical')}
          {tabBtn('warnings', 'Warnings')}
        </div>

        <div className="mt-3 space-y-2">
          {visible.map((a) => (
            <div
              key={a.id}
              className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-3 shadow-card transition hover:shadow-elevated"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        'mt-1 h-2 w-2 rounded-full',
                        a.severity === 'critical' ? 'bg-gdcn-red' : 'bg-gdcn-amber',
                      )}
                    />
                    <div className="text-micro font-semibold tracking-wide text-gdcn-heading">
                      {a.type}
                    </div>
                  </div>
                  <div className="mt-1 text-[12px] leading-snug text-gdcn-heading">{a.body}</div>
                  <div className="mt-1 text-micro italic text-gdcn-muted">{a.ref}</div>
                </div>
                <button
                  type="button"
                  className="shrink-0 text-micro font-semibold text-gdcn-blue hover:underline"
                  onClick={() => setActiveFix(a.fix)}
                >
                  Fix →
                </button>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      <AppModal
        open={activeFix !== null}
        onClose={() => setActiveFix(null)}
        title={modalTitle}
        widthClassName="max-w-[440px]"
      >
        {activeFix?.kind === 'sc-expiry' ? (
          <div className="space-y-3 text-[13px] text-gdcn-heading">
            <p>
              <span className="font-semibold">Supplier:</span> {activeFix.supplier}
            </p>
            <p>
              <span className="font-semibold">Cert standard:</span> {activeFix.cert}
            </p>
            <p>
              <span className="font-semibold">Expiry date:</span> {activeFix.expiry}
            </p>
            <button
              type="button"
              onClick={handlePrimary}
              className="mt-2 rounded-md bg-gdcn-blue px-3 py-1.5 text-[12px] font-semibold text-white shadow-card hover:bg-blue-700"
            >
              Request renewal
            </button>
          </div>
        ) : null}

        {activeFix?.kind === 'tc-blocked' ? (
          <div className="space-y-3 text-[13px] text-gdcn-heading">
            <p>
              <span className="font-semibold">PO:</span> {activeFix.po}
            </p>
            <p>{activeFix.detail}</p>
            <button
              type="button"
              onClick={handlePrimary}
              className="mt-2 rounded-md bg-gdcn-blue px-3 py-1.5 text-[12px] font-semibold text-white shadow-card hover:bg-blue-700"
            >
              Flag for review
            </button>
          </div>
        ) : null}

        {activeFix?.kind === 'overdue' ? (
          <div className="space-y-3 text-[13px] text-gdcn-heading">
            <p>
              <span className="font-semibold">Supplier:</span> {activeFix.supplier}
            </p>
            <p>
              <span className="font-semibold">Days overdue:</span> {activeFix.days}
            </p>
            <button
              type="button"
              onClick={handlePrimary}
              className="mt-2 rounded-md bg-gdcn-blue px-3 py-1.5 text-[12px] font-semibold text-white shadow-card hover:bg-blue-700"
            >
              Send reminder
            </button>
          </div>
        ) : null}

        {activeFix?.kind === 'generic' ? (
          <div className="space-y-3 text-[13px] leading-relaxed text-gdcn-heading">
            <p>{activeFix.body}</p>
            <button
              type="button"
              onClick={() => setActiveFix(null)}
              className="rounded-md border-[0.5px] border-gdcn-border bg-white px-3 py-1.5 text-[12px] font-semibold text-gdcn-heading shadow-card hover:bg-neutral-50"
            >
              Close
            </button>
          </div>
        ) : null}
      </AppModal>
    </>
  )
}
