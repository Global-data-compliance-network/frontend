import { Link } from 'react-router-dom'
import { Search, Bell } from 'lucide-react'

export function TopNav({ alertCount = 0 }: { alertCount?: number }) {
  const hasAlerts = alertCount > 0

  return (
    <header className="sticky top-0 z-30 border-b border-gdcn-border bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 lg:px-5">
        <Link
          to="/"
          className="shrink-0 text-[15px] font-medium tracking-[-0.3px] text-gdcn-heading transition hover:text-gdcn-blue"
        >
          GDCN
        </Link>

        <div className="flex min-w-0 flex-1 justify-end items-center gap-2.5">
          <div className="hidden min-[1100px]:flex min-w-0 flex-1 justify-center">
            <div className="flex h-9 w-full max-w-[360px] items-center gap-2 rounded-lg border-[0.5px] border-transparent bg-[#f3f4f6] px-3">
              <Search className="h-4 w-4 shrink-0 text-gdcn-muted" strokeWidth={1.75} />
              <input
                readOnly
                placeholder="Search anything…"
                className="w-full min-w-0 bg-transparent text-[13px] text-gdcn-heading placeholder:text-gdcn-muted outline-none"
              />
            </div>
          </div>

          <button
            type="button"
            className="relative grid h-9 w-9 shrink-0 place-items-center rounded-lg border-[0.5px] border-gdcn-border bg-white text-[#111827] shadow-card transition hover:shadow-elevated"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" strokeWidth={1.75} />
            {hasAlerts ? (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-gdcn-red ring-2 ring-white" />
            ) : null}
          </button>

          <button
            type="button"
            className="flex max-w-[220px] shrink-0 items-center gap-2 rounded-lg border-[0.5px] border-gdcn-border bg-white px-2 py-1.5 shadow-card transition hover:shadow-elevated"
          >
            <div className="grid h-7 w-7 place-items-center rounded-full bg-neutral-200 text-[11px] font-semibold">
              TG
            </div>
            <div className="hidden min-w-0 text-left sm:block">
              <div className="truncate text-[13px] font-semibold leading-tight text-gdcn-heading">
                Teddy Group
              </div>
              <div className="truncate text-micro text-gdcn-muted">Account owner</div>
            </div>
          </button>
        </div>
      </div>
    </header>
  )
}

// backwards compat export (unused)
export type ShellTopTab = never
