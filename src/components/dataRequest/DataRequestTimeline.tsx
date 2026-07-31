import { useState } from 'react'
import { AlertTriangle, CheckCircle2, ChevronDown, Circle, HelpCircle, XCircle } from 'lucide-react'
import { cn } from '../../lib/cn'
import { certPillCn } from '../../lib/certColours'
import {
  stagePillTone,
  validationStatusTone,
  type DataRequest,
} from '../../data/dataRequests'

const STAGE_ORDER = ['Invited', 'In Progress', 'Completed'] as const

function stageStepIndex(stage: DataRequest['stage']) {
  if (stage === 'Overdue') return 0
  return STAGE_ORDER.indexOf(stage)
}

function ValidationStatusIcon({ status }: { status: DataRequest['validationResults'][number]['status'] }) {
  if (status === 'Pass') return <CheckCircle2 className="h-4 w-4 text-emerald-700" strokeWidth={1.75} />
  if (status === 'Fail') return <XCircle className="h-4 w-4 text-gdcn-red" strokeWidth={1.75} />
  return <HelpCircle className="h-4 w-4 text-amber-700" strokeWidth={1.75} />
}

function DataRequestStageStrip({ request }: { request: DataRequest }) {
  const currentIdx = stageStepIndex(request.stage)
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {STAGE_ORDER.map((label, idx) => {
        const isOverdue = request.stage === 'Overdue'
        const reached = !isOverdue && idx <= currentIdx
        const isCurrent = !isOverdue && idx === currentIdx
        return (
          <div key={label} className="flex items-center gap-1.5">
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-micro font-semibold ring-1 ring-inset',
                reached
                  ? isCurrent
                    ? 'border-blue-200 bg-blue-50 text-gdcn-blue ring-blue-200'
                    : 'bg-emerald-50 text-emerald-800 ring-emerald-200/70'
                  : 'bg-neutral-100 text-gdcn-muted ring-neutral-200/70',
              )}
            >
              {reached && !isCurrent ? (
                <CheckCircle2 className="h-3 w-3" strokeWidth={2} />
              ) : (
                <Circle className="h-3 w-3" strokeWidth={2} />
              )}
              {label}
            </span>
            {idx < STAGE_ORDER.length - 1 ? (
              <span className="h-px w-3 bg-gdcn-border" />
            ) : null}
          </div>
        )
      })}
      {request.stage === 'Overdue' ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-micro font-semibold text-red-800 ring-1 ring-inset ring-red-200/70">
          <AlertTriangle className="h-3 w-3" strokeWidth={2} />
          Overdue
        </span>
      ) : null}
    </div>
  )
}

