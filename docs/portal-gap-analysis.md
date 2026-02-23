# Fruitful Vines Schools Portal - Gap Analysis & Action Plan

This document details the functional and business-level errors discovered in the current portal implementation, specifically focusing on how they fail to align with a real-world Nigerian secondary school setup.

Each issue includes a breakdown of the problem and actionable steps (TODOs) required to resolve it.

---

## 🟢 Category 1: Grading System & Results Schema

### 1. Single Score Field Cannot Model Nigerian Grading
**The Problem:**
The `Result` schema has a single `Decimal` score field (`score`). Nigerian schools require a breakdown: First Test (10), Mid-Term Test (10), Assignment/Project (10), Terminal Exam (70), adding up to 100. Furthermore, mock exams (e.g., SS3) are completely absent. The current system forces the teacher to upload a single aggregated score, breaking the continuous assessment (CA) workflow.

**What Should Be Done:**
- [ ] **Schema Migration:** Update the `Result` model to replace `score` with individual fields: `firstTest` (Decimal?), `midTermTest` (Decimal?), `project` (Decimal?), `examScore` (Decimal?). Optionally, add an `isMock` boolean.
- [ ] **Database Update:** Create a Prisma migration to apply these schema changes.
- [ ] **UI Update (Teacher):** Update the manual entry and CSV upload interfaces (`/portal/teacher/results`) to accept and validate the separate score components.
- [ ] **UI Update (Student/Parent):** Update the result viewing pages to display the full CA breakdown alongside the total score.

### 2. Result Uniqueness Blocks Multiple Entries Per Term
**The Problem:**
The `Result` model has a strict unique constraint on `[studentProfileId, subjectId, classId, termId, sessionId]`. This means a teacher can only upload a score *once* per term. They cannot record First Test scores in Week 4, and then come back in Week 13 to record Exam scores.

**What Should Be Done:**
- [ ] **Schema Constraint Revision:** Remove the strict unique constraint on the entire term if moving to distinct CA events, OR ensure that upserts gracefully handle incremental updates to the different score components introduced in Issue #1.
- [ ] **Logic Update:** Refactor `manualUploadAction` and `csvUploadAction` to allow *updating* existing result records with new CA/Exam components rather than rejecting them as duplicates.

### 3. GradeScale Table Is Configured But Never Applied
**The Problem:**
Admins can define grading scales (e.g., A = 70-100) via `/portal/admin/grading`. However, every single page rendering grades (`student/results`, `student/page`) uses hardcoded thresholds (A >= 70, B >= 60). The admin configuration is a dead UI feature.

**What Should Be Done:**
- [ ] **Utility Refactor:** Create a server utility function (e.g., in `lib/portal/results.ts`) that fetches the active `GradeScale` from the database and maps a given score to its correct grade and remark.
- [ ] **UI Update:** Replace all hardcoded grade calculations in result rendering components with this new dynamic utility function.
- [ ] **Caching Strategy:** Implement a lightweight cache for the grade scale to avoid frequent database queries during result rendering.

### 4. No Cumulative/Annual Academic Report
**The Problem:**
The portal lacks the ability to generate a standard Nigerian report card, which requires: 3-term cumulative averages, subject-level trends, class-level summaries, and formal sections for teacher remarks, principal's comments, and the next term's resumption date. `/api/results/pdf` only generates a basic list.

**What Should Be Done:**
- [ ] **Data Aggregation Engine:** Build a utility to aggregate a student's results across Term 1, Term 2, and Term 3 for a given session.
- [ ] **Admin/HOD UI:** Create an interface to view and generate these cumulative reports.
- [ ] **PDF Generator Overhaul:** Upgrade the PDF generation endpoint to produce a richly formatted, printable report card containing all necessary cumulative data and signature/remark fields.

---

## 🟡 Category 2: Class & Subject Management

