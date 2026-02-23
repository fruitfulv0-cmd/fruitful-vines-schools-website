# Fruitful Vines Portal Feature Specification

Status: Draft (code-aligned)  
Last updated: 2026-02-20  
Scope source: current implementation under `/src/app/(portal)/portal`, `/src/app/api/*`, `/src/lib/*`, `/prisma/schema.prisma`

## 1) Purpose

This document is the implementation-grounded feature specification for the school portal.

It covers:

1. What the portal currently does (by feature and by role)
2. The exact workflow behavior implied by code
3. API/DB contracts that shape those workflows
4. MVP release hardening requirements
5. Full testing and user testing plan for production readiness

## 2) Product Scope

The portal is a role-based school operations platform for:

1. Identity and secure access (login, 2FA, forced password change, reset)
2. Academic operations (sessions, terms, classes, subjects, timetable, schedule)
3. Assessment lifecycle (teacher upload -> review -> publish -> result access/PDF)
4. Attendance (teacher marking/upload, student/parent visibility, admin oversight)
5. Finance evidence workflow (student/parent upload -> admin review -> gating)
6. Document repository (student and teacher uploads, role-scoped access)
7. Communication (announcements + in-app notifications + email/SMS hooks)
8. Registration intake and admin approval onboarding

Canonical authenticated surface is `/portal/*`.

## 3) Personas and Roles

Implemented roles (`prisma/schema.prisma`):

1. `super_admin`
2. `admin`
3. `hod`
4. `teacher`
5. `student`
6. `parent`

Role navigation is defined in `/src/components/portal/RoleShell.tsx`.  
Route protection is enforced by `/src/proxy.ts` and server-side guards in `/src/lib/auth/rbac.ts`.

## 4) Core Architecture

### 4.1 Runtime and stack

1. Next.js App Router (`/src/app`)
2. NextAuth credentials auth (`/src/lib/auth/config.ts`)
3. Prisma/PostgreSQL domain model (`/prisma/schema.prisma`)
4. Object storage via S3/R2 signed URLs (`/src/lib/storage/r2.ts`)
5. PDF generation (`/src/lib/pdf/results-pdf.ts`)
6. Validation via Zod (`/src/lib/validation/schemas.ts`)

### 4.2 Security model

1. Route middleware enforces auth, role route segmentation, 2FA step, and forced password change.
2. High-privilege roles (`super_admin`, `admin`, `hod`) are 2FA-required (`/src/lib/auth/two-factor-policy.ts`).
3. Login lockout after 5 failed attempts (`/src/lib/auth/rate-limit.ts`), with admin unlock action.
4. File/evidence view endpoints verify ownership/scope before redirecting to signed download URL.
5. Privileged mutating operations emit audit events (`/src/lib/portal/audit.ts`).

## 5) Domain Data Model (Feature-Relevant)

Primary models and business meaning:

1. `User`: identity, role, active flag, 2FA state, forced password-change flag
2. `StudentProfile` / `TeacherProfile` / `ParentProfile`: role-specific identity projections
3. `ParentStudentLink`: parent-to-child relationship
4. `AcademicSession`, `Term`: calendar frames with active/archive markers and registration windows
5. `Classroom`, `Subject`, `TeacherClassAssignment`: teaching structure and assignment scope
6. `Result`, `ResultBatchUpload`, `GradeScale`: assessments, workflow state, grading policy
7. `AttendanceRecord`: per date/class/student (+ optional subject) attendance
8. `FeeEvidence`, `SubjectRegistration`: fee proof lifecycle and registration gating
9. `ScheduleEvent`, `Timetable`: institutional events and class timetable
10. `Notification`, `Announcement`, `AuditLog`: communication + traceability
11. `RegistrationRequest`: signup request intake/approval flow
12. `FileRecord`: uploaded file metadata for controlled retrieval
13. `VerificationToken`: password-reset tokens

## 6) Feature Specification by Domain

### 6.1 Authentication and Account Security

Implemented capabilities:

