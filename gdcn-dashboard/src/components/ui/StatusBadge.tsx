import { cn } from '../../lib/cn'

const base =
  'inline-flex max-w-[220px] items-center rounded-full px-2 py-[2px] text-[11px] font-medium whitespace-normal'

export type TcStatusLabel =
  | 'TC Ready'
  | 'Validation Pending'
  | 'Missing Data'
  | 'CB Sent'
  | 'Published'

export type SupplierStatusLabel =
  | 'Responded'
  | 'Pending'
  | 'Overdue'
  | 'Not contacted'

export type PassportStatusLabel = 'Published' | 'Draft — Ready' | 'Incomplete'

type Props =
  | {
      variant: 'tc'
      status: TcStatusLabel | string
    }
  | {
      variant: 'supplier'
      status: SupplierStatusLabel | string
    }
  | {
      variant: 'passport'
      status: PassportStatusLabel | string
    }
  | {
      variant: 'alert'
      status: string
      tone: 'critical' | 'warning'
    }

function tcTone(status: string) {
  switch (status) {
    case 'TC Ready':
      return 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/70'
    case 'Validation Pending':
      return 'bg-amber-50 text-amber-900 ring-1 ring-amber-200/70'
    case 'Missing Data':
      return 'bg-red-50 text-red-800 ring-1 ring-red-200/70'
    case 'CB Sent':
      return 'bg-blue-50 text-blue-800 ring-1 ring-blue-200/70'
    case 'Published':
      return 'bg-neutral-100 text-neutral-900 ring-1 ring-neutral-200/80'
    default:
      return 'bg-neutral-100 text-gdcn-heading ring-1 ring-gdcn-border'
  }
}

function supplierTone(status: string) {
  switch (status) {
    case 'Responded':
      return 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/70'
    case 'Pending':
      return 'bg-amber-50 text-amber-900 ring-1 ring-amber-200/70'
    case 'Overdue':
      return 'bg-red-50 text-red-800 ring-1 ring-red-200/70'
    case 'Not contacted':
      return 'bg-neutral-100 text-neutral-700 ring-1 ring-neutral-200/80'
    default:
      return 'bg-neutral-100 text-gdcn-heading ring-1 ring-gdcn-border'
  }
}

function passportTone(status: string) {
  if (status === 'Published')
    return 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/70'
  if (status === 'Draft — Ready')
    return 'bg-blue-50 text-blue-900 ring-1 ring-blue-200/70'
  return 'bg-amber-50 text-amber-900 ring-1 ring-amber-200/70'
}

export function StatusBadge(props: Props) {
  if (props.variant === 'alert') {
    return (
      <span
        className={cn(
          base,
          props.tone === 'critical'
            ? 'bg-red-50 text-gdcn-red ring-1 ring-red-200/60'
            : 'bg-amber-50 text-amber-900 ring-1 ring-amber-200/70',
        )}
      >
        {props.status}
      </span>
    )
  }
  if (props.variant === 'tc') {
    return <span className={cn(base, tcTone(props.status))}>{props.status}</span>
  }
  if (props.variant === 'supplier') {
    return <span className={cn(base, supplierTone(props.status))}>{props.status}</span>
  }
  return <span className={cn(base, passportTone(props.status))}>{props.status}</span>
}