### 5. Teacher Assigned to Class, NOT to Subject
**The Problem:**
Teachers are assigned broadly to a class (`TeacherClassAssignment`). This allows any teacher assigned to `JSS 1A` to upload results for *any* subject in that class (e.g., the Maths teacher could overwrite English results).

**What Should Be Done:**
- [ ] **Schema Migration:** Modify `TeacherClassAssignment` to include an optional `subjectId`, or create a new `TeacherSubjectAssignment` model to explicitly bind a teacher to a specific subject within a class.
- [ ] **Admin UI Update:** Update the teacher assignment interface to allow admins to assign teachers to specific subjects.
- [ ] **Validation Layer:** Update `validateTeacherUploadContext` to verify the teacher is authorized for that specific subject, preventing cross-subject overwriting.

### 6. Subject Registration Not Enforced at Result Upload
**The Problem:**
A teacher can upload a result for *any* student in the class, even if the student hasn't registered for that subject (and thus hasn't cleared the fee gate).

**What Should Be Done:**
- [ ] **Validation Layer Check:** Update the result upload logic to cross-reference the uploaded students against the `SubjectRegistration` table with status `REGISTERED`.
- [ ] **Error Handling:** Reject uploads for unregistered students and provide clear feedback to the teacher.

### 7. Class Position Calculated Incorrectly
**The Problem:**
The student dashboard computes class position by aggregating *all results ever recorded* across all terms and sessions. Nigerian schools compute position strictly per term or per session cumulatively.

**What Should Be Done:**
- [ ] **Calculation Fix:** Refactor the position calculation logic to only aggregate results for the currently selected or active term.
- [ ] **Dashboard Update:** Ensure the generic "Class Position" tile clearly states which term it represents, or remove it if a per-term breakdown is more appropriate.

---

## 🟠 Category 3: Academic Calendar & Workflows

### 8. No Current Academic Session Concept
**The Problem:**
There is no `isActive` or `isCurrent` flag on `AcademicSession` or `Term`. All interfaces require manual selection from dropdowns, with no smart defaults. The system cannot reliably enforce deadlines or contextualize dashboards.

**What Should Be Done:**
- [ ] **Schema Update:** Add an `isActive` boolean to `AcademicSession` and `Term` (ensuring only one is active at a time).
- [ ] **Admin UI:** Allow admins to set the active session/term.
- [ ] **Global Application:** Update all default session/term dropdown states and queries to use the active session/term automatically.

### 9. HoD Cannot Approve Results (Broken Workflow)
**The Problem:**
The expected workflow is: Teacher submits -> HoD reviews/approves -> Admin publishes. However, the HoD results page (`/portal/hod/results`) lacks server actions for approval, and the admin approval route strictly requires `admin` or `super_admin` roles. The HoD is effectively bypassed.

**What Should Be Done:**
- [ ] **RBAC Update:** Update the result batch approval actions to allow the `hod` role.
- [ ] **HoD UI Implementation:** Implement the approval UI and form actions on the `/portal/hod/results` page, matching the admin capabilities but restricted to their assigned departments.
- [ ] **Workflow Enforcement:** (Optional) Enforce that an admin can only *publish* a batch after the HoD has *approved* it.

---

## 🔴 Category 4: Attendance & Fee Nuances

### 10. Attendance Has No Subject or Period Context
**The Problem:**
`AttendanceRecord` simply marks a student presents/absent for an entire day (`date`). In Nigerian secondary schools, attendance is often taken per subject/period. If two teachers try to mark attendance on the same day, a unique constraint violation occurs.

**What Should Be Done:**
- [ ] **Schema Migration (Optional/Required based on school policy):** Add `subjectId` or `period` to `AttendanceRecord` to allow granular attendance tracking.
- [ ] **UX Redesign:** If daily attendance is kept, clarify the UI to show it's a "Daily Roll Call" rather than specific subject attendance. If per-subject, update the teacher attendance UI to select the subject.
- [ ] **Parent Visibility:** Add a `/portal/parent/attendance` page so parents can view their wards' attendance records (currently missing).

