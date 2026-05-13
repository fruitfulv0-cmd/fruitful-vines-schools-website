import { createHmac } from "crypto";
import { describe, expect, test } from "bun:test";
import { NextRequest } from "next/server";
import { POST } from "./route";

function request(body: string, signature?: string) {
  return new NextRequest("http://localhost:3000/api/notion/webhook", {
    method: "POST",
    body,
    headers: signature ? { "x-notion-signature": signature } : undefined,
  });
}

describe("Notion webhook route", () => {
  test("rejects invalid JSON", async () => {
    const response = await POST(request("{not-json"));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error).toBe("Invalid JSON payload");
  });

  test("accepts Notion verification token payload", async () => {
    const response = await POST(request(JSON.stringify({ verification_token: "verify-me" })));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.received).toBe(true);
  });

  test("rejects webhook events with invalid signature", async () => {
    process.env.NOTION_WEBHOOK_VERIFICATION_TOKEN = "correct-token";

    const response = await POST(request(JSON.stringify({ type: "page.content_updated" }), "sha256=bad"));
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.error).toBe("Invalid Notion signature");
  });

  test("rejects webhook events without signature", async () => {
    process.env.NOTION_WEBHOOK_VERIFICATION_TOKEN = "correct-token";

    const response = await POST(request(JSON.stringify({ type: "page.content_updated" })));
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.error).toBe("Invalid Notion signature");
  });

  test("documents expected signature format", () => {
    const rawBody = JSON.stringify({ type: "page.content_updated" });
    const signature = `sha256=${createHmac("sha256", "correct-token").update(rawBody).digest("hex")}`;

    expect(signature.startsWith("sha256=")).toBe(true);
  });
});
