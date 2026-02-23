# Phase 0 Scope Lock

Status: Approved and Closed  
Date closed: 2026-02-20  
Project: Fruitful Vines School Portal

## 1. Goal

Lock requirements and architecture before multi-role expansion, then execute against agreed constraints.

## 2. Locked Decisions (Executed)

1. Canonical authenticated surface is `/portal/*`.
2. Legacy `/admin/*` is deleted after migration parity.
3. Roles include `super_admin` and `hod`.
4. Only `super_admin` manages admin-tier users.
5. HoD can publish results within department scope.
6. Object storage policy:
   - Development default: `S3`
   - Production default: `R2`
   - Override: `OBJECT_STORAGE_PROVIDER=s3|r2`
7. Keep architecture lightweight for 2 GB VPS (no websockets/heavy compute).

## 3. Current-State Implementation Summary

Implemented:

1. Role-segmented portal routes.
2. Fee evidence upload/review and registration gating.
3. Result lifecycle with approval/publish controls.
4. Student/parent/teacher/admin/hod/superadmin surfaces.
5. Promotions, activity timeline, and notifications foundation.
6. TOTP 2FA step-up for `super_admin`, `admin`, `hod`.
7. 5-attempt sign-in lockout with admin unlock.

## 4. Domain Model Contracts Applied

1. Fee evidence states: `PENDING`, `APPROVED`, `REJECTED`.
2. Result states: `DRAFT`, `APPROVED`, `PUBLISHED`.
3. Registration eligibility gates enforced by fee evidence + term window.
4. 2FA identity state modeled by:
   - `twoFactorEnabled`
   - `twoFactorSecretEncrypted`
   - `twoFactorVerifiedAt`
   - `twoFactorBackupCodesHashed`

## 5. NFR Alignment

1. Server-side RBAC enforced on protected routes/actions.
2. Input validation via Zod on mutating endpoints.
3. Direct object upload with metadata persistence.
4. Auditability preserved for privileged operations.
5. Build/type/verification scripts available for regression safety.

## 6. Phase 0 Exit

Phase 0 is complete and closed.

Implementation has progressed through phases 1-5 under this lock.

References:

1. `docs/portal/PHASE1_4_PROGRESS.md`
2. `docs/portal/AUTH_2FA_STEP_BY_STEP.md`
3. `docs/portal/TASKS_2FA_SIGNIN_HARDENING.md`