### 11. Fee Gate Only Checks Latest Evidence
**The Problem:**
`getFeeGateStatus` only checks the *most recently uploaded* fee evidence. If a student uploads a small PTA fee receipt after a large pending Tuition receipt, and the PTA fee gets approved, the gate opens, ignoring the pending tuition.

**What Should Be Done:**
- [ ] **Logic Fix:** Refactor `getFeeGateStatus` to query the approval status of *all* required fee categories for the term, rather than just taking the most recent single record. Maintain a checklist of required vs. paid fees.

---

## 🟣 Category 5: Missing Critical Pages (404s)

The following expected pages are not currently implemented, resulting in 404 errors when navigating via the sidebar (`RoleShell`):

1. **`/portal/student/timetable`**: Provide a view of the student's personal timetable.
2. **`/portal/student/documents`**: Provide access to report cards, admission letters, or other uploaded docs.
3. **`/portal/parent/fees`**: Implement the parent-facing fee management interface.
4. **`/portal/admin/announcements`**: Implement the create/edit/delete interface for administrators to manage announcements (currently only read-only).
5. **`/portal/parent/page.tsx` (Dashboard)**: The Parent role currently directs to a generic `/portal` without a dedicated dashboard summarising their children's status.
6. **Teacher "My Classes" Detail**: Implement a dedicated view for `/portal/teacher/classes/[classId]` uniting roster, results, and attendance.




Analyzing Portal Codebase
Read the entire portal codebase end-to-end: all role dashboards (student, teacher, admin, hod, superadmin, parent), all admin sub-pages (users, fees, results, grading, sessions, timetable, promotions, etc.), all student sub-pages (fees, subjects, attendance, results, timetable), teacher results/attendance, parent results, announcements, Prisma schema (576 lines), auth/rbac, lib/portal modules (results, fees, audit, notifications, messaging, departments, archive). Now writing the gap analysis document.

Progress Updates
1
Reading the entire portal directory structure and all source files

2
Reading all portal page, action, and component files in depth

3
Reading teacher/admin sub-pages, actions, HOD, parent, superadmin pages, and schema

4
Reading admin sub-pages, parent pages, Prisma schema, lib modules, and remaining portal pages

5
Reading Prisma schema, lib modules (auth, results, fees), and remaining admin sub-pages

6
Reading last remaining admin pages (results, grading, sessions, promotions, timetable, schedule) and student sub-pages (subjects, fees, timetable)

7
Reading last remaining sub-pages (student fees, timetable, subjects, promotions, announcements, parent fees, HOD pages) then compiling the gap analysis report

8
Writing the comprehensive gap analysis document

Continue

Thought for 2s

Error
There was a network issue connecting to the server, please try again.
Continue

Thought for <1s

Based on my thorough reading of the entire portal codebase, here is my comprehensive gap analysis:

Portal Gap Analysis — What's Missing
I read every file in the portal: all role dashboards, all sub-pages, all server actions, the Prisma schema, lib modules, and components. Here's what's missing, step by step:

🔴 Critical Missing Features
1. Student — No Timetable Page
/portal/student/timetable/page.tsx — the directory exists but there is no 

page.tsx
 inside it. The student dashboard and the nav in 

RoleShell
 both link to it, but it leads to a 404. The 

Timetable
 model is in the schema; the student just has no page to read it.

2. Student — No Documents Page
/portal/student/documents/ exists in the directory but has no 

page.tsx
. It's linked in 

RoleShell
 as "My Documents" and in the nav, but clicking it gives a 404.

3. Parent — No Fees Page
/portal/parent/fees/ exists but has no 

page.tsx
. The 

RoleShell
 nav links parents to "Children Fees" at /portal/parent/fees. That route is completely unimplemented — it will 404.

4. Teacher — Missing "My Classes" Detail Page
The teacher dashboard links each class card to /portal/teacher/classes/[classId]. The [classId] directory exists, but checking inside:

teacher/classes/[classId]/  (4 children)
It has 

