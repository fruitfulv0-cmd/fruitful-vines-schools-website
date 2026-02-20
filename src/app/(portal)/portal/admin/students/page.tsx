import { prisma } from "@/lib/prisma";
import type { Metadata } from "next";
import StudentClient from "./StudentClient";
import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";

export const metadata: Metadata = { title: "Students" };

export default async function StudentsPage() {
  const session = await requireAuth(["admin", "super_admin"]);
  const students = await prisma.studentProfile.findMany({
    include: {
      user: {
        select: {
          firstName: true,
          lastName: true,
          email: true,
        },
      },
      classRoom: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 100,
  });

  const classes = await prisma.classroom.findMany({
    select: {
      id: true,
      name: true,
    },
    orderBy: {
      name: "asc",
    },
  });

  return (
    <RoleShell role={session.user.role} title="Students">
      <StudentClient students={students} classes={classes} />
    </RoleShell>
  );
}
