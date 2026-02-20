# Portal Delivery Progress (Phase 1-5)

Last updated: 2026-02-20

## Phase 1 (Core Migration + Governance)

Status: Completed

- Legacy `/admin/*` route group removed; canonical admin area is `/portal/admin/*`.
- Roles expanded with `super_admin` and `hod`.
- Rule enforced: only `super_admin` can create or modify `admin`/`super_admin` roles.
- HoD result publish flow implemented (`DRAFT -> APPROVED -> PUBLISHED`) with class/department scope enforcement.
- Admin/Super Admin result oversight supports single and bulk actions.

## Phase 2 (Fee Evidence + Registration Gate)

Status: Completed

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

Status: Completed

- Added registration windows to terms (`registrationOpenAt`, `registrationCloseAt`).
- Admin academics form configures registration window at term creation.
- Student subject registration flow implemented at `/portal/student/subjects` with:
  - registration window check
  - fee approval gate check
  - per-term/session registration persistence

## Phase 4 (Operational Oversight + Reporting)

Status: Completed

- Admin dashboard expanded with fee and registration summary metrics.
- Promotions/rollovers page added:
  - `/portal/admin/promotions`
  - bulk student class promotion action.
- Student activity timeline page added:
  - `/portal/admin/activity`
  - unified view from results, attendance, and fee evidence events.
- In-app notifications model/helper introduced for workflow updates.

## Phase 5 (Authentication Hardening + TOTP 2FA)

Status: Completed

- Google Authenticator style TOTP implemented with QR setup and backup codes.
- 2FA required for `super_admin`, `admin`, `hod`.
- Step-up sign-in flow implemented:
  - password first at `/portal/login`
  - 2FA gate at `/portal/2fa` when required
- Middleware enforcement added for `twoFactorPending` and `twoFactorEnrollmentRequired` session states.
- 2FA secrets encrypted at rest (`twoFactorSecretEncrypted`).
- Super admin can create/invalidate admin-tier 2FA enrollment from `/portal/admin/users`.
- 5 failed sign-in attempts lock the account until admin unlock.

## Validation Snapshot

- `bun run build`: passing.
- `bunx tsc --noEmit`: passing.
- `verify:2fa-flow`: passing.
- `verify:auth-lockout`: passing.

## Notes

- Local build can log non-fatal Notion/cache warnings when DB/network providers are unavailable; portal build still completes.