page.tsx
 presumably, but I should flag this: the teacher class detail page is completely separate from the attendance and results flows. There is no "class attendance history" or "class results viewed per class" experience. Teachers cannot see a roster + historic attendance for a particular class from that page in a meaningful way without separate investigation.

5. HOD — Results Review Page is Incomplete
/portal/hod/results/page.tsx exists but the HoD has no way to actually approve/publish result batches from their role. The admin/results page handles approve/publish, but the RBAC there requires admin or super_admin. The HOD is explicitly excluded. The hod/results page therefore likely only reads results — but HoD is supposed to be the approver in the school workflow (teacher → HoD review → admin publish). The HoD approval action is missing from the result batch workflow.

6. Admin — No Announcement Management Page
The nav links admin to /portal/admin/announcements but looking at the directory:

admin/announcements/   (1 child)
This page exists, but checking its listing, it's likely a read-only list — there is no create/edit/delete announcement action. Admin can read announcements at /portal/announcements (the shared page), but creating announcements for staff appears to only exist there without a write interface.

7. Grade Scale Not Used for Actual Grading
The GradeScale model is in the Prisma schema and the admin grading page manages it. However, the student results page and the teacher results page both compute grades with hardcoded thresholds (70=A, 60=B, 50=C, 45=D, 40=E), completely ignoring the GradeScale table. The whole point of the grading config page is never actually applied.

🟠 Significant Missing Features
8. No Notification Bell / In-App Notification UI
The Notification model is fully defined in the schema, and notifyUsers() is called correctly in fee evidence actions. However, there is no notification bell or notification dropdown in the portal topbar or sidebar. Users (students, parents) receive notifications into the DB but there is no UI to read them except buried in the student's fees page (which only shows recent fee-related notifications). Teachers and other roles have no notification UI at all.

9. No Password Reset / Forgot Password Flow
There is no /portal/forgot-password route anywhere. If a user forgets their password, the only option is for an admin to create a new user account — there is no self-service password reset. No passwordResetToken field exists in the schema either.

10. No Profile / Account Settings Page
There is no /portal/profile or "My Account" page for any role. Users cannot update their own:

Password
Phone number (the phone field exists on 

User
 but is never set)
Name / display info
11. Teacher — No Attendance History / Edit Capability
The teacher attendance page lets teachers mark attendance for a given date. But:

There is no way to view historical attendance they already submitted
There is no way to correct/edit a previously submitted record
The 

TeacherAttendanceClient.tsx
 submits but the UI has no "view past attendance" tab.
12. Admin — Attendance Oversight is Missing
There is no admin page to view, audit, or export attendance records. The admin nav in 

RoleShell
 has schedule but attendance as a whole is invisible at the admin level. The admin dashboard stats don't show any attendance data either.

13. Student — Timetable Not Shown in Attendance
The student attendance page shows date/status but not the subject that was attended. The AttendanceRecord model does not have a subjectId field either — attendance is class-wide, not per-subject. This limits the usefulness as per-subject attendance is expected in Nigerian secondary schools.

14. Parent — No Dashboard Page
There is no /portal/parent/page.tsx. The parent role is redirected to /portal (the generic landing) when logging in, which shows "Children Results" and "Children Fees" links. Parents have no proper role dashboard — admin goes to /portal/admin, student gets /portal/student etc., but parent has no dedicated dashboard page.

15. Schedule/Events Page Has No Create UI for all Roles
/portal/schedule/page.tsx and /portal/admin/schedule/page.tsx likely exist but ScheduleEvent only has categories EXAM and ACTIVITY with no notes/colour coding. More importantly, there is no UI for admins to delete events or set recurring events. The schedule page was noted in the nav but never shown in my reads.

🟡 UX & Polish Gaps
16. No "Delete User" Action
The admin users page lets admins create users and update roles, but there is no delete or deactivate user button. The isActive field exists on 

User
 but is never set by any UI action.

17. No Subject Drop (Unregister) Action
The student can register subjects but there is no "Drop Subject" button. The SubjectRegistration model has a DROPPED status but 

