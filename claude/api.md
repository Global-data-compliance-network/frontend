# GDCN Pilot — API Endpoints

Companion to `schema.prisma` (v3), `arch.md`, `req.md`. Next.js route handlers, organised
by domain per rules.md §4 (`app/api/…` folders named after entities, not layers).

Three distinct auth surfaces — no endpoint serves two of them:

| Surface | Who | Auth |
|---------|-----|------|
| Brand app (`/api/…`) | Compliance manager | Session cookie (email/password or magic link — pick one, arch §5) |
| Supplier portal (`/api/portal/:token/…`) | Supplier contact | The token itself — no account, no login (C3/C5) |
| Cron (`/api/cron/…`) | Scheduler | Shared secret header — never callable from a browser |

Domain vocabulary in paths follows rules.md §3: `data-requests`, `validation-results`,
`cb-applications`, `cb-templates` — never `tasks`, `checks`, `documents`.

---

## Auth (brand)

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/auth/login` | Start session (or request magic link — one mechanism, not both) |
| POST | `/api/auth/logout` | End session |
| GET | `/api/auth/me` | Current user (drives `reviewedBy`/`resolvedBy` attribution) |

## Products + BOM — C1

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/products` | List with filters (`status`, `standard`, `season`, `q` search) — products table |
| POST | `/api/products` | Create product **with nested `bomItems[]`** (C1). BOM is managed through the product aggregate — no separate BOM endpoints until something actually needs them |
| GET | `/api/products/:id` | Detail: BOM items, their DataRequests + rollup, CBApplications |
| PATCH | `/api/products/:id` | Edit product / BOM (nested write) |
| POST | `/api/products/import` | CSV bulk create (the Upload CSV flow in the UI) |

## Suppliers

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/suppliers` | List with filters (`country`, `status`, `q`) |
| POST | `/api/suppliers` | Create (name, contactEmail, connectionType, erpConfig if ERP) |
| GET | `/api/suppliers/:id` | Detail: linked DataRequests, response history |
| PATCH | `/api/suppliers/:id` | Edit contact / connection type |

## DataRequests — C2, C3, C6, C7

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/data-requests` | Create for `{bomItemId, supplierId, orderReference?, orderDate?}`. Server branches on `connectionType`: PORTAL → writes RequestedFields from the standard's field list, generates token, emails the link (C3/C4); ERP → runs the adapter pull, lands SubmittedFields directly (C2). 409 if the `(bomItemId, supplierId)` pair already has a request — reopen fields instead, never duplicate |
| GET | `/api/data-requests` | List with `status` filter — the C7 dashboard column, verbatim vocabulary |
| GET | `/api/data-requests/:id` | Full accountability view: RequestedFields with state, append-only SubmittedField history, ValidationResults with reasons + resolutions, all C6 timestamps |
| POST | `/api/data-requests/:id/resend-link` | Rotate token + re-send email. For expired tokens / bounced email — **not** a manual reminder button; the C6 cadence stays cron-owned (arch §3.1.4) |
| POST | `/api/data-requests/:id/pull` | Re-run the ERP adapter (C2). No-op with 422 for PORTAL suppliers |