/** Full accountability view for one DataRequest: what the supplier submitted, current stage, and every ValidationResult with its reason. */
export function DataRequestTimeline({ request }: { request: DataRequest }) {
  const [expanded, setExpanded] = useState(false)
  const passCount = request.validationResults.filter((v) => v.status === 'Pass').length
  const totalChecks = request.validationResults.length
  const hasFlags = request.validationResults.some((v) => v.status !== 'Pass')

  return (
    <div className="rounded-lg border-[0.5px] border-gdcn-border bg-white shadow-card">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-start justify-between gap-3 px-3 py-3 text-left transition hover:bg-neutral-50"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[13px] font-semibold text-gdcn-heading">{request.supplierName}</span>
            <span className={certPillCn(request.standard)}>{request.standard}</span>
            <span
              className={cn(
                'rounded-full px-2 py-0.5 text-micro font-semibold ring-1 ring-inset',
                stagePillTone(request.stage),
              )}
            >
              {request.stage}
            </span>
          </div>
          <div className="mt-1 text-[12px] text-gdcn-muted">{request.bomItem}</div>
          <div className="mt-1.5">
            <DataRequestStageStrip request={request} />
          </div>
        </div>
        <ChevronDown
          className={cn('mt-0.5 h-4 w-4 shrink-0 text-gdcn-muted transition', expanded && 'rotate-180')}
        />
      </button>

      {expanded ? (
        <div className="space-y-4 border-t border-gdcn-border px-3 py-3">
          <div className="grid grid-cols-2 gap-2 text-[12px] sm:grid-cols-4">
            <div>
              <div className="text-micro font-semibold text-gdcn-muted">Invited</div>
              <div className="text-gdcn-heading">{request.invitedAt}</div>
            </div>
            <div>
              <div className="text-micro font-semibold text-gdcn-muted">Days since invite</div>
              <div className="text-gdcn-heading">{request.daysSinceInvite}d</div>
            </div>
            <div>
              <div className="text-micro font-semibold text-gdcn-muted">Reminder sent</div>
              <div className="text-gdcn-heading">{request.reminderSent ? 'Yes' : 'No'}</div>
            </div>
            <div>
              <div className="text-micro font-semibold text-gdcn-muted">Manager flagged</div>
              <div className="text-gdcn-heading">{request.managerFlaggedAt ?? '—'}</div>
            </div>
          </div>

          <div>
            <div className="text-[13px] font-semibold text-gdcn-heading">What the supplier submitted</div>
            {request.submittedFields.length === 0 ? (
              <p className="mt-1.5 text-[12px] italic text-gdcn-muted">
                Nothing submitted yet — request is {request.stage.toLowerCase()}.
              </p>
            ) : (
              <div className="mt-1.5 overflow-hidden rounded-lg border-[0.5px] border-gdcn-border">
                <table className="w-full border-collapse text-[12px]">
                  <thead className="bg-[#fafafa] text-left text-micro font-semibold text-gdcn-muted">
                    <tr>
                      <th className="border-b border-gdcn-border px-2 py-1.5">Field</th>
                      <th className="border-b border-gdcn-border px-2 py-1.5">Value</th>
                      <th className="border-b border-gdcn-border px-2 py-1.5">Source</th>
                      <th className="border-b border-gdcn-border px-2 py-1.5">Submitted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {request.submittedFields.map((f) => (
                      <tr key={f.label} className="border-b border-gdcn-border last:border-b-0">
                        <td className="px-2 py-1.5 font-medium text-gdcn-heading">{f.label}</td>
                        <td className="px-2 py-1.5 text-gdcn-heading">{f.value}</td>
                        <td className="px-2 py-1.5 text-gdcn-muted">{f.source}</td>
                        <td className="px-2 py-1.5 text-gdcn-muted">{f.submittedAt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {totalChecks > 0 ? (
            <div>
              <div className="flex items-center justify-between">
                <div className="text-[13px] font-semibold text-gdcn-heading">
                  Validation — {passCount}/{totalChecks} checks passed
                </div>
                {hasFlags ? (
                  <span className="text-micro font-semibold text-amber-800">Flags to resolve</span>
                ) : (
                  <span className="text-micro font-semibold text-emerald-700">All clear</span>
                )}
              </div>
              <div className="mt-1.5 space-y-1.5">
                {request.validationResults.map((v) => (
                  <div
                    key={v.rule}
                    className={cn(
                      'rounded-md border-[0.5px] border-gdcn-border px-2.5 py-2',
                      v.status !== 'Pass' && 'bg-amber-50/40',
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-[13px] font-medium text-gdcn-heading">
                        <ValidationStatusIcon status={v.status} />
                        {v.rule}
                      </span>
                      <span className={cn('text-micro font-semibold', validationStatusTone(v.status))}>
                        {v.status}
                      </span>
                    </div>
                    {v.reason ? (
                      <p className="mt-1.5 pl-6 text-[12px] leading-snug text-gdcn-heading">{v.reason}</p>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div className="flex items-center justify-between rounded-md bg-[#fafafa] px-2.5 py-2 text-[12px]">
            <span className="text-gdcn-muted">CB application status</span>
            <span className="font-semibold text-gdcn-heading">
              {request.cbApplicationStatus ?? 'Not started'}
            </span>
          </div>
        </div>
      ) : null}
    </div>
  )
}
