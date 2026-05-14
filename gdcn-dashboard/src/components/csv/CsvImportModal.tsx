import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Upload, X, ChevronRight } from 'lucide-react'
import { cn } from '../../lib/cn'

type Step = 1 | 2 | 3

const requiredFields = [
  'Product name',
  'SKU',
  'PO number',
  'Certification',
  'Season',
  'Supplier name',
] as const

const csvColumns = [
  'product_name',
  'sku',
  'po_number',
  'supplier_name',
  'supplier_email',
  'certification',
  'material_type',
  'season',
  'country',
] as const

export function CsvImportModal({
  open,
  onClose,
  onImported,
}: {
  open: boolean
  onClose: () => void
  onImported: () => void
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [step, setStep] = useState<Step>(1)
  const [hasFile, setHasFile] = useState(false)

  const [mapping, setMapping] = useState<Record<string, string>>(() => ({
    'Product name': 'product_name',
    SKU: 'sku',
    Season: 'season',
    'PO number': '',
    Certification: '',
    'Supplier name': '',
  }))

  const unmatched = useMemo(() => {
    return requiredFields.filter((f) => !mapping[f])
  }, [mapping])

  const handleClose = () => {
    setStep(1)
    setHasFile(false)
    onClose()
  }

  useEffect(() => {
    if (open && step !== 1 && !hasFile) setStep(1)
  }, [open, step, hasFile])

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            aria-label="Close"
            className="absolute inset-0 bg-black/45 backdrop-blur-sm"
            onClick={handleClose}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, y: 8, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.985 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-[720px] rounded-xl border-[0.5px] border-gdcn-border bg-white shadow-[0_24px_80px_rgba(15,23,42,0.18)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gdcn-border px-4 py-3">
              <div>
                <div className="text-[15px] font-semibold text-gdcn-heading">Import products</div>
                <div className="text-micro text-gdcn-muted">CSV → GDCN catalog</div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="grid h-8 w-8 place-items-center rounded-lg border-[0.5px] border-gdcn-border bg-white text-gdcn-heading shadow-card transition hover:shadow-elevated"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="px-4 py-3">
              <div className="flex items-center gap-2 text-micro font-semibold text-gdcn-muted">
                {([1, 2, 3] as const).map((s, idx) => (
                  <div key={s} className="flex items-center gap-2">
                    <div
                      className={cn(
                        'rounded-full px-2 py-1 text-micro font-semibold ring-1 ring-inset',
                        step === s
                          ? 'bg-blue-50 text-gdcn-blue ring-blue-200/70'
                          : 'bg-white text-gdcn-muted ring-gdcn-border',
                      )}
                    >
                      Step {s}
                    </div>
                    {idx < 2 ? <ChevronRight className="h-3.5 w-3.5" /> : null}
                  </div>
                ))}
              </div>
            </div>

            <div className="px-4 pb-4">
              <input
                ref={fileRef}
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) {
                    setHasFile(true)
                    setStep(2)
                  }
                }}
              />

              {step === 1 ? (
                <div className="space-y-3">
                  <button
                    type="button"
                    className="flex w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-gdcn-border bg-[#fafafa] px-4 py-10 text-center transition hover:bg-neutral-50"
                    onClick={() => fileRef.current?.click()}
                  >
                    <Upload className="h-6 w-6 text-gdcn-blue" strokeWidth={1.75} />
                    <div className="text-[13px] font-semibold text-gdcn-heading">
                      Drop CSV or click to browse
                    </div>
                    <div className="text-micro text-gdcn-muted">.csv up to 25MB</div>
                  </button>
                  <button
                    type="button"
                    className="text-[12px] font-semibold text-gdcn-blue hover:underline"
                    onClick={() => console.log('download template')}
                  >
                    Download template
                  </button>
                </div>
              ) : null}

              {step === 2 ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-3 shadow-card">
                      <div className="text-[13px] font-semibold text-gdcn-heading">Required fields</div>
                      <div className="mt-2 space-y-2">
                        {requiredFields.map((f) => (
                          <div
                            key={f}
                            className={cn(
                              'flex items-center justify-between gap-2 rounded-md border-[0.5px] border-gdcn-border px-2 py-1.5',
                              unmatched.includes(f) && 'border-red-200 bg-red-50/40',
                            )}
                          >
                            <div className="text-[12px] font-medium text-gdcn-heading">{f}</div>
                            <div className="text-micro text-gdcn-muted">
                              {unmatched.includes(f) ? 'Unmapped' : 'Mapped'}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-3 shadow-card">
                      <div className="text-[13px] font-semibold text-gdcn-heading">CSV columns</div>
                      <div className="mt-2 space-y-2">
                        {requiredFields.map((f) => (
                          <label key={f} className="block">
                            <div className="text-micro font-semibold text-gdcn-muted">{f}</div>
                            <select
                              className="mt-1 w-full rounded-md border-[0.5px] border-gdcn-border bg-white px-2 py-1.5 text-[12px] text-gdcn-heading outline-none ring-0"
                              value={mapping[f] ?? ''}
                              onChange={(e) =>
                                setMapping((prev) => ({ ...prev, [f]: e.target.value }))
                              }
                            >
                              <option value="">Select column…</option>
                              {csvColumns.map((c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ))}
                            </select>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>

                  {unmatched.length > 0 ? (
                    <p className="text-[12px] text-gdcn-muted">
                      Map all required columns before continuing ({unmatched.length} column
                      {unmatched.length === 1 ? '' : 's'} unmapped)
                    </p>
                  ) : null}

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      className="rounded-md border-[0.5px] border-gdcn-border bg-white px-3 py-2 text-[12px] font-semibold text-gdcn-heading shadow-card"
                      onClick={() => setStep(1)}
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      disabled={unmatched.length > 0}
                      className="rounded-md bg-gdcn-blue px-3 py-2 text-[12px] font-semibold text-white shadow-card hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-45"
                      onClick={() => setStep(3)}
                    >
                      Continue
                    </button>
                  </div>
                </div>
              ) : null}

              {step === 3 ? (
                <div className="space-y-3">
                  <div className="overflow-hidden rounded-lg border-[0.5px] border-gdcn-border">
                    <table className="w-full border-collapse text-[12px]">
                      <thead className="bg-[#fafafa] text-left text-micro font-semibold text-gdcn-muted">
                        <tr>
                          <th className="border-b border-gdcn-border px-3 py-2">Product</th>
                          <th className="border-b border-gdcn-border px-3 py-2">SKU</th>
                          <th className="border-b border-gdcn-border px-3 py-2">Cert</th>
                        </tr>
                      </thead>
                      <tbody className="text-gdcn-heading">
                        {[
                          ['Linen Overshirt SS26', 'LOS-2026-004', 'GOTS'],
                          ['Denim jacket AW26', 'DJA-2026-011', 'GRS'],
                          ['Organic cotton tee SS26', 'OCT-2026-007', 'GOTS'],
                        ].map(([a, b, c]) => (
                          <tr key={b} className="border-b border-gdcn-border">
                            <td className="px-3 py-2">{a}</td>
                            <td className="px-3 py-2 font-mono text-micro text-gdcn-muted">{b}</td>
                            <td className="px-3 py-2">{c}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      className="rounded-md border-[0.5px] border-gdcn-border bg-white px-3 py-2 text-[12px] font-semibold text-gdcn-heading shadow-card"
                      onClick={() => setStep(2)}
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      className="rounded-md bg-gdcn-blue px-3 py-2 text-[12px] font-semibold text-white shadow-card hover:bg-blue-700"
                      onClick={() => {
                        onImported()
                        handleClose()
                        setStep(1)
                      }}
                    >
                      Import 48 products
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
