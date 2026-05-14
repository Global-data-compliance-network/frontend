import { useEffect, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

export function AppSlideover({
  open,
  onClose,
  title,
  children,
  widthClassName = 'max-w-[440px]',
}: {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  widthClassName?: string
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.button
            type="button"
            aria-label="Close"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[75] bg-black/35"
            onClick={onClose}
          />
          <motion.aside
            initial={{ x: 520 }}
            animate={{ x: 0 }}
            exit={{ x: 520 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className={`fixed right-0 top-0 z-[76] h-full w-full ${widthClassName} border-l border-gdcn-border bg-white shadow-[0_0_60px_rgba(15,23,42,0.14)]`}
          >
            <div className="flex items-center gap-2 border-b border-gdcn-border px-3 py-2.5">
              <button
                type="button"
                onClick={onClose}
                className="grid h-8 w-8 place-items-center rounded-lg border-[0.5px] border-gdcn-border bg-white text-gdcn-heading shadow-card transition hover:shadow-elevated"
                aria-label="Close panel"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
              {title ? (
                <div className="min-w-0 flex-1 truncate text-[13px] font-semibold text-gdcn-heading">
                  {title}
                </div>
              ) : null}
            </div>
            <div className="h-[calc(100%-49px)] overflow-y-auto">{children}</div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  )
}
