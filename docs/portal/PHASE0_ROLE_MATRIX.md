# Phase 0 Role Matrix

Status: Draft for sign-off  
Date: 2026-02-19

## Roles

1. `super_admin` (new): system ownership and override authority.
2. `admin`: operational management.
3. `hod` (new): department academic oversight.
4. `teacher`: teaching operations within assignment scope.
5. `parent`: linked-child visibility/actions.
6. `student`: self-service student actions.

## Permission Matrix

Legend: `Y` allowed, `N` denied, `S` scoped (assignment/link/ownership), `O` override path.

| Capability | super_admin | admin | hod | teacher | parent | student |
|---|---:|---:|---:|---:|---:|---:|
| Create/update/deactivate users | Y | Y | N | N | N | N |
| Assign roles | Y | Y | N | N | N | N |
| Manage admins | Y | N | N | N | N | N |
| Manage sessions/terms/classes/subjects | Y | Y | S | N | N | N |
| Assign teacher to class/subject | Y | Y | S | N | N | N |
| Upload results (manual/CSV) | O | Y | N | S | N | N |
| Approve result batches | Y | Y | S | N | N | N |
| Publish results | Y | Y | S | N | N | N |
| View own/linked student results | Y | Y | S | S | S | S |
| Download result PDFs | Y | Y | S | S | S | S |
| Mark attendance | O | Y | N | S | N | N |
| Upload fee evidence | O | Y | N | N | S | S |
| Approve/reject fee evidence | Y | Y | N | N | N | N |
| Register subjects | O | Y | N | N | N | S |
| Read audit logs | Y | S | S | N | N | N |
| Configure global settings | Y | S | N | N | N | N |
| Manage announcements | Y | Y | S | S | N | N |
| Manage non-fee documents | Y | Y | S | S | S | S |

## Scope Rules

1. `S` for teachers means only assigned classes/subjects and students in those classes.
2. `S` for parents means only explicitly linked children.
3. `S` for students means only their own records.
4. `S` for HoD means only classes/subjects in HoD-managed department.
5. `O` means super admin can force action regardless of normal scope checks.

## Guarding Contract

1. Every mutating API/server action must check both role and scope.
2. Every denied action must return explicit `403` or redirect to unauthorized page.
3. Every privileged write must emit an audit log event.

## Sign-off Notes

Resolved decisions:

1. `hod` can publish results within department scope.
2. Only `super_admin` can manage `admin` users.
3. Legacy admin surface will be migrated and deleted (no backward compatibility route policy).

Open decision:

1. Teacher announcement scope defaults to class-only unless elevated by admin/super-admin policy.
