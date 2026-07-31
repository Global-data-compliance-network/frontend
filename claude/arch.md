# GDCN Pilot — Architecture

> This describes the pilot's architecture only: Collect → Validate → Build CB Template.
> It is a deliberately smaller system than the full GDCN vision in the build document —
> see "What's Deferred" at the bottom. Simpler is correct here; don't pre-build for scale
> the pilot doesn't need yet.

## 1. The Whole Flow, Start to Finish

```
1. Product + BOM entered           Brand defines product, materials, and which
   (manual or PLM import)          certificate standard applies to each material

2. Data request generated          Big supplier → ERP API pull
                                    Small supplier → tokenized portal link, no login

3. Supplier responds                Uploads certs, enters %, batch ref, chain-of-custody
   (or goes quiet → reminders       Day 3 soft reminder → Day 10 flag manager →
    at day 3 / 10 / 21)             Day 21 escalation

4. Validation engine runs           % vs threshold, cert vs registry, expiry,
                                     category match, chain-of-custody, format

5a. FAIL → back to supplier         Only the failed field re-opens, not the whole form
5b. PASS → CB template engine       Auto-fills the CB's exact application format

6. Compliance manager reviews       Human-in-the-loop before anything leaves the system

7. Sent to CB                       Download or email hand-off — CB reviews & signs
                                     outside GDCN. GDCN tracks status only.
```

This mirrors the "A to Z" workflow, minus the parts that are out of scope for the pilot
(no passport step, no consumer-facing output).

## 2. Core Entities (Pilot Data Model)

Trimmed from the full GDCN data model to only what the pilot touches:

- **Organisation** — the brand (single-tenant is fine for pilot; don't build multi-tenant RLS yet)
- **Product** — SKU, category, BOM reference, list of required certificate standards
- **BOMItem** — a material line on a product (e.g. "recycled polyester shell"), linked to the standard that applies to it (GRS, OCS, GOTS, etc.)
- **Supplier** — company contact info, connection type (`erp` or `portal`)
- **DataRequest** — one request to one supplier for one product/BOM scope; holds status (`Invited`, `In Progress`, `Completed`, `Overdue`), the token (if portal), and reminder state
- **SubmittedField** — an individual value or document a supplier provided against a `DataRequest` (recycled %, cert number, batch ref, chain-of-custody doc, etc.)
- **ValidationResult** — one per `SubmittedField` (or per submission): status (`Pass`/`Fail`/`Needs Review`), which rule ran, and why it failed if it did
- **CBTemplate** — a config object per Certification Body describing its application format and field mapping (see Section 4) — **not** hardcoded per CB in application code
- **CBApplication** — the generated, filled-out application for one product; status (`Draft`, `Sent`, `Signed/Returned`)

Everything related to Passport, supplier risk scoring, retailer formats, billing — leave
out of the schema entirely for now. Adding unused tables/fields to "future-proof" the
pilot is exactly the kind of complexity this architecture is trying to avoid.

## 3. Key Workflows

### 3.1 Supplier Data Collection

1. Brand assigns a supplier to a BOM item's data scope.
2. System checks connection type:
   - **ERP supplier** → pull material/batch/certificate data via API. If no live integration exists yet, this can be a stubbed adapter that returns the same shape a real one would, so swapping in a real connector later doesn't touch anything downstream.
   - **Portal supplier** → generate a single-use or time-limited token URL. Form is pre-populated with only the fields this BOM item/standard requires.
3. On submission (or ERP pull), data lands as `SubmittedField` records.
4. If a portal supplier goes quiet: day 3 reminder email, day 10 flag on the manager's dashboard, day 21 escalation. This is a scheduled job, not something a person triggers.

### 3.2 Validation

1. Triggered automatically the moment all required fields for a `DataRequest` are in.
2. Each field runs against its specific rule (see requirements.md Section 2.2) — these should be independent, composable checks, not one giant validation function, so adding a new standard later means adding a rule, not rewriting the engine.
3. Result: a `ValidationResult` per field, rolled up into an overall Pass/Fail/Needs Review for the submission.
4. On Fail, only the specific failed field is reopened for the supplier — never the whole form.

### 3.3 CB Template Generation

1. Only runs once a product's required BOM items are all in `Pass` state.
2. System looks up the `CBTemplate` config for the target CB and standard, and maps validated fields into that format. The mapping is data (a config file or DB row per CB), not branching logic in code — this is what lets the pilot add a second or third CB without a code change.
3. Output rendered as a document (PDF or the CB's required format) and attached to a `CBApplication` record in `Draft` status.
4. Compliance manager reviews, then sends — either downloads it or the system emails it to the CB contact.
5. Status updates from there (`Sent` → `Signed/Returned`) are manual, since the CB's internal process isn't something GDCN has visibility into at pilot stage.

## 4. Why CB Templates Are Config, Not Code

This is the one architectural decision worth calling out: every CB has its own
application format. The pilot must treat "which fields go where, in what format, for
which CB" as **data** (a template/mapping definition per CB), not as an if/else chain or
a one-off script per CB. Get this wrong and every new CB becomes a new deploy.

## 5. Suggested Stack for the Pilot

Kept intentionally lighter than the full GDCN build document's production stack —
add the rest back only when the pilot needs to scale past a handful of brands/suppliers:

| Layer | Choice | Why |
|-------|--------|-----|
| App | Next.js + TypeScript | One codebase for brand dashboard + public supplier portal pages |
| Data | PostgreSQL + Prisma | Relational fit for Product/BOM/Supplier/Certificate; typed queries |
| Forms/validation | Zod | Same validation rules can describe both form input and the Stage 2 engine's checks |
| File storage | Object storage (S3-compatible) | Certificate uploads, generated applications |
| Reminders/escalation | A simple scheduled job (cron-style), not a full queue system yet | Pilot volume doesn't need BullMQ/Redis on day one — add it when volume demands it |
| Email | Any transactional email API (e.g. Resend) | Supplier links, reminders, CB hand-off |
| Auth | None for suppliers (token-based links only); simple email/password or magic link for the brand's compliance manager | Matches requirement C3/C4 — no signup friction for suppliers |

## 6. What's Deferred (Not This Architecture's Problem)

- Multi-tenant row-level security → fine as single-tenant for one pilot brand
- Full job queue infra (Redis/BullMQ) → simple scheduled job is enough at pilot volume
- Passport generation, QR codes, public product pages
- AI email drafting, PDF-parsing of unstructured supplier responses
- Retailer-specific export formats
- SOC 2 / enterprise infra (Terraform, Datadog, multi-region)

Build the pilot's three-stage pipeline well and swap in the heavier infra later — don't
build it now on the assumption you'll need it.