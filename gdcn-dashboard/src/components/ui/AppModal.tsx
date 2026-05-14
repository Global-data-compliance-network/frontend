import { useCallback, useEffect, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

export function AppModal({
  open,
  onClose,
  title,
  children,
  widthClassName = 'max-w-[720px]',
  discardConfirm,
  dirty,
}: {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  widthClassName?: string
  /** When true and `dirty`, closing prompts confirm(). */
  discardConfirm?: boolean
  dirty?: boolean
}) {
  const requestClose = useCallback(() => {
    if (
      discardConfirm &&
      dirty &&
      !window.confirm('Discard unsaved changes? This cannot be undone.')
    ) {
      return
    }
    onClose()
  }, [discardConfirm, dirty, onClose])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        requestClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, requestClose])

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            aria-label="Close"
            className="absolute inset-0 bg-black/45"
            onClick={requestClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, y: 10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.985 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className={`relative z-10 w-full ${widthClassName} rounded-xl border-[0.5px] border-gdcn-border bg-white shadow-[0_24px_80px_rgba(15,23,42,0.18)]`}
          >
            <div className="flex items-start justify-between gap-3 border-b border-gdcn-border px-4 py-3">
              <div className="min-w-0">
                {title ? (
                  <div className="text-[15px] font-semibold text-gdcn-heading">{title}</div>
                ) : null}
              </div>
              <button
                type="button"
                onClick={requestClose}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border-[0.5px] border-gdcn-border bg-white text-gdcn-heading shadow-card transition hover:shadow-elevated"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
            <div className="max-h-[min(80vh,780px)] overflow-y-auto p-4">{children}</div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
