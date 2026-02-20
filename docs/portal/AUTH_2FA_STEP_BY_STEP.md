# Auth + TOTP 2FA (Step-by-Step, Code-Aligned)

Status: Implemented  
Last updated: 2026-02-20

## 1) Required Roles and Policy

2FA is required for:

1. `super_admin`
2. `admin`
3. `hod`

Code:

1. `src/lib/auth/two-factor-policy.ts`

Notes:

1. `teacher`, `parent`, `student` are not in mandatory-2FA policy.
2. If a required-role account has no enrolled secret, login enters enrollment-required mode.

## 2) Data Model (Postgres/Prisma)

2FA fields on `User`:

1. `twoFactorEnabled` (boolean)
2. `twoFactorSecretEncrypted` (string, nullable)
3. `twoFactorVerifiedAt` (datetime, nullable)
4. `twoFactorBackupCodesHashed` (string array)

Migration:

1. `prisma/migrations/20260220114000_add_two_factor_encryption_and_backup_codes/migration.sql`

Schema:

1. `prisma/schema.prisma`

## 3) Secret Encryption at Rest

Implementation:

1. AES-256-GCM encrypt/decrypt utility.
2. Key source: `TWOFA_ENCRYPTION_KEY` (fallback to `AUTH_SECRET` if needed).

Code:

1. `src/lib/auth/two-factor-crypto.ts`

## 4) TOTP (Google Authenticator Style)

This follows the same model you pasted:

1. Server generates Base32 secret.
2. Server builds `otpauth://` URI.
3. Frontend renders QR.
4. User scans QR in Google Authenticator.
5. User submits 6-digit code.
6. Server verifies and enables 2FA.
7. Backup codes are generated, hashed, and stored.

Code:

1. `src/lib/auth/totp.ts`
2. `src/app/api/2fa/setup/route.ts`
3. `src/app/api/2fa/verify-setup/route.ts`

Libraries:

1. `otplib` (TOTP generation/verification)
2. `qrcode` (QR rendering)
3. `bcryptjs` (backup code hashing)

## 5) Step-Up Login Flow (Password First, 2FA Next)

### 5.1 Credentials Check

1. User enters email/password on `/portal/login`.
2. Credentials provider validates password.
3. Auth session token carries `twoFactorPending` and `twoFactorEnrollmentRequired` flags.

Code:

1. `src/lib/auth/config.ts`
2. `src/types/next-auth.d.ts`
3. `src/app/(portal)/portal/login/page.tsx`

### 5.2 Middleware Gate

1. If user is pending/enrollment-required, middleware redirects all `/portal/*` requests to `/portal/2fa`.
2. If user already completed 2FA, `/portal/2fa` is blocked and user is sent to role home.

Code:

1. `src/proxy.ts`

### 5.3 2FA Gate Page

1. `src/app/(portal)/portal/2fa/page.tsx` renders the gate.
2. `TwoFactorGateClient` handles:
   - setup mode (QR + first code + backup codes display)
   - verify mode (TOTP code or backup code)

Code:

1. `src/app/(portal)/portal/2fa/TwoFactorGateClient.tsx`

### 5.4 Session Upgrade

1. On successful setup/verify, API calls `unstable_update`.
2. Session flags are set to `twoFactorPending=false` and `twoFactorEnrollmentRequired=false`.
3. User is redirected into role dashboard.

Code:

1. `src/app/api/2fa/verify-setup/route.ts`
2. `src/app/api/2fa/verify-login/route.ts`

## 6) Super Admin 2FA Controls (Admin Users UI)

Rules implemented:

1. Only `super_admin` can manage admin-tier users.
2. Super admin can create/reset enrollment state.
3. Super admin can invalidate existing 2FA for eligible users.

Code:

1. `src/lib/auth/two-factor-admin.ts`
2. `src/app/(portal)/portal/admin/users/page.tsx`

Behavior:

1. Create/provision action sets account to enrollment-required state (not silently auto-enabled).
2. Invalidate action clears secret/verification/backup codes and forces re-enrollment.

## 7) Lockout and Error Propagation

### 7.1 Lockout

1. Max failed password attempts: `5`.
2. After 5 failures, account is locked until admin unlock.
3. Locked users receive clear error and cannot continue sign-in.

Code:

1. `src/lib/auth/rate-limit.ts`
2. `src/app/api/auth/precheck/route.ts`

### 7.2 Unlock by Admin

1. Admin/super-admin users page includes unlock action.
2. Unlock clears rate-limit lock state for the account.

Code:

1. `src/app/(portal)/portal/admin/users/page.tsx`

### 7.3 Sign-in Error UX

1. Login flow now shows inline actionable errors (not toast-only dependency).
2. Covers invalid credentials, locked account, missing setup, and invalid 2FA code.

Code:

1. `src/app/(portal)/portal/login/page.tsx`
2. `src/app/(portal)/portal/2fa/TwoFactorGateClient.tsx`

## 8) Seed Behavior (As Requested)

Seeded `super_admin`, `admin`, and `hod` are created without active 2FA enrollment.

Expected operational flow:

1. Seed super admin signs in.
2. Super admin activates/enrolls 2FA in-system.
3. Super admin can then manage enrollment/invalidation for admin-tier users.

Code:

1. `src/lib/db/seed.ts`
2. `.env.example`

## 9) API Contract Summary

1. `POST /api/2fa/setup`
   - auth required
   - returns `otpauthUrl`, QR data URL, manual key
2. `POST /api/2fa/verify-setup`
   - verifies first code
   - enables 2FA
   - returns one-time backup codes
3. `POST /api/2fa/verify-login`
   - accepts TOTP or backup code
   - consumes backup code if used
   - upgrades session

## 10) Verification Commands

1. `bun run build`
2. `bunx tsc --noEmit`
3. `docker compose -f docker-compose.dev.yml exec -T web bun run verify:2fa-flow`
4. `docker compose -f docker-compose.dev.yml exec -T web bun run verify:auth-lockout`

## 11) Mapping to Your Pasted Model

Your pasted model requested:

1. TOTP shared-secret architecture.
2. QR-based setup via `otpauth://` URI.
3. Step-up session (`pending_2fa`) after password.
4. Middleware gate for `/portal/2fa`.
5. Backup codes.
6. Encrypted secret at rest.

All six are now implemented in the code paths listed above.
