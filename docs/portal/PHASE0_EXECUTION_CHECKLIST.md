# Phase 0 Execution Checklist

Status: Ready to run  
Date: 2026-02-19

Use this checklist to complete Phase 0 with auditable outputs.

## 0.1 Role Matrix Sign-off

Deliverables:

1. Table defining each role and allowed actions.
2. Explicit deny rules for sensitive operations.
3. Super admin override policy.

Acceptance:

1. Every planned route/API maps to at least one role.
2. No action has ambiguous ownership between roles.

## 0.2 Route and Surface Inventory

Deliverables:

1. Inventory of all active route groups:
   - `/portal/student/*`
   - `/portal/parent/*`
   - `/portal/teacher/*`
   - `/portal/admin/*`
   - `/admin/*` (legacy/parallel admin area)
2. Decision note: canonical admin surface for forward development.

Acceptance:

1. One canonical destination for new admin capabilities is chosen.
2. Legacy pages marked retain/migrate/deprecate.

## 0.3 Domain Model Lock

Deliverables:

1. Entity list and required fields for:
   - users/profiles/links
   - academic structure
   - fees evidence and approvals
   - results lifecycle
   - document uploads
   - audit events
2. State transitions for fee evidence and results.

Acceptance:

1. Required state transitions are deterministic and valid.
2. No duplicate source of truth for the same concept.

## 0.4 NFR and Runtime Constraints Lock

Deliverables:

1. 2 GB VPS resource budget note.
2. Performance guardrails (pagination, query/index expectations).
3. Security baseline (RBAC, validation, upload limits, audit requirements).
4. Operability baseline (backup/restore, migration order, health checks).

Acceptance:

1. All features in later phases reference these constraints.
2. No planned feature violates no-websocket/no-heavy-compute rule.

## 0.5 Storage Contract Confirmation

Deliverables:

1. Dev storage default: `S3`.
2. Prod storage default: `R2`.
3. Env override and key naming convention.

Acceptance:

1. Signed URL flows remain provider-agnostic to app logic.
2. Metadata contract is stable across providers.

## 0.6 Backlog Slicing for Phase 1

Deliverables:

1. Epics with dependencies for:
   - RBAC expansion (`super_admin`, `hod`)
   - fee evidence workflow
   - result approval/publish workflow
   - notifications
   - docs/timeline/promotions
2. Priority order with sprint estimates.

Acceptance:

1. Each epic has testable acceptance criteria.
2. Dependency chain is executable without blocking ambiguity.

## 0.7 Test Strategy Baseline

Deliverables:

1. Guard tests for RBAC.
2. Workflow tests for fee states and result states.
3. Access tests for student/parent/teacher/admin result and document visibility.

Acceptance:

1. Test plan covers critical business rules before coding starts.
2. Regression-critical paths are identified.

## 0.8 Phase 0 Sign-off Pack

Deliverables:

1. Signed Phase 0 scope lock.
2. Signed checklist completion.
3. Approved Phase 1 implementation sequence.

Acceptance:

1. Product + engineering agree Phase 1 can start without unresolved blockers.

---

## Immediate Actions (Started)

Completed in this repository:

1. Phase 0 scope lock document created.
2. Phase 0 execution checklist created.
3. Phase 0 role matrix draft created.
4. Phase 0 route inventory draft created.
5. Phase 0 sign-off record added with approved decisions.
6. Storage policy aligned to `S3` in dev and `R2` in prod.

Next action:

1. Start Phase 1 migration backlog from `/admin/*` to `/portal/*`, then delete legacy `/admin/*` code.
