import { execSync } from "node:child_process";

function run(cmd: string) {
  execSync(cmd, { stdio: "inherit", env: process.env });
}

run("bunx --bun prisma@6.16.0 migrate deploy --schema prisma/schema.prisma");
run("bunx --bun prisma@6.16.0 generate --schema prisma/schema.prisma");