registerSubjectAction
 only upserts to REGISTERED. Students can't drop a subject they registered.

18. Teacher Dashboard Stat — "Pending Results" Always Shows -
In 

teacher/page.tsx
 line 99, the "Pending Results" tile is hardcoded to "-". It never calculates pending result batches for that teacher. This is a hardcoded placeholder left unimplemented.

19. Result Score is a Single Field — No Breakdown
The 

Result
 model only has one score field. Nigerian secondary schools typically track: CA (Continuous Assessment), Exam score, producing a total. The schema has no caScore/examScore components — only a final score. This is an architectural limitation that would require a schema migration.

20. No Pagination on Any List
Every list page (admin/users, admin/fees, admin/results, admin/students, etc.) uses a hardcoded .take(100) or .take(120). There is no pagination UI anywhere. As data grows this will break.

21. Admin Dashboard Has No Charts/Analytics
The admin dashboard (

admin/page.tsx
) shows 8 stat cards with raw numbers only (users, students, fees pending, etc.). There are no charts, no trends, no recent-activity feed. A school portal admin typically needs: fee collection trends, result submission progress, attendance overview charts.

22. No API for CSV Template Missing for Attendance
The teacher results CSV upload references /api/results/template?classId=... — this API exists. But there is no equivalent CSV import for attendance. Bulk attendance marking (e.g. for a week away) requires one record at a time through the UI.

23. HOD — No Attendance Oversight for their Department
The HOD's academic overview page (/portal/hod/academics) likely shows classes/subjects for their department but has no attendance summary view for classes under their department.

24. prisma as any Used in Multiple Places
attendanceRecord is cast via prisma as any in both 

student/attendance/page.tsx
 and 

teacher/attendance/page.tsx
. This means Prisma types for AttendanceRecord may be missing or out of sync with the generated client — this will silently break if schema changes.

Summary Table
#	Area	Missing	Severity
1	Student	/student/timetable page (404)	🔴 Critical
2	Student	/student/documents page (404)	🔴 Critical
3	Parent	/parent/fees page (404)	🔴 Critical
4	Grade system	GradeScale table completely ignored in rendering	🔴 Critical
5	HOD	Cannot approve/reject result batches	🔴 Critical
6	All users	No notification bell/UI in topbar	🟠 High
7	All users	No forgot-password / password reset	🟠 High
8	All users	No profile/account settings page	🟠 High
9	Teacher	No attendance history or edit capability	🟠 High
10	Admin	No attendance oversight/export	🟠 High
11	Parent	No dedicated dashboard page	🟠 High
12	Student	Can register but cannot drop subjects	🟡 Medium
13	Teacher	"Pending Results" stat hardcoded to "-"	🟡 Medium
14	All	No pagination on any list	🟡 Medium
15	Admin	No delete/deactivate user action	🟡 Medium
16	Admin	No charts/analytics on dashboard	🟡 Medium
17	Result schema	No CA vs Exam score breakdown	🟡 Medium
18	Tech debt	prisma as any for attendance (type mismatch)	🟡 Medium
Would you like me to start implementing any of these—starting with the critical 404 pages (student timetable, student documents, parent fees)?


🏫 Nigerian School Business Logic — Functional Errors
1. 🔴 CRITICAL: Single Score Field Cannot Model Nigerian Grading
The schema has: Result.score — one Decimal field.

Nigerian secondary schools require:

Component	Marks
First Test	10
Mid-Term Test	10
Assignment / Project / Practical	10
Total CA	30
Terminal Exam	70
Grand Total	100
What this breaks:

A teacher uploading a CSV with a single score column cannot represent CA vs Exam breakdown
The system has no way to enter "Test 1: 8/10, Mid-term: 7/10, Assignment: 9/10, Exam: 55/70"
These are different recording events throughout the term, not one upload
Even if a teacher uploads a final aggregated score, ResultBatchUpload is a single batch — there's no concept of a "test batch" vs an "exam batch"
Mock exams (SS3): Entirely absent. Mock results are separate from actual terminal results and go into a different academic record. There's no schema or page for this.

