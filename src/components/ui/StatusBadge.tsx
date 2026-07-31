import { cn } from '../../lib/cn'

const base =
  'inline-flex max-w-[200px] items-center rounded-md px-1.5 py-0.5 text-[11px] font-medium leading-tight whitespace-nowrap'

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
    const label =
      props.status === 'CB Sent' ? 'Sent to Certifier' : props.status
    const title =
      props.status === 'CB Sent'
        ? 'TC application sent to Certification Body — awaiting sign-off'
        : undefined
    return (
      <span className={cn(base, tcTone(props.status))} title={title}>
        {label}
      </span>
    )
  }
  return <span className={cn(base, supplierTone(props.status))}>{props.status}</span>
}
