# Phase 0 Route Inventory

Status: Approved and Executed  
Date: 2026-02-20

## Canonical Surface Decision

1. `/portal/*` is the canonical authenticated surface.
2. Required legacy `/admin/*` capabilities were migrated to `/portal/*`.
3. Legacy `/admin/*` code was deleted.
4. No backward compatibility routes for deleted legacy pages.

## Active Authenticated Route Groups

1. `/portal/superadmin/*`
2. `/portal/admin/*`
3. `/portal/hod/*`
4. `/portal/teacher/*`
5. `/portal/parent/*`
6. `/portal/student/*`
7. `/portal/login`
8. `/portal/2fa`

## Route Governance Rules

1. New authenticated features must land under `/portal/*` only.
2. RBAC and scope checks are mandatory on all protected handlers/actions.
3. Mandatory-role users (`super_admin`, `admin`, `hod`) complete 2FA step-up before portal access.

## Implementation Outcome

1. Route consolidation completed.
2. Authenticated route model aligned with the role-segmented product structure.
3. Login + 2FA flow now uses password-first then `/portal/2fa` gate.
