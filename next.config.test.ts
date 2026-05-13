import { describe, expect, test } from "bun:test";

describe("Next image configuration", () => {
  test("includes the R2 public host when R2_PUBLIC_URL is configured", async () => {
    process.env.R2_PUBLIC_URL = "https://media.fruitfulvinesschools.com";

    const configModule = await import(`./next.config?cacheBust=${Date.now()}`);
    const config = configModule.default;

    expect(config.images.remotePatterns).toContainEqual({
      protocol: "https",
      hostname: "media.fruitfulvinesschools.com",
    });
  });
});