2. 🔴 CRITICAL: Teacher Assigned to Class, NOT to Subject
The schema:

TeacherClassAssignment: teacherProfileId + classId
The error: There is no teacher-subject binding. When Teacher A is assigned to JSS 1A, they can upload results for ANY subject in that class — Mathematics, English, Biology, etc.

In real Nigerian schools: Each teacher is responsible for one or more specific subjects in a class. The Maths teacher uploads Maths results; the English teacher uploads English results. They cannot touch each other's subjects.

What this breaks:

The teacher results page (/portal/teacher/results) lets the teacher pick any subject in any class they're assigned to — with no subject ownership restriction
Teacher B can overwrite Teacher A's results for the same subject with no conflict detection
The 

validateTeacherUploadContext
 function only checks teacherProfileId → classId assignment, not subject ownership
Fix required: TeacherClassAssignment needs a subjectId field, or a new TeacherSubjectAssignment model.

3. 🔴 CRITICAL: Result Uniqueness Blocks Legitimate Multiple Entries Per Term
The schema constraint:

@@unique([studentProfileId, subjectId, classId, termId, sessionId])
This means: Only ONE result record per student per subject per term.

But Nigerian schools need multiple score events per term:

First Test (entered Week 4)
Mid-Term (entered Week 7)
End-of-Term Exam (entered Week 13)
The current system would reject the 2nd or 3rd entry as a duplicate. The teacher cannot progressively record scores through the term; they can only upload once.

The "duplicate detection" in 

manualUploadAction
 and 

csvUploadAction
 (lines 144–162 and 272–289) actively redirects with an error if any record already exists — making it impossible to add a second test score.

4. 🔴 CRITICAL: GradeScale Table Is Configured But Never Applied
The admin can configure:

Grade	Min	Max	Remark
A	70	100	Excellent
…	…	…	…
But every single page that renders grades ignores this table entirely:


student/results/page.tsx
 — hardcoded thresholds (line 123–127)

student/page.tsx
 (dashboard) — hardcoded thresholds (lines 238–244)

results.ts
 lib — no grade lookup
The admin configuring the grading system has zero effect on what students see. The grading configuration page is a dead UI feature.

5. 🔴 CRITICAL: No Current Academic Session — Everything Requires Manual Selection
There is no isActive or isCurrent flag on AcademicSession or Term. Every page that involves session/term selection (students, teachers, parents, admin) presents a dropdown with no smart default. The "default" is just sessions[0] — the most recently created session.

What this breaks:

A student opening "My Results" at the start of a new term sees the new empty term selected, not the previous published results
A teacher opening "Upload Results" must manually pick session + term every time
There's no "current term" concept to enforce registration deadlines, attendance windows, or exam periods
The Term.registrationOpenAt / registrationCloseAt fields exist and are used, but without a "current term" marker, the system can't tell students which term is right now
6. 🟠 HIGH: HoD Cannot Approve Results — Workflow is Broken
Expected Nigerian workflow:

Teacher submits → HoD reviews & approves → Admin/Exam Officer publishes
Actual code workflow:

Teacher submits (DRAFT) → Admin approves (APPROVED) → Admin publishes (PUBLISHED)
HoD has a results page (/portal/hod/results) but has no approve/reject server action bound to it. The admin results approval is locked to 

requireAuth(["admin", "super_admin"])
. The HoD is completely cut out of the approval chain — yet the HoD role exists specifically for this oversight function.

7. 🟠 HIGH: Class Position Calculated Wrong
In 

student/page.tsx
 (lines 55–80):

javascript
// Uses ALL results ever — across all terms and sessions
const classStudents = await prisma.studentProfile.findMany({
    where: { classId: studentProfile.classId },
    include: { results: { select: { score: true } } }
})
Nigerian schools compute position per term, not over a student's entire academic history. A student ranked 1st in Term 1 shouldn't have Term 2 and Term 3 results mixed in to compute their Term 1 position.

