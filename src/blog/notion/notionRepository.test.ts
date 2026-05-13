import { describe, expect, test } from "bun:test";
import type { BlockObjectResponse, PageObjectResponse } from "@notionhq/client/build/src/api-endpoints";
import { notionRepository } from "./notionRepository";

function pageWithBodyImage(): PageObjectResponse {
  return {
    object: "page",
    id: "page-1",
    created_time: "2026-05-13T00:00:00.000Z",
    last_edited_time: "2026-05-13T00:00:00.000Z",
    created_by: { object: "user", id: "user-1" },
    last_edited_by: { object: "user", id: "user-1" },
    cover: null,
    icon: null,
    parent: { type: "workspace", workspace: true },
    archived: false,
    in_trash: false,
    is_locked: false,
    url: "https://www.notion.so/page-1",
    public_url: null,
    properties: {
      Title: {
        id: "title",
        type: "title",
        title: [{ type: "text", plain_text: "Admission Open", href: null, annotations: { bold: false, italic: false, strikethrough: false, underline: false, code: false, color: "default" }, text: { content: "Admission Open", link: null } }],
      },
      Slug: {
        id: "slug",
        type: "rich_text",
        rich_text: [{ type: "text", plain_text: "admission-open", href: null, annotations: { bold: false, italic: false, strikethrough: false, underline: false, code: false, color: "default" }, text: { content: "admission-open", link: null } }],
      },
      Excerpt: {
        id: "excerpt",
        type: "rich_text",
        rich_text: [],
      },
      Author: {
        id: "author",
        type: "rich_text",
        rich_text: [],
      },
      Category: {
        id: "category",
        type: "select",
        select: { id: "news", name: "News", color: "default" },
      },
      "Published Date": {
        id: "published-date",
        type: "date",
        date: { start: "2026-05-13", end: null, time_zone: null },
      },
      "Thumbnail URL": {
        id: "thumbnail-url",
        type: "url",
        url: null,
      },
      Featured: {
        id: "featured",
        type: "checkbox",
        checkbox: false,
      },
      Status: {
        id: "status",
        type: "status",
        status: { id: "published", name: "Published", color: "green" },
      },
    },
  };
}

function bodyBlocks(): BlockObjectResponse[] {
  return [
    {
      object: "block",
      id: "image-1",
      parent: { type: "page_id", page_id: "page-1" },
      created_time: "2026-05-13T00:00:00.000Z",
      last_edited_time: "2026-05-13T00:00:00.000Z",
      created_by: { object: "user", id: "user-1" },
      last_edited_by: { object: "user", id: "user-1" },
      has_children: false,
      archived: false,
      in_trash: false,
      type: "image",
      image: {
        caption: [],
        type: "external",
        external: {
          url: "https://media.fruitfulvineschools.org/blog/2026/05/admission-open/hero.webp",
        },
      },
    },
  ];
}

describe("Notion repository thumbnail fallback", () => {
  test("uses the first body image when Thumbnail URL is empty", () => {
    const card = (notionRepository as any).__test_mapPageToCard(pageWithBodyImage(), bodyBlocks());

    expect(card.thumbnailUrl).toBe("https://media.fruitfulvineschools.org/blog/2026/05/admission-open/hero.webp");
    expect(card.thumbnailSource).toBe("body-image");
    expect(card.warnings).not.toContain("Missing Thumbnail URL; using the default branded image.");
  });
});
