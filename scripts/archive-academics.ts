import { archivePastAcademicData } from "@/lib/portal/archive";
import { prisma } from "@/lib/prisma";

async function main() {
  const result = await archivePastAcademicData(new Date());
  console.log(`[archive] sessions=${result.archivedSessions} terms=${result.archivedTerms}`);
}

main()
  .catch((error) => {
    console.error("[archive] failed", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
