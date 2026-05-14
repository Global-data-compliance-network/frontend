import { useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, Trash2, Upload } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { certPillCn } from '../../lib/certColours'
import { cn } from '../../lib/cn'

const ACTIVITIES = ['Spinning', 'Weaving', 'Dyeing', 'Finishing', 'Cutting', 'Sewing'] as const

export function SupplierPortalPage() {
  const { token } = useParams()
  const invalid = token === 'expired' || token === 'invalid'

  const [cat, setCat] = useState('')
  const [proc, setProc] = useState('')
  const [acts, setActs] = useState<Set<string>>(new Set())
  const [tcFile, setTcFile] = useState<File | null>(null)
  const [done, setDone] = useState(false)
  const [submitAttempted, setSubmitAttempted] = useState(false)
  const [catBlur, setCatBlur] = useState(false)
  const [procBlur, setProcBlur] = useState(false)
  const [actsTouched, setActsTouched] = useState(false)
  const [tcTouched, setTcTouched] = useState(false)

  const catOk = cat.trim().length > 0
  const procOk = proc.trim().length > 0
  const actsOk = acts.size > 0
  const tcOk = tcFile !== null

  const valid = useMemo(() => catOk && procOk && actsOk && tcOk, [catOk, procOk, actsOk, tcOk])

  if (invalid) {
    return (
      <div className="min-h-screen overflow-x-hidden bg-white px-4 py-10 text-[14px] leading-snug text-gdcn-heading">
        <div className="absolute right-4 top-4 text-[11px] text-gdcn-muted">Powered by GDCN</div>
        <div className="mx-auto flex max-w-[440px] flex-col items-center text-center">
          <div className="grid h-14 w-14 place-items-center rounded-full bg-amber-100 text-amber-800">
            <AlertTriangle className="h-8 w-8" strokeWidth={2} />
          </div>
          <div className="mt-4 text-[18px] font-semibold">This link has expired</div>
          <p className="mt-3 text-[14px] text-gdcn-muted">
            This data request link is no longer valid. Please contact Teddy Group directly to receive a
            new link.
          </p>
          <p className="mt-4 text-[14px] font-medium text-gdcn-heading">
            compliance@teddygroup.com
          </p>
        </div>
      </div>
    )
  }

  if (done) {
    return (
      <div className="min-h-screen overflow-x-hidden bg-white px-4 py-10 text-[14px]">
        <div className="absolute right-4 top-4 text-[11px] text-gdcn-muted">Powered by GDCN</div>
        <div className="mx-auto flex max-w-[600px] flex-col items-center text-center">
          <div className="grid h-14 w-14 place-items-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-8 w-8" strokeWidth={2} />
          </div>
          <div className="mt-4 text-[18px] font-semibold text-gdcn-heading">Submission received</div>
          <p className="mt-3 text-[14px] text-gdcn-muted">
            Thanks — Teddy Group Compliance will review your upload.
          </p>
          <div className="mt-4 rounded-lg border border-gdcn-border bg-[#fafafa] px-3 py-2 font-mono text-[13px] text-gdcn-heading">
            REF-GDCN-{String(token ?? 'demo').slice(0, 8).toUpperCase()}
          </div>
        </div>
      </div>
    )
  }

  const showCatErr = (submitAttempted || catBlur) && !catOk
  const showProcErr = (submitAttempted || procBlur) && !procOk
  const showActsErr = (submitAttempted || actsTouched) && !actsOk
  const showTcErr = (submitAttempted || tcTouched) && !tcOk

  return (
    <div className="min-h-screen overflow-x-hidden bg-white px-4 py-8 text-[14px] leading-snug">
      <div className="absolute right-4 top-4 text-[11px] text-gdcn-muted">Powered by GDCN</div>
      <div className="mx-auto max-w-[600px]">
        <div className="flex flex-col items-center text-center">
          <div className="grid h-10 w-10 place-items-center rounded-lg border border-gdcn-border bg-[#f3f4f6] text-[12px] font-bold text-gdcn-muted">
            TG
          </div>
          <div className="mt-3 text-[16px] font-semibold text-gdcn-heading">Data request from Teddy Group</div>
          <p className="mt-2 text-[14px] text-gdcn-muted">
            Please complete the fields below so we can finalize GOTS evidence.
          </p>
        </div>

        <div className="mt-6 rounded-lg border-[0.5px] border-gdcn-border bg-[#f5f5f5] p-3 text-[14px]">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Field label="Product" value="Linen Overshirt SS26" />
            <Field label="PO number" value="PO-23184" mono />
            <div>
              <div className="text-[12px] font-semibold text-gdcn-muted">Standard</div>
              <div className="mt-1">
                <span className={certPillCn('GOTS')}>GOTS</span>
              </div>
            </div>
            <Field label="Role" value="Fabric mill" />
            <Field label="Items needed" value="Category code, processing coverage" wide />
            <Field label="Deadline" value="Jun 12 2026" wide />
          </div>
        </div>

        <div className="mt-5 space-y-4">
          <label className="block">
            <span className="text-[14px] font-semibold text-gdcn-heading">
              Product category code <span className="text-gdcn-red">*</span>
            </span>
            <input
              value={cat}
              onChange={(e) => setCat(e.target.value)}
              onBlur={() => setCatBlur(true)}
              className={cnField(showCatErr)}
              placeholder="e.g. 610520"
              aria-invalid={showCatErr}
            />
            {showCatErr ? (
              <p className="mt-1 text-[13px] text-gdcn-red">Product category code is required</p>
            ) : null}
          </label>
          <label className="block">
            <span className="text-[14px] font-semibold text-gdcn-heading">
              Processing activities covered <span className="text-gdcn-red">*</span>
            </span>
            <textarea
              value={proc}
              onChange={(e) => setProc(e.target.value)}
              onBlur={() => setProcBlur(true)}
              className={cnTextarea(showProcErr)}
              placeholder="Describe operations and sites…"
              aria-invalid={showProcErr}
            />
            {showProcErr ? (
              <p className="mt-1 text-[13px] text-gdcn-red">Processing activities covered is required</p>
            ) : null}
          </label>

          <div>
            <div className="text-[14px] font-semibold text-gdcn-heading">
              Processing activities <span className="text-gdcn-red">*</span>
            </div>
            <div
              className={cn(
                'mt-2 flex flex-wrap gap-2 rounded-lg p-2',
                showActsErr ? 'ring-2 ring-gdcn-red/50' : '',
              )}
            >
              {ACTIVITIES.map((a) => (
                <label
                  key={a}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-[14px] text-gdcn-heading"
                >
                  <input
                    type="checkbox"
                    checked={acts.has(a)}
                    onChange={() => {
                      setActsTouched(true)
                      setActs((prev) => {
                        const n = new Set(prev)
                        if (n.has(a)) n.delete(a)
                        else n.add(a)
                        return n
                      })
                    }}
                    className="h-4 w-4 shrink-0"
                  />
                  {a}
                </label>
              ))}
            </div>
            {showActsErr ? (
              <p className="mt-1 text-[13px] text-gdcn-red">Select at least one processing activity</p>
            ) : null}
          </div>

          <div>
            <div className="text-[14px] font-semibold text-gdcn-heading">
              GOTS transaction certificate (PDF) <span className="text-gdcn-red">*</span>
            </div>
            <TcUploadZone
              file={tcFile}
              onFile={setTcFile}
              showError={showTcErr}
              onInteract={() => setTcTouched(true)}
            />
            {showTcErr ? (
              <p className="mt-1 text-[13px] text-gdcn-red">TC document upload is required</p>
            ) : null}
          </div>

          <button
            type="button"
            disabled={!valid}
            title={!valid ? 'Complete all required fields and upload your TC PDF' : undefined}
            className={cn(
              'mt-2 w-full rounded-lg py-3 text-[15px] font-semibold shadow-card',
              valid
                ? 'bg-[#16a34a] text-white hover:bg-emerald-700'
                : 'cursor-not-allowed bg-neutral-300 text-white/95',
            )}
            onClick={() => {
              if (!valid) {
                setSubmitAttempted(true)
                return
              }
              setDone(true)
            }}
          >
            Submit response
          </button>
        </div>
      </div>
    </div>
  )
}

