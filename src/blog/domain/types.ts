import type { BlockObjectResponse } from "@notionhq/client/build/src/api-endpoints";

export type BlogContentBlock = BlockObjectResponse | { id: string; type: string; [key: string]: any };
export type BlogThumbnailSource = "thumbnail" | "cover" | "default";

export interface BlogPostCard {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    publishedAt: string | null;
    modifiedAt: string | null;
    tags: string[];
    thumbnailUrl: string | null;
    author: string;
    category: string;
    featured: boolean;
    thumbnailSource?: BlogThumbnailSource;
    warnings?: string[];
}

export interface BlogPost extends BlogPostCard {
    contentBlocks: BlogContentBlock[];
}
