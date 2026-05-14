import type { Cert } from '../data/productsCatalog'
import { cn } from './cn'

/** Global cert pill colours — GOTS=indigo, GRS=emerald, OCS=sky, RCS=violet */
export const CERT_COLOURS: Record<
  Cert,
  string
> = {
  GOTS:
    'border border-indigo-200 bg-indigo-100 text-indigo-700',
  GRS:
    'border border-emerald-200 bg-emerald-100 text-emerald-700',
  OCS: 'border border-sky-200 bg-sky-100 text-sky-700',
  RCS:
    'border border-violet-200 bg-violet-100 text-violet-700',
}

export function certPillCn(cert: Cert, className?: string) {
  return cn(
    'inline-flex items-center rounded-full px-2 py-[2px] text-[11px] font-medium',
    CERT_COLOURS[cert],
    className,
  )
}