## Supplier portal — C3, C4, C5, V8 (token auth only)

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/portal/:token` | Resolve token → product/material context + **only** the RequestedFields in PENDING/REOPENED state (C4: pre-filled, specific, never generic). `410 Gone` when expired, with the brand's contact email in the body |
| POST | `/api/portal/:token/uploads` | Multipart file upload → server stores to object storage, returns `{fileUrl, fileMimeType, fileSizeBytes}` for the field submit. Proxied through the server (keeps the bucket private — NFR: docs are compliance-sensitive). Presigned URLs are the later optimisation, not the pilot default |
| POST | `/api/portal/:token/fields` | Batch submit values `[{fieldKey, processStep?, valueText?, valueNumber?, valueDate?, fileUrl?}]` → appends SubmittedField rows (never updates — audit trail), flips RequestedFields to SUBMITTED. First call also stamps `firstOpenedAt`/IN_PROGRESS if unset |
| POST | `/api/portal/:token/submit` | Supplier's explicit "done". If all required fields are SUBMITTED: stamps `completedAt`, sets COMPLETED, **triggers the validation engine server-side** (arch §3.2.1). 422 listing missing fields otherwise |

Validation is *not* an endpoint the supplier (or anyone) calls — it runs as a consequence
of `submit`, and each rule is its own function per rules.md §4.

## Validation review — V7, V8 (brand)

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/validation-results/:id/resolve` | Body `{action: "CONFIRMED" \| "OVERRIDDEN", note?}`. CONFIRMED → flips the linked RequestedField to REOPENED with `reopenReason` and emails the supplier their existing link (V8 — only that field re-opens). OVERRIDDEN → records `resolvedBy`/`resolvedAt`/`resolutionNote` (the accountability trail). 409 if already resolved |
| POST | `/api/data-requests/:id/revalidate` | Re-run the engine manually — e.g. after a registry was checked by hand (V2's manual path) or a rule fix. Appends new ValidationResults; never deletes old ones |

ValidationResults are read through `GET /api/data-requests/:id` — no separate list
endpoint until a real screen needs one.

## CB Templates — T2 (brand)

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/cb-templates` | List (drives the CB picker in the generate flow) |

Template create/edit is seed data / migration at pilot scale — config is data (arch §4),
but no requirement asks for a template-editing UI, so there's no write endpoint yet.

## CBApplications — T1, T3, T4, T5 (brand)

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/cb-applications` | Body `{productId, cbTemplateId}`. Guard: every required RequestedField across the product's BOM items is ACCEPTED (arch §3.3.1) — else 422 listing what's blocking. Renders the document from `templateConfig`, stores it, creates DRAFT (T1) |
| GET | `/api/cb-applications` | List with `status` filter (T5 tracking) |
| GET | `/api/cb-applications/:id` | Detail: filled field values for on-screen review (T3) |
| GET | `/api/cb-applications/:id/document` | Download the generated file — short-lived signed redirect (T4 download path) |
| POST | `/api/cb-applications/:id/review` | Stamps `reviewedBy`/`reviewedAt` (T3). Idempotent |
| POST | `/api/cb-applications/:id/send` | Body `{via: "EMAIL" \| "DOWNLOAD", toEmail?}`. EMAIL → sends to `toEmail` or the template's `contactEmail`, then stamps SENT. DOWNLOAD → just stamps (file already fetched via `/document`). **403 unless `reviewedAt` is set** — T3 is a gate, not a suggestion |
| PATCH | `/api/cb-applications/:id/status` | Manual transition, effectively `SENT → SIGNED_RETURNED` (T5). Records `statusUpdatedBy`/`At`. Rejects any other transition — and there is deliberately no endpoint that could mark anything "signed by GDCN" (T6) |

## Files (brand)

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/submitted-fields/:id/file` | View a supplier-uploaded document — short-lived signed redirect, session-guarded |

## Cron — C6

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/cron/reminders` | The day 3 / 10 / 21 sweep: compares `now()` to `invitedAt`, stamps `reminderSentAt` / `managerFlaggedAt` (+ OVERDUE) / `escalatedAt` exactly once each, sends the emails. Secret-header-guarded; invoked by the platform scheduler (arch §5 — cron, not a queue) |

---

## Conventions

- **Errors**: JSON `{error: {code, message, fields?}}`. Validation failures are specific and
  actionable (NFR: never a bare "invalid") — a 422 names the fields and why.
- **Status vocabulary in responses** matches the enums verbatim (`INVITED`…, `PASS`…,
  `DRAFT`…) so the UI never translates statuses.
- **Writes that change workflow state return the updated aggregate** (the DataRequest or
  CBApplication detail shape) so the UI never has to re-fetch after an action.
- **Zod schemas per route**, shared with the Stage 2 rules engine where the shapes overlap
  (rules.md §1: one validation library).

## Deliberately not endpoints

- Reminder sending as a user action — cron-owned (arch §3.1.4)
- Validation trigger — consequence of portal `submit`/`revalidate`, never a public "run checks" button
- Passport/QR/retailer/billing anything (req §3)
- CB-side endpoints — the CB receives email or a file, and never logs in (req §4)
