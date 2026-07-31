GDCN Pilot — Project Requirements


Pilot definition (do not scope-creep past this):
GDCN's pilot automates three things, in this order, and stops there:


Collect supplier data automatically (ERP pull or free portal)
Validate that data against the relevant certification standard
Build the application template for the Certification Body (CB) and hand it off


GDCN never signs, issues, or replaces the CB. The CB still reviews and signs.
Everything else in the wider GDCN vision (Digital Product Passport, managed service
ops, AI email drafting, retailer integrations, supplier network) is explicitly out of
scope for this pilot — see Section 3.




1. Problem This Pilot Solves

Compliance teams spend 60–80% of their week chasing suppliers by email, checking
certificates by hand, and re-requesting data that comes back wrong or expired. The
average supplier reply takes 14 days. The pilot's job is to compress the pre-CB phase
— everything that happens before a Certification Body ever sees an application — from
weeks to hours, without touching the part of the process that legally has to stay with
the CB.

2. In Scope

2.1 Stage 1 — Automated Collection

IDRequirementPriorityC1Brand can create a product record with a Bill of Materials (BOM) and mark which certificate standard applies to each materialMustC2System can pull supplier data via API from ERP-connected suppliers (SAP or similar)Should (pilot may mock/stub this if no live ERP access exists yet)C3System generates a unique, token-based data request link for suppliers without an ERP — no login requiredMustC4Supplier-facing form is pre-filled with only the fields needed for that specific product/material — never a generic "send us your certs" askMustC5Supplier can upload certificate documents and enter values (recycled %, certificate number, batch/order reference, chain-of-custody records) from a phone, no accountMustC6Automatic reminder at day 3 (soft nudge to supplier), flag to compliance manager at day 10, escalation at day 21MustC7Brand dashboard shows supplier status per request: Invited / In Progress / Completed / OverdueMust

2.2 Stage 2 — Validation

IDRequirementPriorityV1Check reported recycled/organic % against the standard's actual minimum threshold, not just "present"MustV2Check certificate number against the relevant registry (live lookup if an API exists; manual/mock verification acceptable for pilot)MustV3Check certificate expiry date against submission/order dateMustV4Check that the certificate's product category scope matches the product being certifiedMustV5Check chain-of-custody completeness across every processing step (e.g. spinning → dyeing → weaving), not just raw material stageMustV6Check format/completeness of uploaded documents and flag garbled scans or wrong document types immediatelyMustV7Each submission gets a clear status: Pass / Fail / Needs Review, with the specific field(s) that failed and whyMustV8Failed validation re-opens the specific field on the supplier's link — supplier doesn't have to redo the whole formShould

2.3 Stage 3 — CB Template Generation

IDRequirementPriorityT1Once all required fields pass validation, system auto-fills the CB's application format from the validated dataMustT2Support at least 1–2 real CB application formats at pilot launch (config-driven, not hardcoded per CB — see architecture.md)MustT3Brand/compliance manager can review the filled application before it's sentMustT4System delivers the completed application to the CB (download, or email hand-off)MustT5Track application status after hand-off: Draft → Sent to CB → Signed/Returned (status updated manually, since GDCN has no visibility into the CB's internal process)MustT6GDCN never auto-signs, never claims to issue the certificate — only prepares the paperworkMust (compliance/legal requirement, not just a feature)

3. Out of Scope for This Pilot

Explicitly not being built now, even though they appear in the wider GDCN vision:


Digital Product Passport generation, QR codes, public passport pages
Managed service / internal ops dashboard for GDCN's own team
AI-drafted supplier outreach emails
Retailer integrations (Zalando, ASOS, H&M submission formats)
Supplier network features: reusable supplier profiles across brands, supplier risk scoring, certification wallet
Regulatory intelligence beyond the specific certificate/standard being validated (no DPP/CSRD/EUDR field-mapping engine yet)
Billing/subscription (Stripe)
Blockchain anything
White-label domains, multi-brand theming
SOC 2 / enterprise security posture (basic security hygiene still applies — see Non-Functional Requirements)


If a feature isn't in Section 2, it doesn't belong in the pilot build. Park it.

4. User Roles

RoleWhat they do in the pilotCompliance manager (brand)Creates products/BOMs, monitors supplier status, reviews validation failures, approves CB template before sendSupplier contactOpens a token link (no account), fills only the fields requested, uploads certsCertification BodyReceives the completed application outside the product (email/download) — no login to GDCN

5. Non-Functional Requirements


Supplier links must work on a phone with no signup — this is the single biggest adoption risk (confirmed in customer interviews)
Data in transit and at rest should be encrypted; supplier documents are compliance-sensitive
Token links should be time-limited or single-use where practical
No requirement for multi-region/EU-residency infra at pilot scale — defer to growth phase
Every validation failure must show the person a specific, actionable reason — never a bare "invalid"


6. Success Metrics for the Pilot


Supplier reply time drops from the current ~14 days toward same-week
% of compliance manager's week spent chasing/checking drops measurably from the 60–80% baseline
A validated submission produces a CB-ready application with zero manual reformatting
At least one real CB application, built from GDCN pilot data, gets accepted without back-and-forth


7. Open Questions / Assumptions to Confirm


Which 1–2 CBs and which certificate standards (GRS, OCS, GOTS?) are the pilot's first targets — this determines the first template format to build
Do we have real ERP/API access to any supplier for Stage 1, or does the pilot start portal-only and treat ERP pull as a stub?
Is there a real certificate registry we can query for V2, or is that manual for now?

Project contentGDCNCreated by youGCDN_Build_Document.docx523 linesdocxfashion_compliance_mvp.html428 lineshtmlpdfContentpdf