function cnField(err: boolean) {
  return cn(
    'mt-2 min-h-[44px] w-full rounded-lg border-[0.5px] px-3 py-2 text-[14px] outline-none',
    err ? 'border-gdcn-red ring-1 ring-gdcn-red/30' : 'border-gdcn-border',
  )
}

function cnTextarea(err: boolean) {
  return cn(
    'mt-2 min-h-[96px] w-full rounded-lg border-[0.5px] px-3 py-2 text-[14px] outline-none',
    err ? 'border-gdcn-red ring-1 ring-gdcn-red/30' : 'border-gdcn-border',
  )
}

function Field({
  label,
  value,
  mono,
  wide,
}: {
  label: string
  value: string
  mono?: boolean
  wide?: boolean
}) {
  return (
    <div className={wide ? 'sm:col-span-2' : ''}>
      <div className="text-[12px] font-semibold text-gdcn-muted">{label}</div>
      <div className={mono ? 'mt-1 font-mono text-[14px] font-medium text-gdcn-heading' : 'mt-1 text-[14px] font-medium text-gdcn-heading'}>
        {value}
      </div>
    </div>
  )
}

function TcUploadZone({
  file,
  onFile,
  showError,
  onInteract,
}: {
  file: File | null
  onFile: (f: File | null) => void
  showError: boolean
  onInteract: () => void
}) {
  return (
    <div
      className={cn(
        'mt-2 rounded-lg border border-dashed bg-white p-3',
        showError ? 'border-gdcn-red ring-1 ring-gdcn-red/25' : 'border-gdcn-border',
      )}
    >
      <div className="text-[13px] font-semibold text-gdcn-heading">Required TC document</div>
      {!file ? (
        <label className="mt-2 flex min-h-[120px] cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-transparent py-4 text-center active:bg-neutral-50">
          <Upload className="h-5 w-5 text-gdcn-muted" strokeWidth={1.75} />
          <span className="text-[14px] text-gdcn-muted">Tap to upload PDF</span>
          <input
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => {
              onInteract()
              onFile(e.target.files?.[0] ?? null)
            }}
          />
        </label>
      ) : (
        <div className="mt-2 flex min-h-[44px] items-center justify-between gap-2 rounded-md border-[0.5px] border-gdcn-border bg-[#fafafa] px-3 py-2">
          <span className="min-w-0 truncate text-[14px] font-medium text-gdcn-heading">{file.name}</span>
          <button
            type="button"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-gdcn-border bg-white text-gdcn-muted hover:text-gdcn-heading"
            aria-label="Remove file"
            onClick={() => {
              onInteract()
              onFile(null)
            }}
          >
            <Trash2 className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      )}
    </div>
  )
}
