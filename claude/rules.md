# GDCN Pilot — Engineering Rules

Purpose: keep the pilot lean and specific to what it actually is (a compliance
data pipeline for suppliers, standards, and CB applications), instead of drifting
into generic "add another dependency" or "default dashboard template" territory.
Read this alongside requirements.md (what to build) and architecture.md (how the
pieces fit).

## 1. Library Rules

- **One library per job.** If Zod already validates form input, don't add a second
  validation library for the Stage 2 rules engine — reuse it. Two libraries doing
  the same job is a sign scope has drifted, not a sign of thoroughness.
- **Justify every addition.** Before adding a dependency, check: can this be done in
  a screenful of code with what's already installed? If yes, don't add the package.
  This especially applies to date/expiry checks, percentage/threshold math, and
  simple state — these don't need a library.
- **No infra libraries the pilot doesn't need yet.** No queue systems (BullMQ/Redis),
  no feature-flagging services, no analytics SDKs, no i18n framework — all of this
  is real for the full GDCN product and none of it is real for three-stage pilot.
  If architecture.md doesn't list it, don't install it speculatively.
- **Prefer boring, maintained libraries over clever new ones.** This is compliance
  software handling certificate data — stability beats novelty. Check last-publish
  date and maintenance status before adding anything unfamiliar.
- **Config over code for CB formats.** Per architecture.md Section 4 — a new
  Certification Body should mean a new config entry, never a new code branch. If
  you find yourself writing `if (cb === 'X')`, stop and move that logic into data.

## 2. Component & UI Rules

- **Don't reach for the default dashboard template.** GDCN's whole pitch is that it
  replaces spreadsheets and email chains with something specific to compliance
  work. If a screen would look identical with the words swapped out for a generic
  SaaS product, it's not done yet. Every screen should read as "supplier
  certificate collection," not "generic admin panel."
- **Name components after what they actually are.** A `SupplierStatusBadge`, not a
  `StatusBadge`. A `ValidationFailureCard`, not a `Card`. Generic component names
  are usually a sign the component is trying to serve too many unrelated uses at
  once — split it instead of generalizing it further.
- **Don't add a component abstraction until the third use.** Two similar-looking
  screens can just be two screens. A shared component built after only one
  real use tends to guess wrong about what actually needs to vary, and the
  abstraction ends up fighting the second use case instead of serving it.
- **No filler UI.** No placeholder widgets, no "coming soon" sections for
  out-of-scope features (per requirements.md Section 3) — if it's not in the
  pilot, it doesn't get a greyed-out button either. It just isn't there.
- **Status and validation states need text, not just color.** A failed
  validation shows the specific reason in words (per requirements.md V7) — never
  a bare red dot or icon-only state.

## 3. Domain Language Rules

Use the same vocabulary everywhere — code, UI copy, and docs — so the entity model
in architecture.md stays the single source of truth:

| Use this | Not this |
|----------|----------|
| Supplier | Vendor, Partner, User |
| DataRequest | Task, Item, Ticket |
| ValidationResult | Check, Test, Flag |
| CBApplication | Document, File, Output |
| BOMItem | Line item, Row, Entry |

If a new concept doesn't map to an entity in architecture.md, that's a signal to
either add it there deliberately or question whether it belongs in the pilot at all.

## 4. Code Organization

- Structure by domain (`supplier/`, `validation/`, `cb-template/`), not by technical
  layer (`components/`, `utils/`, `hooks/`) — someone should be able to find
  everything about validation in one place.
- No `any` in TypeScript. If a type is genuinely unknown at a boundary (e.g. an ERP
  API response), model it explicitly and narrow it, don't suppress it.
- Every validation rule (Section 2.2 of requirements.md) is its own small,
  independently testable function — not a branch inside one large validator.

## 5. What This Rules Out, Explicitly

Tie back to requirements.md Section 3 — none of the following should show up as a
library, a component, or a schema field in the pilot codebase:

- Blockchain/web3 libraries
- Payment/billing SDKs (Stripe, etc.)
- QR code generation, PDF-passport rendering for consumer-facing pages
- Supplier-network or risk-scoring data structures
- Any multi-CB "if/switch" branching in application code (see Library Rules above)

If a PR introduces any of these, it's out of scope for the pilot, not "extra credit."