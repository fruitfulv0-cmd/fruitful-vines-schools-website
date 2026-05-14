import { describe, expect, test } from "bun:test";
import type { BlockObjectResponse, PageObjectResponse } from "@notionhq/client/build/src/api-endpoints";
import { DEFAULT_BLOG_THUMBNAIL } from "@/blog/domain/constants";
import { notionRepository } from "./notionRepository";

const bodyImageUrl = "https://images.example.com/body-image.webp";
const coverUrl = "https://images.example.com/cover.webp";
const thumbnailUrl = "https://images.example.com/notion-thumbnail.webp";

function page(overrides: Partial<PageObjectResponse> = {}): PageObjectResponse {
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
        rich_text: [{ type: "text", plain_text: "Applications are open.", href: null, annotations: { bold: false, italic: false, strikethrough: false, underline: false, code: false, color: "default" }, text: { content: "Applications are open.", link: null } }],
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
      Thumbnail: {
        id: "thumbnail",
        type: "files",
        files: [],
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
    ...overrides,
  } as PageObjectResponse;
}

function withThumbnailFile(): PageObjectResponse {
  const base = page();
  return {
    ...base,
    properties: {
      ...base.properties,
      Thumbnail: {
        id: "thumbnail",
        type: "files",
        files: [
          {
            name: "thumbnail.webp",
            type: "file",
            file: { url: thumbnailUrl, expiry_time: "2026-05-14T00:00:00.000Z" },
          },
        ],
      },
    },
  } as PageObjectResponse;
}

function withCover(): PageObjectResponse {
  return {
    ...page(),
    cover: {
      type: "external",
      external: { url: coverUrl },
    },
  } as PageObjectResponse;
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
        external: { url: bodyImageUrl },
      },
    },
  ];
}

describe("Notion repository thumbnail resolution", () => {
  test("uses the Notion Thumbnail files property first", () => {
    const card = (notionRepository as any).__test_mapPageToCard(withThumbnailFile(), bodyBlocks());

    expect(card.thumbnailUrl).toBe(thumbnailUrl);
    expect(card.thumbnailSource).toBe("thumbnail");
  });

  test("uses the page cover when Thumbnail is empty", () => {
    const card = (notionRepository as any).__test_mapPageToCard(withCover(), bodyBlocks());

    expect(card.thumbnailUrl).toBe(coverUrl);
    expect(card.thumbnailSource).toBe("cover");
  });

  test("uses the default image when Thumbnail and cover are missing", () => {
    const card = (notionRepository as any).__test_mapPageToCard(page(), bodyBlocks());

    expect(card.thumbnailUrl).toBe(DEFAULT_BLOG_THUMBNAIL);
    expect(card.thumbnailSource).toBe("default");
    expect(card.warnings).toContain("Missing Thumbnail; using the default branded image.");
  });

  test("does not promote the first body image to thumbnail", () => {
    const card = (notionRepository as any).__test_mapPageToCard(page(), bodyBlocks());

    expect(card.thumbnailUrl).not.toBe(bodyImageUrl);
  });
});
