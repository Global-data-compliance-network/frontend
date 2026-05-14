import {
  CalendarClock,
  ShieldAlert,
  FileText,
  Send,
  Mail,
  Upload,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '../../lib/cn'

const deadlines = [
  {
    tone: 'red' as const,
    date: 'Jun 12',
    text: 'TC submission — SS26 denim line / 3 products not TC ready',
  },
  {
    tone: 'amber' as const,
    date: 'Jun 20',
    text: 'Scope cert renewal — Dhaka Factory 07',
  },
  {
    tone: 'neutral' as const,
    date: 'Jul 4',
    text: 'Retailer data request — Zalando SS26 compliance pack',
  },
  {
    tone: 'neutral' as const,
    date: 'Jul 15',
    text: 'CSRD data lock — Q2 sustainability report',
  },
  {
    tone: 'amber' as const,
    date: 'Sep 1',
    text: 'DPP pilot deadline — EU textiles delegated act review',
  },
]

const activities: Array<{ icon: typeof CheckCircle2; text: string; tone?: 'danger' }> = [
  { icon: CheckCircle2, text: 'Factory 07 uploaded GOTS TC for Linen Overshirt SS26 — 2h ago' },
  { icon: AlertTriangle, text: 'AI flagged quantity mismatch on PO 23184 (750kg TC vs 800kg PO) — 4h ago' },
  {
    icon: FileText,
    text: 'CB packet generated — Bureau Veritas — Denim jacket AW26 — Yesterday 14:32',
  },
  {
    icon: Upload,
    text: '3 products imported via CSV by eleonora@teddygroup.com — Yesterday 11:15',
  },
  {
    icon: Mail,
    text: 'Outreach sent to Green Textile BD — 4 missing fields — 2 days ago',
  },
  {
    icon: CheckCircle2,
    text: 'Porto Mills responded — SC uploaded and validated — 2 days ago',
  },
  { icon: ShieldAlert, text: 'Scope cert expired — Sinopec Fibre — RCS standard — 3 days ago', tone: 'danger' },
  {
    icon: FileText,
    text: 'Passport published — Cotton canvas tote SS26 — gdcn.io/p/CCT-001 — 4 days ago',
  },
  {
    icon: Send,
    text: 'Automated reminder sent to Chittagong Yarn Co. (day 7) — 5 days ago',
  },
  { icon: Upload, text: '12 products imported via CSV — SS26 collection upload — 6 days ago' },
]

function badgeStyles(tone: (typeof deadlines)[number]['tone']) {
  switch (tone) {
    case 'red':
      return 'bg-red-50 text-red-800 ring-red-200/60'
    case 'amber':
      return 'bg-amber-50 text-amber-900 ring-amber-200/60'
    case 'neutral':
      return 'bg-neutral-100 text-neutral-800 ring-neutral-200/60'
  }
}

export function BottomRow({ loaded }: { loaded: boolean }) {
  return (
    <motion.div
      initial={false}
      animate={loaded ? { opacity: 1, y: 0 } : { opacity: 0.9, y: 3 }}
      transition={{ duration: 0.2 }}
      className="grid grid-cols-1 gap-4 min-[1200px]:grid-cols-2"
    >
      <div className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-4 shadow-card">
        <div className="flex items-center gap-2">
          <CalendarClock className="h-4 w-4 text-gdcn-blue" strokeWidth={1.75} />
          <div className="text-section text-gdcn-heading">Upcoming deadlines</div>
        </div>

        <div className="mt-3 divide-y divide-gdcn-border rounded-lg border border-gdcn-border bg-[#fafafa]/40">
          {deadlines.map((d) => (
            <div key={d.date} className="flex gap-3 px-3 py-2.5">
              <div
                className={cn(
                  'mt-0.5 h-fit shrink-0 rounded-md px-2 py-0.5 text-micro font-semibold ring-1 ring-inset',
                  badgeStyles(d.tone),
                )}
              >
                {d.date}
              </div>
              <div className="text-[12px] leading-snug text-gdcn-heading">{d.text}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-4 shadow-card">
        <div className="text-section text-gdcn-heading">Recent activity</div>
        <div className="mt-3">
          {activities.map((a, idx) => {
            const Icon = a.icon
            return (
              <div
                key={`${idx}-${a.text}`}
                className="flex gap-2 border-b border-gdcn-border py-2 last:border-b-0"
              >
                <div className="mt-0.5 grid h-7 w-7 place-items-center rounded-md border-[0.5px] border-gdcn-border bg-[#f3f4f6]">
                  <Icon
                    className={cn(
                      'h-4 w-4',
                      a.tone === 'danger' ? 'text-gdcn-red' : 'text-gdcn-heading',
                    )}
                    strokeWidth={1.75}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[12px] leading-snug text-gdcn-heading">{a.text}</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </motion.div>
  )
}
