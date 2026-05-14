import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { cn } from '../../lib/cn'

type Severity = 'critical' | 'warning'

type Alert = {
  id: string
  severity: Severity
  type: string
  body: string
  ref: string
  fixTo: string
}

const alerts: Alert[] = [
  {
    id: '1',
    severity: 'critical',
    type: 'SC EXPIRY',
    body: 'Scope cert for Dhaka Factory 07 expires in 8 days',
    ref: 'Organic cotton tee SS26',
    fixTo: '/products/OCT-2026-007',
  },
  {
    id: '2',
    severity: 'critical',
    type: 'TC BLOCKED',
    body: 'PO 23184 quantity mismatch — TC shows 750kg, PO requires 800kg',
    ref: 'Linen Overshirt SS26 / LOS-2026-004',
    fixTo: '/products/LOS-2026-004',
  },
  {
    id: '3',
    severity: 'critical',
    type: 'OVERDUE',
    body: 'Green Textile BD has not responded in 18 days',
    ref: 'Recycled nylon puffer AW26',
    fixTo: '/products/RNP-2026-003',
  },
  {
    id: '4',
    severity: 'warning',
    type: 'SC EXPIRY',
    body: 'Scope cert for Porto Mills expires in 24 days',
    ref: 'Linen Overshirt SS26',
    fixTo: '/products/LOS-2026-004',
  },
  {
    id: '5',
    severity: 'warning',
    type: 'MISSING FIELD',
    body: 'Recycled content % missing from RPJ-2026-006',
    ref: 'Recycled polyester jacket',
    fixTo: '/products/RPJ-2026-006',
  },
  {
    id: '6',
    severity: 'warning',
    type: 'DPP GAP',
    body: 'Carbon footprint data missing for 3 AW26 products',
    ref: 'Portfolio',
    fixTo: '/passports',
  },
  {
    id: '7',
    severity: 'warning',
    type: 'OVERDUE',
    body: 'Chittagong Yarn Co. pending 11 days',
    ref: 'Merino wool sweater AW26',
    fixTo: '/products/MWS-2026-009',
  },
]

type Tab = 'all' | 'critical' | 'warnings'

export function AlertsPanel({ loaded }: { loaded: boolean }) {
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('all')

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

  return (
    <motion.div
      initial={false}
      animate={loaded ? { opacity: 1 } : { opacity: 0.85 }}
      transition={{ duration: 0.2 }}
      className="px-4 pt-4"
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
                onClick={() => navigate(a.fixTo)}
              >
                Fix →
              </button>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  )
}
