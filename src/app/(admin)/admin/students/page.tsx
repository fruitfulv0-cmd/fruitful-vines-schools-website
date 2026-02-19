import { prisma } from "@/lib/prisma";
import type { Metadata } from "next";
import StudentClient from "./StudentClient";

export const metadata: Metadata = { title: "Students" };

export default async function StudentsPage() {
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

  return <StudentClient students={students} classes={classes} />;
}
