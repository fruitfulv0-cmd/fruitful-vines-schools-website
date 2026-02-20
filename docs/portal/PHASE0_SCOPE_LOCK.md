# Phase 0 Scope Lock

Status: Draft for execution  
Date: 2026-02-19  
Project: Fruitful Vines School Portal

## 1. Goal

Lock requirements and architecture before multi-role feature expansion.  
Phase 0 is complete only when product, engineering, and operations agree on:

1. Role boundaries and permissions.
2. Domain model and workflow states.
3. Runtime constraints for a 2 GB VPS deployment.
4. Explicit in-scope vs out-of-scope features for the first delivery wave.

## 2. Current-State Baseline

### Implemented now

1. Auth with role-based access for `admin`, `teacher`, `student`, `parent`.
2. Teacher result entry (manual + CSV), result template API, result PDF download.
3. Teacher attendance (manual + CSV) and student attendance view.
4. Session/term, class, subject, teacher-class assignment management.
5. Student timetable view and admin timetable management.
6. Grade scale configuration.
7. Parent-child linking and parent result access.
8. Announcement creation in portal admin area.
9. Notion blog index/detail with cache and sync endpoint.
10. Object upload signing API and file metadata persistence.
11. Audit logging for critical actions.

### Partially implemented / placeholder

1. Standalone `/admin` pages: users, results, fees, announcements, attendance show "coming soon" placeholders.
2. Fees workflow in data model is not aligned to evidence-driven approval flow yet.
3. Notification delivery pipeline (email/SMS) is not implemented for domain events.
4. Result lifecycle lacks full Draft -> Approved -> Published orchestration.

### Not implemented

1. Roles: `super_admin`, `hod`.
2. Fee evidence review dashboard and subject-registration blocking workflow.
3. Document module (non-fee uploads with RBAC).
4. Term promotions/rollovers and archive workflows.
5. Unified activity timeline per student.

## 3. Scope To Lock In Phase 0

## 3.1 Roles and permission boundaries

Target roles:

1. `super_admin`: full authority including admin management and overrides.
2. `admin`: operational management (users, academics, fee evidence approvals, publish permissions).
3. `hod`: department-level assignment approval and academic oversight.
4. `teacher`: class/subject-limited instructional operations.
5. `parent`: linked-child visibility and fee evidence uploads.
6. `student`: self-service registration, results, and fee evidence uploads.

Rules:

1. Every protected route/API must declare allowed roles.
2. No implicit privilege inheritance except explicit super admin override.
3. Assignment-scoped checks remain mandatory for teacher actions.

## 3.2 Domain model contracts

Core entities to standardize:

1. Academic: `AcademicSession`, `Term`, `Classroom`, `Subject`, `TeacherAssignment`.
2. Fees: `FeeCategory`, `FeeTermConfig`, `FeeEvidence`, `FeeReviewDecision`.
3. Results: `ResultBatch`, `Result`, `ResultApproval`, `ResultPublication`.
4. Users: `User`, role-specific profiles, parent-child links.
5. Storage metadata: key, mime, size, uploader, owner entity, status.
6. Auditing: actor, action, entity, metadata, timestamp.

Workflow states to lock:

1. Fee evidence: `PENDING`, `APPROVED`, `REJECTED` (optional future `FINAL_CLEAR`).
2. Results: `DRAFT`, `APPROVED`, `PUBLISHED`.
3. Registration eligibility: `BLOCKED`, `ELIGIBLE`.

## 3.3 Architecture constraints

1. Keep Next.js monolith and PostgreSQL/Prisma as the primary architecture.
2. Object storage policy:
   - Development default: `S3`
   - Production default: `R2`
   - Override: `OBJECT_STORAGE_PROVIDER=s3|r2`
3. No WebSocket dependency; use server-rendered refresh flows.
4. Background jobs must be lightweight and idempotent.
5. Keep dependencies lean for 2 GB VPS memory budget.

## 3.4 Non-functional requirements (baseline)

1. Security:
   - Server-side RBAC on every route handler/server action.
   - Input validation with Zod for all mutating endpoints.
   - Upload constraints (type, size, rate limits).
2. Reliability:
   - Transactional writes for batch result/attendance flows.
   - Audit logging on role changes, uploads, approvals, publication.
3. Performance:
   - Use pagination on large admin datasets.
   - Prefer indexed filter paths on students, terms, and fee evidence.
4. Operability:
   - Keep backup + restore workflow valid with object storage.
   - Keep health endpoint and migration path deterministic.

## 4. Out of Scope For Phase 0

1. Building complete fee evidence UI/flows.
2. Implementing new roles in runtime guards and UI.
3. End-user feature development for notifications, promotions, or docs.
4. Visual redesign work.

Phase 0 is planning, contracts, and acceptance criteria only.

## 5. Phase 0 Exit Criteria

Phase 0 is accepted when these are complete:

1. Signed role matrix and permission policy.
2. Signed entity/state model (ERD-level agreement).
3. Signed MVP scope table (implemented vs to-build vs deferred).
4. Signed technical constraints for 2 GB VPS.
5. Approved Phase 1 implementation backlog with dependencies.

## 6. Initial Risk Register

1. Risk: role explosion causes inconsistent route guards.
   - Mitigation: centralized permission map + guard tests.
2. Risk: fee workflow introduces inconsistent statuses.
   - Mitigation: enforce enum state machine + transition service.
3. Risk: large file uploads stress app memory.
   - Mitigation: direct signed uploads only, hard size limits.
4. Risk: ambiguous ownership between `/admin` and `/portal/admin`.
   - Mitigation: settle single authority path in Phase 1 kickoff.
