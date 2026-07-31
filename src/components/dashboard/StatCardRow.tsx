import { motion } from 'framer-motion'
import { cn } from '../../lib/cn'

const spark = [55, 58, 60, 63, 61, 65, 67]

function MiniSparkline({ values }: { values: number[] }) {
  const min = Math.min(...values)
  const max = Math.max(...values)
  const w = 72
  const h = 22
  const pad = 2
  const pts = values.map((v, i) => {
    const x = pad + (i * (w - pad * 2)) / Math.max(1, values.length - 1)
    const y =
      h -
      pad -
      ((v - min) / Math.max(1e-6, max - min)) * (h - pad * 2)
    return `${x},${y}`
  })

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      className="overflow-visible"
      aria-hidden
    >
      <polyline
        fill="none"
        stroke="#2563eb"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={pts.join(' ')}
      />
    </svg>
  )
}

const cards = [
  {
    key: 'products',
    label: 'Products tracked',
    value: '48',
    sub: '+3 added this week',
    warn: false,
    spark: null as null | number[],
  },
  {
    key: 'compliance',
    label: 'Avg. compliance',
    value: '67%',
    sub: '↑4% from last month',
    warn: false,
    spark: spark,
  },
  {
    key: 'cb-ready',
    label: 'CB templates ready',
    value: '21',
    sub: '6 pending compliance review',
    warn: false,
    spark: null,
  },
  {
    key: 'requests',
    label: 'Data Requests Open',
    value: '134',
    sub: '12 suppliers yet to respond',
    warn: true,
    spark: null,
  },
] as const

export function StatCardRow({ loaded }: { loaded: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((c, idx) => (
        <motion.button
          key={c.key}
          type="button"
          initial={false}
          animate={loaded ? { opacity: 1, y: 0 } : { opacity: 0.85, y: 2 }}
          transition={{ duration: 0.2, delay: loaded ? idx * 0.03 : 0 }}
          onClick={() => console.log('stat card:', c.key)}
          className={cn(
            'group flex min-h-[76px] flex-col rounded-lg border-[0.5px] border-gdcn-border bg-white p-3 text-left shadow-card transition',
            'hover:-translate-y-0.5 hover:shadow-elevated',
            c.warn && 'border-amber-100',
          )}
        >
          <div className="text-micro font-medium uppercase tracking-wide text-gdcn-muted">
            {c.label}
          </div>
          <div className="mt-1 flex items-end justify-between gap-2">
            <div
              className={cn(
                'text-[22px] font-semibold leading-none tracking-tight',
                c.warn ? 'text-gdcn-amber' : 'text-gdcn-heading',
              )}
            >
              {c.value}
            </div>
            {c.spark ? <MiniSparkline values={[...c.spark]} /> : null}
          </div>
          <div className="mt-1 text-[12px] text-gdcn-muted">{c.sub}</div>
        </motion.button>
      ))}
    </div>
  )
}
