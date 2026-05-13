import { describe, expect, test } from "bun:test";
import { NextRequest } from "next/server";
import { POST } from "./route";

describe("manual blog revalidation route", () => {
  test("rejects requests without the configured secret", async () => {
    process.env.BLOG_REVALIDATE_SECRET = "correct-secret";

    const request = new NextRequest("http://localhost:3000/api/blog/revalidate", {
      method: "POST",
    });

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.error).toBe("Unauthorized");
  });

  test("rejects requests with the wrong secret", async () => {
    process.env.BLOG_REVALIDATE_SECRET = "correct-secret";

    const request = new NextRequest("http://localhost:3000/api/blog/revalidate?secret=wrong", {
      method: "POST",
    });

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.error).toBe("Unauthorized");
  });
});
