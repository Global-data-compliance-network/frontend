import { motion } from 'framer-motion'

const rows = [
  { supplier: 'Green Textile BD', flag: '🇧🇩', country: 'Bangladesh', status: 'Overdue', days: '18d' },
  { supplier: 'Porto Mills', flag: '🇵🇹', country: 'Portugal', status: 'Responded', days: '2d' },
  { supplier: 'Chittagong Yarn Co.', flag: '🇧🇩', country: 'Bangladesh', status: 'Pending', days: '11d' },
  { supplier: 'Dharwad Cotton', flag: '🇮🇳', country: 'India', status: 'Responded', days: '5d' },
  { supplier: 'Sinopec Fibre', flag: '🇨🇳', country: 'China', status: 'Pending', days: '3d' },
]

export function RecentOutreach({ loaded }: { loaded: boolean }) {
  return (
    <motion.div
      initial={false}
      animate={loaded ? { opacity: 1 } : { opacity: 0.85 }}
      transition={{ duration: 0.2, delay: 0.03 }}
      className="px-4 pb-4 pt-5"
    >
      <div className="text-section text-gdcn-heading">Recent outreach</div>

      <div className="mt-2 overflow-hidden rounded-lg border-[0.5px] border-gdcn-border bg-white shadow-card">
        <table className="w-full border-collapse text-[12px]">
          <thead>
            <tr className="bg-[#fafafa] text-left text-micro font-semibold text-gdcn-muted">
              <th className="border-b border-gdcn-border px-3 py-2 font-semibold">Supplier</th>
              <th className="border-b border-gdcn-border px-3 py-2 font-semibold">Country</th>
              <th className="border-b border-gdcn-border px-3 py-2 font-semibold">Status</th>
              <th className="border-b border-gdcn-border px-3 py-2 font-semibold">Days</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.supplier} className="text-gdcn-heading">
                <td className="border-b border-gdcn-border px-3 py-2 font-medium">{r.supplier}</td>
                <td className="border-b border-gdcn-border px-3 py-2 text-gdcn-muted">{r.flag}</td>
                <td className="border-b border-gdcn-border px-3 py-2 text-gdcn-muted">{r.status}</td>
                <td className="border-b border-gdcn-border px-3 py-2 tabular-nums text-gdcn-muted">
                  {r.days}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  )
}
