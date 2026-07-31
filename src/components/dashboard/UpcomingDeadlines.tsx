import { CalendarClock } from 'lucide-react'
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
    text: 'CB application due — Zalando SS26 GOTS submission',
  },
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

export function UpcomingDeadlines({ loaded }: { loaded: boolean }) {
  return (
    <motion.div
      initial={false}
      animate={loaded ? { opacity: 1, y: 0 } : { opacity: 0.9, y: 3 }}
      transition={{ duration: 0.2 }}
      className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-4 shadow-card"
    >
      <div className="flex items-center gap-2">
        <CalendarClock className="h-4 w-4 text-gdcn-blue" strokeWidth={1.75} />
        <div className="text-section text-gdcn-heading">Upcoming deadlines</div>
      </div>

      <ul className="mt-3 divide-y divide-gdcn-border overflow-hidden rounded-lg border border-gdcn-border">
        {deadlines.map((d) => (
          <li
            key={d.date + d.text}
            className="flex items-start gap-3 bg-[#fafafa]/50 px-3 py-2.5 even:bg-white"
          >
            <div
              className={cn(
                'shrink-0 rounded-md px-2 py-0.5 text-micro font-semibold ring-1 ring-inset',
                badgeStyles(d.tone),
              )}
            >
              {d.date}
            </div>
            <p className="min-w-0 flex-1 text-[12px] leading-snug text-gdcn-heading">{d.text}</p>
          </li>
        ))}
      </ul>
    </motion.div>
  )
}
