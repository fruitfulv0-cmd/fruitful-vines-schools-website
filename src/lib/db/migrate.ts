import { execSync } from "node:child_process";

function run(cmd: string) {
  execSync(cmd, { stdio: "inherit", env: process.env });
}

run("bunx prisma migrate deploy --schema prisma/schema.prisma");
run("bunx prisma generate --schema prisma/schema.prisma");
