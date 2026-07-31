import { useEffect, useState } from 'react'
import { AppModal } from '../ui/AppModal'
import { buildOutreachBody } from '../outreach/OutreachSlideover'

type Props = {
  open: boolean
  productName: string
  supplierName: string
  missingFields: string[]
  onClose: () => void
  onSend: () => void
}

export function DashboardOutreachModal({
  open,
  productName,
  supplierName,
  missingFields,
  onClose,
  onSend,
}: Props) {
  const [body, setBody] = useState('')

  useEffect(() => {
    if (open) {
      setBody(buildOutreachBody(productName, missingFields))
    }
  }, [open, productName, missingFields])

  return (
    <AppModal
      open={open}
      onClose={onClose}
      title={`Draft outreach — ${productName}`}
      widthClassName="max-w-[520px]"
    >
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        className="min-h-[180px] w-full resize-y rounded-md border-[0.5px] border-gdcn-border bg-white p-3 text-[13px] leading-relaxed text-gdcn-heading outline-none focus:ring-2 focus:ring-gdcn-blue/20"
      />
      <div className="mt-4 flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="rounded-md border-[0.5px] border-gdcn-border bg-white px-3 py-1.5 text-[12px] font-semibold text-gdcn-heading shadow-card transition hover:bg-neutral-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => {
            onSend()
            onClose()
          }}
          className="rounded-md bg-gdcn-blue px-3 py-1.5 text-[12px] font-semibold text-white shadow-card transition hover:bg-blue-700"
        >
          Send
        </button>
      </div>
      <p className="sr-only">Supplier: {supplierName}</p>
    </AppModal>
  )
}
