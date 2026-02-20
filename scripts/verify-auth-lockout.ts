import { clearFailuresByEmail, isLimited, recordFailure } from "@/lib/auth/rate-limit";

async function main() {
  const email = "lockout-test@fruitfulvines.edu.ng";

  await clearFailuresByEmail(email);

  const states: Array<{ attempt: number; locked: boolean }> = [];
  for (let i = 1; i <= 5; i += 1) {
    await recordFailure(email);
    states.push({ attempt: i, locked: await isLimited(email) });
  }

  const lockedAfterFive = await isLimited(email);
  await clearFailuresByEmail(email);
  const lockedAfterUnlock = await isLimited(email);

  console.log(
    JSON.stringify(
      {
        email,
        attempts: states,
        lockedAfterFive,
        lockedAfterUnlock,
      },
      null,
      2
    )
  );
}

main().catch((error) => {
  console.error("[verify-auth-lockout] failed", error);
  process.exit(1);
});
