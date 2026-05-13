import Image from "next/image";
import type { BlogContentBlock } from "@/blog/domain/types";
import { shouldBypassImageOptimization } from "./imageHosts";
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
  skipImageUrl?: string | null;
  skipFirstImage?: boolean;
  pageTitle?: string;
}

function normalizeText(value: string) {
  return value.replace(/\s+/g, " ").trim().toLowerCase();
}

export default function NotionRenderer({ blocks, skipImageUrl, skipFirstImage = false, pageTitle }: NotionRendererProps) {
  let hasSkippedImage = false;
  let hasSkippedDuplicateTitle = false;

  return (
    <div className="notion-content">
      {blocks.map((block) => {
        switch (block.type) {
          case "paragraph":
            {
              const richTextItems = block.paragraph.rich_text as unknown as RichText[];
              const imageUrl = extractStandaloneImageUrl(richTextItems);

              if (imageUrl) {
                if (skipFirstImage && !hasSkippedImage) {
                  hasSkippedImage = true;
                  return null;
                }

                if (skipImageUrl && imageUrl === skipImageUrl) {
                  return null;
                }

                return (
                  <div key={block.id} className="relative w-full h-64 my-6 rounded-xl overflow-hidden bg-white">
                    <Image src={imageUrl} alt="Blog image" fill className="object-contain" unoptimized={shouldBypassImageOptimization(imageUrl)} />
                  </div>
                );
              }

              return (
                <p key={block.id}>
                  <RichTextContent items={richTextItems} />
                </p>
              );
            }
          case "heading_1":
            {
              const headingText = (block.heading_1.rich_text as unknown as RichText[]).map((item) => item.plain_text).join("");
              if (!hasSkippedDuplicateTitle && pageTitle && normalizeText(headingText) === normalizeText(pageTitle)) {
                hasSkippedDuplicateTitle = true;
                return null;
              }
            }
            return (
              <h1 key={block.id}>
                <RichTextContent items={block.heading_1.rich_text as unknown as RichText[]} />
              </h1>
            );
          case "heading_2":
            return (
              <h2 key={block.id}>
                <RichTextContent items={block.heading_2.rich_text as unknown as RichText[]} />
              </h2>
            );
          case "heading_3":
            return (
              <h3 key={block.id}>
                <RichTextContent items={block.heading_3.rich_text as unknown as RichText[]} />
              </h3>
            );
          case "bulleted_list_item":
            return (
              <ul key={block.id}>
                <li><RichTextContent items={block.bulleted_list_item.rich_text as unknown as RichText[]} /></li>
              </ul>
            );
          case "numbered_list_item":
            return (
              <ol key={block.id}>
                <li><RichTextContent items={block.numbered_list_item.rich_text as unknown as RichText[]} /></li>
              </ol>
            );
          case "quote":
            return (
              <blockquote key={block.id}>
                <RichTextContent items={block.quote.rich_text as unknown as RichText[]} />
              </blockquote>
            );
          case "callout":
            return (
              <aside key={block.id} className="my-5 rounded-lg border border-primary/20 bg-primary/5 p-4 text-gray-700 dark:text-gray-200">
                <RichTextContent items={block.callout.rich_text as unknown as RichText[]} />
              </aside>
            );
          case "code":
            return (
              <pre key={block.id}>
                <code>
                  {(block.code.rich_text as unknown as RichText[]).map(r => r.plain_text).join("")}
                </code>
              </pre>
            );
          case "divider":
            return <hr key={block.id} className="my-8 border-gray-200 dark:border-gray-700" />;
          case "image": {
            const url =
              block.image.type === "external"
                ? block.image.external?.url
                : block.image.file?.url;
            if (!url) return null;
            if (skipFirstImage && !hasSkippedImage) {
              hasSkippedImage = true;
              return null;
            }
            if (skipImageUrl && url === skipImageUrl) return null;
            return (
              <div key={block.id} className="relative w-full h-64 my-6 rounded-xl overflow-hidden bg-white">
                <Image src={url} alt="Blog image" fill className="object-contain" unoptimized={shouldBypassImageOptimization(url)} />
              </div>
            );
          }
          default:
            return null;
        }
      })}
    </div>
  );
}
