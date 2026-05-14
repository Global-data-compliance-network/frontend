import { useSimulatedLoad } from '../../hooks/useSimulatedLoad'
import { AppShell } from '../shell/AppShell'
import { TopNav } from '../shell/TopNav'
import { StatCardRow } from './StatCardRow'
import { ProductsTable } from './ProductsTable'
import { PortfolioChart } from './PortfolioChart'
import { AlertsPanel } from './AlertsPanel'
import { RecentOutreach } from './RecentOutreach'
import { BottomRow } from './BottomRow'
import {
  BottomSkeleton,
  ChartSkeleton,
  RailSkeleton,
  StatCardSkeleton,
  TableSkeleton,
} from './Skeleton'

export function GdcnDashboard() {
  const loaded = useSimulatedLoad(600)

  return (
    <AppShell>
      <TopNav alertCount={7} />

      <div className="flex-1 overflow-y-auto">
        <div className="space-y-4 p-4 lg:p-5">
          {!loaded ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <StatCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <StatCardRow loaded={loaded} />
          )}

          <div className="grid grid-cols-1 gap-4 min-[1200px]:grid-cols-[minmax(0,65fr)_minmax(280px,35fr)] min-[1200px]:gap-4">
            <div className="min-w-0 space-y-4">
              {!loaded ? (
                <>
                  <TableSkeleton />
                  <ChartSkeleton />
                </>
              ) : (
                <>
                  <ProductsTable />
                  <PortfolioChart loaded={loaded} />
                </>
              )}
            </div>

            <aside className="min-w-0 border-t border-gdcn-border bg-[#fafafa] min-[1200px]:border-l min-[1200px]:border-t-0">
              {!loaded ? (
                <RailSkeleton />
              ) : (
                <>
                  <AlertsPanel loaded={loaded} />
                  <RecentOutreach loaded={loaded} />
                </>
              )}
            </aside>
          </div>

          {!loaded ? <BottomSkeleton /> : <BottomRow loaded={loaded} />}
        </div>
      </div>
    </AppShell>
  )
}
