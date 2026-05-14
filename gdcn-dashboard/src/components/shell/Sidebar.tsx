import {
  LayoutDashboard,
  Package,
  Building2,
  ShieldCheck,
  Fingerprint,
  Settings,
} from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { GdcnLogo } from '../dashboard/GdcnLogo'
import { cn } from '../../lib/cn'

const items: Array<{
  to?: string
  icon: typeof LayoutDashboard
  label: string
  disabled?: boolean
}> = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/products', icon: Package, label: 'Products' },
  { to: '/suppliers', icon: Building2, label: 'Suppliers' },
  { to: '/validation', icon: ShieldCheck, label: 'Validation' },
  { to: '/passports', icon: Fingerprint, label: 'Passports' },
  { to: '/settings', icon: Settings, label: 'Settings' },
]

const linkClass = (active: boolean) =>
  cn(
    'flex h-10 w-full items-center gap-2.5 rounded-lg px-3 text-left text-table transition',
    active
      ? 'bg-blue-50/90 text-[#1d4ed8] shadow-[0_1px_2px_rgba(37,99,235,0.12)] border-[0.5px] border-blue-100/80'
      : 'text-gdcn-muted hover:bg-black/[0.03] hover:text-gdcn-heading',
  )

export function Sidebar() {
  const location = useLocation()
  return (
    <aside className="flex w-[240px] shrink-0 flex-col border-r border-gdcn-border bg-[#f3f4f6]">
      <Link to="/" className="flex items-center gap-2 px-4 py-4 transition hover:opacity-90">
        <GdcnLogo className="h-8 w-8" />
        <div className="leading-tight">
          <div className="text-[15px] font-semibold tracking-tight text-gdcn-heading">
            GDCN
          </div>
          <div className="text-micro text-gdcn-muted">Compliance</div>
        </div>
      </Link>

      <nav className="flex-1 space-y-0.5 px-2 pt-1">
        {items.map((item) => {
          const Icon = item.icon

          if (item.disabled || !item.to) {
            return (
              <button
                key={item.label}
                aria-disabled="true"
                type="button"
                disabled
                className="flex h-10 w-full cursor-not-allowed items-center gap-2.5 rounded-lg px-3 text-left text-gdcn-muted opacity-55"
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span className="truncate text-[13px] font-medium">{item.label}</span>
              </button>
            )
          }

          const active =
            item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to)

          return (
            <NavLink key={item.label} to={item.to} end={item.to === '/'} className={linkClass(active)}>
              <Icon
                className={cn('h-4 w-4 shrink-0', active ? 'text-gdcn-blue' : 'text-current')}
                strokeWidth={1.75}
              />
              <span className="truncate text-[13px] font-medium">{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="p-3">
        <div className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-3 shadow-card">
          <div className="flex items-center gap-2.5">
            <div className="grid h-8 w-8 place-items-center rounded-full bg-neutral-200 text-[11px] font-semibold text-gdcn-heading">
              TG
            </div>
            <div className="min-w-0">
              <div className="truncate text-[13px] font-semibold text-gdcn-heading">
                Teddy Group
              </div>
              <div className="truncate text-micro text-gdcn-muted">Enterprise • EU + BD</div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
