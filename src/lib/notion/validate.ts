import { BLOG_DATABASE_ID, notion } from "@/lib/notion/client";

type PropertyExpectation = {
  name: string;
  requiredTypes: string[];
  aliases?: string[];
};

const REQUIRED_PROPERTIES: PropertyExpectation[] = [
  { name: "Title", requiredTypes: ["title"] },
  { name: "Slug", requiredTypes: ["rich_text"] },
  { name: "Excerpt", requiredTypes: ["rich_text"] },
  { name: "Cover", requiredTypes: ["files", "url"], aliases: ["Cover image"] },
  { name: "Tags", requiredTypes: ["multi_select"] },
  { name: "PublishedAt", requiredTypes: ["date"], aliases: ["Published date"] },
  { name: "Status", requiredTypes: ["status", "select"] },
];

type NotionSchema = {
  properties?: Record<string, { type?: string }>;
};

async function retrieveBlogSchema(): Promise<NotionSchema> {
  const client = notion as unknown as {
    databases?: { retrieve: (args: { database_id: string }) => Promise<NotionSchema> };
    dataSources?: { retrieve: (args: { data_source_id: string }) => Promise<NotionSchema> };
  };

  if (client.databases?.retrieve) {
    return client.databases.retrieve({ database_id: BLOG_DATABASE_ID });
  }
  if (client.dataSources?.retrieve) {
    return client.dataSources.retrieve({ data_source_id: BLOG_DATABASE_ID });
  }

  throw new Error("Notion client is missing both databases.retrieve and dataSources.retrieve");
}

export async function validateNotionBlogProperties() {
  if (!process.env.NOTION_API_KEY || !process.env.NOTION_BLOG_DATABASE_ID) {
    return {
      ok: false,
      errors: ["NOTION_API_KEY or NOTION_BLOG_DATABASE_ID is missing."],
      details: [] as Array<{ property: string; status: string; message: string }>,
    };
  }

  const schema = await retrieveBlogSchema();
  const properties = schema.properties ?? {};

  const details: Array<{ property: string; status: string; message: string }> = [];
  for (const expected of REQUIRED_PROPERTIES) {
    const candidates = [expected.name, ...(expected.aliases ?? [])];
    const matchedKey = candidates.find((name) => properties[name]);
    if (!matchedKey) {
      details.push({
        property: expected.name,
        status: "missing",
        message: `Missing property. Expected one of: ${candidates.join(", ")}`,
      });
      continue;
    }

    const actualType = properties[matchedKey]?.type ?? "unknown";
    if (!expected.requiredTypes.includes(actualType)) {
      details.push({
        property: matchedKey,
        status: "invalid_type",
        message: `Expected type ${expected.requiredTypes.join(" or ")}, got ${actualType}`,
      });
      continue;
    }

    details.push({
      property: matchedKey,
      status: "ok",
      message: `Type ${actualType}`,
    });
  }

  const errors = details.filter((row) => row.status !== "ok").map((row) => `${row.property}: ${row.message}`);
  return {
    ok: errors.length === 0,
    errors,
    details,
  };
}