1. Credential login (`/portal/login`) with precheck endpoint (`/api/auth/precheck`)
2. Dynamic post-login routing by role
3. 2FA gate (`/portal/2fa`) for pending setup or verification
4. Self-service 2FA settings for `super_admin/admin/hod/teacher` (`/portal/security/2fa`)
5. Forced initial password change (`mustChangePassword` -> `/portal/change-password`)
6. Forgot password (`/portal/forgot-password`) and reset (`/portal/reset-password`)
7. Profile update page (`/portal/profile`) for names/phone/password
8. Sign-in lockout after 5 failed attempts + admin unlock from users page

Behavior notes:

1. 2FA enforcement is role-based and middleware-backed.
2. 2FA secrets are encrypted at rest.
3. Backup codes are generated on 2FA setup and one-time consumable.
4. `admin` cannot manage `admin/super_admin` role assignments; only `super_admin` can.

### 6.2 Public Signup Intake and Admin Approval

Implemented capabilities:

1. Public signup request form at `/portal/signup` with no role selection by applicant
2. Captured fields: name, email, phone, optional parent ward details, notes
3. Applicant acknowledgment email after request submit
4. Admin notifications for new requests
5. Admin review page `/portal/admin/registrations` with approve/reject actions
6. On approve:
   - admin assigns final role (`student|teacher|parent`)
   - user + role profile is created
   - temp credential is generated and emailed
   - `mustChangePassword=true` enforced on first login
   - parent can auto-link to ward by admission number if match exists
7. On reject: request status updated and notification email sent

Constraint:

1. Parent ward details are strongly encouraged in UI; hard-required only when approving as parent.

### 6.3 User and Profile Administration

Implemented capabilities:

1. `/portal/admin/users`: create users, update role, activate/deactivate, unlock sign-in
2. Super admin only:
   - privileged role control (`admin/super_admin`)
   - create/invalidate mandatory-role user 2FA enrollment
3. `/portal/admin/profiles`: create missing student/teacher/parent profiles and parent-student links
4. `/portal/admin/students`: CRUD student users/profiles
5. `/portal/admin/teachers`: CRUD teacher users/profiles

### 6.4 Academic Structure Management

Implemented capabilities:

1. `/portal/admin/sessions`: create/delete sessions and terms, set active session/term
2. `/portal/admin/classes`: CRUD classes
3. `/portal/admin/subjects`: CRUD subjects per class
4. `/portal/admin/departments`: create department, assign HoD, map classes to department
5. `/portal/admin/academics`: combined structure creation flows and teacher-class assignment
6. `/portal/admin/archive`: archive past sessions/terms by end-date

HoD capabilities:

1. `/portal/hod/academics`: department-scoped visibility and teacher-class-subject assignment

### 6.5 Timetable and School Schedule

Implemented capabilities:

1. `/portal/admin/timetable`: class timetable CRUD with overlap checks by class/day/time
2. `/portal/student/timetable`: read-only timetable view for student’s class
3. `/portal/admin/schedule`: create/delete school events (exam/activity) with optional term/class scope
4. `/portal/schedule`: role-scoped event visibility (admin all, others filtered by class access)

### 6.6 Assessment and Grading

Teacher entry:

1. `/portal/teacher/results`
2. Manual and CSV uploads with score components:
   - `firstTest` (0-10)
   - `midTermTest` (0-10)
   - `project` (0-10)
   - `examScore` (0-70)
3. Supports incremental upserts and optional mock flag
4. Upload authorization checks teacher assignment by class+subject
5. Enforces subject registration eligibility per student before upsert

Workflow states:

1. `ResultBatchUpload.status`: `DRAFT -> APPROVED -> PUBLISHED`
2. HoD can approve in department scope (`/portal/hod/results`)
3. Admin/super admin can approve/publish single or bulk (`/portal/admin/results`)
4. Super admin can override status transitions

Consumption:

