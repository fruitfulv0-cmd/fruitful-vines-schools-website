export interface NotionPageMock {
    id: string;
    properties: {
        Title: { type: "title"; title: { plain_text: string }[] };
        Slug: { type: "rich_text"; rich_text: { plain_text: string }[] };
        Excerpt: { type: "rich_text"; rich_text: { plain_text: string }[] };
        Tags: { type: "multi_select"; multi_select: { name: string }[] };
        Author: { type: "rich_text"; rich_text: { plain_text: string }[] };
        "Published date": { type: "date"; date: { start: string } | null };
        Status: { type: "status"; status: { name: string } };
    };
    cover: { type: "external" | "file"; external?: { url: string }; file?: { url: string } } | null;
    last_edited_time: string;
}

export interface NotionBlockMock {
    id: string;
    type: string;
    [key: string]: any;
}
