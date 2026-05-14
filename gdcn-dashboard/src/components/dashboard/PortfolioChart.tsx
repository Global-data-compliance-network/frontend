import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { motion } from 'framer-motion'

const data = [
  {
    name: 'SS26',
    Published: 21,
    'TC Ready': 8,
    'In Progress': 11,
    'Missing Data': 8,
  },
]

const colors = {
  Published: '#16a34a',
  'TC Ready': '#2563eb',
  'In Progress': '#d97706',
  'Missing Data': '#dc2626',
} as const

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
          34 of 48 products have complete TC evidence
        </div>
      </div>

      <div className="mt-3 h-[84px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 6, right: 10, left: 0, bottom: 6 }}
            barCategoryGap={6}
            barGap={2}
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
            <YAxis type="category" dataKey="name" width={1} hide />
            <Tooltip
              cursor={{ fill: 'rgba(243,244,246,0.55)' }}
              contentStyle={{
                borderRadius: 8,
                border: '0.5px solid #e5e7eb',
                boxShadow: '0 6px 24px rgba(15,23,42,0.08)',
                fontSize: 12,
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
              formatter={(value) => (
                <span className="text-gdcn-muted">{String(value)}</span>
              )}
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
              radius={[0, 7, 7, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  )
}