1. Student results (`/portal/student/results`) by term/session with CA breakdown
2. Parent child results (`/portal/parent/results`) by linked child and term/session
3. Student dashboard “recent results” and class-position metric in active term/session context
4. PDF export endpoint: `/api/results/pdf`
5. Batch CSV export endpoint: `/api/results/batches/export`

Grading:

1. Grade policy managed at `/portal/admin/grading`
2. Grade resolution uses dynamic DB scale with fallback defaults (`/src/lib/portal/results.ts`)

### 6.7 Attendance

Teacher operations:

1. `/portal/teacher/attendance`
2. Manual status marking per student/date/class/subject
3. CSV attendance upload with class template download
4. Server action upserts existing day/subject records

Oversight and visibility:

1. Student attendance page (`/portal/student/attendance`) with stats and history
2. Parent child attendance page (`/portal/parent/attendance`)
3. Admin attendance oversight page (`/portal/admin/attendance`) with filters
4. HoD academics page includes recent department attendance

### 6.8 Fee Evidence and Registration Gate

Student/parent operations:

1. `/portal/student/fees` and `/portal/parent/fees`
2. Upload evidence via `FeeEvidenceUploader`:
   - sign upload URL (`/api/uploads/r2`)
   - direct object upload
   - evidence metadata submission (`/api/fees/evidence`)
3. View historical evidence and current gate status

Admin operations:

1. `/portal/admin/fees`
2. Filters by status/class/student/session/term/category
3. Approve/reject single and bulk with comments
4. CSV export endpoint: `/api/fees/evidence/export`
5. Secure evidence view endpoint: `/api/fees/evidence/[evidenceId]/view`

Gate logic:

1. Required categories are `TUITION`, `PTA`, `EXAM`
2. Registration is open only when:
   - term registration window is open
   - all required categories are effectively approved/final-clear
3. Gate checked in subject registration flow (`/portal/student/subjects`)

### 6.9 Subject Registration

Implemented capabilities:

1. Student self-service at `/portal/student/subjects`
2. Session/term selection with active-context defaults
3. Register/drop subject actions per term/session
4. Hard checks:
   - subject belongs to student class
   - term belongs to selected session
   - registration window open
   - fee gate approved

### 6.10 Documents and File Access

Implemented capabilities:

1. Student documents page (`/portal/student/documents`)
2. Teacher lesson-plan documents (`/portal/teacher/documents`)
3. Admin document repository (`/portal/admin/documents`)
4. Role-scoped secure file viewer endpoint (`/api/uploads/files/[fileId]/view`)

### 6.11 Announcements and Notifications

Announcements:

1. Read feed page for all roles: `/portal/announcements`
2. Audience filtering by role scope
3. Admin management page (`/portal/admin/announcements`) with create/update/delete
4. Announcement publication triggers in-app notifications

Notifications:

1. Notification center page `/portal/notifications`
2. Mark-all-read action
3. Notifications generated from major workflows (fees, signup, announcements)
4. Delivery hooks include:
   - in-app persistence
   - optional email and SMS fan-out (`/src/lib/portal/messaging.ts`)

### 6.12 Parent Experience

Implemented capabilities:

1. Parent dashboard `/portal/parent`
2. Linked wards list
3. Child results, fees, and attendance pages
4. Payment instructions and shared announcements/schedule/notifications/profile

### 6.13 HoD Experience

Implemented capabilities:

1. HoD dashboard `/portal/hod`
2. Department-scoped result approval (`/portal/hod/results`)
3. Department academics oversight and assignment (`/portal/hod/academics`)

### 6.14 Notion CMS Integration (Admin Operational Feature)

Implemented capabilities:

1. Admin Notion health page (`/portal/admin/notion`)
2. Schema contract validation against required Notion properties
3. Manual and cron-sync flows into local `BlogPostCache`
4. Blog post public API read endpoint (`/api/notion/posts`)

## 7) Route Inventory (Current)

Major route groups:

