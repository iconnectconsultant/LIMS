# I Connect Pharma LIMS – Enterprise Training Simulator (Final)

This is a **front-end-only** Pharma **LIMS training simulator** built for **CSV/CSA/Pharma-IT students**.
It demonstrates realistic workflows with **RBAC**, **audit trail**, **e-signature concepts**, and **ALCOA+** data integrity controls.

## Run locally
1. Unzip the folder
2. Open in VS Code
3. Use **Live Server** (recommended)
4. Start at `index.html`

> Works on GitHub Pages as a static site.

## Demo users
- Admin: `admin / admin123`
- Analysts: `ankit|sneha|rohit|pooja|rahul / analyst123`
- Reviewer: `reviewer / review123`
- QA: `qa / qa123`

## End-to-end LIMS lifecycle (enforced)
1. **Admin** creates & assigns sample → `ASSIGNED`
2. **Assigned Analyst** starts analysis (**e-sign**) → `IN_ANALYSIS`
3. **Analyst** enters results + reason for change (**ALCOA+**) and submits (**e-sign**) → `RESULTS_SUBMITTED`
4. **Reviewer** approves/rejects (**e-sign**) → `IN_REVIEW` or `REJECTED`
5. **QA** approves/rejects (**e-sign + comments**) → `QA_APPROVED` or `REJECTED`
6. **CoA** is generated after QA approval (print-friendly)
7. **QA/Admin** closes approved sample (**e-sign**) → `CLOSED`

## Modules
- `dashboard.html` – KPIs + recent audit
- `samples.html` – list + filters
- `sample-detail.html` – workflow actions by role + timeline + CoA link
- `result-entry.html` – controlled entry + simulated instrument fetch + reason for change
- `review.html` – reviewer decision with e-sign
- `qa-approval.html` – QA decision, CoA, and close
- `coa.html` – Certificate of Analysis (print button works)
- `audit.html` – filterable audit trail including old → new evidence
- `masters.html` – admin master data CRUD (Products/Tests/Instruments/Specs)
- `data.html` – export JSON / import JSON / reset
- `reports.html` – report view + CSV export

## Compliance concepts included (training)
- RBAC
- Audit trail: who/what/when + old→new evidence
- E-signature concept (username+password re-entry + reason)
- ALCOA+ reason for change on result drafts
- Print-ready CoA

## Data storage
- Stored in **browser localStorage** (training mode).
- Use `Backup` page to export/import JSON.
- Reset reseeds demo data.

## Suggested CSV exercises
- Write URS for each module.
- Create risk assessment: RBAC, e-sign, audit, data integrity.
- Create OQ scripts: run complete lifecycle and verify audit trail.
- Validate report export & CoA print.

---
© I Connect Consultants – Training Build
