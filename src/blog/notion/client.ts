import { Client } from "@notionhq/client";

let notionClient: Client | null = null;

export function getNotionClient(): Client {
  const auth = process.env.NOTION_API_KEY;

  if (!auth) {
    throw new Error("Missing NOTION_API_KEY environment variable.");
  }

  notionClient ??= new Client({ auth });
  return notionClient;
}

export function getNotionContentSourceId(): { id: string; kind: "data_source" | "database" } {
  const dataSourceId = process.env.NOTION_BLOG_DATA_SOURCE_ID;
  if (dataSourceId) return { id: dataSourceId, kind: "data_source" };

  const databaseId = process.env.NOTION_BLOG_DATABASE_ID;
  if (databaseId) return { id: databaseId, kind: "database" };

  throw new Error("Missing NOTION_BLOG_DATA_SOURCE_ID or NOTION_BLOG_DATABASE_ID environment variable.");
}
