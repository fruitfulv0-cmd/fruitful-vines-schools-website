# 2FA + Sign-in Hardening Tasks

Status: Completed  
Last updated: 2026-02-20

## Scope

1. Enforce role-based 2FA requirement for `super_admin`, `admin`, `hod`.
2. Provide Super Admin controls to create/invalidate admin-tier 2FA enrollment.
3. Move to password-first sign-in with post-password 2FA step-up.
4. Ensure sign-in errors are clearly shown in UI (not toast-only dependence).
5. Enforce lockout after 5 failed attempts with admin unlock path.

## Completed Tasks

- [x] Created centralized 2FA role policy helper.
- [x] Added encrypted-at-rest 2FA secret handling.
- [x] Added backup code generation/hash/consume support.
- [x] Implemented setup API: `POST /api/2fa/setup`.
- [x] Implemented setup verification API: `POST /api/2fa/verify-setup`.
- [x] Implemented login verification API: `POST /api/2fa/verify-login`.
- [x] Added step-up session flags in auth token/session.
- [x] Added middleware gating to enforce `/portal/2fa` completion.
- [x] Added dedicated 2FA gate page and setup/verify client flow.
- [x] Updated login UI to email/password first, then conditional 2FA.
- [x] Added Super Admin controls in users UI for create/invalidate actions.
- [x] Locked self-disable for mandatory-role 2FA in security page.
- [x] Implemented 5-attempt lockout and admin unlock.
- [x] Updated seed behavior so super admin/admin/hod enroll 2FA in-app.
- [x] Added verification scripts and validated behavior.

## Verification Checklist

- [x] `super_admin/admin/hod` require 2FA by policy.
- [x] Required-role users without enrolled secret are forced into enrollment flow.
- [x] Invalidate clears secret, backup codes, and verified timestamp.
- [x] Setup verify enables 2FA and returns one-time backup codes.
- [x] Login verify accepts TOTP or backup code and upgrades session.
- [x] 5 failures lock account and unlock path restores sign-in.
- [x] `bun run build` passes.
- [x] `bunx tsc --noEmit` passes.