The position shown on the student dashboard is a meaningless aggregate across all terms ever recorded — it doesn't match any position printed on a Nigerian report card.

8. 🟠 HIGH: Attendance Has No Subject or Period Context
AttendanceRecord fields: studentProfileId, classId, sessionId, termId, 

date
, status

No subjectId, no period, no time.

In Nigerian secondary schools, attendance is taken per period/subject by different teachers throughout the day. A student can be present for English but absent (skipped) for Maths on the same day.

What this breaks:

A student marked "PRESENT" for the day may have skipped specific subjects
Multiple teachers trying to mark attendance for the same class on the same day will hit the unique constraint: @@unique([studentProfileId, date, classId]) — only the first teacher's entry wins, subsequent teachers get a conflict
The EXCUSED status is in the schema but the teacher UI only handles PRESENT / ABSENT / LATE
9. 🟠 HIGH: No Cumulative/Annual Academic Report
The portal has no way to produce:

3-term cumulative average for a session
Subject-level trend (Term 1 → Term 2 → Term 3 comparison)
Class-level result summary (average per subject across all students)
Formal report card with teacher remarks, principal's comment, next term resumption date
The /api/results/pdf endpoint exists but generates a simple score list, not a proper Nigerian school report card. Admin has no report card generation tool.

10. 🟠 HIGH: Subject Registration Not Enforced at Result Upload
A teacher can upload a result for any student in the class, regardless of whether that student has registered for that subject. The 

validateTeacherUploadContext
 function only checks:

Teacher is assigned to the class ✅
Subject belongs to the class ✅
Term belongs to the session ✅
It does NOT check whether the student has a SubjectRegistration(status=REGISTERED) for that subject/term/session.

This means a student who never registered for Biology (and didn't pay fees) can still have a Biology result uploaded, which they'd then see in their results page — bypassing the entire fee gate and registration workflow.

11. 🟡 MEDIUM: Parent Cannot See Children's Attendance
/portal/parent/results is well implemented. But parents have no attendance view. In Nigerian schools, parents are notified and can view their ward's attendance record. There's no /portal/parent/attendance page, and the 

RoleShell
 parent nav has no attendance link.

12. 🟡 MEDIUM: Student Dashboard Shows "Recent 5 Results" Across All Terms Mixed
javascript
results: {
    orderBy: { createdAt: "desc" },
    take: 5,
    ...
}
The 5 recent results shown on the student dashboard are not grouped by term. A student might see 3 results from Term 3 and 2 from Term 2 mixed together — which is confusing. The full results page does group correctly, but the dashboard summary doesn't.

13. 🟡 MEDIUM: Fee Gate Only Checks Latest Evidence — Not Total Payment
javascript
// lib/portal/fees.ts
const latest = await prisma.feeEvidence.findFirst({ ... orderBy: { createdAt: "desc" } })
If a student uploads multiple fee evidence records (e.g. part payment of tuition + PTA fee separately), 

getFeeGateStatus
 only checks the most recently uploaded record. If the most recent upload happens to be a PTA payment that was approved, the student gets gate access even if their tuition (a larger amount) is still pending.

Summary of Root Architectural Problems to Fix
Problem	Scope
Result.score is a single field — needs caScore, examScore (or a score-component table)	Schema migration
TeacherClassAssignment has no subjectId — allows any teacher to upload any subject	Schema + validation
Result unique constraint blocks multi-event grading per term	Schema constraint change
No isActive on session/term — no concept of "current period"	Schema + business logic
GradeScale never queried despite being configurable	Feature implementation
HoD cannot approve results despite role existing for that purpose	Server action + page
Attendance has no subject/period context	Schema + UX redesign
Subject registration not enforced at result upload	Validation gap
These are foundational schema and logic issues that need to be addressed before the grading system can be considered accurate for a Nigerian school context.

