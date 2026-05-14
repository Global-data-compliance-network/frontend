import { AnimatePresence, motion } from 'framer-motion'
import { Copy, RefreshCw, Send } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

export type OutreachDraft = {
  toEmail: string
  subject: string
  body: string
}

type Props = {
  open: boolean
  onClose: () => void
  onSend: () => void
  draft: OutreachDraft
  /** If true, closing with edits prompts confirm() */
  confirmDiscard?: boolean
}

export function OutreachSlideover({
  open,
  onClose,
  onSend,
  draft,
  confirmDiscard = true,
}: Props) {
  const [body, setBody] = useState(draft.body)
  const initialRef = useRef(draft.body)

  useEffect(() => {
    if (open) {
      setBody(draft.body)
      initialRef.current = draft.body
    }
  }, [open, draft.body])

  const requestClose = useCallback(() => {
    if (
      confirmDiscard &&
      body.trim() !== initialRef.current.trim() &&
      !window.confirm('Discard unsaved changes? This cannot be undone.')
    ) {
      return
    }
    onClose()
  }, [confirmDiscard, onClose, body])

  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        requestClose()
      }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, requestClose])

  const handleSend = () => {
    onSend()
    initialRef.current = body
    onClose()
  }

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
            className="fixed inset-0 z-[70] bg-black/35"
            onClick={requestClose}
          />
          <motion.aside
            initial={{ x: 420 }}
            animate={{ x: 0 }}
            exit={{ x: 420 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="fixed right-0 top-0 z-[71] h-full w-full max-w-[400px] border-l border-gdcn-border bg-white shadow-[0_0_60px_rgba(15,23,42,0.18)]"
          >
            <div className="flex items-center justify-between border-b border-gdcn-border px-4 py-3">
              <div className="text-[13px] font-semibold text-gdcn-heading">AI outreach draft</div>
              <button
                type="button"
                onClick={requestClose}
                className="text-micro font-semibold text-gdcn-muted hover:text-gdcn-heading"
              >
                Close
              </button>
            </div>

            <div className="space-y-3 p-4 text-[12px]">
              <div>
                <div className="text-micro font-semibold text-gdcn-muted">To</div>
                <div className="mt-1 rounded-md border-[0.5px] border-gdcn-border bg-[#fafafa] px-2 py-1.5 font-mono text-gdcn-heading">
                  {draft.toEmail}
                </div>
              </div>
              <div>
                <div className="text-micro font-semibold text-gdcn-muted">Subject</div>
                <div className="mt-1 rounded-md border-[0.5px] border-gdcn-border bg-[#fafafa] px-2 py-1.5 text-gdcn-heading">
                  {draft.subject}
                </div>
              </div>
              <div>
                <div className="text-micro font-semibold text-gdcn-muted">Body</div>
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="mt-1 min-h-[140px] w-full resize-y rounded-md border-[0.5px] border-gdcn-border bg-white p-2 leading-snug text-gdcn-heading outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  className="inline-flex items-center gap-1 rounded-md border-[0.5px] border-gdcn-border bg-white px-2.5 py-1.5 text-[12px] font-semibold text-gdcn-heading shadow-card"
                  onClick={() => console.log('regenerate draft')}
                >
                  <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Regenerate
                </button>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 rounded-md border-[0.5px] border-gdcn-border bg-white px-2.5 py-1.5 text-[12px] font-semibold text-gdcn-heading shadow-card"
                  onClick={() => void navigator.clipboard?.writeText(body)}
                >
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Copy
                </button>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 rounded-md bg-gdcn-blue px-2.5 py-1.5 text-[12px] font-semibold text-white shadow-card disabled:cursor-not-allowed disabled:opacity-50"
                  onClick={handleSend}
                >
                  <Send className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Send
                </button>
              </div>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  )
}

export function buildOutreachBody(
  productName: string,
  missingFields: string[],
): string {
  const list =
    missingFields.length > 0
      ? missingFields.map((f) => `• ${f}`).join('\n')
      : '• Outstanding TC / evidence fields per our checklist'
  return `Hi team,

We're finalizing evidence on "${productName}". Please provide:\n
${list}

Thank you,
Teddy Group Compliance`
}