1. `/portal/login`, `/portal/signup`, `/portal/forgot-password`, `/portal/reset-password`
2. `/portal/2fa`, `/portal/security/2fa`, `/portal/change-password`, `/portal/profile`
3. `/portal/superadmin`
4. `/portal/admin/*` (users, profiles, students, teachers, classes, subjects, sessions, schedule, timetable, grading, results, fees, attendance, announcements, promotions, activity, archive, documents, registrations, notion, explorer, academics)
5. `/portal/hod/*`
6. `/portal/teacher/*`
7. `/portal/student/*`
8. `/portal/parent/*`
9. Shared: `/portal/announcements`, `/portal/notifications`, `/portal/schedule`, `/portal/payment-instructions`

## 8) API Inventory (Portal-Relevant)

Auth/security:

1. `/api/auth/[...nextauth]`
2. `/api/auth/precheck`
3. `/api/2fa/setup`
4. `/api/2fa/verify-setup`
5. `/api/2fa/verify-login`

Results:

1. `/api/results/template`
2. `/api/results/pdf`
3. `/api/results/batches/export`

Attendance:

1. `/api/attendance/template`

Fees:

1. `/api/fees/evidence` (metadata create)
2. `/api/fees/evidence/export`
3. `/api/fees/evidence/[evidenceId]/view`

Uploads:

1. `/api/uploads/r2` (signed PUT URL + metadata row)
2. `/api/uploads/files/[fileId]/view`

Ops/integration:

1. `/api/health`
2. `/api/notion/validate`
3. `/api/notion/sync`
4. `/api/notion/posts`

## 9) Auditing and Traceability

Audit writes are present for privileged actions such as:

1. User and role management
2. 2FA lifecycle operations
3. Signup request approval/rejection
4. Session/term and structure changes
5. Fee and result workflow actions
6. Schedule and announcement management
7. Export and PDF generation events

## 10) Operational Dependencies and Configuration

Critical environment dependencies:

1. `DATABASE_URL` (Prisma + PG pool)
2. `NEXTAUTH_URL`, `AUTH_SECRET`
3. `TWOFA_ENCRYPTION_KEY` (or `AUTH_SECRET` fallback)
4. Storage:
   - R2: `R2_*` vars
   - S3: `S3_*` vars
5. Messaging providers:
   - Email: `EMAIL_PROVIDER`, provider keys
   - SMS: `SMS_PROVIDER`, provider keys
6. Notion: `NOTION_API_KEY`, `NOTION_BLOG_DATABASE_ID`
7. School metadata: bank details, `SCHOOL_NAME`, etc.

## 11) MVP Release Tightening Plan (Step-by-Step)

### Step 1: Eliminate conflicting/legacy code paths (P0)

1. Remove or deprecate legacy teacher subject actions (`/teacher/classes/[classId]/subjects/[subjectId]/actions.ts`) that still use single score-only flow.
2. Replace remaining `(prisma as any)` calls with typed Prisma usage.
3. Align all docs/role-matrix claims with actual behavior (example: HoD publish permission statement vs implementation).
4. Enforce parent ward detail requirements if business policy demands it at request time, not only at approval.

### Step 2: Harden data integrity and workflow invariants (P0)

1. Add explicit DB-level or transactional guarantees for:
   - single active session
   - single active term per session
2. Validate timetable term/class scope relationships where optional joins are supplied.
3. Ensure result/attendance date handling is timezone-safe and deterministic.
4. Add duplicate protection and idempotency strategy for external-triggerable endpoints.

### Step 3: Security and compliance hardening (P0)

1. Add CSRF and abuse tests for all mutating form actions and APIs.
2. Add consistent rate limits for expensive endpoints (upload/signing/export).
3. Add explicit secrets/keys startup checks with fail-fast diagnostics.
4. Add file scanning and MIME/content verification before accepting evidence/doc uploads.

### Step 4: UX and workflow completion (P1)

1. Standardize pagination across all list-heavy pages (`users`, `results`, `fees`, `documents`, notifications, etc.).
2. Add richer statuses and helper UI for pending onboarding requests and parent-ward linkage issues.
3. Add term/session context banners where actions are scope-sensitive.
4. Improve mobile table ergonomics for all portal tables.

