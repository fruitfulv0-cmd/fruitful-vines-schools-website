import { prisma } from "@/lib/prisma";

export async function getHodDepartmentScope(userId: string) {
  const department = await prisma.department.findFirst({
    where: { hodUserId: userId },
    include: {
      classes: {
        select: { id: true, name: true },
        orderBy: { name: "asc" },
      },
    },
  });

  if (!department) {
    return { department: null, classIds: [] as string[] };
  }

  return {
    department,
    classIds: department.classes.map((row) => row.id),
  };
}
