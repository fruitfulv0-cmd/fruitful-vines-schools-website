# Phase 0 Route Inventory

Status: Draft for sign-off  
Date: 2026-02-19

## Canonical Surface Recommendation

Final decision:

1. Use `/portal/*` as the canonical authenticated surface.
2. Migrate required `/admin/*` functionality into `/portal/*`.
3. Delete `/admin/*` legacy code after migration.
4. No backward compatibility redirects for deleted legacy routes.

Reason:

1. Target product spec already defines role segmented `/portal/*` structure.
2. Existing code has split responsibilities between `/portal/admin/*` and `/admin/*`.
3. Consolidation lowers RBAC drift and duplicate UI/logic maintenance.

## Current Authenticated Route Groups

### A) Portal routes (active)

1. `/portal/login`
2. `/portal/student/*`
3. `/portal/parent/*`
4. `/portal/teacher/*`
5. `/portal/admin/*`

### B) Admin surface (parallel/legacy + active modules)

1. `/admin/*` includes dashboards and management pages.
2. Several `/admin/*` pages are placeholders:
   - `/admin/users`
   - `/admin/results`
   - `/admin/fees`
   - `/admin/announcements`
   - `/admin/attendance`

## Proposed Target Route Structure

1. `/portal/superadmin/*` for system-level controls.
2. `/portal/admin/*` for operations and approvals.
3. `/portal/hod/*` for department approval and analytics.
4. `/portal/teacher/*` for teaching operations.
5. `/portal/parent/*` for linked-child workflows.
6. `/portal/student/*` for self-service workflows.

## Migration Flags (Phase 1+)

1. `retain`: keep route unchanged for now.
2. `migrate`: move functionality into canonical `/portal/*`.
3. `deprecate`: keep temporary redirect and remove after parity.

## Initial Classification

1. `retain`:
   - `/portal/student/*`
   - `/portal/parent/*`
   - `/portal/teacher/*`
2. `retain + expand`:
   - `/portal/admin/*`
3. `new`:
   - `/portal/superadmin/*`
   - `/portal/hod/*`
4. `migrate/delete`:
   - `/admin/*` after parity is achieved in `/portal/*`

## Exit Criterion For This Deliverable

1. Product + engineering accept canonical `/portal/*` policy.
2. Each current `/admin/*` page is tagged `retain/migrate/delete`.
3. No new feature development starts without target route assignment.
