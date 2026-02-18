import { notFound } from "next/navigation";
import Image from "next/image";
import { format } from "date-fns";
import { getPostBySlug, getPageBlocks, mapPost } from "@/lib/notion/queries";
import NotionRenderer from "@/components/blog/NotionRenderer";
import type { BlockObjectResponse } from "@notionhq/client/build/src/api-endpoints";
import type { Metadata } from "next";

export const revalidate = 900;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPostBySlug(slug).catch(() => null);
  if (!page) return { title: "Not Found" };
  const post = mapPost(page);
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { images: post.coverUrl ? [post.coverUrl] : [] },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const page = await getPostBySlug(slug).catch(() => null);
  if (!page) notFound();

  const post = mapPost(page);
  const blocks = (await getPageBlocks(page.id).catch(() => [])) as BlockObjectResponse[];

  return (
    <article className="container mx-auto px-4 py-16 max-w-3xl">
      {/* Cover */}
      {post.coverUrl && (
        <div className="relative w-full h-64 md:h-96 rounded-2xl overflow-hidden mb-10">
          <Image
            src={post.coverUrl}
            alt={post.title}
            fill
            className="object-cover"
            priority
          />
        </div>
      )}

      {/* Tags */}
      {post.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="bg-primary/10 text-primary text-xs font-semibold px-3 py-1 rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Title */}
      <h1 className="text-3xl md:text-5xl font-display font-bold text-navy dark:text-white mb-4 leading-tight">
        {post.title}
      </h1>

      {/* Meta */}
      <div className="flex items-center gap-4 text-sm text-muted-light dark:text-muted-dark mb-10 pb-6 border-b border-gray-200 dark:border-gray-700">
        <span>{post.author}</span>
        {post.publishedAt && (
          <span>{format(new Date(post.publishedAt), "MMMM d, yyyy")}</span>
        )}
      </div>

      {/* Content */}
      <NotionRenderer blocks={blocks} />
    </article>
  );
}
