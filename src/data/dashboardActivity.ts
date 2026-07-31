import type { LucideIcon } from 'lucide-react'
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  Mail,
  Send,
  ShieldAlert,
  Upload,
} from 'lucide-react'

export type ActivityItem = {
  icon: LucideIcon
  text: string
  tone?: 'danger'
}

/** Feed for a dedicated Activity page (not shown on the dashboard). */
export const DASHBOARD_ACTIVITY: ActivityItem[] = [
  {
    icon: CheckCircle2,
    text: 'Dhaka Factory 07 uploaded GOTS TC for Organic Cotton Tee SS26 — 2h ago',
  },
  {
    icon: AlertTriangle,
    text: 'AI flagged quantity mismatch on PO-23184 (750kg TC vs 800kg PO) — Linen Overshirt SS26 — 4h ago',
  },
  {
    icon: FileText,
    text: 'CB packet generated — Bureau Veritas — Denim Jacket AW26 — Yesterday 14:32',
  },
  {
    icon: Upload,
    text: '3 products imported via CSV by eleonora@teddygroup.com — Yesterday 11:15',
  },
  {
    icon: Mail,
    text: 'Outreach sent to Green Textile BD — 4 missing fields — 2 days ago',
  },
  {
    icon: CheckCircle2,
    text: 'Porto Mills responded — SC uploaded and validated — 2 days ago',
  },
  {
    icon: ShieldAlert,
    text: 'Scope cert expired — Sinopec Fibre — RCS standard — 3 days ago',
    tone: 'danger',
  },
  {
    icon: FileText,
    text: 'CB application sent — Bureau Veritas — Cotton Canvas Tote SS26 — 4 days ago',
  },
  {
    icon: Send,
    text: 'Automated reminder sent to Chittagong Yarn Co. (day 7) — 5 days ago',
  },
  { icon: Upload, text: '12 products imported via CSV — SS26 collection upload — 6 days ago' },
]
