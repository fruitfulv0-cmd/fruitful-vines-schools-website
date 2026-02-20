# Portal Delivery Progress (Phase 1-4)

Last updated: 2026-02-19

## Phase 1 (Core Migration + Governance)

Status: Completed

- Legacy `/admin/*` route group removed; canonical admin area is `/portal/admin/*`.
- Roles expanded with `super_admin` and `hod`.
- Rule enforced: only `super_admin` can create or modify `admin`/`super_admin` roles.
- HoD result publish flow implemented (`DRAFT -> APPROVED -> PUBLISHED`) with class-scope enforcement.
- Admin/Super Admin result oversight page implemented with single and bulk actions.

## Phase 2 (Fee Evidence + Registration Gate)

Status: Completed in this rollout

- Added fee evidence domain (`FeeEvidence`, categories, statuses).
- Student and parent fee evidence upload flows implemented:
  - `/portal/student/fees`
  - `/portal/parent/fees`
- Upload flow uses signed object upload + evidence metadata submission.
- Admin fee review dashboard implemented:
  - `/portal/admin/fees`
  - status filters, class/student/session/term/category filters
  - single and bulk approve/reject actions
  - CSV export endpoint
- Secure evidence viewer endpoint implemented.
- Fee gate enforcement added for subject registration.

## Phase 3 (Academic Control + Term Logic)

Status: Completed in this rollout

- Added registration windows to terms (`registrationOpenAt`, `registrationCloseAt`).
- Admin academics form now configures registration window at term creation.
- Student subject registration flow implemented at `/portal/student/subjects`:
  - registration window check
  - fee approval gate check
  - per-term/session subject registration persistence

## Phase 4 (Operational Oversight + Reporting)

Status: Completed in this rollout

- Admin dashboard expanded with fee and registration summary metrics.
- Promotions/rollovers page added:
  - `/portal/admin/promotions`
  - bulk student class promotion action.
- Student activity timeline page added:
  - `/portal/admin/activity`
  - unified view from results, attendance, and fee evidence events.
- In-app notifications model and helper introduced; fee workflow sends notifications to student/parent/admin recipients.

## Notes

- Build and typecheck pass on current branch.
- Docker migration applied through `20260219212000_add_fees_registration_notifications`.
- Notion API warnings in local build are network/env related and non-blocking for portal runtime.
