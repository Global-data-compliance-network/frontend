import type { Cert } from '../data/productsCatalog'
import { cn } from './cn'

/** Global cert pill colours — GOTS=lavender, GRS=green, OCS=blue, RCS=orange */
export const CERT_COLOURS: Record<
  Cert,
  string
> = {
  GOTS:
    'border border-violet-200 bg-violet-100 text-violet-800',
  GRS:
    'border border-emerald-200 bg-emerald-100 text-emerald-700',
  OCS: 'border border-sky-200 bg-sky-100 text-sky-700',
  RCS:
    'border border-orange-200 bg-orange-100 text-orange-800',
}

export function certPillCn(cert: Cert, className?: string) {
  return cn(
    'inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wide',
    CERT_COLOURS[cert],
    className,
  )
}
