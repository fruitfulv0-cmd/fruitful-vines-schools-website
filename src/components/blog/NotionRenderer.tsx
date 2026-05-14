import type { BlogContentBlock } from "@/blog/domain/types";
import { extractStandaloneImageUrl } from "./notionImageUtils";

type RichText = {
  plain_text: string;
  annotations?: { bold?: boolean; italic?: boolean; code?: boolean; strikethrough?: boolean };
  href?: string | null;
};

function RichTextSpan({ rt }: { rt: RichText }) {
  let node: React.ReactNode = rt.plain_text;
  if (rt.annotations?.code) node = <code>{node}</code>;
  if (rt.annotations?.bold) node = <strong>{node}</strong>;
  if (rt.annotations?.italic) node = <em>{node}</em>;
  if (rt.annotations?.strikethrough) node = <s>{node}</s>;
  if (rt.href) node = <a href={rt.href} target="_blank" rel="noreferrer" className="text-primary underline">{node}</a>;
  return <>{node}</>;
}

function RichTextContent({ items }: { items: RichText[] }) {
  return <>{items.map((rt, i) => <RichTextSpan key={i} rt={rt} />)}</>;
}

interface NotionRendererProps {
  blocks: BlogContentBlock[];
  pageTitle?: string;
}

function normalizeText(value: string) {
  return value.replace(/\s+/g, " ").trim().toLowerCase();
}

function getBlockImageUrl(block: BlogContentBlock): string | null {
  if (block.type === "paragraph") {
    return extractStandaloneImageUrl(block.paragraph.rich_text as unknown as RichText[]);
  }

  if (block.type === "image") {
    return block.image.type === "external" ? block.image.external?.url ?? null : block.image.file?.url ?? null;
  }

  return null;
}

function renderImageGallery(blocks: BlogContentBlock[], startIndex: number) {
  const imageBlocks: Array<{ id: string; url: string }> = [];
  let cursor = startIndex;

  while (cursor < blocks.length) {
    const imageUrl = getBlockImageUrl(blocks[cursor]);
    if (!imageUrl) break;
    imageBlocks.push({ id: blocks[cursor].id, url: imageUrl });
    cursor += 1;
  }

  const rowClassName =
    imageBlocks.length === 1
      ? "mx-auto grid max-w-4xl grid-cols-1 gap-6"
      : "mx-auto grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-2";

  return {
    nextIndex: cursor,
    node: (
      <div key={`image-group-${blocks[startIndex].id}`} className={rowClassName}>
        {imageBlocks.map((image) => (
          <figure
            key={image.id}
            className="flex justify-center overflow-hidden rounded-2xl bg-slate-50 p-2 shadow-sm ring-1 ring-slate-200/70 dark:bg-slate-900/60 dark:ring-white/10"
          >
            <img
              src={image.url}
              alt="Blog image"
              loading="lazy"
              className="h-auto max-h-[48rem] w-auto max-w-full rounded-xl object-contain"
            />
          </figure>
        ))}
      </div>
    ),
  };
}

export default function NotionRenderer({ blocks, pageTitle }: NotionRendererProps) {
  let hasSkippedDuplicateTitle = false;
  const renderedBlocks: React.ReactNode[] = [];

  for (let index = 0; index < blocks.length; ) {
    const block = blocks[index];
    const imageUrl = getBlockImageUrl(block);

    if (imageUrl) {
      const gallery = renderImageGallery(blocks, index);
      renderedBlocks.push(gallery.node);
      index = gallery.nextIndex;
      continue;
    }

    switch (block.type) {
      case "paragraph":
        renderedBlocks.push(
          <p key={block.id}>
            <RichTextContent items={block.paragraph.rich_text as unknown as RichText[]} />
          </p>
        );
        break;
      case "heading_1":
        {
          const headingText = (block.heading_1.rich_text as unknown as RichText[]).map((item) => item.plain_text).join("");
          if (!hasSkippedDuplicateTitle && pageTitle && normalizeText(headingText) === normalizeText(pageTitle)) {
            hasSkippedDuplicateTitle = true;
            index += 1;
            continue;
          }
        }
        renderedBlocks.push(
          <h1 key={block.id}>
            <RichTextContent items={block.heading_1.rich_text as unknown as RichText[]} />
          </h1>
        );
        break;
      case "heading_2":
        renderedBlocks.push(
          <h2 key={block.id}>
            <RichTextContent items={block.heading_2.rich_text as unknown as RichText[]} />
          </h2>
        );
        break;
      case "heading_3":
        renderedBlocks.push(
          <h3 key={block.id}>
            <RichTextContent items={block.heading_3.rich_text as unknown as RichText[]} />
          </h3>
        );
        break;
      case "bulleted_list_item":
        renderedBlocks.push(
          <ul key={block.id}>
            <li><RichTextContent items={block.bulleted_list_item.rich_text as unknown as RichText[]} /></li>
          </ul>
        );
        break;
      case "numbered_list_item":
        renderedBlocks.push(
          <ol key={block.id}>
            <li><RichTextContent items={block.numbered_list_item.rich_text as unknown as RichText[]} /></li>
          </ol>
        );
        break;
      case "quote":
        renderedBlocks.push(
          <blockquote key={block.id}>
            <RichTextContent items={block.quote.rich_text as unknown as RichText[]} />
          </blockquote>
        );
        break;
      case "callout":
        renderedBlocks.push(
          <aside key={block.id} className="my-5 rounded-lg border border-primary/20 bg-primary/5 p-4 text-gray-700 dark:text-gray-200">
            <RichTextContent items={block.callout.rich_text as unknown as RichText[]} />
          </aside>
        );
        break;
      case "code":
        renderedBlocks.push(
          <pre key={block.id}>
            <code>
              {(block.code.rich_text as unknown as RichText[]).map((r) => r.plain_text).join("")}
            </code>
          </pre>
        );
        break;
      case "divider":
        renderedBlocks.push(<hr key={block.id} className="my-8 border-gray-200 dark:border-gray-700" />);
        break;
      default:
        break;
    }

    index += 1;
  }

  return <div className="notion-content space-y-5">{renderedBlocks}</div>;
}
