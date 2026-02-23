import { NotionPageMock, NotionBlockMock } from "./types";

const mockPosts: NotionPageMock[] = [
    {
        id: "eb87fb35-3d84-48f0-b3b4-e4a0d9b4b9b0",
        properties: {
            Title: { type: "title", title: [{ plain_text: "Fruitful Vines College building farm storage system with PET bottles" }] },
            Slug: { type: "rich_text", rich_text: [{ plain_text: "fruitful-vines-college-building-farm-storage-system" }] },
            Excerpt: { type: "rich_text", rich_text: [{ plain_text: "Fruitful Vines College won the EcoHeroes Initiative by finding an innovative way to preserve farm produce using PET bottles." }] },
            Tags: { type: "multi_select", multi_select: [{ name: "Sustainability" }, { name: "EcoHeroes" }] },
            Author: { type: "rich_text", rich_text: [{ plain_text: "Admin" }] },
            "Published date": { type: "date", date: { start: "2021-06-15T10:00:00Z" } },
            Status: { type: "status", status: { name: "Published" } },
        },
        cover: { type: "external", external: { url: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=1000" } },
        last_edited_time: "2021-06-15T10:00:00Z"
    },
    {
        id: "a1a1a1a1-a1a1-a1a1-a1a1-a1a1a1a1a1a1",
        properties: {
            Title: { type: "title", title: [{ plain_text: "Welcome to our New Term" }] },
            Slug: { type: "rich_text", rich_text: [{ plain_text: "welcome-to-new-term" }] },
            Excerpt: { type: "rich_text", rich_text: [{ plain_text: "Important updates and schedules for the upcoming academic session." }] },
            Tags: { type: "multi_select", multi_select: [{ name: "News" }] },
            Author: { type: "rich_text", rich_text: [{ plain_text: "Principal" }] },
            "Published date": { type: "date", date: { start: "2026-01-10T08:00:00Z" } },
            Status: { type: "status", status: { name: "Published" } },
        },
        cover: { type: "external", external: { url: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&q=80&w=1000" } },
        last_edited_time: "2026-01-10T08:00:00Z"
    }
];

const mockBlocks: Record<string, NotionBlockMock[]> = {
    "eb87fb35-3d84-48f0-b3b4-e4a0d9b4b9b0": [
        {
            id: "block-1",
            type: "heading_2",
            heading_2: {
                rich_text: [{ type: "text", text: { content: "Our Team & Motivation" }, plain_text: "Our Team & Motivation" }],
                color: "default"
            }
        },
        {
            id: "block-2",
            type: "paragraph",
            paragraph: {
                rich_text: [{ type: "text", text: { content: "Fruitful Vines College Team is made up of ten students, one coordinating teacher, and two supporting teachers. Driven by the erratic rainfall and climate change affecting local farmers in Ibadan, Nigeria, the team sought an innovative solution to prevent the wastage of agricultural crops during harvest seasons." }, plain_text: "Fruitful Vines College Team is made up of ten students, one coordinating teacher, and two supporting teachers. Driven by the erratic rainfall and climate change affecting local farmers in Ibadan, Nigeria, the team sought an innovative solution to prevent the wastage of agricultural crops during harvest seasons." }],
                color: "default"
            }
        },
        {
            id: "block-3",
            type: "heading_2",
            heading_2: {
                rich_text: [{ type: "text", text: { content: "Building with PET Bottles" }, plain_text: "Building with PET Bottles" }],
                color: "default"
            }
        },
        {
            id: "block-image-1",
            type: "image",
            image: {
                type: "external",
                external: { url: "https://thegreengrowth.org/wp-content/uploads/2022/09/fruitfulvine1-scaled-1.jpg" }
            }
        },
        {
            id: "block-image-2",
            type: "image",
            image: {
                type: "external",
                external: { url: "https://thegreengrowth.org/wp-content/uploads/2022/09/fruitfulvine2-scaled-1.jpg" }
            }
        },
        {
            id: "block-4",
            type: "paragraph",
            paragraph: {
                rich_text: [{ type: "text", text: { content: "To combat plastic pollution, the team collected and sand-filled over 2,000 PET bottles. These bottles were used to construct the walls of a 4.5m x 4.0m storage building. The high insulating capacity of sand-filled PET bottles ensures lower temperature and humidity inside—ideal conditions to elongate the lifespan of tuberous and perishable crops." }, plain_text: "To combat plastic pollution, the team collected and sand-filled over 2,000 PET bottles. These bottles were used to construct the walls of a 4.5m x 4.0m storage building. The high insulating capacity of sand-filled PET bottles ensures lower temperature and humidity inside—ideal conditions to elongate the lifespan of tuberous and perishable crops." }],
                color: "default"
            }
        },
        {
            id: "block-image-3",
            type: "image",
            image: {
                type: "external",
                external: { url: "https://thegreengrowth.org/wp-content/uploads/2022/09/fruitfulvine3-scaled-1.jpg" }
            }
        },
    ],
    "a1a1a1a1-a1a1-a1a1-a1a1-a1a1a1a1a1a1": [
        {
            id: "block-term-1",
            type: "heading_2",
            heading_2: {
                rich_text: [{ type: "text", text: { content: "Welcome Back Students" }, plain_text: "Welcome Back Students" }],
                color: "default"
            }
        },
        {
            id: "block-term-2",
            type: "paragraph",
            paragraph: {
                rich_text: [{ type: "text", text: { content: "We are delighted to welcome all our returning and new students to Fruitful Vines Schools for the new academic term commencing this January. It is our hope that this term will bring forth great academic achievements and moral excellence across all our classes." }, plain_text: "We are delighted to welcome all our returning and new students to Fruitful Vines Schools for the new academic term commencing this January. It is our hope that this term will bring forth great academic achievements and moral excellence across all our classes." }],
                color: "default"
            }
        },
        {
            id: "block-term-3",
            type: "heading_2",
            heading_2: {
                rich_text: [{ type: "text", text: { content: "Important Dates & Schedules" }, plain_text: "Important Dates & Schedules" }],
                color: "default"
            }
        },
        {
            id: "block-term-4",
            type: "paragraph",
            paragraph: {
                rich_text: [{ type: "text", text: { content: "Classes officially resume on Monday. Make sure to review your timetables on the school portal, as a few adjustments have been made to accommodate our new subjects. The entrance examinations for new batches will also be held later this month." }, plain_text: "Classes officially resume on Monday. Make sure to review your timetables on the school portal, as a few adjustments have been made to accommodate our new subjects. The entrance examinations for new batches will also be held later this month." }],
                color: "default"
            }
        },
        {
            id: "block-term-5",
            type: "bulleted_list_item",
            bulleted_list_item: {
                rich_text: [{ type: "text", text: { content: "Ensure all school fees are paid via the portal." }, plain_text: "Ensure all school fees are paid via the portal." }],
                color: "default"
            }
        },
        {
            id: "block-term-6",
            type: "bulleted_list_item",
            bulleted_list_item: {
                rich_text: [{ type: "text", text: { content: "Uniform inspections will commence on Wednesday." }, plain_text: "Uniform inspections will commence on Wednesday." }],
                color: "default"
            }
        }
    ]
};

export const mockNotion = {
    listPublishedPages: async (): Promise<NotionPageMock[]> => {
        return mockPosts.filter(p => p.properties.Status.status.name === "Published");
    },

    getPageBySlug: async (slug: string): Promise<NotionPageMock | null> => {
        return mockPosts.find(p => p.properties.Slug.rich_text[0]?.plain_text === slug) || null;
    },

    getBlocksByPageId: async (pageId: string): Promise<NotionBlockMock[]> => {
        return mockBlocks[pageId] || [
            {
                id: "default-block",
                type: "paragraph",
                paragraph: {
                    rich_text: [{ type: "text", text: { content: "Content string for this block." }, plain_text: "Content string for this block." }],
                    color: "default"
                }
            }
        ];
    }
};
