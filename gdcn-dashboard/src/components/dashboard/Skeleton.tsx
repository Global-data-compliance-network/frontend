import { cn } from '../../lib/cn'

export function Shimmer({ className }: { className?: string }) {
  return <div className={cn('animate-gdcn-shimmer rounded-md bg-neutral-200/75', className)} />
}

export function StatCardSkeleton() {
  return (
    <div className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-3 shadow-card">
      <Shimmer className="mb-2 h-3 w-24" />
      <Shimmer className="mb-2 h-7 w-16" />
      <Shimmer className="h-3 w-32" />
    </div>
  )
}

export function TableSkeleton() {
  return (
    <div className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-3 shadow-card">
      <div className="mb-3 flex justify-between">
        <Shimmer className="h-4 w-32" />
        <Shimmer className="h-4 w-20" />
      </div>
      <div className="space-y-0 divide-y divide-transparent">
        {Array.from({ length: 8 }).map((_, i) => (
          <Shimmer key={i} className="h-10 w-full" />
        ))}
      </div>
    </div>
  )
}

export function ChartSkeleton() {
  return (
    <div className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-4 shadow-card">
      <Shimmer className="mb-2 h-4 w-56" />
      <Shimmer className="mb-4 h-3 w-72" />
      <Shimmer className="h-16 w-full rounded-md" />
    </div>
  )
}

export function RailSkeleton() {
  return (
    <div className="space-y-3 px-4 py-4">
      <div className="flex items-center gap-2">
        <Shimmer className="h-4 w-16" />
        <Shimmer className="h-5 w-8 rounded-full" />
      </div>
      <div className="flex gap-2">
        <Shimmer className="h-8 flex-1 rounded-md" />
        <Shimmer className="h-8 flex-1 rounded-md" />
        <Shimmer className="h-8 flex-1 rounded-md" />
      </div>
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-3 shadow-card"
        >
          <Shimmer className="mb-2 h-3 w-32" />
          <Shimmer className="mb-2 h-3 w-full" />
          <Shimmer className="h-3 w-40" />
        </div>
      ))}
    </div>
  )
}

export function BottomSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 min-[1200px]:grid-cols-2">
      <div className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-4 shadow-card">
        <Shimmer className="mb-3 h-4 w-40" />
        {Array.from({ length: 5 }).map((_, i) => (
          <Shimmer key={i} className="mb-2 h-10 w-full" />
        ))}
      </div>
      <div className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-4 shadow-card">
        <Shimmer className="mb-3 h-4 w-36" />
        {Array.from({ length: 6 }).map((_, i) => (
          <Shimmer key={i} className="mb-2 h-9 w-full" />
        ))}
      </div>
    </div>
  )
}
