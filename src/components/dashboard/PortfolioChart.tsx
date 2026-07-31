import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { motion } from 'framer-motion'

const SEGMENTS = [
  { key: 'Published', label: 'Published', color: '#16a34a' },
  { key: 'TC Ready', label: 'TC Ready', color: '#2563eb' },
  { key: 'In Progress', label: 'In Progress', color: '#d97706' },
  { key: 'Missing Data', label: 'Missing Data', color: '#dc2626' },
] as const

const data = [
  {
    name: 'SS26',
    Published: 21,
    'TC Ready': 8,
    'In Progress': 11,
    'Missing Data': 8,
  },
]

const colors = Object.fromEntries(SEGMENTS.map((s) => [s.key, s.color])) as Record<
  (typeof SEGMENTS)[number]['key'],
  string
>

type TooltipEntry = { dataKey?: string | number; name?: string; value?: number; color?: string }

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean
  payload?: TooltipEntry[]
  label?: string
}) {
  if (!active || !payload?.length) return null

  return (
    <div className="min-w-[168px] rounded-lg border border-gdcn-border bg-white px-3 py-2.5 shadow-[0_8px_24px_rgba(15,23,42,0.1)]">
      <p className="mb-2 text-[11px] font-semibold text-gdcn-heading">{label}</p>
      <ul className="space-y-1.5">
        {payload.map((entry: TooltipEntry) => (
          <li
            key={String(entry.dataKey)}
            className="flex items-center justify-between gap-4 text-[11px]"
          >
            <span className="flex min-w-0 items-center gap-2 text-gdcn-muted">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                style={{ backgroundColor: entry.color }}
                aria-hidden
              />
              <span className="truncate">{entry.name}</span>
            </span>
            <span className="shrink-0 font-semibold tabular-nums text-gdcn-heading">
              {entry.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function PortfolioChart({ loaded }: { loaded: boolean }) {
  return (
    <motion.div
      initial={false}
      animate={loaded ? { opacity: 1, y: 0 } : { opacity: 0.9, y: 4 }}
      transition={{ duration: 0.22 }}
      className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-4 shadow-card"
    >
      <div className="flex flex-col gap-0.5">
        <div className="text-section text-gdcn-heading">
          Portfolio compliance breakdown — SS26
        </div>
        <div className="text-[12px] text-gdcn-muted">
          71% of your portfolio is TC-ready — 14 products still need data
        </div>
      </div>

      <div className="mt-4 h-[52px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 8, left: 0, bottom: 4 }}
            barCategoryGap={8}
          >
            <CartesianGrid stroke="#e5e7eb" vertical={false} />
            <XAxis
              type="number"
              domain={[0, 48]}
              tick={{ fontSize: 11, fill: '#6b7280' }}
              axisLine={false}
              tickLine={false}
              ticks={[0, 12, 24, 36, 48]}
            />
            <YAxis type="category" dataKey="name" width={0} hide />
            <Tooltip
              cursor={{ fill: 'rgba(243,244,246,0.55)' }}
              content={<ChartTooltip />}
              wrapperStyle={{ outline: 'none', zIndex: 20 }}
            />
            <Bar dataKey="Published" stackId="s" fill={colors.Published} name="Published" />
            <Bar dataKey="TC Ready" stackId="s" fill={colors['TC Ready']} name="TC Ready" />
            <Bar
              dataKey="In Progress"
              stackId="s"
              fill={colors['In Progress']}
              name="In Progress"
            />
            <Bar
              dataKey="Missing Data"
              stackId="s"
              fill={colors['Missing Data']}
              name="Missing Data"
              radius={[0, 6, 6, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div
        className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-gdcn-border pt-3"
        aria-hidden
      >
        {SEGMENTS.map((s) => (
          <div key={s.key} className="flex items-center gap-2 text-[11px] text-gdcn-muted">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
              style={{ backgroundColor: s.color }}
            />
            <span>{s.label}</span>
          </div>
        ))}
      </div>
    </motion.div>
  )
}
