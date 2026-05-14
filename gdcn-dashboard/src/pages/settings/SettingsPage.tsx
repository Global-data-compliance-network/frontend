import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { CreditCard, Plug, Settings2, SlidersHorizontal, UserPlus, Users } from 'lucide-react'
import { AppShell } from '../../components/shell/AppShell'
import { TopNav } from '../../components/shell/TopNav'
import { AppModal } from '../../components/ui/AppModal'
import { useSimulatedLoad } from '../../hooks/useSimulatedLoad'
import { useToast } from '../../context/ToastContext'
import { cn } from '../../lib/cn'

type Sec =
  | 'org'
  | 'users'
  | 'cb'
  | 'notifications'
  | 'integrations'
  | 'billing'

export function SettingsPage() {
  const loaded = useSimulatedLoad(600)
  const { pushToast } = useToast()
  const [sec, setSec] = useState<Sec>('org')
  const [inviteOpen, setInviteOpen] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [nom, setNom] = useState('Teddy Group')
  const [dirty, setDirty] = useState(false)
  const [notif, setNotif] = useState({
    tc: true,
    outreach: true,
    validation: true,
    digest: false,
  })

  const nav = useMemo(
    () =>
      [
        { k: 'org' as const, label: 'Organisation', icon: Settings2 },
        { k: 'users' as const, label: 'Users & permissions', icon: Users },
        { k: 'cb' as const, label: 'Certification bodies', icon: SlidersHorizontal },
        { k: 'notifications' as const, label: 'Notifications', icon: SlidersHorizontal },
        { k: 'integrations' as const, label: 'Integrations', icon: Plug },
        { k: 'billing' as const, label: 'Billing', icon: CreditCard },
      ] as const,
    [],
  )

  return (
    <AppShell>
      <TopNav alertCount={7} />
      <div className="flex-1 overflow-y-auto">
        <div className="flex min-h-0 flex-col gap-4 p-4 lg:flex-row lg:p-5">
          <aside className="flex w-full shrink-0 flex-row gap-1 overflow-x-auto rounded-lg border-[0.5px] border-gdcn-border bg-[#fafafa] p-2 lg:w-[180px] lg:flex-col lg:overflow-visible">
            {nav.map((item) => {
              const Icon = item.icon
              const active = sec === item.k
              return (
                <button
                  key={item.k}
                  type="button"
                  onClick={() => {
                    setSec(item.k)
                    console.log('settings nav', item.k)
                  }}
                  className={cn(
                    'flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-[13px] font-semibold transition',
                    active
                      ? 'bg-white text-gdcn-heading shadow-card ring-1 ring-black/5'
                      : 'text-gdcn-muted hover:bg-white/70 hover:text-gdcn-heading',
                  )}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                  <span className="whitespace-nowrap">{item.label}</span>
                </button>
              )
            })}
          </aside>

          <main className="min-w-0 flex-1">
            {!loaded ? (
              <div className="space-y-3">
                <div className="h-6 w-48 animate-gdcn-shimmer rounded bg-neutral-200/75" />
                <div className="h-40 animate-gdcn-shimmer rounded-lg bg-neutral-200/70" />
              </div>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
                {sec === 'org' ? (
                  <div className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-4 shadow-card">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h1 className="text-[17px] font-semibold text-gdcn-heading">Organisation settings</h1>
                      {dirty ? (
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-micro font-semibold text-amber-900 ring-1 ring-amber-200/70">
                          Unsaved changes
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                      <label className="block text-[12px] font-semibold">
                        Brand name
                        <input
                          value={nom}
                          onChange={(e) => {
                            setNom(e.target.value)
                            setDirty(true)
                          }}
                          className="mt-1 w-full rounded-lg border border-gdcn-border px-3 py-2 text-[13px] font-normal outline-none"
                        />
                      </label>
                      <label className="block text-[12px] font-semibold">
                        Primary contact
                        <input
                          defaultValue="compliance@teddygroup.com"
                          onChange={() => setDirty(true)}
                          className="mt-1 w-full rounded-lg border border-gdcn-border px-3 py-2 text-[13px] font-normal outline-none"
                        />
                      </label>
                      <label className="block text-[12px] font-semibold">
                        Country
                        <select
                          defaultValue="DE"
                          onChange={() => setDirty(true)}
                          className="mt-1 w-full rounded-lg border border-gdcn-border px-3 py-2 text-[13px] font-normal outline-none"
                        >
                          <option value="DE">Germany</option>
                          <option value="IT">Italy</option>
                        </select>
                      </label>
                      <label className="block text-[12px] font-semibold">
                        Default season
                        <select
                          defaultValue="SS26"
                          onChange={() => setDirty(true)}
                          className="mt-1 w-full rounded-lg border border-gdcn-border px-3 py-2 text-[13px] font-normal outline-none"
                        >
                          <option value="SS26">SS26</option>
                          <option value="AW26">AW26</option>
                        </select>
                      </label>
                      <label className="block text-[12px] font-semibold md:col-span-2">
                        Supplier outreach language
                        <select
                          defaultValue="en"
                          onChange={() => setDirty(true)}
                          className="mt-1 w-full rounded-lg border border-gdcn-border px-3 py-2 text-[13px] font-normal outline-none"
                        >
                          <option value="en">English</option>
                          <option value="it">Italian</option>
                        </select>
                      </label>
                      <label className="block text-[12px] font-semibold md:col-span-2">
                        Logo upload
                        <div className="mt-1 rounded-lg border border-dashed border-gdcn-border px-3 py-6 text-center text-[12px] text-gdcn-muted">
                          Drop SVG/PNG or click to browse (demo)
                        </div>
                      </label>
                    </div>
                    <button
                      type="button"
                      className="mt-4 rounded-md bg-gdcn-blue px-3 py-2 text-[12px] font-semibold text-white shadow-card"
                      onClick={() => {
                        console.log('save org')
                        setDirty(false)
                        pushToast('success', 'Organisation saved')
                      }}
                    >
                      Save
                    </button>
                  </div>
                ) : null}

                {sec === 'users' ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h1 className="text-[17px] font-semibold text-gdcn-heading">Users & permissions</h1>
                      <button
                        type="button"
                        className="rounded-md border border-gdcn-border bg-white px-3 py-2 text-[12px] font-semibold shadow-card"
                        onClick={() => {
                          setInviteOpen(true)
                          console.log('invite open')
                        }}
                      >
                        <span className="inline-flex items-center gap-1">
                          <UserPlus className="h-3.5 w-3.5" strokeWidth={2} />
                          Invite team member
                        </span>
                      </button>
                    </div>
                    <div className="overflow-hidden rounded-lg border-[0.5px] border-gdcn-border bg-white shadow-card">
                      <table className="w-full border-collapse text-[13px]">
                        <thead className="bg-[#fafafa] text-left text-micro text-gdcn-muted">
                          <tr>
                            <th className="border-b border-gdcn-border px-3 py-2">Name</th>
                            <th className="border-b border-gdcn-border px-3 py-2">Email</th>
                            <th className="border-b border-gdcn-border px-3 py-2">Role</th>
                            <th className="border-b border-gdcn-border px-3 py-2" />
                          </tr>
                        </thead>
                        <tbody>
                          {[
                            ['Eleonora Lepri', 'eleonora@teddygroup.com', 'Admin'],
                            ['Luca Galvani', 'luca@teddygroup.com', 'Compliance'],
                            ['Alessandro F.', 'alessandro@teddygroup.com', 'Viewer'],
                          ].map(([n, e, r]) => (
                            <tr key={n} className="border-b border-gdcn-border">
                              <td className="px-3 py-2 font-medium">{n}</td>
                              <td className="px-3 py-2 text-gdcn-muted">{e}</td>
                              <td className="px-3 py-2 text-gdcn-muted">{r}</td>
                              <td className="px-3 py-2 text-right">
                                <button
                                  type="button"
                                  className="mr-1 text-[12px] font-semibold text-gdcn-blue hover:underline"
                                  onClick={() => console.log('edit user', n)}
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  className="text-[12px] font-semibold text-gdcn-red hover:underline"
                                  onClick={() => console.log('remove user', n)}
                                >
                                  Remove
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : null}

                {sec === 'cb' ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h1 className="text-[17px] font-semibold text-gdcn-heading">Certification bodies</h1>
                      <button
                        type="button"
                        className="rounded-md bg-gdcn-blue px-3 py-2 text-[12px] font-semibold text-white"
                        onClick={() => console.log('add cb')}
                      >
                        + Add CB
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                      {[
                        {
                          name: 'Bureau Veritas',
                          ref: 'BV-TEDDY-2024',
                          method: 'eCert portal',
                          contact: 'cb.portal@bureauveritas.com',
                        },
                        {
                          name: 'Intertek',
                          ref: 'ITK-88291',
                          method: 'Secure upload',
                          contact: 'tc.submission@intertek.com',
                        },
                        {
                          name: 'Control Union',
                          ref: 'CU-DE-11882',
                          method: 'Email + portal',
                          contact: 'grs.ops@controleunion.com',
                        },
                      ].map((c) => (
                        <div
                          key={c.name}
                          className="rounded-lg border-[0.5px] border-gdcn-border bg-white p-3 shadow-card"
                        >
                          <div className="text-[13px] font-semibold text-gdcn-heading">{c.name}</div>
                          <div className="mt-2 text-[12px] text-gdcn-muted">
                            Client ref: <span className="font-mono text-gdcn-heading">{c.ref}</span>
                          </div>
                          <div className="mt-1 text-[12px] text-gdcn-muted">Submission: {c.method}</div>
                          <div className="mt-1 text-[12px] text-gdcn-muted">{c.contact}</div>
                          <button
                            type="button"
                            className="mt-2 w-full rounded-md border border-gdcn-border bg-white py-1.5 text-[12px] font-semibold shadow-card"
                            onClick={() => console.log('edit cb', c.name)}
                          >
                            Edit
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {sec === 'notifications' ? (
                  <div className="space-y-2">
                    <h1 className="text-[17px] font-semibold text-gdcn-heading">Notifications</h1>
                    <NotifRow
                      title="TC milestones"
                      desc="When TC moves between states"
                      on={notif.tc}
                      onToggle={() => {
                        setNotif((n) => ({ ...n, tc: !n.tc }))
                        console.log('toggle tc')
                      }}
                    />
                    <NotifRow
                      title="Supplier outreach"
                      desc="Responses & reminders"
                      on={notif.outreach}
                      onToggle={() => {
                        setNotif((n) => ({ ...n, outreach: !n.outreach }))
                        console.log('toggle outreach')
                      }}
                    />
                    <NotifRow
                      title="Validation flags"
                      desc="AI + rule violations"
                      on={notif.validation}
                      onToggle={() => {
                        setNotif((n) => ({ ...n, validation: !n.validation }))
                        console.log('toggle validation')
                      }}
                    />
                    <NotifRow
                      title="Weekly digest"
                      desc="Summary to leadership"
                      on={notif.digest}
                      onToggle={() => {
                        setNotif((n) => ({ ...n, digest: !n.digest }))
                        console.log('toggle digest')
                      }}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gdcn-border bg-white p-3 shadow-card">
                      <div className="min-w-0">
                        <div className="text-[13px] font-semibold text-gdcn-heading">Critical 7-day expiry</div>
                        <div className="text-[12px] text-gdcn-muted">Mandatory alerts for SC/TC expiry windows</div>
                        <select className="mt-2 rounded-md border border-gdcn-border px-2 py-1 text-micro outline-none">
                          <option>Email + SMS</option>
                        </select>
                        <div className="mt-2 text-micro font-semibold text-gdcn-red">Always on · compliance requirement</div>
                      </div>
                      <div className="relative h-7 w-12 shrink-0 cursor-not-allowed rounded-full bg-emerald-600">
                        <span className="absolute left-5 top-0.5 h-6 w-6 rounded-full bg-white shadow" />
                      </div>
                    </div>
                  </div>
                ) : null}

                {sec === 'integrations' ? (
                  <div className="rounded-lg border border-gdcn-border bg-white p-4 shadow-card">
                    <h1 className="text-[17px] font-semibold text-gdcn-heading">Integrations</h1>
                    <p className="mt-1 text-[12px] text-gdcn-muted">ERP webhooks & SCIM coming soon.</p>
                    <button
                      type="button"
                      className="mt-3 rounded-md border border-gdcn-border bg-white px-3 py-2 text-[12px] font-semibold"
                      onClick={() => console.log('request integration')}
                    >
                      Request connector
                    </button>
                  </div>
                ) : null}

                {sec === 'billing' ? (
                  <div className="space-y-4">
                    <h1 className="text-[17px] font-semibold text-gdcn-heading">Billing</h1>
                    <div className="rounded-lg border border-gdcn-border bg-white p-4 shadow-card">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="text-[13px] font-semibold text-gdcn-heading">Growth</div>
                          <div className="text-[22px] font-semibold text-gdcn-heading">
                            €799<span className="text-[13px] font-medium text-gdcn-muted">/month</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="rounded-md bg-gdcn-blue px-3 py-2 text-[12px] font-semibold text-white"
                          onClick={() => console.log('upgrade')}
                        >
                          Upgrade to Scale →
                        </button>
                      </div>
                      <div className="mt-3 grid gap-2 text-[12px] text-gdcn-muted">
                        <div className="flex justify-between">
                          <span>Products</span>
                          <span className="font-mono text-gdcn-heading">48 / 200</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Users</span>
                          <span className="font-mono text-gdcn-heading">3 / 5</span>
                        </div>
                      </div>
                    </div>
                    <div className="overflow-hidden rounded-lg border border-gdcn-border bg-white shadow-card">
                      <table className="w-full border-collapse text-[13px]">
                        <thead className="bg-[#fafafa] text-left text-micro text-gdcn-muted">
                          <tr>
                            <th className="border-b border-gdcn-border px-3 py-2">Invoice</th>
                            <th className="border-b border-gdcn-border px-3 py-2">Status</th>
                            <th className="border-b border-gdcn-border px-3 py-2" />
                          </tr>
                        </thead>
                        <tbody>
                          {['May 2026', 'Apr 2026', 'Mar 2026', 'Feb 2026', 'Jan 2026'].map((m) => (
                            <tr key={m} className="border-b border-gdcn-border">
                              <td className="px-3 py-2">{m}</td>
                              <td className="px-3 py-2">
                                <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-micro font-semibold text-emerald-800 ring-1 ring-emerald-200/70">
                                  Paid
                                </span>
                              </td>
                              <td className="px-3 py-2 text-right">
                                <button
                                  type="button"
                                  className="text-[12px] font-semibold text-gdcn-blue hover:underline"
                                  onClick={() => console.log('download invoice', m)}
                                >
                                  Download
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : null}
              </motion.div>
            )}
          </main>
        </div>
      </div>

      <AppModal
        open={inviteOpen}
        onClose={() => {
          setInviteOpen(false)
          setInviteEmail('')
        }}
        title="Invite team member"
        discardConfirm
        dirty={inviteEmail.trim().length > 0}
      >
        <div className="space-y-3">
          <label className="block text-[12px] font-semibold">
            Email
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-gdcn-border px-3 py-2 text-[13px]"
              placeholder="name@company.com"
            />
          </label>
          <label className="block text-[12px] font-semibold">
            Role
            <select className="mt-1 w-full rounded-lg border border-gdcn-border px-3 py-2 text-[13px]">
              <option>Viewer</option>
              <option>Compliance</option>
              <option>Admin</option>
            </select>
          </label>
          <button
            type="button"
            className="w-full rounded-md bg-gdcn-blue py-2 text-[12px] font-semibold text-white"
            onClick={() => {
              setInviteOpen(false)
              setInviteEmail('')
              pushToast('success', 'Invite sent')
            }}
          >
            Send invite
          </button>
        </div>
      </AppModal>
    </AppShell>
  )
}

function NotifRow({
  title,
  desc,
  on,
  onToggle,
}: {
  title: string
  desc: string
  on: boolean
  onToggle: () => void
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gdcn-border bg-white p-3 shadow-card">
      <div className="min-w-0">
        <div className="text-[13px] font-semibold text-gdcn-heading">{title}</div>
        <div className="text-[12px] text-gdcn-muted">{desc}</div>
        <select className="mt-2 rounded-md border border-gdcn-border px-2 py-1 text-micro outline-none">
          <option>Email</option>
          <option>Slack</option>
        </select>
      </div>
      <button
        type="button"
        onClick={onToggle}
        className={cn(
          'relative h-7 w-12 shrink-0 rounded-full transition',
          on ? 'bg-emerald-600' : 'bg-neutral-300',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition',
            on ? 'left-5' : 'left-0.5',
          )}
        />
      </button>
    </div>
  )
}
