import type { BlockObjectResponse } from "@notionhq/client/build/src/api-endpoints";
import { NotionBlockMock } from "../notion/types";

export interface BlogPostCard {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    publishedAt: string | null;
    tags: string[];
    thumbnailUrl: string | null;
    author: string;
}

export interface BlogPost extends BlogPostCard {
    contentBlocks: (BlockObjectResponse | NotionBlockMock)[];
}
