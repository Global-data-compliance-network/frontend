import { useSimulatedLoad } from '../../hooks/useSimulatedLoad'
import { AppShell } from '../shell/AppShell'
import { TopNav } from '../shell/TopNav'
import { StatCardRow } from './StatCardRow'
import { ProductsTable } from './ProductsTable'
import { PortfolioChart } from './PortfolioChart'
import { AlertsPanel } from './AlertsPanel'
import { UpcomingDeadlines } from './UpcomingDeadlines'
import {
  ChartSkeleton,
  DeadlinesSkeleton,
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
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <StatCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <StatCardRow loaded={loaded} />
          )}

          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(280px,22rem)]">
            <div className="flex min-w-0 flex-col gap-4">
              {!loaded ? (
                <>
                  <TableSkeleton />
                  <ChartSkeleton />
                  <DeadlinesSkeleton />
                </>
              ) : (
                <>
                  <ProductsTable />
                  <PortfolioChart loaded={loaded} />
                  <UpcomingDeadlines loaded={loaded} />
                </>
              )}
            </div>

            <aside className="min-w-0 lg:sticky lg:top-4 lg:self-start">
              {!loaded ? (
                <div className="rounded-lg border-[0.5px] border-gdcn-border bg-[#fafafa]">
                  <RailSkeleton />
                </div>
              ) : (
                <div className="rounded-lg border-[0.5px] border-gdcn-border bg-[#fafafa]">
                  <AlertsPanel loaded={loaded} />
                </div>
              )}
            </aside>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
