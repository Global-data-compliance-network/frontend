import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react'
import { cn } from '../lib/cn'

export type ToastKind = 'success' | 'error' | 'warning' | 'info'

type ToastItem = { id: string; kind: ToastKind; message: string }

type ToastContextValue = {
  pushToast: (kind: ToastKind, message: string) => void
  removeToast: (id: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])

  const removeToast = useCallback((id: string) => {
    setItems((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const pushToast = useCallback((kind: ToastKind, message: string) => {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`
    setItems((prev) => [...prev, { id, kind, message }])
    window.setTimeout(() => {
      removeToast(id)
    }, 3000)
  }, [removeToast])

  const value = useMemo(() => ({ pushToast, removeToast }), [pushToast, removeToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed top-4 right-4 z-[9999] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2">
        <AnimatePresence mode="popLayout">
          {items.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.18 }}
              className={cn(
                'pointer-events-auto flex items-start gap-2 rounded-lg border-[0.5px] px-3 py-2 text-[13px] font-medium shadow-elevated',
                t.kind === 'success' &&
                  'border-emerald-200 bg-emerald-50 text-emerald-900',
                t.kind === 'error' && 'border-red-200 bg-red-50 text-red-900',
                t.kind === 'warning' && 'border-amber-200 bg-amber-50 text-amber-950',
                t.kind === 'info' &&
                  'border-blue-200 bg-blue-50 text-blue-950',
              )}
            >
              {t.kind === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" strokeWidth={2} />
              ) : t.kind === 'error' ? (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" strokeWidth={2} />
              ) : t.kind === 'info' ? (
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" strokeWidth={2} />
              ) : (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" strokeWidth={2} />
              )}
              <span className="min-w-0 flex-1 leading-snug">{t.message}</span>
              <button
                type="button"
                className="-mr-1 -mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-md text-gdcn-muted hover:bg-black/[0.06] hover:text-gdcn-heading"
                aria-label="Dismiss notification"
                onClick={() => removeToast(t.id)}
              >
                <X className="h-3.5 w-3.5" strokeWidth={2} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}