### Step 5: Observability and supportability (P1)

1. Add structured logs (request IDs, actor IDs, action IDs).
2. Add error tracking integration and alert policies.
3. Add admin diagnostics page for provider health (DB, storage, email, SMS, Notion).

### Step 6: Post-MVP enhancements (P2)

1. Cumulative annual report-card engine
2. Advanced analytics dashboards
3. Parent-initiated ward-link request workflow
4. Event recurrence for schedule

## 12) Test Strategy Required for MVP

### 12.1 Current automated coverage snapshot

Existing tests are limited and mostly helper-level:

1. `src/lib/auth/rbac.test.ts`
2. `src/lib/auth/rate-limit.test.ts`
3. `src/lib/validation/schemas.test.ts`
4. `src/lib/portal/results.test.ts`
5. `src/lib/portal/portal-risk.todo.test.ts` (placeholder TODO tests)

### 12.2 Required automated tests to add before release

Unit tests:

1. grade resolution (DB scale + fallback)
2. fee gate category matrix logic
3. registration window edge cases
4. attendance status/date validation
5. 2FA backup code consume behavior

Integration tests:

1. teacher result upload transactionality and subject-registration enforcement
2. result batch state transitions (single + bulk + override)
3. fee evidence lifecycle (upload -> approve/reject -> gate impact)
4. signup request approval creates correct user/profile/link entities
5. forced initial password-change middleware behavior

RBAC/scope tests:

1. file/evidence view authorization matrix
2. parent-child access isolation
3. HoD department scoping across results and academics
4. non-admin denial on admin endpoints

E2E tests:

1. Full student journey:
   - login -> fees upload -> approval -> subject registration -> results view/pdf
2. Full teacher journey:
   - login -> attendance -> result upload -> batch visible for approval
3. Full admin journey:
   - approve fees/results, manage users, publish announcements
4. Full signup journey:
   - request submit -> admin approve -> first login forced password change
5. 2FA required-role journey:
   - password -> enrollment/verify -> portal entry

Regression scripts:

1. keep and gate `verify:2fa-flow`
2. keep and gate `verify:auth-lockout`
3. add script for fee-gate integrity checks
4. add script for active-session/term invariant checks

## 13) User Testing Plan (UAT)

### 13.1 Participant groups

1. 2 administrators
2. 1 HoD
3. 2 teachers
4. 3 students
5. 2 parents

### 13.2 Critical UAT scenarios

1. Signup request and approval communication
2. First-time login with forced password change
3. 2FA enrollment and verification for required roles
4. Teacher attendance mark and CSV upload
5. Teacher result upload (manual and CSV) with incremental update
6. Admin fee evidence review (single and bulk)
7. Student subject registration gate behavior based on fee approval + window
8. Parent visibility of only linked wards
9. Result publication visibility timing
10. Document upload and role-scoped retrieval

### 13.3 UAT acceptance criteria

1. 0 critical access-control failures
2. 0 data-loss/corruption events in workflows above
3. >=95% successful completion rate for critical flows
4. No blocker severity usability findings
5. All mandatory email notifications sent successfully in staging

## 14) MVP Go/No-Go Checklist

Go only when all are true:

1. Build/typecheck pass
2. Database migrations applied cleanly in staging
3. All P0 hardening items complete
4. New automated tests for critical flows are green
5. UAT acceptance criteria met
6. Rollback plan documented and tested
7. Monitoring + on-call runbook prepared

## 15) Future Recommendations (After MVP)

1. Convert major table screens to server-driven pagination and search APIs.
2. Add immutable workflow timeline per student (fees + results + attendance + notices).
3. Add SLA metrics for review queues (fee evidence, registration approvals).
4. Add configurable communication templates per notification type.
5. Add annual report-card and transcript generation with signatures/remarks pipeline.
6. Introduce dedicated QA environment with seeded personas and scripted scenario fixtures.
